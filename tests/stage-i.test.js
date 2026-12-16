import test from 'node:test';
import assert from 'node:assert/strict';
import { getCourse } from '../src/data/curriculum.js';
import {
  STUDY_PLAN_CONFIG,
  generateStudyPlan,
  getStudyPlanStats,
  getStudyPlanTaskStatus,
  getStudyPlanTaskViews,
  validateStudyPlanInput
} from '../src/core/study-planner.js';
import { localDateKey } from '../src/core/learning-progression.js';

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

globalThis.localStorage = new MemoryStorage();
const { store } = await import('../src/core/store.js');
const { studyPlanPage } = await import('../src/pages/study-plan.js');
const { dashboardPage } = await import('../src/pages/dashboard.js');

const course = getCourse('black-scholes');
const [lessonOne, lessonTwo] = course.lessons;
const today = '2026-12-16';
const targetDate = '2027-01-15';
const baseInput = {
  courseId: course.id,
  targetDate,
  weeklyHours: 3,
  sessionMinutes: 60,
  studyDays: [1, 3, 5]
};

function reset() {
  store.resetProgress();
  globalThis.localStorage = new MemoryStorage();
}

test('Stage I planner policy defines bounded weekly capacity and session lengths', () => {
  assert.equal(STUDY_PLAN_CONFIG.minimumWeeklyHours, 1);
  assert.equal(STUDY_PLAN_CONFIG.maximumWeeklyHours, 25);
  assert.deepEqual(STUDY_PLAN_CONFIG.allowedSessionMinutes, [30, 45, 60, 90]);
  assert.equal(STUDY_PLAN_CONFIG.defaultTargetDays, 28);
});

test('study plan input validation rejects invalid course, date, capacity, duration, and empty days', () => {
  const invalid = validateStudyPlanInput({ courseId: 'not-a-course', targetDate: '2020-01-01', weeklyHours: 40, sessionMinutes: 12, studyDays: [] }, today);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.length >= 5);
  assert.equal(validateStudyPlanInput(baseInput, today).valid, true);
});

test('study plan schedules course lessons only on preferred study days and in curriculum order', () => {
  const result = generateStudyPlan({ completedLessons: [], reviewSchedule: {} }, baseInput, { today, now: new Date('2026-12-16T08:00:00') });
  assert.equal(result.valid, true);
  const lessonTasks = result.plan.tasks.filter(task => task.type === 'lesson');
  assert.ok(lessonTasks.length > 1);
  assert.equal(result.plan.tasks[0].date, today, 'the first partial week should use the next selected day, not wait for next Monday');
  assert.deepEqual(lessonTasks.slice(0, 2).map(task => task.lessonId), [lessonOne.id, lessonTwo.id]);
  for (const task of result.plan.tasks) assert.ok([1, 3, 5].includes(new Date(`${task.date}T12:00:00`).getDay()));
  assert.equal(result.plan.startDate, today);
});

test('a one-session weekly budget still schedules on the next selected weekday in the current partial week', () => {
  const result = generateStudyPlan({ completedLessons: [], reviewSchedule: {} }, { ...baseInput, weeklyHours: 1, sessionMinutes: 60 }, { today, now: new Date('2026-12-16T08:00:00') });
  assert.equal(result.valid, true);
  assert.equal(result.plan.tasks[0].date, today);
  assert.equal(result.plan.tasks.filter(task => task.weekNumber === 1).length, 1, 'the partial first week gets one session');
  assert.ok(result.plan.summary.plannedSessions > 1, 'the weekly budget repeats across the full target window');
});

test('due and overdue spaced reviews are scheduled before new course lessons', () => {
  const state = {
    completedLessons: [],
    reviewSchedule: {
      [`${course.id}:${lessonOne.id}`]: {
        courseId: course.id, lessonId: lessonOne.id,
        lastReviewDate: '2026-12-10', nextReviewDate: '2026-12-15',
        currentReviewInterval: 1, successfulReviews: 0, latestPerformance: 55, masteryLevel: 'Beginning'
      }
    }
  };
  const result = generateStudyPlan(state, baseInput, { today, now: new Date('2026-12-16T08:00:00') });
  assert.equal(result.valid, true);
  assert.equal(result.plan.tasks[0].type, 'review');
  assert.equal(result.plan.tasks[0].dueDate, '2026-12-15');
  assert.equal(result.plan.tasks[0].date, today);
  assert.equal(result.plan.tasks[1].type, 'lesson');
});

test('future spaced reviews are not scheduled before their due date', () => {
  const state = {
    completedLessons: [],
    reviewSchedule: {
      [`${course.id}:${lessonOne.id}`]: {
        courseId: course.id, lessonId: lessonOne.id,
        lastReviewDate: today, nextReviewDate: '2026-12-21',
        currentReviewInterval: 3, successfulReviews: 2, latestPerformance: 90, masteryLevel: 'Proficient'
      }
    }
  };
  const result = generateStudyPlan(state, baseInput, { today, now: new Date('2026-12-16T08:00:00') });
  const review = result.plan.tasks.find(task => task.type === 'review');
  assert.ok(review);
  assert.ok(review.date >= '2026-12-21');
});

test('completed lessons are omitted from new lesson tasks and locked later lessons remain guarded', () => {
  const state = { completedLessons: [`${course.id}:${lessonOne.id}`], reviewSchedule: {} };
  const result = generateStudyPlan(state, baseInput, { today, now: new Date('2026-12-16T08:00:00') });
  const lessonTasks = result.plan.tasks.filter(task => task.type === 'lesson');
  assert.equal(lessonTasks.some(task => task.lessonId === lessonOne.id), false);
  assert.equal(lessonTasks[0].lessonId, lessonTwo.id);
  assert.equal(getStudyPlanTaskStatus({ completedLessons: [] }, lessonTasks[0], today), 'locked');
  assert.equal(getStudyPlanTaskStatus(state, lessonTasks[0], today), 'today');
});

test('lesson and review task states update only from real saved completion evidence', () => {
  const generated = generateStudyPlan({ completedLessons: [], reviewSchedule: {} }, baseInput, { today, now: new Date('2026-12-16T08:00:00') }).plan;
  const lessonTask = generated.tasks.find(task => task.type === 'lesson');
  assert.equal(getStudyPlanTaskStatus({ completedLessons: [] }, lessonTask, lessonTask.date), 'today');
  assert.equal(getStudyPlanTaskStatus({ completedLessons: [`${course.id}:${lessonTask.lessonId}`] }, lessonTask, lessonTask.date), 'completed');

  const reviewState = { completedLessons: [], reviewSchedule: { [`${course.id}:${lessonOne.id}`]: { lastReviewDate: '2026-12-10' } } };
  const reviewTask = {
    id: 'review-test', type: 'review', courseId: course.id, lessonId: lessonOne.id,
    date: '2026-12-16', dueDate: '2026-12-15'
  };
  assert.equal(getStudyPlanTaskStatus(reviewState, reviewTask, today), 'today');
  reviewState.reviewSchedule[`${course.id}:${lessonOne.id}`].lastReviewDate = '2026-12-16';
  assert.equal(getStudyPlanTaskStatus(reviewState, reviewTask, today), 'completed');
});

test('locked prerequisites remain the next action instead of making the plan look complete', () => {
  const plan = { tasks: [{ id: 'locked', type: 'lesson', courseId: course.id, lessonId: lessonTwo.id, date: today }] };
  const stats = getStudyPlanStats({ completedLessons: [], reviewSchedule: {} }, plan, today);
  assert.equal(stats.nextTask.status, 'locked');
  assert.equal(stats.locked, 1);
});

test('a target date with no preferred study day keeps the goal active and reports unscheduled work', () => {
  const result = generateStudyPlan({ completedLessons: [], reviewSchedule: {} }, { ...baseInput, targetDate: today, studyDays: [1] }, { today, now: new Date('2026-12-16T08:00:00') });
  assert.equal(result.valid, true);
  assert.equal(result.plan.tasks.length, 0);
  assert.equal(result.plan.status, 'active');
  assert.ok(result.plan.summary.unscheduledLessons > 0);
});

test('study plan statistics summarize completed, overdue, today, upcoming, and locked tasks', () => {
  const plan = {
    tasks: [
      { id: 'a', type: 'lesson', courseId: course.id, lessonId: lessonOne.id, date: '2026-12-15' },
      { id: 'b', type: 'lesson', courseId: course.id, lessonId: lessonTwo.id, date: '2026-12-16' },
      { id: 'c', type: 'lesson', courseId: course.id, lessonId: course.lessons[2].id, date: '2026-12-17' }
    ]
  };
  const state = { completedLessons: [`${course.id}:${lessonOne.id}`], reviewSchedule: {} };
  const stats = getStudyPlanStats(state, plan, today);
  assert.equal(stats.total, 3);
  assert.equal(stats.completed, 1);
  assert.equal(stats.dueToday, 1);
  assert.equal(stats.upcoming, 0);
  assert.equal(stats.locked, 1);
  assert.equal(stats.percent, 33);
});

test('store persists study plan settings and archives replaced plans without touching learning history', () => {
  reset();
  store.completeLesson(course.id, lessonOne.id);
  store.recordLessonCheck({ courseId: course.id, lessonId: lessonOne.id, correct: true, at: `${today}T10:00:00` });
  const result = generateStudyPlan(store.get(), baseInput, { today, now: new Date('2026-12-16T08:00:00') });
  assert.equal(store.saveStudyPlan(result.plan), true);
  assert.equal(store.get().studyPlan.courseId, course.id);
  assert.equal(store.get().completedLessons.length, 1);
  const second = generateStudyPlan(store.get(), { ...baseInput, targetDate: '2027-01-30' }, { today, now: new Date('2026-12-16T08:01:00') });
  store.saveStudyPlan(second.plan);
  assert.equal(store.get().studyPlanHistory.length, 1);
  assert.equal(store.get().studyPlanHistory[0].courseId, course.id);
  const persisted = JSON.parse(localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(persisted.studyPlan.targetDate, '2027-01-30');
  assert.equal(persisted.completedLessons.length, 1);
  store.setStudyPlanStatus('paused');
  assert.equal(store.get().studyPlan.status, 'paused');
  store.setStudyPlanStatus('active');
  assert.equal(store.get().studyPlan.status, 'active');
});

test('saved study plan and bounded history restore after a fresh store load', async () => {
  reset();
  const plan = generateStudyPlan(store.get(), baseInput, { today, now: new Date('2026-12-16T08:00:00') }).plan;
  store.saveStudyPlan(plan);
  const replacement = generateStudyPlan(store.get(), { ...baseInput, targetDate: '2027-01-30' }, { today, now: new Date('2026-12-16T08:01:00') }).plan;
  store.saveStudyPlan(replacement);
  const restoredModule = await import(`../src/core/store.js?stage-i-reload-${Date.now()}`);
  assert.equal(restoredModule.store.get().studyPlan.id, replacement.id);
  assert.equal(restoredModule.store.get().studyPlanHistory.length, 1);
  assert.equal(restoredModule.store.get().studyPlanHistory[0].targetDate, targetDate);
});

test('explicit learning progress reset also clears the active plan and its history', () => {
  reset();
  const plan = generateStudyPlan(store.get(), baseInput, { today, now: new Date('2026-12-16T08:00:00') }).plan;
  store.saveStudyPlan(plan);
  store.saveStudyPlan(generateStudyPlan(store.get(), { ...baseInput, targetDate: '2027-01-30' }, { today, now: new Date('2026-12-16T08:01:00') }).plan);
  assert.ok(store.get().studyPlan);
  assert.equal(store.get().studyPlanHistory.length, 1);
  store.resetProgress();
  assert.equal(store.get().studyPlan, null);
  assert.deepEqual(store.get().studyPlanHistory, []);
});

test('Stage G-shaped and Stage H-shaped saved data receive Stage I defaults without losing records', async () => {
  const seed = {
    profile: { name: 'Existing learner', careerGoal: 'Quantitative Developer' },
    completedLessons: [`${course.id}:${lessonOne.id}`],
    gamification: { totalXP: 640, hearts: 4, achievements: ['first-lesson'] },
    lessonChecks: [{ courseId: course.id, lessonId: lessonOne.id, correct: true }],
    examAttempts: [{ scope: `course:${course.id}`, score: 4, total: 5 }]
  };
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  const module = await import(`../src/core/store.js?stage-i-migration-${Date.now()}`);
  const migrated = module.store.get();
  assert.equal(migrated.studyPlan, null);
  assert.deepEqual(migrated.studyPlanHistory, []);
  assert.deepEqual(migrated.completedLessons, seed.completedLessons);
  assert.equal(migrated.gamification.totalXP, 640);
  assert.equal(migrated.gamification.hearts, 4);
  assert.deepEqual(migrated.gamification.achievements, ['first-lesson']);
  assert.equal(migrated.examAttempts.length, 1);
  assert.equal(migrated.lessonChecks.length, 1);
});

test('malformed saved planner data is discarded safely without losing existing learner progress', async () => {
  const seed = {
    completedLessons: [`${course.id}:${lessonOne.id}`],
    gamification: { totalXP: 275, hearts: 3 },
    studyPlan: { courseId: course.id, startDate: today, targetDate, status: 'active', tasks: [null] }
  };
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  const module = await import(`../src/core/store.js?stage-i-invalid-plan-${Date.now()}`);
  const migrated = module.store.get();
  assert.equal(migrated.studyPlan, null);
  assert.deepEqual(migrated.completedLessons, seed.completedLessons);
  assert.equal(migrated.gamification.totalXP, 275);
  assert.equal(migrated.gamification.hearts, 3);
});

test('study planner page and dashboard expose the saved plan entry points', () => {
  reset();
  const empty = studyPlanPage();
  assert.match(empty, /Turn your goal into a schedule/);
  assert.match(empty, /study-plan-form/);
  const plan = generateStudyPlan(store.get(), baseInput, { today, now: new Date('2026-12-16T08:00:00') }).plan;
  store.saveStudyPlan(plan);
  const page = studyPlanPage(today);
  assert.match(page, /Your study calendar/);
  assert.match(page, /WEEKLY CALENDAR/);
  assert.match(page, /Regenerate study plan/);
  assert.match(dashboardPage(), /YOUR STUDY PLAN/);
});

// Keep an explicit sanity check that the date convention is local rather than UTC-only.
test('planner accepts the app local-date key convention', () => {
  assert.match(localDateKey(new Date('2026-12-16T12:00:00')), /^2026-12-16$/);
});
