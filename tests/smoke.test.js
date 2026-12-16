import test from 'node:test';
import assert from 'node:assert/strict';
import { learningPaths, courseCatalog } from '../src/data/curriculum.js';
import { phase5Courses, phase5CourseIds } from '../src/data/courses/registry.js';
import { courseExerciseSpecs } from '../src/data/courses/phase14-exercises.js';
import { phase16DepthExpansions } from '../src/data/courses/phase16-depth-expansion.js';
import { phase16DepthExpansionStage1B } from '../src/data/courses/phase16-depth-expansion-stage1b.js';
import { phase16DepthExpansionStage1C } from '../src/data/courses/phase16-depth-expansion-stage1c.js';
import { phase16DepthExpansionStage1D } from '../src/data/courses/phase16-depth-expansion-stage1d.js';
import { phase16DepthExpansionStage1E } from '../src/data/courses/phase16-depth-expansion-stage1e.js';
import { phase16DepthExpansionStage1F } from '../src/data/courses/phase16-depth-expansion-stage1f.js';
import { phase16DepthExpansionStage1G } from '../src/data/courses/phase16-depth-expansion-stage1g.js';
import { phase16DepthExpansionStage1H } from '../src/data/courses/phase16-depth-expansion-stage1h.js';
import { phase16DepthExpansionStage1I } from '../src/data/courses/phase16-depth-expansion-stage1i.js';
import { phase16DepthExpansionStage1J } from '../src/data/courses/phase16-depth-expansion-stage1j.js';
import { phase16DepthExpansionStage1K } from '../src/data/courses/phase16-depth-expansion-stage1k.js';
import { phase16DepthExpansionStage1L } from '../src/data/courses/phase16-depth-expansion-stage1l.js';
import { phase17DepthExpansionStageA } from '../src/data/courses/phase17-depth-expansion-stage-a.js';
import { phase17DepthExpansionStageB } from '../src/data/courses/phase17-depth-expansion-stage-b.js';
import { phase17DepthExpansionStageC } from '../src/data/courses/phase17-depth-expansion-stage-c.js';
import { phase17DepthExpansionStageD } from '../src/data/courses/phase17-depth-expansion-stage-d.js';
const allPhase16DepthExpansions = [phase16DepthExpansions, phase16DepthExpansionStage1B, phase16DepthExpansionStage1C, phase16DepthExpansionStage1D, phase16DepthExpansionStage1E, phase16DepthExpansionStage1F, phase16DepthExpansionStage1G, phase16DepthExpansionStage1H, phase16DepthExpansionStage1I, phase16DepthExpansionStage1J, phase16DepthExpansionStage1K, phase16DepthExpansionStage1L, phase17DepthExpansionStageA, phase17DepthExpansionStageB, phase17DepthExpansionStageC, phase17DepthExpansionStageD].reduce((merged, batch) => {
  for (const [courseId, module] of Object.entries(batch)) {
    const previous = merged[courseId];
    merged[courseId] = previous ? { minutes: previous.minutes + module.minutes, outcomes: [...previous.outcomes, ...module.outcomes], lessons: [...previous.lessons, ...module.lessons] } : module;
  }
  return merged;
}, {});
// Totals before Phase 17 Stage D (v3.1.0) plus the Stage D lessons authored so far.
const STAGE_D_LESSONS = Object.keys(phase17DepthExpansionStageD).length;
const TOTAL_LESSONS = 383 + STAGE_D_LESSONS;
const TOTAL_CHECKS = 362 + STAGE_D_LESSONS;
const EXTRA_MCQ = Object.values(phase17DepthExpansionStageD).reduce((n, m) => n + (m.lessons[0].additionalChecks?.length || 0), 0);
import { datasets } from '../src/data/datasets.js';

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
    assert.equal(course.status, 'available', `${course.id} should be available`);
  }
});

test('Curriculum completion adds 31 courses with three course-specific coding challenges each', () => {
  assert.equal(Object.keys(courseExerciseSpecs).length, 31);
  let total = 0;
  for (const [courseId, exercises] of Object.entries(courseExerciseSpecs)) {
    assert.ok(phase5Courses[courseId], `Missing registered module for ${courseId}`);
    assert.equal(exercises.length, 3, `${courseId} should have one exercise per lesson`);
    for (const [index, exercise] of exercises.entries()) {
      assert.ok(exercise.prompt && exercise.hint && exercise.starterCode && exercise.testCode && exercise.solutionCode);
      assert.equal(phase5Courses[courseId].lessons[index].codingExercise.prompt, exercise.prompt);
      assert.notEqual(exercise.solutionCode, exercise.starterCode);
      total++;
    }
  }
  assert.equal(total, 93);
});


test('Phase 16 adds deep-dive lessons to the first four mathematics courses', () => {
  assert.equal(Object.keys(phase16DepthExpansions).length, 4);
  assert.equal(Object.values(phase16DepthExpansions).reduce((n, item) => n + item.lessons.length, 0), 8);
  for (const [courseId, expansion] of Object.entries(phase16DepthExpansions)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing expanded course ${courseId}`);
    assert.equal(course.status, 'available');
    assert.equal(course.lessons.length, 5 + (phase17DepthExpansionStageA[courseId] ? 1 : 0), `${courseId} should retain its original lessons and all staged deep dives`);
    for (const lesson of expansion.lessons) {
      assert.ok(lesson.objectives.length >= 3);
      assert.ok(lesson.keyTerms.length >= 4);
      assert.equal(lesson.sections.length, 8);
      assert.ok(lesson.sections.every(section => section.body.length === 3));
      assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
      assert.ok(lesson.knowledgeCheck.choices.length >= 4);
      assert.ok(lesson.codingExercise.testCode.includes('assert'));
      assert.notEqual(lesson.codingExercise.solutionCode, lesson.codingExercise.starterCode);
    }
  }
});

test('Phase 16 Stage 1B adds twelve deep-dive lessons across six mathematical courses', () => {
  assert.equal(Object.keys(phase16DepthExpansionStage1B).length, 6);
  assert.equal(Object.values(phase16DepthExpansionStage1B).reduce((n, item) => n + item.lessons.length, 0), 12);
  const expected = ['ordinary-differential-equations','partial-differential-equations','numerical-analysis','mathematical-optimization','real-analysis','convex-optimization'];
  assert.deepEqual(Object.keys(phase16DepthExpansionStage1B).sort(), expected.sort());
  for (const [courseId, expansion] of Object.entries(phase16DepthExpansionStage1B)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing expanded course ${courseId}`);
    assert.equal(course.status, 'available');
    assert.equal(expansion.lessons.length, 2);
    assert.equal(course.lessons.length, 5 + (phase17DepthExpansionStageB[courseId] ? 1 : 0), `${courseId} should retain original lessons and all deep dives`);
    for (const lesson of expansion.lessons) {
      assert.ok(lesson.objectives.length >= 3);
      assert.ok(lesson.keyTerms.length >= 4);
      assert.equal(lesson.sections.length, 8);
      assert.ok(lesson.sections.every(section => section.body.length === 3));
      assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
      assert.equal(lesson.knowledgeCheck.choices.length, 4);
      assert.ok(lesson.codingExercise.testCode.includes('assert'));
      assert.notEqual(lesson.codingExercise.solutionCode, lesson.codingExercise.starterCode);
    }
  }
});

test('Stage 1B deep-dive lessons render in the existing reader and course assessment pool', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { lessonPage, coursePage } = await import('../src/pages/course.js');
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  const pdeCourse = courseCatalog.find(course => course.id === 'partial-differential-equations');
  const targetIndex = pdeCourse.lessons.findIndex(item => item.id === 'pde-black-scholes-derivation');
  pdeCourse.lessons.slice(0, targetIndex).forEach(item => store.completeLesson(pdeCourse.id, item.id));
  const lesson = lessonPage('partial-differential-equations', 'pde-black-scholes-derivation');
  assert.match(lesson, /Deriving the Black–Scholes PDE/);
  assert.match(lesson, /delta-hedged portfolio/);
  assert.match(lesson, /LEARNING OBJECTIVES/);
  assert.match(lesson, /KEY TERMS/);
  assert.match(lesson, /EXECUTABLE PYTHON CHALLENGE/);
  const overview = coursePage('convex-optimization');
  assert.match(overview, /5 LESSONS/);
  const { assessmentPoolForScope } = await import('../src/pages/exams.js');
  const pool = assessmentPoolForScope('course:convex-optimization', true);
  assert.equal(pool.length, 10);
  assert.ok(pool.some(item => item.lessonId === 'convex-optimization-lagrange-duality-kkt'));
});

test('deep-dive lesson reader displays objectives and key terms', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { lessonPage, coursePage } = await import('../src/pages/course.js');
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  const mathCourse = courseCatalog.find(course => course.id === 'mathematical-foundations');
  const targetIndex = mathCourse.lessons.findIndex(item => item.id === 'math-foundations-compounding-conventions');
  mathCourse.lessons.slice(0, targetIndex).forEach(item => store.completeLesson(mathCourse.id, item.id));
  const html = lessonPage('mathematical-foundations', 'math-foundations-compounding-conventions');
  assert.match(html, /LEARNING OBJECTIVES/);
  assert.match(html, /KEY TERMS/);
  assert.match(html, /effective annual rate/);
  assert.match(html, /KNOWLEDGE CHECK/);
  assert.match(html, /EXECUTABLE PYTHON CHALLENGE/);
  const overview = coursePage('mathematical-foundations');
  assert.match(overview, /5 LESSONS/);
});

test('Phase 1 starter courses remain available with three instructional lessons each', () => {
  const starterIds = ['mathematical-foundations','probability-introduction','python-fundamentals','financial-markets-introduction','quant-finance-introduction','financial-data-analysis','market-risk-foundations'];
  for (const id of starterIds) {
    const course = courseCatalog.find(item => item.id === id);
    assert.equal(course.status, 'available');
    assert.equal(course.lessons.length, id === 'mathematical-foundations' ? 5 : (id === 'quant-finance-introduction' || ['probability-introduction','python-fundamentals','financial-markets-introduction','financial-data-analysis','market-risk-foundations'].includes(id) ? 4 : 3), `${course.id} should retain its starter lessons and any deep-dive additions`);
    for (const lesson of course.lessons) {
      assert.ok(lesson.title);
      assert.ok(lesson.sections.length >= 2);
      assert.ok(lesson.sections.some(section => (section.body || []).length > 0));
    }
  }
});

test('All authored course batches open 83 courses with 249 instructional lessons, checks, and coding exercises', () => {
  assert.equal(phase5CourseIds.length, 83);
  let lessonCount = 0;
  for (const [id, module] of Object.entries(phase5Courses)) {
    const course = courseCatalog.find(item => item.id === id);
    assert.ok(course, `Missing catalog course ${id}`);
    assert.equal(course.status, 'available');
    const expansionCount = allPhase16DepthExpansions[id]?.lessons.length ?? 0;
    assert.equal(course.lessons.length, module.lessons.length + expansionCount);
    lessonCount += module.lessons.length;
    for (const lesson of module.lessons) {
      assert.ok(lesson.sections.length >= 2, `${id}/${lesson.id} should have at least two sections`);
      assert.ok(lesson.sections.every(section => section.body.length >= 2));
      assert.ok(lesson.knowledgeCheck.choices.length >= 4);
      assert.ok(lesson.knowledgeCheck.answer < lesson.knowledgeCheck.choices.length);
      assert.ok(lesson.codingExercise.starterCode.length > 0);
      assert.ok(lesson.codingExercise.testCode.includes('assert'));
      assert.ok(lesson.codingExercise.solutionCode.length > lesson.codingExercise.starterCode.length / 3);
    }
  }
  assert.equal(lessonCount, 249);
  assert.equal(courseCatalog.filter(course => course.status === 'available').length, 90);
  assert.equal(courseCatalog.filter(course => course.status === 'planned').length, 0);
});

test('Authored coding challenges include imports required by their starter, test, and solution code', () => {
  for (const [courseId, module] of Object.entries(phase5Courses)) {
    for (const lesson of module.lessons) {
      const coding = lesson.codingExercise;
      const executable = `${coding.starterCode}\n${coding.testCode}\n${coding.solutionCode}`;
      if (/\bnp\./.test(executable)) assert.match(coding.starterCode, /import\s+numpy\s+as\s+np/, `${courseId}/${lesson.id} must import NumPy`);
      if (/\bmath\./.test(executable)) assert.match(coding.starterCode, /import\s+math\b/, `${courseId}/${lesson.id} must import math`);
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


test('Phase 5 mock exam bank supports multiple choice, numeric, written, and executable coding questions', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { bank: examBank, examsPage, examQuestionMarkup } = await import('../src/pages/exams.js');
  assert.ok(examBank.length >= 12);
  assert.deepEqual(new Set(examBank.map(q => q.type)), new Set(['mcq','numeric','written','coding']));
  for (const q of examBank) {
    assert.ok(q.topic && q.q && q.why.length > 20);
    if (q.type === 'mcq') assert.ok(q.a >= 0 && q.a < q.opts.length);
    if (q.type === 'numeric') assert.ok(Number.isFinite(q.answer) && q.tolerance > 0);
    if (q.type === 'written') assert.ok(q.criteria.length >= 3 && q.reference.length > 20);
    if (q.type === 'coding') assert.ok(q.starterCode && q.testCode.includes('assert'));
    assert.match(examQuestionMarkup(q, 0, 5, 'timed'), /QUESTION 1 OF 5/);
  }
  const html = examsPage({ examAttempts: [] });
  assert.match(html, /Timed examination/);
  assert.match(html, /Question count/);
});

test('Phase 5 examination grading handles numerical tolerances, written rubrics, and topic diagnostics', async () => {
  const { gradeNumericAnswer, gradeWrittenAnswer, buildExamDiagnostics } = await import('../src/core/exam-grading.js');
  const numericQuestion = { answer: 0.05, tolerance: 0.0001, why: 'Simple return.' };
  assert.equal(gradeNumericAnswer(numericQuestion, '0.05005').score, 1);
  assert.equal(gradeNumericAnswer(numericQuestion, '0.051').score, 0);
  assert.equal(gradeNumericAnswer(numericQuestion, '').valid, false);
  const writtenQuestion = { criteria: ['quantile', 'threshold', 'tail'], reference: 'Reference text.', why: 'Explain tail severity.' };
  const written = gradeWrittenAnswer(writtenQuestion, 'VaR is a quantile threshold and does not describe the tail.');
  assert.equal(written.score, 1);
  assert.equal(gradeWrittenAnswer(writtenQuestion, 'too brief').valid, false);
  const diagnostic = buildExamDiagnostics(
    [{id:'a',topic:'Risk'},{id:'b',topic:'Risk'},{id:'c',topic:'Statistics'}],
    [{questionId:'a',score:1},{questionId:'b',score:0.5},{questionId:'c',score:0}]
  );
  assert.equal(diagnostic.find(item=>item.topic==='Risk').percent, 75);
  assert.equal(diagnostic.find(item=>item.topic==='Statistics').percent, 0);
});

test('Phase 5 lesson pages render the knowledge checkpoint and real Python challenge controls', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { lessonPage, coursePage } = await import('../src/pages/course.js');
  const html = lessonPage('black-scholes', 'bs-setup-pde');
  assert.match(html, /KNOWLEDGE CHECK/);
  assert.match(html, /EXECUTABLE PYTHON CHALLENGE/);
  assert.match(html, /run-lesson-code/);
  const overview = coursePage('black-scholes');
  assert.match(overview, /INTERACTIVE COURSE/);
  assert.match(overview, /5 LESSONS/);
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
  store.recordLessonCheck({ courseId: 'black-scholes', lessonId: 'bs-formula-greeks', correct: true });
  store.recordCodingAttempt({ courseId: 'black-scholes', lessonId: 'bs-formula-greeks', correct: true });
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.profile.skillRatings.probability, 4);
  assert.equal(saved.tutorMessages.length, 2);
  assert.equal(saved.lessonChecks.length, 1);
  assert.equal(saved.codingAttempts.length, 1);
  store.clearTutorMessages();
  assert.equal(store.get().tutorMessages.length, 0);
});


test('Phase 8 opens eight applied quantitative finance courses with three lessons each', () => {
  const phase8Ids = ['options','portfolio-theory','geometric-brownian-motion','interest-rate-modeling','credit-risk-modeling','numerical-methods-finance','risk-var','stress-testing'];
  for (const id of phase8Ids) {
    assert.equal(courseCatalog.find(course => course.id === id)?.status, 'available', `${id} should be available`);
    assert.equal(phase5Courses[id]?.lessons.length, 3, `${id} should have three lessons`);
  }
});


test('Phase 9 opens eight advanced risk and performance courses with three lessons each', () => {
  const phase9Ids = ['risk-expected-shortfall','liquidity-risk','operational-risk','scenario-analysis','credit-scoring','counterparty-risk','financial-risk-modeling','risk-adjusted-performance'];
  for (const id of phase9Ids) {
    assert.equal(courseCatalog.find(course => course.id === id)?.status, 'available', `${id} should be available`);
    assert.equal(phase5Courses[id]?.lessons.length, 3, `${id} should have three lessons`);
  }
});


test('Phase 10 opens eight systematic research and trading courses with three lessons each', () => {
  const phase10Ids = ['statistical-arbitrage','mean-reversion','momentum-strategies','factor-models','pairs-trading','research-portfolio-optimization','backtesting-strategies','transaction-costs'];
  for (const id of phase10Ids) {
    assert.equal(courseCatalog.find(course => course.id === id)?.status, 'available', `${id} should be available`);
    assert.equal(phase5Courses[id]?.lessons.length, 3, `${id} should have three lessons`);
  }
});

 test('Phase 11 includes six integrated quantitative research capstones with starter templates and rubrics', async () => {
  const { projectCatalog, projectStarterCode, projectDetail } = await import('../src/pages/projects.js');
  const ids = ['stat-arb-capstone','momentum-capstone','factor-capstone','event-backtest-capstone','execution-cost-capstone','strategy-review-capstone'];
  for (const id of ids) {
    const project = projectCatalog.find(item => item.id === id);
    assert.ok(project, `${id} should be registered`);
    assert.ok(project.steps.length >= 5, `${id} should have a substantive workflow`);
    assert.ok(project.deliverables.length >= 3, `${id} should define deliverables`);
    assert.equal(project.rubric.reduce((sum, row) => sum + row[1], 0), 100);
    assert.ok(projectStarterCode(id).length > 100, `${id} should have a starter template`);
    const html = projectDetail(id, { projectProgress: {} });
    assert.match(html, /Research brief/);
    assert.match(html, /Python starter template/);
    assert.match(html, /Copy starter code/);
  }
  assert.equal(projectCatalog.length, 11);
 });

test('Phase 12 research datasets are deterministic, labeled synthetic CSVs with valid headers and row counts', async () => {
  const { datasets, getDataset } = await import('../src/data/datasets.js');
  assert.equal(datasets.length, 3);
  for (const dataset of datasets) {
    assert.ok(dataset.csv.startsWith(dataset.columns.join(',')));
    assert.equal(dataset.csv.split('\n').length - 1, dataset.rows);
    assert.equal(getDataset(dataset.id).filename, dataset.filename);
    assert.match(dataset.description, /synthetic/i);
  }
});

test('Phase 12 project submissions persist, export with milestone context, and clear on reset', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.saveProjectSubmission('stat-arb-capstone', { report: 'The spread was unstable out of sample.', artifact: 'research.ipynb' });
  store.setProjectStep('stat-arb-capstone', 0, true);
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.projectSubmissions['stat-arb-capstone'].report, 'The spread was unstable out of sample.');
  assert.deepEqual(saved.projectProgress['stat-arb-capstone'], [0]);
  const { projectDetail, projectsPage } = await import('../src/pages/projects.js');
  assert.match(projectDetail('stat-arb-capstone', store.get()), /The spread was unstable out of sample/);
  assert.match(projectsPage(store.get()), /Submission saved locally/);
  store.resetProgress();
  assert.deepEqual(store.get().projectSubmissions, {});
});


test('Phase 13 dataset explorer renders previews, descriptive statistics, and correlations for each dataset', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { datasetExplorerMarkup } = await import('../src/pages/projects.js');
  assert.equal(datasets.length, 3);
  for (const dataset of datasets) {
    const markup = datasetExplorerMarkup(dataset.id);
    assert.match(markup, /Descriptive statistics/);
    assert.match(markup, /Correlation matrix/);
    assert.match(markup, new RegExp(dataset.columns[0]));
    assert.match(markup, /Download this dataset/);
  }
});

test('Phase 14 return and risk analytics calculate standard return, tail-risk, and drawdown measures', async () => {
  const { calculateReturnRisk, quantile, dataQuality } = await import('../src/core/research-analytics.js');
  const result = calculateReturnRisk([100, 110, 99, 108.9]);
  assert.equal(result.observations, 3);
  assert.ok(Math.abs(result.simple[0] - 0.1) < 1e-12);
  assert.ok(Math.abs(result.simple[1] + 0.1) < 1e-12);
  assert.ok(Math.abs(result.finalWealth - 1.089) < 1e-12);
  assert.ok(Math.abs(result.maxDrawdown + 0.1) < 1e-12);
  assert.equal(result.rollingVol.length, 3);
  assert.equal(quantile([1, 2, 3, 4, 5], .5), 3);
  assert.throws(() => calculateReturnRisk([100, 0, 105]), /positive/);
  assert.deepEqual(dataQuality([{date:'a',x:'1'},{date:'a',x:''}], ['date','x']), {rows:2,missingCells:1,duplicateKeys:1,key:'date'});
});

test('Phase 14 research lab renders return-risk analytics and export controls for synthetic prices', async () => {
  const { datasetExplorerMarkup, returnRiskMarkup } = await import('../src/pages/projects.js');
  const html = datasetExplorerMarkup('market-prices');
  assert.match(html, /Return and risk analytics/);
  assert.match(html, /research-asset/);
  assert.match(html, /Historical VaR/);
  assert.match(html, /Expected Shortfall/);
  assert.match(html, /Maximum drawdown/);
  assert.match(html, /research-export/);
  assert.match(html, /Data quality checks/);
  assert.match(returnRiskMarkup([100,101,99,102]), /Cumulative wealth/);
});

test('Phase 15 builds course, path, and cumulative assessments from published lesson checks and coding tests', async () => {
  const { assessmentPoolForScope, examsPage, buildRemediation } = await import('../src/pages/exams.js');
  const checksOnly = assessmentPoolForScope('all', false);
  const mixed = assessmentPoolForScope('all', true);
  assert.equal(checksOnly.filter(q => q.type === 'mcq').length, TOTAL_CHECKS + EXTRA_MCQ); // includes Stage 1A–1L and Phase 17 deep-dive checks plus course fallback questions
  assert.equal(mixed.filter(q => q.type === 'coding').length, TOTAL_CHECKS);
  assert.equal(mixed.length, 724 + 2 * STAGE_D_LESSONS + EXTRA_MCQ);
  const coursePool = assessmentPoolForScope('course:real-analysis', true);
  assert.equal(coursePool.length, 10);
  assert.ok(coursePool.every(q => q.courseId === 'real-analysis'));
  const starterIds = ['mathematical-foundations','probability-introduction','python-fundamentals','financial-markets-introduction','quant-finance-introduction','financial-data-analysis','market-risk-foundations'];
  for (const id of starterIds) {
    const starterPool = assessmentPoolForScope(`course:${id}`, true);
    assert.equal(starterPool.length, id === 'mathematical-foundations' ? 4 : 2, `${id} should expose its available lesson-linked assessment questions`);
    assert.ok(starterPool.every(q => q.lessonId));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
  const pathPool = assessmentPoolForScope('path:mathematics', false);
  assert.ok(pathPool.length > coursePool.length);
  const html = examsPage({ examAttempts: [] }, 'real-analysis');
  assert.match(html, /Assessment scope/);
  assert.match(html, /course:real-analysis/);
  assert.match(html, /Knowledge checks \+ Python coding/);
  const remediation = buildRemediation(coursePool, [{ questionId:coursePool[0].id, score:1 }, { questionId:coursePool[1].id, score:0.5 }]);
  assert.ok(remediation.some(item => item.courseId === 'real-analysis'));
  assert.ok(remediation.every(item => item.href.startsWith('#/lesson/')));
});

test('Phase 15 course pages show a focused mastery assessment and latest course-specific score', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { coursePage } = await import('../src/pages/course.js');
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  const before = coursePage('black-scholes');
  assert.match(before, /COURSE MASTERY CHECK/);
  assert.match(before, /Take course assessment/);
  store.recordExamAttempt({ scope:'course:black-scholes', scopeLabel:'Course: Black–Scholes Model', score:4, total:5, date:'2026-12-01T00:00:00.000Z' });
  const after = coursePage('black-scholes');
  assert.match(after, /80%/);
  assert.match(after, /Retake assessment/);
  store.resetProgress();
});

test('Phase 16 Stage 1C expands eight probability and statistics courses with deep-dive lessons', async () => {
  const { phase16DepthExpansionStage1C } = await import('../src/data/courses/phase16-depth-expansion-stage1c.js');
  const ids = ['conditional-probability','probability-distributions','random-variables','joint-distributions','mathematical-expectation','statistical-inference','hypothesis-testing','regression-analysis'];
  assert.equal(Object.keys(phase16DepthExpansionStage1C).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1C[id];
    assert.equal(course.status, 'available');
    assert.ok(module.lessons.length >= 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 16 Stage 1D expands eight programming courses with deep-dive lessons', () => {
  const ids = ['python-data-analysis','numpy','pandas','matplotlib-seaborn','scipy','object-oriented-python','sql-financial-data','algorithms-data-structures'];
  assert.equal(Object.keys(phase16DepthExpansionStage1D).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1D[id];
    assert.ok(course, `${id} should exist in the catalog`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
});


test('Phase 16 Stage 1E expands eight financial markets courses with deep-dive lessons', () => {
  const ids = ['equity-markets','bonds-fixed-income','foreign-exchange','futures-forwards','options','swaps','interest-rate-products','portfolio-management'];
  assert.equal(Object.keys(phase16DepthExpansionStage1E).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1E[id];
    assert.ok(course, `${id} should exist in the catalog`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 16 Stage 1F expands eight quantitative finance and asset-pricing courses', () => {
  const ids = ['quant-finance-introduction','time-value-money','portfolio-theory','markowitz-optimization','capm','arbitrage-pricing-theory','binomial-option-pricing','financial-economics'];
  assert.equal(Object.keys(phase16DepthExpansionStage1F).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1F[id];
    assert.ok(course, `${id} should exist in the catalog`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 16 Stage 1G expands probability, econometrics, time-series, and machine-learning courses', () => {
  const ids = ['bayesian-statistics','multivariate-statistics','regression-analysis','time-series-analysis','financial-time-series','statistical-computing','machine-learning-trading','deep-learning-finance'];
  assert.equal(Object.keys(phase16DepthExpansionStage1G).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1G[id];
    assert.ok(course, `${id} should exist in the catalog`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  const regression = courseCatalog.find(item => item.id === 'regression-analysis');
  assert.ok(regression.lessons.some(lesson => lesson.id === 'regression-ols-assumptions-diagnostics'), 'the earlier regression deep dive must be preserved');
  assert.ok(regression.lessons.some(lesson => lesson.id === 'regression-analysis-econometric-identification-and-inference'), 'the new econometrics deep dive must be present');
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});

test('Phase 16 Stage 1H expands eight quantitative risk management courses', () => {
  const ids = ['credit-risk','liquidity-risk','operational-risk','risk-var','risk-expected-shortfall','stress-testing','scenario-analysis','credit-scoring'];
  assert.equal(Object.keys(phase16DepthExpansionStage1H).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1H[id];
    assert.ok(course, `${id} should exist in the catalog`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 16 Stage 1I expands eight advanced risk and financial modeling courses', () => {
  const ids = ['counterparty-risk','financial-risk-modeling','risk-adjusted-performance','market-microstructure','credit-risk-modeling','interest-rate-modeling','numerical-methods-finance','ito-lemma'];
  assert.equal(Object.keys(phase16DepthExpansionStage1I).length, 8);
  for (const id of ids) {
    const course = courseCatalog.find(item => item.id === id);
    const module = phase16DepthExpansionStage1I[id];
    assert.ok(course, `${id} should exist in the catalog`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3 && section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 16 Stage 1J adds eight stochastic finance and tail-risk deep dives', () => {
  assert.equal(Object.keys(phase16DepthExpansionStage1J).length, 8);
  for (const [courseId, module] of Object.entries(phase16DepthExpansionStage1J)) {
    assert.ok(courseCatalog.some(course => course.id === courseId), `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.ok(lesson.codingExercise.testCode.includes('assert'));
  }
});


test('Phase 16 Stage 1K adds eight systematic trading and research deep dives', () => {
  assert.equal(Object.keys(phase16DepthExpansionStage1K).length, 8);
  for (const [courseId, module] of Object.entries(phase16DepthExpansionStage1K)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 16 Stage 1L completes first-pass deep-dive coverage across all 90 courses', () => {
  const expected = ['probability-introduction','python-fundamentals','cpp-quant-finance','git-software-development','financial-markets-introduction','financial-risk-management','financial-data-analysis','transaction-costs','market-risk-foundations'];
  assert.deepEqual(Object.keys(phase16DepthExpansionStage1L).sort(), expected.sort());
  for (const [courseId, module] of Object.entries(phase16DepthExpansionStage1L)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(Object.keys(allPhase16DepthExpansions).length, 90);
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 17 Stage A adds rigorous second lessons to four mathematical core courses', () => {
  const expected = ['multivariable-calculus','linear-algebra','probability-distributions','statistical-inference'];
  assert.deepEqual(Object.keys(phase17DepthExpansionStageA).sort(), expected.sort());
  for (const [courseId, module] of Object.entries(phase17DepthExpansionStageA)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(Object.keys(allPhase16DepthExpansions).length, 90);
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 17 Stage B adds rigorous second lessons to four continuous-time mathematics courses', () => {
  const expected = ['ordinary-differential-equations','partial-differential-equations','stochastic-processes','brownian-motion'];
  assert.deepEqual(Object.keys(phase17DepthExpansionStageB).sort(), expected.sort());
  for (const [courseId, module] of Object.entries(phase17DepthExpansionStageB)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(Object.keys(allPhase16DepthExpansions).length, 90);
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});


test('Phase 17 Stage C adds rigorous second lessons to stochastic finance and simulation courses', () => {
  const expected = ['geometric-brownian-motion','stochastic-calculus','black-scholes','monte-carlo-finance'];
  assert.deepEqual(Object.keys(phase17DepthExpansionStageC).sort(), expected.sort());
  for (const [courseId, module] of Object.entries(phase17DepthExpansionStageC)) {
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.ok(course.lessons.some(existing => existing.id === lesson.id));
  }
  assert.equal(Object.keys(allPhase16DepthExpansions).length, 90);
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});

test('Phase 17 Stage D adds rigorous second lessons to time-series, volatility, inference, and regression courses', async () => {
  const allowed = ['time-series-analysis','financial-time-series','statistical-inference','regression-analysis'];
  assert.deepEqual(Object.keys(phase17DepthExpansionStageD).sort(), [...allowed].sort());
  assert.equal(STAGE_D_LESSONS, 4);
  assert.equal(TOTAL_LESSONS, 387);
  assert.equal(JSON.parse((await import('node:fs')).readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version, '3.2.0');
  for (const [courseId, module] of Object.entries(phase17DepthExpansionStageD)) {
    assert.ok(allowed.includes(courseId), `Unexpected Stage D course ${courseId}`);
    const course = courseCatalog.find(item => item.id === courseId);
    assert.ok(course, `Missing course ${courseId}`);
    assert.equal(module.lessons.length, 1);
    const lesson = module.lessons[0];
    assert.equal(course.lessons.filter(existing => existing.id === lesson.id).length, 1);
    assert.ok(lesson.objectives.length >= 3);
    assert.ok(lesson.keyTerms.length >= 4);
    assert.equal(lesson.sections.length, 8);
    assert.ok(lesson.sections.every(section => section.body.length === 3));
    assert.ok(lesson.sections.every(section => section.body.every(paragraph => paragraph.trim().split(/\s+/).length >= 25)));
    assert.equal(lesson.knowledgeCheck.choices.length, 4);
    assert.ok(lesson.knowledgeCheck.answer >= 0 && lesson.knowledgeCheck.answer < 4);
    assert.match(lesson.codingExercise.testCode, /assert/);
    assert.notEqual(lesson.codingExercise.solutionCode, lesson.codingExercise.starterCode);
    assert.ok(lesson.codingExercise.hint.length > 20);
  }
  assert.equal(courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0), TOTAL_LESSONS);
});

test('every knowledge check exposes question text and the lesson page renders it', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { lessonPage } = await import('../src/pages/course.js');
  let checked = 0;
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  for (const course of courseCatalog) {
    for (const [lessonIndex, lesson] of course.lessons.entries()) {
      course.lessons.slice(0, lessonIndex).forEach(prior => { if (!store.isLessonComplete(course.id, prior.id)) store.completeLesson(course.id, prior.id); });
      const check = lesson.knowledgeCheck;
      if (!check) continue;
      const text = check.prompt ?? check.question;
      assert.ok(typeof text === 'string' && text.trim().length > 20, `${course.id}/${lesson.id} has no question text`);
      const lead = text.slice(0, 20);
      if (!/[&<>"']/.test(lead)) assert.ok(lessonPage(course.id, lesson.id).includes(lead), `${course.id}/${lesson.id} does not render its question`);
      checked++;
    }
  }
  assert.equal(checked, TOTAL_CHECKS);
});

test('Stage D lessons carry three valid multiple-choice questions that render and enter the exam pool', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { lessonPage } = await import('../src/pages/course.js');
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  assert.equal(EXTRA_MCQ, 8);
  for (const [courseId, module] of Object.entries(phase17DepthExpansionStageD)) {
    const lesson = module.lessons[0];
    const all = [lesson.knowledgeCheck, ...lesson.additionalChecks];
    assert.equal(all.length, 3);
    assert.equal(new Set(all.map(item => item.prompt)).size, 3);
    for (const item of all) {
      assert.equal(item.choices.length, 4);
      assert.equal(new Set(item.choices).size, 4);
      assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4);
      assert.ok(item.explanation.length > 100);
    }
    const course = courseCatalog.find(item => item.id === courseId);
    const targetIndex = course.lessons.findIndex(item => item.id === lesson.id);
    course.lessons.slice(0, targetIndex).forEach(prior => { if (!store.isLessonComplete(courseId, prior.id)) store.completeLesson(courseId, prior.id); });
    const html = lessonPage(courseId, lesson.id);
    assert.equal((html.match(/data-action="lesson-check"/g) || []).length, 3);
    for (const index of [0, 1, 2]) assert.ok(html.includes(`data-check-index="${index}"`));
    assert.ok(html.includes('KNOWLEDGE CHECK 3 OF 3'));
    assert.ok(html.includes(`name="lesson-check-${lesson.id}-2"`) && html.includes(`name="lesson-check-${lesson.id}"`));
  }
  const multi = courseCatalog.find(item => item.id === 'multivariable-calculus');
  const oldIndex = multi.lessons.findIndex(item => item.id === 'multivariable-optimization-and-sensitivity');
  multi.lessons.slice(0, oldIndex).forEach(prior => { if (!store.isLessonComplete('multivariable-calculus', prior.id)) store.completeLesson('multivariable-calculus', prior.id); });
  const old = lessonPage('multivariable-calculus', 'multivariable-optimization-and-sensitivity');
  assert.equal((old.match(/data-action="lesson-check"/g) || []).length, 1);
  assert.ok(!old.includes('OF 1') && old.includes('KNOWLEDGE CHECK</div>'));
});

test('Stage F awards lesson XP once and unlocks the first-lesson achievement', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  const first = store.completeLesson('mathematical-foundations', 'functions-notation', { minutes: 10 });
  const xpAfterFirst = store.get().gamification.totalXP;
  assert.equal(first.awarded, true);
  assert.equal(store.get().gamification.achievements.includes('first-lesson'), true);
  assert.ok(xpAfterFirst >= 20);
  const second = store.completeLesson('mathematical-foundations', 'functions-notation', { minutes: 10 });
  assert.equal(second.awarded, false);
  assert.equal(store.get().gamification.totalXP, xpAfterFirst);
  store.resetProgress();
});

test('Stage F deduplicates practice and coding XP, applies hearts, and restores a heart through mistake review', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.recordPracticeAttempt({ questionId: 'p1', correct: false, subject: 'Probability', at: new Date().toISOString() });
  assert.equal(store.get().gamification.hearts, 4);
  store.recordPracticeAttempt({ questionId: 'p1', correct: true, review: true, subject: 'Probability', at: new Date().toISOString() });
  assert.equal(store.get().gamification.hearts, 5);
  const afterReview = store.get().gamification.totalXP;
  store.recordPracticeAttempt({ questionId: 'p1', correct: true, review: true, subject: 'Probability', at: new Date().toISOString() });
  assert.equal(store.get().gamification.totalXP, afterReview);
  store.recordCodingAttempt({ courseId: 'python-fundamentals', lessonId: 'variables', correct: true, at: new Date().toISOString() });
  const afterCoding = store.get().gamification.totalXP;
  store.recordCodingAttempt({ courseId: 'python-fundamentals', lessonId: 'variables', correct: true, at: new Date().toISOString() });
  assert.equal(store.get().gamification.totalXP, afterCoding);
  store.setDailyGoal(30);
  assert.equal(store.get().gamification.dailyGoal, 30);
  store.setDailyGoal(17);
  assert.equal(store.get().gamification.dailyGoal, 30);
  store.setHeartsEnabled(false);
  assert.equal(store.get().gamification.heartsEnabled, false);
  store.resetProgress();
});

test('Stage F tracks local-calendar streaks and unlocks the seven-day badge', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date();
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() - offset);
    store.recordLearningActivity(day);
  }
  assert.equal(store.getCurrentStreak(), 7);
  assert.ok(store.get().gamification.streakBest >= 7);
  assert.ok(store.get().gamification.achievements.includes('streak-7'));
  store.resetProgress();
});

test('Stage F dashboard renders daily goals, local league disclosure, hearts, and achievement states', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  const { dashboardPage } = await import('../src/pages/dashboard.js');
  const html = dashboardPage();
  assert.match(html, /DAILY QUEST/);
  assert.match(html, /WEEKLY XP LEAGUE/);
  assert.match(html, /Local demonstration only/);
  assert.match(html, /PRACTICE HEARTS/);
  assert.match(html, /Achievements/);
  store.resetProgress();
});

test('Stage F awards lesson-check and assessment XP once per check or assessment scope', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  const check = { courseId: 'black-scholes', lessonId: 'bs-formula-greeks', correct: true, checkIndex: 1, at: new Date().toISOString() };
  store.recordLessonCheck(check);
  const afterCheck = store.get().gamification.totalXP;
  store.recordLessonCheck(check);
  assert.equal(store.get().gamification.totalXP, afterCheck);
  const exam = { scope: 'course:black-scholes', score: 4, total: 5, date: new Date().toISOString() };
  store.recordExamAttempt(exam);
  const afterPass = store.get().gamification.totalXP;
  assert.equal(afterPass, afterCheck + 30);
  store.recordExamAttempt(exam);
  assert.equal(store.get().gamification.totalXP, afterPass);
  assert.ok(store.getWeeklyXP() >= 34);
  store.resetProgress();
});

import { interactiveExercises } from '../src/data/interactive-exercises.js';
import { renderInteractiveExercise, validateInteractiveExercise } from '../src/core/lesson-engine.js';

test('Stage G includes reusable exercises for all requested non-coding interaction types', () => {
  const types = new Set(Object.values(interactiveExercises).flat().map(item => item.type));
  for (const type of ['numeric','formula','truefalse','matching','ordering','short-answer']) assert.ok(types.has(type), `Missing ${type} exercise`);
  assert.ok(Object.values(interactiveExercises).flat().every(item => item.id && item.prompt && item.explanation));
});

test('Stage G renders interactive exercise markup without replacing legacy checks', () => {
  const exercise = interactiveExercises['partial-derivatives'][0];
  const html = renderInteractiveExercise(exercise, 'multivariable-calculus', 'partial-derivatives', 0);
  assert.match(html, /INTERACTIVE EXERCISE · NUMERIC/);
  assert.match(html, /submit-interactive-exercise/);
  assert.match(html, /exercise-answer-partial-numeric-1/);
});

test('Stage G numerical validator accepts tolerance and scientific notation', () => {
  globalThis.CSS = { escape: value => value };
  const exercise = interactiveExercises['partial-derivatives'][0];
  const root = { querySelector: () => ({ value: '1.2e1' }) };
  assert.equal(validateInteractiveExercise(exercise, root).correct, true);
  const wrongRoot = { querySelector: () => ({ value: '12.01' }) };
  assert.equal(validateInteractiveExercise(exercise, wrongRoot).correct, false);
});

test('Stage G exercises appear inside the existing university lesson reader', async () => {
  const { lessonPage } = await import('../src/pages/course.js');
  const html = lessonPage('multivariable-calculus', 'partial-derivatives');
  assert.match(html, /Numerical sensitivity/);
  assert.match(html, /Complete the derivative/);
  assert.match(html, /EXECUTABLE PYTHON CHALLENGE/);
});
