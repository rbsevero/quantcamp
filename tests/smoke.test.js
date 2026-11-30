import test from 'node:test';
import assert from 'node:assert/strict';
import { learningPaths, courseCatalog } from '../src/data/curriculum.js';

class MemoryStorage {
  constructor() { this.data = new Map(); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

test('curriculum includes all seven learning paths and 90 unique courses', () => {
  assert.equal(learningPaths.length, 7);
  assert.equal(courseCatalog.length, 90);
  assert.equal(new Set(courseCatalog.map(course => course.id)).size, 90);
  for (const course of courseCatalog) {
    assert.ok(learningPaths.some(path => path.id === course.pathId), `Unknown path for ${course.id}`);
  }
});

test('seven Phase 1 starter courses each contain three lessons and instructional content', () => {
  const available = courseCatalog.filter(course => course.status === 'available');
  assert.equal(available.length, 7);
  for (const course of available) {
    assert.equal(course.lessons.length, 3, `${course.title} should have three lessons`);
    for (const lesson of course.lessons) {
      assert.ok(lesson.title);
      assert.ok(lesson.sections.length >= 2);
      assert.ok(lesson.sections.some(section => (section.body || []).length > 0));
    }
  }
});

test('local progress store persists lesson completion and bookmarks', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.completeLesson('mathematical-foundations', 'functions-notation');
  assert.equal(store.isLessonComplete('mathematical-foundations', 'functions-notation'), true);
  assert.ok(store.get().startedCourses.includes('mathematical-foundations'));
  store.toggleBookmark('mathematical-foundations');
  assert.ok(store.get().bookmarks.includes('mathematical-foundations'));
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.completedLessons.length, 1);
  assert.deepEqual(saved.bookmarks, ['mathematical-foundations']);
});

test('practice attempt history is stored and reset with learning progress', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.recordPracticeAttempt({ questionId: 'p1', correct: true, subject: 'Probability', at: '2026-11-30T00:00:00.000Z' });
  assert.equal(store.get().practiceAttempts.length, 1);
  assert.equal(JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1')).practiceAttempts[0].correct, true);
  store.resetProgress();
  assert.equal(store.get().practiceAttempts.length, 0);
});


test('Phase 3 includes a non-empty mock exam bank with valid answer keys', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { bank: examBank } = await import('../src/pages/exams.js');
  assert.ok(examBank.length >= 5);
  for (const q of examBank) {
    assert.ok(q.opts.length >= 2);
    assert.ok(q.a >= 0 && q.a < q.opts.length);
    assert.ok(q.why.length > 20);
  }
});

test('reference library contains formulas with assumptions and explanations', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { refs: referenceItems } = await import('../src/pages/library.js');
  assert.ok(referenceItems.length >= 6);
  assert.ok(referenceItems.every(x => x.formula && x.detail));
});

test('project catalog renders guided project cards', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { projectsPage } = await import('../src/pages/projects.js');
  const html = projectsPage({ projectProgress: {} });
  assert.match(html, /Analyze Historical Stock Returns/);
  assert.match(html, /Markowitz Portfolio Optimizer/);
  assert.match(html, /Black–Scholes Calculator/);
});

test('Phase 4 adaptive roadmap ranks low-readiness career-relevant skills and maps real courses', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { buildAdaptivePlan, getSkillBand, skillDomains } = await import('../src/core/adaptive.js');
  const state = {
    profile: {
      level: 'Beginner', careerGoal: 'Quantitative Risk Analyst', weeklyHours: 8,
      skillRatings: { mathematics: 1, probability: 2, programming: 4, markets: 3, quantFinance: 2, risk: 1, research: 3 }
    },
    practiceAttempts: [
      { subject: 'Probability', correct: true },
      { subject: 'Statistics', correct: false },
      { subject: 'Probability', correct: false }
    ]
  };
  const plan = buildAdaptivePlan(state);
  assert.equal(plan.hours, 8);
  assert.equal(plan.metrics.length, skillDomains.length);
  assert.ok(plan.recommended.every(item => item.course && item.path));
  assert.ok(plan.recommended.some(item => item.id === 'risk'));
  assert.equal(plan.metrics.find(item => item.id === 'probability').attempts, 3);
  assert.equal(getSkillBand(20), 'Foundation');
});

test('Phase 4 roadmap and tutor render an assessment form and transparent AI setup state', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { roadmapPage } = await import('../src/pages/roadmap.js');
  const { tutorPage } = await import('../src/pages/tutor.js');
  const roadmap = roadmapPage();
  const tutor = tutorPage();
  assert.match(roadmap, /Complete your skills check/);
  assert.match(roadmap, /Update my roadmap/);
  assert.match(tutor, /Live AI responses require a server-side API key/);
  assert.match(tutor, /tutor-form/);
  assert.match(tutor, /Mathematical derivation/);
});

test('Phase 4 Node server exposes status and returns a truthful unconfigured tutor response', async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldModel = process.env.OPENAI_MODEL;
  delete process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_MODEL;
  const { createServer } = await import('../server.mjs');
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const address = server.address();
    const base = `http://127.0.0.1:${address.port}`;
    const statusResponse = await fetch(`${base}/api/status`);
    const status = await statusResponse.json();
    assert.equal(status.tutorAvailable, false);
    assert.equal(status.provider, 'OpenAI Responses API');
    const tutorResponse = await fetch(`${base}/api/tutor`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Explain conditional expectation.' })
    });
    assert.equal(tutorResponse.status, 503);
    const body = await tutorResponse.json();
    assert.match(body.error, /not configured/i);
    const staticResponse = await fetch(`${base}/`);
    assert.equal(staticResponse.status, 200);
    const hiddenFileResponse = await fetch(`${base}/.env.example`);
    assert.equal(hiddenFileResponse.status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    if (oldKey !== undefined) process.env.OPENAI_API_KEY = oldKey;
    if (oldModel !== undefined) process.env.OPENAI_MODEL = oldModel;
  }
});

test('Phase 4 skill ratings and bounded tutor history persist in the browser store', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.updateProfile({ skillRatings: { mathematics: 2, probability: 4 } });
  store.saveTutorMessages([
    { role: 'user', content: 'Explain a conditional expectation.' },
    { role: 'assistant', content: 'It is a random variable...' }
  ]);
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.profile.skillRatings.probability, 4);
  assert.equal(saved.tutorMessages.length, 2);
  store.clearTutorMessages();
  assert.equal(store.get().tutorMessages.length, 0);
});
