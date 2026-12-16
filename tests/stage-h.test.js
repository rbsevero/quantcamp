import test from 'node:test';
import assert from 'node:assert/strict';
import { courseCatalog, getCourse } from '../src/data/curriculum.js';
import {
  LEARNING_CONFIG,
  addLocalDays,
  buildLearningRecommendations,
  getCheckpointStatus,
  getLessonMastery,
  getMasterySummary,
  getReviewQueue,
  identifyWeakAreas,
  isLessonUnlocked,
  localDateKey,
  masteryFromEvidence
} from '../src/core/learning-progression.js';

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

globalThis.localStorage = new MemoryStorage();
const { store } = await import('../src/core/store.js');
const { coursePage, lessonPage } = await import('../src/pages/course.js');
const { progressPage } = await import('../src/pages/progress.js');

const course = getCourse('mathematical-expectation');
const [lessonOne, lessonTwo, lessonThree] = course.lessons;
const lessonKey = (courseId = course.id, lessonId = lessonOne.id) => `${courseId}:${lessonId}`;
const check = (courseId, lessonId, correct, index = 0, at = new Date().toISOString()) => ({ courseId, lessonId, correct, checkIndex: index, at });
const evidence = (count, correctCount) => Array.from({ length: count }, (_, index) => ({
  source: 'knowledge check', score: index < correctCount ? 1 : 0, weight: 1,
  at: new Date(Date.now() + index * 1000).toISOString()
}));

function reset() {
  store.resetProgress();
  globalThis.localStorage = new MemoryStorage();
}

function addChecks(courseId, lessonId, outcomes) {
  outcomes.forEach((correct, index) => store.recordLessonCheck(check(courseId, lessonId, correct, index)));
}

test('Stage H policy defaults are centralized and configurable', () => {
  assert.equal(LEARNING_CONFIG.checkpoint.defaultPassingScore, 80);
  assert.deepEqual(LEARNING_CONFIG.spacedRepetition.intervalsDays, [1, 3, 7, 14, 30]);
  assert.equal(LEARNING_CONFIG.spacedRepetition.failedReviewIntervalDays, 1);
  assert.equal(LEARNING_CONFIG.mastery.rollingWindow, 12);
});

test('sequential progression unlocks only the first lesson by default', () => {
  reset();
  assert.equal(store.isLessonUnlocked(course.id, lessonOne.id), true);
  assert.equal(store.isLessonUnlocked(course.id, lessonTwo.id), false);
  assert.equal(store.isLessonUnlocked(course.id, lessonThree.id), false);
  assert.equal(isLessonUnlocked(course, [], lessonOne.id), true);
  assert.equal(isLessonUnlocked(course, [], lessonTwo.id), false);
});

test('completing a lesson unlocks the next while completed lessons remain accessible', () => {
  reset();
  const result = store.completeLesson(course.id, lessonOne.id);
  assert.equal(result.blocked, undefined);
  assert.equal(store.isLessonComplete(course.id, lessonOne.id), true);
  assert.equal(store.isLessonUnlocked(course.id, lessonOne.id), true);
  assert.equal(store.isLessonUnlocked(course.id, lessonTwo.id), true);
  assert.equal(store.isLessonUnlocked(course.id, lessonThree.id), false);
  store.completeLesson(course.id, lessonTwo.id);
  assert.equal(store.isLessonUnlocked(course.id, lessonThree.id), true);
});

test('locked lessons cannot be opened in the reader or launched from the course list', () => {
  reset();
  const lockedReader = lessonPage(course.id, lessonTwo.id);
  assert.match(lockedReader, /LESSON LOCKED/);
  assert.match(lockedReader, new RegExp(lessonOne.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  const overview = coursePage(course.id);
  assert.match(overview, /aria-disabled="true"/);
  assert.match(overview, /lesson-lock-reason/);
  assert.doesNotMatch(overview, new RegExp(`href="#/lesson/${course.id}/${lessonTwo.id}"`));
});

test('mastery bands use rolling, smoothed evidence rather than lesson completion', () => {
  const beginning = masteryFromEvidence(evidence(4, 0));
  const developing = masteryFromEvidence(evidence(10, 7));
  const proficient = masteryFromEvidence(evidence(10, 9));
  const mastered = masteryFromEvidence(evidence(12, 12));
  assert.equal(beginning.level, 'Beginning');
  assert.ok(beginning.score < 60);
  assert.equal(developing.level, 'Developing');
  assert.ok(developing.score >= 60 && developing.score < 80);
  assert.equal(proficient.level, 'Proficient');
  assert.ok(proficient.score >= 80 && proficient.score < 95);
  assert.equal(mastered.level, 'Mastered');
  assert.ok(mastered.score >= 95);
  assert.equal(mastered.attempts, 12);
});

test('opening or completing a lesson does not generate mastery evidence', () => {
  reset();
  assert.equal(getLessonMastery(store.get(), course.id, lessonOne.id).hasEvidence, false);
  store.completeLesson(course.id, lessonOne.id);
  const mastery = getLessonMastery(store.get(), course.id, lessonOne.id);
  assert.equal(mastery.hasEvidence, false);
  assert.equal(mastery.attempts, 0);
  assert.equal(mastery.score, null);
});

test('repeated assessment evidence updates mastery and persists evidence summaries', () => {
  reset();
  store.recordLessonCheck(check(course.id, lessonOne.id, false, 0));
  assert.equal(getLessonMastery(store.get(), course.id, lessonOne.id).level, 'Beginning');
  addChecks(course.id, lessonOne.id, Array(12).fill(true));
  const mastery = getLessonMastery(store.get(), course.id, lessonOne.id);
  assert.equal(mastery.level, 'Mastered');
  assert.equal(store.get().lessonMastery[lessonKey()].level, 'Mastered');
  assert.equal(store.get().lessonMastery[lessonKey()].attempts, 13);
});

test('checkpoint default, failures, passes, latest result, and per-course threshold updates work', () => {
  reset();
  assert.equal(store.getCheckpointPassingScore(), 80);
  assert.equal(store.getCheckpointPassingScore(course.id), 80);
  assert.equal(getCheckpointStatus(store.get(), course.id).status, 'Not attempted');
  store.recordExamAttempt({ scope: `course:${course.id}`, score: 7.96, total: 10, date: new Date().toISOString(), responses: [] });
  let status = getCheckpointStatus(store.get(), course.id, store.getCheckpointPassingScore(course.id));
  assert.equal(status.score, 79.6);
  assert.equal(status.status, 'Failed');
  assert.equal(status.attempts, 1);
  assert.equal(store.setCheckpointPassingScore(course.id, 70), true);
  status = getCheckpointStatus(store.get(), course.id, store.getCheckpointPassingScore(course.id));
  assert.equal(status.status, 'Passed');
  assert.equal(status.attempts, 1);
  assert.equal(store.setCheckpointPassingScore(course.id, 49), false);
  assert.equal(store.setCheckpointPassingScore(course.id, 101), false);
  store.recordExamAttempt({ scope: 'general', score: 0, total: 5, date: new Date(Date.now() + 500).toISOString(), responses: [] });
  assert.equal(store.get().gamification.xpClaims.includes('exam-pass:general'), false);
  store.recordExamAttempt({ scope: `course:${course.id}`, score: 6, total: 10, date: new Date(Date.now() + 1000).toISOString(), responses: [] });
  status = getCheckpointStatus(store.get(), course.id, store.getCheckpointPassingScore(course.id));
  assert.equal(status.score, 60);
  assert.equal(status.status, 'Failed');
  assert.equal(status.attempts, 2);
});

test('checkpoint threshold can be customized without erasing assessment history', () => {
  reset();
  store.recordExamAttempt({ scope: `course:${course.id}`, score: 8, total: 10, date: new Date().toISOString(), responses: [] });
  assert.equal(store.setCheckpointPassingScore(course.id, 90), true);
  const status = getCheckpointStatus(store.get(), course.id, store.getCheckpointPassingScore(course.id));
  assert.equal(status.status, 'Failed');
  assert.equal(status.attempts, 1);
  assert.equal(store.get().examAttempts.length, 1);
});

test('review schedules start from actual evidence using the local calendar convention', () => {
  reset();
  store.recordLessonCheck(check(course.id, lessonOne.id, true));
  const record = store.get().reviewSchedule[lessonKey()];
  assert.ok(record);
  assert.equal(record.lastReviewDate, localDateKey());
  assert.equal(record.nextReviewDate, addLocalDays(localDateKey(), 1));
  assert.equal(record.currentReviewInterval, 1);
  assert.equal(record.successfulReviews, 0);
});

test('successful reviews advance intervals from 1 to 3 days; failed reviews return to 1 day', () => {
  reset();
  store.recordLessonCheck(check(course.id, lessonOne.id, true, 0));
  assert.equal(store.startReview(course.id, lessonOne.id), true);
  store.recordLessonCheck(check(course.id, lessonOne.id, true, 1));
  let outcome = store.completeReview(course.id, lessonOne.id);
  assert.equal(outcome.success, true);
  assert.equal(outcome.passed, true);
  assert.equal(outcome.interval, 1);
  assert.equal(outcome.successfulReviews, 1);

  assert.equal(store.startReview(course.id, lessonOne.id), true);
  store.recordLessonCheck(check(course.id, lessonOne.id, true, 2));
  outcome = store.completeReview(course.id, lessonOne.id);
  assert.equal(outcome.interval, 3);
  assert.equal(outcome.successfulReviews, 2);

  assert.equal(store.startReview(course.id, lessonOne.id), true);
  store.recordLessonCheck(check(course.id, lessonOne.id, false, 3));
  outcome = store.completeReview(course.id, lessonOne.id);
  assert.equal(outcome.passed, false);
  assert.equal(outcome.interval, 1);
  assert.equal(outcome.successfulReviews, 0);
  assert.equal(store.get().reviewSchedule[lessonKey()].nextReviewDate, addLocalDays(localDateKey(), 1));
});

test('a review cannot be marked successful without new lesson-linked assessment evidence', () => {
  reset();
  store.recordLessonCheck(check(course.id, lessonOne.id, true));
  store.startReview(course.id, lessonOne.id);
  const outcome = store.completeReview(course.id, lessonOne.id);
  assert.equal(outcome.success, false);
  assert.match(outcome.reason, /at least one linked/);
  assert.ok(store.get().activeReviewSession);
});

test('review queue separates overdue, due-today, and future records accurately', () => {
  reset();
  const today = localDateKey();
  const yesterday = addLocalDays(today, -1);
  const tomorrow = addLocalDays(today, 1);
  const rvCourse = getCourse('random-variables');
  const bsCourse = getCourse('black-scholes');
  store.get().reviewSchedule = {
    overdue: { courseId: course.id, lessonId: lessonOne.id, nextReviewDate: yesterday },
    due: { courseId: rvCourse.id, lessonId: rvCourse.lessons[0].id, nextReviewDate: today },
    future: { courseId: bsCourse.id, lessonId: bsCourse.lessons[0].id, nextReviewDate: tomorrow }
  };
  const queue = getReviewQueue(store.get(), today);
  assert.equal(queue.overdue.length, 1);
  assert.equal(queue.dueToday.length, 1);
  assert.equal(queue.upcoming.length, 1);
  assert.equal(queue.dueCount, 2);
  assert.equal(queue.upcoming[0].nextReviewDate, tomorrow);
});

test('locked lesson reviews remain hidden until sequential progression unlocks the lesson', () => {
  reset();
  const key = lessonKey(course.id, lessonTwo.id);
  store.get().reviewSchedule[key] = { courseId: course.id, lessonId: lessonTwo.id, nextReviewDate: addLocalDays(localDateKey(), -1) };
  assert.equal(getReviewQueue(store.get()).dueCount, 0);
  assert.equal(store.startReview(course.id, lessonTwo.id), false);
  store.completeLesson(course.id, lessonOne.id);
  assert.equal(getReviewQueue(store.get()).overdue.length, 1);
  assert.equal(store.startReview(course.id, lessonTwo.id), true);
});

test('review evidence and schedules survive a store reload from localStorage', async () => {
  reset();
  store.recordLessonCheck(check(course.id, lessonOne.id, true));
  const reloaded = await import(`../src/core/store.js?stage-h-persist-${Date.now()}`);
  assert.equal(reloaded.store.get().reviewSchedule[lessonKey()].nextReviewDate, addLocalDays(localDateKey(), 1));
  assert.equal(reloaded.store.get().lessonMastery[lessonKey()].attempts, 1);
});

test('one incorrect answer is insufficient to classify a weak area; repeated poor evidence is', () => {
  reset();
  store.recordPracticeAttempt({ questionId: 'w1', courseId: 'random-variables', lessonId: 'moments-transformations', correct: false, at: new Date().toISOString() });
  assert.equal(identifyWeakAreas(store.get()).length, 0);
  for (let i = 0; i < 4; i++) store.recordPracticeAttempt({ questionId: `w${i + 2}`, courseId: 'random-variables', lessonId: 'moments-transformations', correct: false, at: new Date(Date.now() + i + 1).toISOString() });
  const weak = identifyWeakAreas(store.get());
  assert.equal(weak.length, 1);
  assert.equal(weak[0].lessonId, 'moments-transformations');
  assert.equal(weak[0].attempts, 5);
  assert.ok(weak[0].score < 70);
});

test('weak-area status clears when sustained new performance improves the rolling score', () => {
  reset();
  for (let i = 0; i < 4; i++) store.recordPracticeAttempt({ questionId: `bad-${i}`, courseId: 'random-variables', lessonId: 'moments-transformations', correct: false, at: new Date(Date.now() + i).toISOString() });
  assert.equal(identifyWeakAreas(store.get()).length, 1);
  for (let i = 0; i < 14; i++) store.recordPracticeAttempt({ questionId: `good-${i}`, courseId: 'random-variables', lessonId: 'moments-transformations', correct: true, at: new Date(Date.now() + 100 + i).toISOString() });
  assert.equal(identifyWeakAreas(store.get()).length, 0);
});

test('recommendations prioritize overdue reviews, then weak lessons, then next unlocked study', () => {
  reset();
  store.completeLesson(course.id, lessonOne.id);
  const randomCourse = getCourse('random-variables');
  const target = randomCourse.lessons[0];
  for (let i = 0; i < 4; i++) store.recordPracticeAttempt({ questionId: `weak-${i}`, courseId: randomCourse.id, lessonId: target.id, correct: false, at: new Date(Date.now() + i).toISOString() });
  const reviewKey = lessonKey(course.id, lessonOne.id);
  store.get().reviewSchedule[reviewKey] = {
    courseId: course.id, lessonId: lessonOne.id,
    lastReviewDate: addLocalDays(localDateKey(), -8), nextReviewDate: addLocalDays(localDateKey(), -1),
    currentReviewInterval: 1, successfulReviews: 0, latestPerformance: 0, masteryLevel: 'Beginning'
  };
  const recommendations = buildLearningRecommendations(store.get());
  assert.equal(recommendations[0].priority, 1);
  assert.equal(recommendations[0].type, 'review');
  assert.ok(recommendations.some(item => item.priority === 2 && item.type === 'weak-area'));
  assert.ok(recommendations.some(item => item.priority === 3 && item.type === 'next-lesson'));
  assert.ok(recommendations.every(item => item.href.startsWith('#/lesson/')));
});

test('recommendations use existing career and profile information for expansion', () => {
  reset();
  store.updateProfile({ careerGoal: 'Quantitative Developer', level: 'Intermediate' });
  const recommendations = buildLearningRecommendations(store.get());
  assert.ok(recommendations.some(item => item.type === 'career-expansion' && item.priority === 4));
});

test('mastery overview covers every available curriculum lesson without inventing evidence', () => {
  reset();
  const summary = getMasterySummary(store.get());
  const availableLessons = courseCatalog.filter(item => item.status === 'available').reduce((sum, item) => sum + item.lessons.length, 0);
  assert.equal(summary.total, availableLessons);
  assert.equal(summary.evidenceBacked, 0);
  assert.equal(summary.Beginning, availableLessons);
});

test('progress analytics page includes lesson mastery and adaptive review/weak-area summaries', () => {
  reset();
  const html = progressPage();
  assert.match(html, /Lesson mastery/);
  assert.match(html, /Mastered/);
  assert.match(html, /Proficient/);
  assert.match(html, /Developing/);
  assert.match(html, /Beginning/);
  assert.match(html, /REVIEWS DUE/);
  assert.match(html, /TOP AREAS TO REINFORCE/);
});

test('legacy Stage G storage is migrated with defaults while preserving existing learner data', async () => {
  const legacy = {
    profile: { name: 'Existing learner', careerGoal: 'Quantitative Analyst', skillRatings: { mathematics: 4 } },
    completedLessons: [`${course.id}:${lessonOne.id}`],
    startedCourses: [course.id],
    practiceAttempts: [{ questionId: 'old-practice', correct: true }],
    lessonChecks: [{ courseId: course.id, lessonId: lessonOne.id, correct: true, at: '2026-12-15T10:00:00.000Z' }],
    examAttempts: [{ scope: `course:${course.id}`, score: 4, total: 5 }],
    gamification: { totalXP: 275, dailyXP: { '2026-12-15': 20 }, hearts: 3, achievements: ['first-lesson'], xpClaims: ['old-claim'], xpLedger: [{ amount: 275, date: '2026-12-15T10:00:00.000Z' }], dailyGoal: 30 },
    bookmarks: ['black-scholes'], activity: ['2026-12-15']
  };
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(legacy) });
  const migratedModule = await import(`../src/core/store.js?stage-h-legacy-${Date.now()}`);
  const migrated = migratedModule.store.get();
  assert.equal(migrated.profile.name, 'Existing learner');
  assert.deepEqual(migrated.profile.skillRatings, { mathematics: 4 });
  assert.deepEqual(migrated.completedLessons, legacy.completedLessons);
  assert.deepEqual(migrated.startedCourses, [course.id]);
  assert.equal(migrated.practiceAttempts.length, 1);
  assert.equal(migrated.examAttempts.length, 1);
  assert.equal(migrated.gamification.totalXP, 275);
  assert.equal(migrated.gamification.hearts, 3);
  assert.deepEqual(migrated.gamification.achievements, ['first-lesson']);
  assert.deepEqual(migrated.bookmarks, ['black-scholes']);
  assert.deepEqual(migrated.activity, ['2026-12-15']);
  assert.equal(migrated.lessonMastery[lessonKey()].attempts, 1);
  assert.equal(migrated.lessonMastery[lessonKey()].hasEvidence, true);
  assert.equal(migrated.reviewSchedule[lessonKey()].nextReviewDate, addLocalDays(localDateKey(new Date('2026-12-15T10:00:00.000Z')), 1));
  assert.equal(migrated.checkpointConfig.defaultPassingScore, 80);
  assert.deepEqual(migrated.checkpointConfig.coursePassingScores, {});
  migratedModule.store.setCheckpointPassingScore(course.id, 85);
  const persisted = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(persisted.gamification.totalXP, 275);
  assert.deepEqual(persisted.completedLessons, legacy.completedLessons);
  assert.equal(persisted.lessonChecks.length, 1);
  assert.equal(persisted.checkpointConfig.coursePassingScores[course.id], 85);
});
