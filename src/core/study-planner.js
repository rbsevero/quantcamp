import { getCourse } from '../data/curriculum.js';
import { getReviewQueue, isLessonUnlocked, localDateKey } from './learning-progression.js';

/** Stage I planner policy. Date keys use the browser's local calendar (not UTC). */
export const STUDY_PLAN_CONFIG = Object.freeze({
  minimumWeeklyHours: 1,
  maximumWeeklyHours: 25,
  allowedSessionMinutes: Object.freeze([30, 45, 60, 90]),
  maximumSessionsPerStudyDay: 6,
  maximumTargetDays: 365,
  defaultTargetDays: 28,
  defaultSessionMinutes: 60,
  defaultStudyDays: Object.freeze([1, 3, 5]) // Monday, Wednesday, Friday
});

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return null;
  const [year, month, day] = String(value).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function addDays(dateKey, amount) {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  date.setDate(date.getDate() + amount);
  return localDateKey(date);
}

function compareDate(a, b) { return String(a).localeCompare(String(b)); }

function normalizeStudyDays(days) {
  return [...new Set((Array.isArray(days) ? days : []).map(Number).filter(day => Number.isInteger(day) && day >= 0 && day <= 6))];
}

export function validateStudyPlanInput(input = {}, today = localDateKey()) {
  const errors = [];
  const course = getCourse(input.courseId);
  if (!course || course.status !== 'available' || !course.lessons?.length) errors.push('Choose an available course with instructional lessons.');

  const targetDate = String(input.targetDate || '');
  const todayDate = parseDateKey(today);
  const target = parseDateKey(targetDate);
  if (!target) errors.push('Choose a valid target date.');
  else if (todayDate) {
    const days = Math.round((target.getTime() - todayDate.getTime()) / 86400000);
    if (days < 0) errors.push('The target date cannot be in the past.');
    if (days > STUDY_PLAN_CONFIG.maximumTargetDays) errors.push(`Choose a target within ${STUDY_PLAN_CONFIG.maximumTargetDays} days.`);
  }

  const weeklyHours = Number(input.weeklyHours);
  if (!Number.isInteger(weeklyHours) || weeklyHours < STUDY_PLAN_CONFIG.minimumWeeklyHours || weeklyHours > STUDY_PLAN_CONFIG.maximumWeeklyHours) {
    errors.push(`Weekly study time must be a whole number from ${STUDY_PLAN_CONFIG.minimumWeeklyHours} to ${STUDY_PLAN_CONFIG.maximumWeeklyHours} hours.`);
  }

  const sessionMinutes = Number(input.sessionMinutes);
  if (!STUDY_PLAN_CONFIG.allowedSessionMinutes.includes(sessionMinutes)) errors.push('Choose a supported session length.');

  const studyDays = normalizeStudyDays(input.studyDays);
  if (!studyDays.length) errors.push('Choose at least one preferred study day.');

  return { valid: errors.length === 0, errors, course, targetDate, weeklyHours, sessionMinutes, studyDays };
}

function weeklySessionQuotas(weeklyHours, sessionMinutes, studyDays) {
  const rawSessions = Math.max(1, Math.floor((weeklyHours * 60) / sessionMinutes));
  const totalSessions = Math.min(rawSessions, studyDays.length * STUDY_PLAN_CONFIG.maximumSessionsPerStudyDay);
  const base = Math.floor(totalSessions / studyDays.length);
  const remainder = totalSessions % studyDays.length;
  if (!studyDays.length || totalSessions === 0) return new Map();
  return new Map(studyDays.map((day, index) => [day, base + (index < remainder ? 1 : 0)]));
}

/**
 * Create a dated plan from one selected course and genuine Stage H review records.
 * Review tasks due on or before the target date are scheduled before new lessons.
 * Course lessons retain their curriculum order; later lessons can remain locked until
 * the learner completes the preceding lesson. No task marks learning complete by itself.
 */
export function generateStudyPlan(state, input, options = {}) {
  const today = options.today instanceof Date ? localDateKey(options.today) : String(options.today || localDateKey());
  const validation = validateStudyPlanInput(input, today);
  if (!validation.valid) return { valid: false, errors: validation.errors };

  const { course, targetDate, weeklyHours, sessionMinutes, studyDays } = validation;
  const completed = new Set(Array.isArray(state?.completedLessons) ? state.completedLessons : []);
  const remainingLessons = course.lessons.filter(lesson => !completed.has(`${course.id}:${lesson.id}`));
  const reviewQueue = getReviewQueue(state || {}, today);
  const reviews = [...reviewQueue.overdue, ...reviewQueue.dueToday, ...reviewQueue.upcoming]
    .filter(item => compareDate(item.nextReviewDate, targetDate) <= 0)
    .sort((a, b) => compareDate(a.nextReviewDate, b.nextReviewDate) || a.course.title.localeCompare(b.course.title))
    .map(item => ({
      type: 'review', courseId: item.courseId, lessonId: item.lessonId,
      courseTitle: item.course.title, lessonTitle: item.lesson.title,
      dueDate: item.nextReviewDate, minutes: sessionMinutes
    }));

  const tasks = [];
  let lessonIndex = 0;
  let reviewIndex = 0;
  let studyDate = today;
  let weekQuotas = new Map();
  let weekNumber = 0;
  let weekStart = null;

  while (compareDate(studyDate, targetDate) <= 0) {
    const date = parseDateKey(studyDate);
    const monday = new Date(date);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const mondayKey = localDateKey(monday);
    if (mondayKey !== weekStart) {
      weekStart = mondayKey;
      const isFirstWeek = weekNumber === 0;
      weekNumber++;
      const mondayOrder = [1, 2, 3, 4, 5, 6, 0];
      const todayOrder = mondayOrder.indexOf(parseDateKey(today).getDay());
      const eligibleDays = isFirstWeek ? studyDays.filter(day => mondayOrder.indexOf(day) >= todayOrder) : studyDays;
      weekQuotas = weeklySessionQuotas(weeklyHours, sessionMinutes, eligibleDays);
    }

    const weekday = date.getDay();
    const quota = weekQuotas.get(weekday) || 0;
    for (let slot = 0; slot < quota; slot++) {
      // Pick the earliest review that has become due. Future reviews are never pulled forward.
      const dueReviewIndex = reviews.findIndex((item, index) => index >= reviewIndex && compareDate(item.dueDate, studyDate) <= 0);
      let task;
      if (dueReviewIndex >= 0) {
        const [review] = reviews.splice(dueReviewIndex, 1);
        task = {
          ...review,
          id: `review:${review.courseId}:${review.lessonId}:${studyDate}`,
          date: studyDate,
          weekNumber,
          slot: slot + 1
        };
      } else if (lessonIndex < remainingLessons.length) {
        const lesson = remainingLessons[lessonIndex++];
        task = {
          id: `lesson:${course.id}:${lesson.id}`,
          type: 'lesson', courseId: course.id, lessonId: lesson.id,
          courseTitle: course.title, lessonTitle: lesson.title,
          date: studyDate, dueDate: studyDate, weekNumber,
          slot: slot + 1, minutes: sessionMinutes, lessonMinutes: Math.max(1, Number(lesson.minutes) || sessionMinutes)
        };
      } else {
        break;
      }
      tasks.push(task);
    }

    studyDate = addDays(studyDate, 1);
  }

  const scheduledLessonCount = tasks.filter(task => task.type === 'lesson').length;
  const scheduledReviewCount = tasks.filter(task => task.type === 'review').length;
  const now = options.now instanceof Date ? options.now : new Date();
  const timestamp = now.toISOString();
  return {
    valid: true,
    plan: {
      id: `study-plan-${now.getTime()}-${course.id}`,
      status: scheduledLessonCount + scheduledReviewCount || remainingLessons.length || reviews.length ? 'active' : 'completed',
      courseId: course.id,
      courseTitle: course.title,
      pathId: course.pathId,
      targetDate,
      startDate: today,
      weeklyHours,
      studyDays,
      studyDayLabels: studyDays.map(day => DAY_NAMES[day]),
      sessionMinutes,
      createdAt: timestamp,
      updatedAt: timestamp,
      tasks,
      summary: {
        totalLessons: remainingLessons.length,
        scheduledLessons: scheduledLessonCount,
        unscheduledLessons: remainingLessons.length - scheduledLessonCount,
        dueReviews: scheduledReviewCount,
        unscheduledReviews: reviews.length,
        plannedSessions: tasks.length
      }
    }
  };
}

export function getStudyPlanTaskStatus(state, task, today = localDateKey()) {
  if (!task || !task.courseId || !task.lessonId) return 'unavailable';
  const key = `${task.courseId}:${task.lessonId}`;
  if (task.type === 'lesson') {
    if ((state.completedLessons || []).includes(key)) return 'completed';
    const course = getCourse(task.courseId);
    if (!isLessonUnlocked(course, state.completedLessons || [], task.lessonId)) return 'locked';
    if (compareDate(task.date, today) < 0) return 'overdue';
    if (compareDate(task.date, today) > 0) return 'upcoming';
    return 'today';
  }
  if (task.type === 'review') {
    const record = state.reviewSchedule?.[key];
    if (record?.lastReviewDate && compareDate(record.lastReviewDate, task.date) >= 0) return 'completed';
    if (compareDate(task.date, today) < 0) return 'overdue';
    if (compareDate(task.date, today) > 0) return 'upcoming';
    return 'today';
  }
  return 'unavailable';
}

export function getStudyPlanTaskViews(state, plan, today = localDateKey()) {
  if (!plan?.tasks) return [];
  return plan.tasks.map(task => ({ ...task, status: getStudyPlanTaskStatus(state, task, today) }));
}

export function getStudyPlanStats(state, plan, today = localDateKey()) {
  if (!plan?.tasks?.length) return { total: 0, completed: 0, overdue: 0, dueToday: 0, upcoming: 0, locked: 0, percent: 0, nextTask: null };
  const tasks = getStudyPlanTaskViews(state, plan, today);
  const completed = tasks.filter(task => task.status === 'completed').length;
  const overdue = tasks.filter(task => task.status === 'overdue').length;
  const dueToday = tasks.filter(task => task.status === 'today').length;
  const upcoming = tasks.filter(task => task.status === 'upcoming').length;
  const locked = tasks.filter(task => task.status === 'locked').length;
  const nextTask = tasks.find(task => ['overdue', 'today', 'upcoming'].includes(task.status))
    || tasks.find(task => task.status === 'locked')
    || null;
  return { total: tasks.length, completed, overdue, dueToday, upcoming, locked, percent: Math.round(completed / tasks.length * 100), nextTask, tasks };
}

export function mondayOf(dateKey) {
  const date = parseDateKey(dateKey) || new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDateKey(date);
}

export function shiftDateKey(dateKey, amount) { return addDays(dateKey, amount); }

export function studyPlanDayName(dateKey) {
  const date = parseDateKey(dateKey);
  return date ? DAY_NAMES[date.getDay()] : '';
}
