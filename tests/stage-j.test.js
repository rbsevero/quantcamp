import test from 'node:test';
import assert from 'node:assert/strict';
import { courseCatalog, getCourse } from '../src/data/curriculum.js';

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

globalThis.localStorage = new MemoryStorage();
const { store } = await import('../src/core/store.js');
const { buildAdaptivePracticeSession, buildExamReadiness, adaptivePracticeStats, ADAPTIVE_PRACTICE_CONFIG } = await import('../src/core/adaptive-practice.js');
const { assessmentPoolForScope, examsPage } = await import('../src/pages/exams.js');
const { practiceBank, practicePage } = await import('../src/pages/practice.js');
const { dashboardPage } = await import('../src/pages/dashboard.js');
const { localDateKey } = await import('../src/core/learning-progression.js');

const curriculumPool = assessmentPoolForScope('all', false).filter(question => question.type === 'mcq' && question.courseId && question.lessonId);
const starterPool = practiceBank.map(question => {
  const course = getCourse(question.courseId);
  const lesson = course?.lessons.find(item => item.id === question.lessonId);
  if (!course || !lesson) return null;
  return {
    id: `starter:${question.id}`, type: 'mcq', topic: question.topic,
    q: question.q, opts: question.choices, a: question.answer, why: question.explain,
    courseId: course.id, courseTitle: course.title, lessonId: lesson.id,
    lessonTitle: lesson.title, difficulty: question.level
  };
}).filter(Boolean);
const pool = [...curriculumPool, ...starterPool];

function freshState(overrides = {}) {
  return {
    profile: { level: 'Beginner', careerGoal: 'Quantitative Analyst' },
    completedLessons: [], practiceAttempts: [], lessonChecks: [],
    interactiveExerciseAttempts: [], codingAttempts: [], examAttempts: [],
    reviewSchedule: {}, lessonMastery: {}, startedCourses: [],
    adaptivePracticeSessions: [], activeAdaptivePracticeSession: null,
    gamification: { totalXP: 0, dailyXP: {}, hearts: 5, maxHearts: 5, heartsEnabled: true },
    ...overrides
  };
}

function attemptFor(question, correct, at = '2026-12-15T08:00:00.000Z') {
  return { questionId: question.id, courseId: question.courseId, lessonId: question.lessonId, topic: question.topic, subject: 'Quantitative Finance', correct, at };
}

function weakEvidence(question, count = 5) {
  return Array.from({ length: count }, (_, index) => attemptFor(question, false, `2026-12-${String(10 + index).padStart(2, '0')}T08:00:00.000Z`));
}

test('Stage J policy centralizes session size, difficulty bands, and readiness weights', () => {
  assert.equal(ADAPTIVE_PRACTICE_CONFIG.defaultQuestionCount, 5);
  assert.equal(ADAPTIVE_PRACTICE_CONFIG.minimumQuestionCount, 3);
  assert.equal(ADAPTIVE_PRACTICE_CONFIG.maximumQuestionCount, 15);
  assert.equal(ADAPTIVE_PRACTICE_CONFIG.readiness.scoreWeight + ADAPTIVE_PRACTICE_CONFIG.readiness.coverageWeight, 1);
  assert.deepEqual(ADAPTIVE_PRACTICE_CONFIG.masteryBands.map(item => item.label), ['Beginning', 'Developing', 'Proficient or Mastered']);
});

test('adaptive question pool uses real lesson-linked checks and validates their course references', () => {
  assert.ok(curriculumPool.length > 300);
  assert.ok(starterPool.length > 0);
  assert.equal(new Set(pool.map(question => question.id)).size, pool.length);
  for (const question of pool) {
    const course = getCourse(question.courseId);
    assert.ok(course?.lessons.some(lesson => lesson.id === question.lessonId), `${question.id} must link to a published lesson`);
    assert.ok(Array.isArray(question.opts) && question.opts.length >= 2);
  }
});

test('adaptive session respects requested count and includes only unlocked lesson questions', () => {
  const state = freshState();
  const result = buildAdaptivePracticeSession(state, pool, { count: 5, now: new Date('2026-12-16T08:00:00.000Z'), random: () => 0.5 });
  assert.equal(result.valid, true);
  assert.equal(result.session.questionIds.length, 5);
  assert.equal(new Set(result.session.questionIds).size, 5);
  for (const question of result.questions) {
    const course = getCourse(question.courseId);
    assert.equal(course.lessons[0].id, question.lessonId, 'without completion evidence, the first lesson is the only unlocked lesson in its course');
  }
  assert.ok(result.session.questionMeta.every(item => item.reason && item.targetDifficulty));
});

test('adaptive session rejects requests when the filtered lesson pool is empty', () => {
  const state = freshState();
  const result = buildAdaptivePracticeSession(state, pool, { count: 5, courseId: 'not-a-course' });
  assert.equal(result.valid, false);
  assert.match(result.reason, /No unlocked lesson-linked questions/);
});

test('adaptive session prioritizes a lesson with repeated weak performance', () => {
  const target = pool.find(question => question.courseId === 'calculus-one-two' && question.lessonId === 'limits-continuity');
  assert.ok(target);
  const state = freshState({ practiceAttempts: weakEvidence(target, 5) });
  const result = buildAdaptivePracticeSession(state, pool, { count: 3, now: new Date('2026-12-16T08:00:00.000Z'), random: () => 0.25 });
  assert.equal(result.valid, true);
  assert.equal(result.session.questionIds[0], target.id);
  assert.equal(result.session.questionMeta[0].weak, true);
  assert.match(result.session.questionMeta[0].reason, /rolling performance is/);
});

test('adaptive session prioritizes a due spaced-repetition review', () => {
  const target = pool.find(question => question.courseId === 'calculus-one-two' && question.lessonId === 'limits-continuity');
  const state = freshState({
    completedLessons: [`${target.courseId}:${target.lessonId}`],
    reviewSchedule: {
      [`${target.courseId}:${target.lessonId}`]: {
        courseId: target.courseId, lessonId: target.lessonId,
        lastReviewDate: '2026-12-14', nextReviewDate: localDateKey(),
        successfulReviews: 1, currentReviewInterval: 3, latestPerformance: 75
      }
    }
  });
  const result = buildAdaptivePracticeSession(state, pool, { count: 3, today: localDateKey(), random: () => 0.5 });
  assert.equal(result.valid, true);
  assert.equal(result.session.questionIds[0], target.id);
  assert.equal(result.session.questionMeta[0].review, true);
  assert.match(result.session.questionMeta[0].reason, /spaced-repetition review is due/);
});

test('mastery evidence adjusts the target difficulty for the same curriculum question', () => {
  const target = pool.find(question => question.courseId === 'multivariable-calculus' && question.lessonId === 'partial-derivatives');
  assert.ok(target);
  const noEvidence = buildAdaptivePracticeSession(freshState(), [target], { count: 3, random: () => 0.4 });
  const weak = buildAdaptivePracticeSession(freshState({ practiceAttempts: weakEvidence(target, 5) }), [target], { count: 3, random: () => 0.4 });
  const strongAttempts = Array.from({ length: 9 }, (_, index) => attemptFor(target, true, `2026-12-${String(1 + index).padStart(2, '0')}T08:00:00.000Z`));
  const strong = buildAdaptivePracticeSession(freshState({ practiceAttempts: strongAttempts }), [target], { count: 3, random: () => 0.4 });
  assert.notEqual(noEvidence.session.questionMeta[0].targetDifficulty, weak.session.questionMeta[0].targetDifficulty);
  assert.equal(strong.session.questionMeta[0].targetDifficulty, 'Advanced');
});

test('exam readiness starts as not assessed and requires repeated strong mapped assessments', () => {
  const state = freshState();
  assert.equal(buildExamReadiness(state, pool).status, 'Not assessed');
  const questions = pool.slice(0, 5);
  const makeAttempt = (date, score) => ({
    scope: 'all', scopeLabel: 'Cumulative curriculum', date,
    score, total: 5,
    responses: questions.map(question => ({
      questionId: question.id, courseId: question.courseId, courseTitle: question.courseTitle,
      lessonId: question.lessonId, lessonTitle: question.lessonTitle, topic: question.topic,
      score: score === 5 ? 1 : 0.8
    }))
  });
  state.examAttempts.push(makeAttempt('2026-12-14T08:00:00.000Z', 5));
  assert.notEqual(buildExamReadiness(state, pool).status, 'Exam ready', 'one high score is not enough');
  state.examAttempts.push(makeAttempt('2026-12-15T08:00:00.000Z', 5));
  const readiness = buildExamReadiness(state, pool);
  assert.equal(readiness.status, 'Exam ready');
  assert.equal(readiness.readinessScore, 100);
  assert.equal(readiness.attempts, 2);
  assert.equal(readiness.distinctLessons, 5);
});

test('exam readiness falls when the latest mapped assessment performance declines', () => {
  const questions = pool.slice(0, 5);
  const response = (question, score) => ({ questionId: question.id, courseId: question.courseId, lessonId: question.lessonId, lessonTitle: question.lessonTitle, courseTitle: question.courseTitle, topic: question.topic, score });
  const state = freshState({ examAttempts: [
    { scope: 'all', date: '2026-12-14T08:00:00.000Z', score: 5, total: 5, responses: questions.map(q => response(q, 1)) },
    { scope: 'all', date: '2026-12-15T08:00:00.000Z', score: 2, total: 5, responses: questions.map(q => response(q, 0.4)) }
  ] });
  const readiness = buildExamReadiness(state, pool);
  assert.notEqual(readiness.status, 'Exam ready');
  assert.equal(readiness.latestScore, 40);
  assert.ok(readiness.weakTopics.length > 0);
  assert.ok(readiness.recommendation.length > 0);
});

test('general mock exam history without lesson diagnostics does not inflate mapped readiness', () => {
  const state = freshState({ examAttempts: [{ scope: 'general', date: new Date().toISOString(), score: 10, total: 10, responses: [{ questionId: 'mc-prob-01', score: 1 }] }] });
  assert.equal(buildExamReadiness(state, pool).status, 'Not assessed');
});

test('adaptive practice stats summarize completed sessions only', () => {
  const state = freshState({ adaptivePracticeSessions: [
    { id: 'done', status: 'completed', answered: 5, correct: 4 },
    { id: 'abandoned', status: 'abandoned', answered: 2, correct: 1 }
  ], activeAdaptivePracticeSession: { id: 'active', status: 'active' } });
  const stats = adaptivePracticeStats(state);
  assert.equal(stats.sessionsCompleted, 1);
  assert.equal(stats.questionsAnswered, 5);
  assert.equal(stats.accuracy, 80);
  assert.equal(stats.activeSession.id, 'active');
});

test('adaptive session state validates ordering and persists resume progress', async () => {
  store.resetProgress();
  const session = {
    id: 'stage-j-session-test', mode: 'adaptive', source: 'curriculum-knowledge-checks',
    questionIds: ['q-one', 'q-two', 'q-three'], questionMeta: [], plannedCount: 3,
    createdAt: '2026-12-16T08:00:00.000Z'
  };
  const started = store.startAdaptivePracticeSession(session);
  assert.equal(started.currentIndex, 0);
  const wrongOrder = store.recordAdaptivePracticeResponse('q-two', true, '2026-12-16T08:01:00.000Z');
  assert.equal(wrongOrder.success, false);
  const first = store.recordAdaptivePracticeResponse('q-one', false, '2026-12-16T08:02:00.000Z');
  assert.equal(first.success, true);
  assert.equal(first.completed, false);
  const reloaded = await import(`../src/core/store.js?stage-j-resume-${Date.now()}`);
  assert.equal(reloaded.store.get().activeAdaptivePracticeSession.currentIndex, 1);
  assert.deepEqual(reloaded.store.get().activeAdaptivePracticeSession.questionIds, session.questionIds);
  reloaded.store.recordAdaptivePracticeResponse('q-two', true, '2026-12-16T08:03:00.000Z');
  const complete = reloaded.store.recordAdaptivePracticeResponse('q-three', true, '2026-12-16T08:04:00.000Z');
  assert.equal(complete.completed, true);
  assert.equal(complete.correct, 2);
  assert.equal(complete.score, 66.7);
  assert.equal(reloaded.store.get().activeAdaptivePracticeSession, null);
  assert.equal(reloaded.store.get().adaptivePracticeSessions.at(-1).status, 'completed');
});

test('adaptive session history is bounded and abandoning a session is recorded', () => {
  store.resetProgress();
  store.startAdaptivePracticeSession({ id: 'abandon-me', questionIds: ['one', 'two'], plannedCount: 2 });
  assert.equal(store.abandonAdaptivePracticeSession(), true);
  assert.equal(store.get().activeAdaptivePracticeSession, null);
  assert.equal(store.get().adaptivePracticeSessions.at(-1).status, 'abandoned');
  for (let index = 0; index < 55; index++) {
    store.startAdaptivePracticeSession({ id: `session-${index}`, questionIds: ['one'], plannedCount: 1 });
    store.recordAdaptivePracticeResponse('one', true);
  }
  assert.equal(store.get().adaptivePracticeSessions.length, 50);
});

test('exam readiness uses assessment dates rather than storage insertion order', () => {
  const mappedResponse = { courseId: pool[0].courseId, lessonId: pool[0].lessonId, score: 1 };
  const state = freshState({ examAttempts: [
    { scope: 'all', date: '2026-12-15T08:00:00.000Z', score: 0.9, total: 1, responses: [mappedResponse] },
    { scope: 'all', date: '2026-12-10T08:00:00.000Z', score: 0.4, total: 1, responses: [mappedResponse] }
  ] });
  const readiness = buildExamReadiness(state, pool);
  assert.equal(readiness.latestScore, 90);
  assert.equal(readiness.averageScore, 65);
});

test('starting a replacement adaptive session bounds history and invalid starts do not abandon the active session', () => {
  store.resetProgress();
  store.startAdaptivePracticeSession({ id: 'active-before-replace', questionIds: ['one'] });
  const invalid = store.startAdaptivePracticeSession({ id: 'invalid-empty', questionIds: [' ', ''] });
  assert.equal(invalid, false);
  assert.equal(store.get().activeAdaptivePracticeSession.id, 'active-before-replace');
  store.get().adaptivePracticeSessions = Array.from({ length: 50 }, (_, index) => ({ id: `history-${index}`, status: 'completed' }));
  store.startAdaptivePracticeSession({ id: 'replacement', questionIds: ['two'] });
  assert.equal(store.get().adaptivePracticeSessions.length, 50);
  assert.equal(store.get().adaptivePracticeSessions.at(-1).id, 'active-before-replace');
  assert.equal(store.get().adaptivePracticeSessions.at(-1).status, 'abandoned');
});

test('legacy Stage I storage gets Stage J defaults without losing earlier learning data', async () => {
  const legacy = {
    profile: { name: 'Legacy learner' }, completedLessons: ['mathematical-foundations:functions-notation'],
    practiceAttempts: [{ questionId: 'p1', correct: true }],
    gamification: { totalXP: 125, achievements: ['first-lesson'], hearts: 4 }
  };
  globalThis.localStorage.setItem('quantcamp.phase1.v1', JSON.stringify(legacy));
  const migrated = await import(`../src/core/store.js?stage-j-migration-${Date.now()}`);
  const state = migrated.store.get();
  assert.deepEqual(state.adaptivePracticeSessions, []);
  assert.equal(state.activeAdaptivePracticeSession, null);
  assert.equal(state.gamification.totalXP, 125);
  assert.deepEqual(state.gamification.achievements, ['first-lesson']);
  assert.deepEqual(state.completedLessons, legacy.completedLessons);
  assert.deepEqual(state.practiceAttempts, legacy.practiceAttempts);
});

test('practice lab, dashboard, and exam page expose the Stage J adaptive features', () => {
  store.resetProgress();
  const practiceMarkup = practicePage();
  const dashboardMarkup = dashboardPage();
  const examMarkup = examsPage(store.get());
  assert.match(practiceMarkup, /Start adaptive session/);
  assert.match(practiceMarkup, /adaptive-practice-host/);
  assert.match(dashboardMarkup, /Exam readiness/);
  assert.match(examMarkup, /EXAM READINESS/);
  assert.match(examMarkup, /Not assessed/);
});

test('original practice bank remains available with its existing manual practice controls', () => {
  assert.equal(practiceBank.length, 8);
  const html = practicePage();
  assert.match(html, /Generate a question/);
  assert.match(html, /Review mistakes/);
  assert.match(html, /Review mistakes/);
});
