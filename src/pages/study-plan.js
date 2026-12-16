import { courseCatalog, learningPaths, getCourse } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { buildAdaptivePlan } from '../core/adaptive.js';
import { localDateKey } from '../core/learning-progression.js';
import { STUDY_PLAN_CONFIG, generateStudyPlan, getStudyPlanStats, getStudyPlanTaskViews, mondayOf, shiftDateKey } from '../core/study-planner.js';
import { esc, pct } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';

const WEEKDAYS = [
  { value: 1, short: 'Mon', full: 'Monday' },
  { value: 2, short: 'Tue', full: 'Tuesday' },
  { value: 3, short: 'Wed', full: 'Wednesday' },
  { value: 4, short: 'Thu', full: 'Thursday' },
  { value: 5, short: 'Fri', full: 'Friday' },
  { value: 6, short: 'Sat', full: 'Saturday' },
  { value: 0, short: 'Sun', full: 'Sunday' }
];

function addLocalDays(dateKey, count) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + count);
  return localDateKey(date);
}

function formatDate(dateKey, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  const [year, month, day] = String(dateKey).split('-').map(Number);
  if (!year || !month || !day) return dateKey;
  return new Date(year, month - 1, day, 12).toLocaleDateString(undefined, options);
}

function defaultCourseId(state) {
  const lastCourse = getCourse(state.lastVisited?.courseId);
  if (lastCourse?.status === 'available' && lastCourse.lessons.some(lesson => !store.isLessonComplete(lastCourse.id, lesson.id))) return lastCourse.id;
  const suggested = buildAdaptivePlan(state).recommended.find(item => item.course?.status === 'available' && item.course.lessons.some(lesson => !store.isLessonComplete(item.course.id, lesson.id)));
  return suggested?.course.id || courseCatalog.find(course => course.status === 'available' && course.lessons.length)?.id || '';
}

function courseOptions(selected) {
  return learningPaths.map(path => {
    const items = courseCatalog.filter(course => course.pathId === path.id && course.status === 'available');
    if (!items.length) return '';
    return `<optgroup label="${esc(path.shortTitle || path.title)}">${items.map(course => `<option value="${esc(course.id)}" ${course.id === selected ? 'selected' : ''}>${esc(course.title)}</option>`).join('')}</optgroup>`;
  }).join('');
}

function plannerForm(state, plan, expanded = false) {
  const today = localDateKey();
  const defaultTarget = addLocalDays(today, STUDY_PLAN_CONFIG.defaultTargetDays);
  const courseId = plan?.courseId || defaultCourseId(state);
  const weeklyHours = plan?.weeklyHours || Math.min(25, Math.max(1, Number(state.profile.weeklyHours) || 6));
  const targetDate = plan?.targetDate || defaultTarget;
  const sessionMinutes = plan?.sessionMinutes || STUDY_PLAN_CONFIG.defaultSessionMinutes;
  const selectedDays = new Set(plan?.studyDays || STUDY_PLAN_CONFIG.defaultStudyDays);
  return `<details class="study-plan-settings" id="study-plan-settings" ${expanded ? 'open' : ''}>
    <summary><span><strong>${plan ? 'Adjust your study plan' : 'Create your study plan'}</strong><small>Choose a course goal, target date, available hours, and preferred days.</small></span><b>Configure ↗</b></summary>
    <form id="study-plan-form" class="study-plan-form">
      <label class="field-label">Course goal<select name="courseId" required>${courseOptions(courseId)}</select><small>QuantCamp schedules the lessons in this course in their existing order.</small></label>
      <div class="form-grid-two">
        <label class="field-label">Target completion date<input type="date" name="targetDate" min="${today}" max="${addLocalDays(today, STUDY_PLAN_CONFIG.maximumTargetDays)}" value="${esc(targetDate)}" required></label>
        <label class="field-label">Study time per week<input type="number" name="weeklyHours" min="1" max="25" step="1" value="${weeklyHours}" required><small>1–25 hours</small></label>
      </div>
      <div class="form-grid-two">
        <label class="field-label">Session length<select name="sessionMinutes">${STUDY_PLAN_CONFIG.allowedSessionMinutes.map(value => `<option value="${value}" ${value === sessionMinutes ? 'selected' : ''}>${value} minutes</option>`).join('')}</select><small>One planned task per study block.</small></label>
        <div class="field-label">Preferred study days<div class="study-day-picker">${WEEKDAYS.map(day => `<label class="study-day-option"><input type="checkbox" name="studyDays" value="${day.value}" ${selectedDays.has(day.value) ? 'checked' : ''}><span>${day.short}</span></label>`).join('')}</div><small>Choose at least one day.</small></div>
      </div>
      <div class="study-plan-form-footer"><p>Reviews already due in your saved spaced-repetition queue are placed before new course lessons.</p><button class="button button-primary" type="submit">${plan ? 'Regenerate study plan' : 'Build my study plan'} <span>→</span></button></div>
    </form>
  </details>`;
}

function taskMarkup(task, plan) {
  const label = task.type === 'review' ? 'SPACED REVIEW' : 'LESSON';
  const statusText = ({ completed: 'Completed', overdue: 'Overdue', today: 'Today', upcoming: 'Upcoming', locked: 'Waiting for prerequisite' })[task.status] || 'Scheduled';
  const body = `<span class="study-task-type">${label}</span><strong>${esc(task.lessonTitle)}</strong><small>${esc(task.courseTitle)} · ${task.minutes || plan.sessionMinutes} min session${task.lessonMinutes && task.lessonMinutes !== task.minutes ? ` · lesson ~${task.lessonMinutes} min` : ''}</small>`;
  if (task.status === 'completed') return `<div class="study-task is-completed"><span class="study-task-icon">✓</span><span class="study-task-copy">${body}</span><span class="study-task-status">${statusText}</span></div>`;
  if (task.status === 'locked') return `<div class="study-task is-locked"><span class="study-task-icon">⌑</span><span class="study-task-copy">${body}<small>Complete the previous lesson in this course to unlock this session.</small></span><span class="study-task-status">Locked</span></div>`;
  if (plan.status === 'paused') return `<div class="study-task is-paused"><span class="study-task-icon">Ⅱ</span><span class="study-task-copy">${body}</span><span class="study-task-status">Paused</span></div>`;
  if (task.type === 'review') {
    if (task.status === 'upcoming') return `<div class="study-task is-upcoming"><span class="study-task-icon">◷</span><span class="study-task-copy">${body}</span><span class="study-task-status">${statusText}</span></div>`;
    return `<div class="study-task ${task.status === 'overdue' ? 'is-overdue' : 'is-today'}"><span class="study-task-icon">↻</span><span class="study-task-copy">${body}</span><button class="button button-secondary button-small" data-action="start-review" data-course="${esc(task.courseId)}" data-lesson="${esc(task.lessonId)}">Start review →</button></div>`;
  }
  return `<a class="study-task ${task.status === 'overdue' ? 'is-overdue' : task.status === 'today' ? 'is-today' : 'is-upcoming'}" href="#/lesson/${encodeURIComponent(task.courseId)}/${encodeURIComponent(task.lessonId)}"><span class="study-task-icon">${task.status === 'overdue' ? '!' : task.status === 'today' ? '▶' : '○'}</span><span class="study-task-copy">${body}</span><span class="study-task-status">${statusText} ↗</span></a>`;
}

function calendarMarkup(state, plan, weekStart, views) {
  const weekDates = Array.from({ length: 7 }, (_, index) => shiftDateKey(weekStart, index));
  const targetWeek = mondayOf(plan.targetDate);
  const firstWeek = mondayOf(plan.startDate);
  const previous = shiftDateKey(weekStart, -7);
  const next = shiftDateKey(weekStart, 7);
  const previousDisabled = compare(previous, firstWeek) < 0;
  const nextDisabled = compare(next, targetWeek) > 0;
  const days = weekDates.map(dateKey => {
    const items = views.filter(task => task.date === dateKey);
    const isToday = dateKey === localDateKey();
    const inPlan = compare(dateKey, plan.startDate) >= 0 && compare(dateKey, plan.targetDate) <= 0;
    return `<section class="study-calendar-day ${isToday ? 'is-current-day' : ''} ${!inPlan ? 'outside-plan' : ''}"><div class="study-calendar-day-heading"><span>${WEEKDAYS.find(day => day.value === new Date(`${dateKey}T12:00:00`).getDay())?.short || ''}</span><strong>${formatDate(dateKey, { month: 'short', day: 'numeric' })}</strong>${isToday ? '<em>Today</em>' : ''}</div><div class="study-calendar-items">${items.length ? items.map(task => taskMarkup(task, plan)).join('') : `<div class="study-calendar-empty">${inPlan ? 'No sessions planned' : 'Outside plan'}</div>`}</div></section>`;
  }).join('');
  return `<section class="study-calendar panel"><div class="study-calendar-toolbar"><div><div class="eyebrow">WEEKLY CALENDAR</div><h2>${formatDate(weekStart, { month: 'short', day: 'numeric' })} – ${formatDate(shiftDateKey(weekStart, 6), { month: 'short', day: 'numeric', year: 'numeric' })}</h2></div><div class="study-calendar-nav"><a class="button button-secondary button-small ${previousDisabled ? 'is-disabled' : ''}" ${previousDisabled ? 'aria-disabled="true"' : `href="#/plan/${previous}"`}>← Earlier</a><a class="button button-secondary button-small ${nextDisabled ? 'is-disabled' : ''}" ${nextDisabled ? 'aria-disabled="true"' : `href="#/plan/${next}"`}>Later →</a></div></div><div class="study-calendar-grid">${days}</div></section>`;
}

function compare(a, b) { return String(a).localeCompare(String(b)); }

function historyMarkup(history = []) {
  if (!history.length) return '';
  return `<section class="study-plan-history panel"><div class="eyebrow">PREVIOUS PLANS</div><h3>Plan history</h3>${history.slice().reverse().slice(0, 5).map(item => `<div class="study-history-row"><span><strong>${esc(item.courseTitle || 'Course plan')}</strong><small>Target ${esc(item.targetDate)} · ${item.completedTasks || 0}/${item.totalTasks || 0} sessions completed</small></span><b>${esc(item.status || 'Archived')}</b></div>`).join('')}</section>`;
}

export function studyPlanPage(weekParam = '') {
  const state = store.get();
  const plan = state.studyPlan;
  if (!plan) {
    return `${renderPageHeader('PERSONAL STUDY PLAN', 'Turn your goal into a schedule', 'Build a realistic calendar from your weekly availability, a course goal, and reviews already waiting in your learning queue.', '')}
      <section class="study-plan-welcome panel"><div class="study-plan-welcome-icon">◷</div><div><div class="eyebrow">STAGE I · PERSONAL STUDY PLANNER</div><h2>Give your next learning goal a timeline.</h2><p>QuantCamp will distribute your course lessons across your preferred study days, schedule due reviews first, and keep later lessons locked until their prerequisites are complete.</p></div></section>
      ${plannerForm(state, null, true)}
      ${historyMarkup(state.studyPlanHistory)}`;
  }

  const today = localDateKey();
  let weekStart = mondayOf(weekParam || today);
  const firstWeek = mondayOf(plan.startDate);
  const lastWeek = mondayOf(plan.targetDate);
  if (compare(weekStart, firstWeek) < 0) weekStart = firstWeek;
  if (compare(weekStart, lastWeek) > 0) weekStart = lastWeek;
  const stats = getStudyPlanStats(state, plan, today);
  const views = getStudyPlanTaskViews(state, plan, today);
  const done = stats.completed;
  const course = getCourse(plan.courseId);
  const completedCourseLessons = course ? course.lessons.filter(lesson => state.completedLessons.includes(`${course.id}:${lesson.id}`)).length : 0;
  const courseRemaining = Math.max(0, (course?.lessons.length || 0) - completedCourseLessons);
  const daysLeft = Math.max(0, Math.ceil((new Date(`${plan.targetDate}T12:00:00`) - new Date(`${today}T12:00:00`)) / 86400000));
  const todayTasks = views.filter(task => task.date === today && task.status !== 'completed');
  const targetState = courseRemaining === 0 ? 'Course goal completed' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining`;
  const nextTask = stats.nextTask;
  const nextAction = plan.status === 'paused' ? '<button class="button button-primary button-small" data-action="resume-study-plan">Resume plan →</button>' : nextTask ? nextTask.type === 'review'
    ? `<button class="button button-primary button-small" data-action="start-review" data-course="${esc(nextTask.courseId)}" data-lesson="${esc(nextTask.lessonId)}">Start next review →</button>`
    : nextTask.status === 'locked'
      ? `<a class="button button-secondary button-small" href="#/course/${encodeURIComponent(nextTask.courseId)}">Open course →</a>`
      : `<a class="button button-primary button-small" href="#/lesson/${encodeURIComponent(nextTask.courseId)}/${encodeURIComponent(nextTask.lessonId)}">Start next lesson →</a>`
    : plan.summary?.unscheduledLessons || plan.summary?.unscheduledReviews
      ? '<button class="button button-secondary button-small" data-action="edit-study-plan">Adjust your goal →</button>'
      : '<a class="button button-secondary button-small" href="#/courses">Choose another course →</a>';
  const notice = plan.summary?.unscheduledLessons || plan.summary?.unscheduledReviews
    ? `<div class="study-plan-notice"><strong>Some sessions fall beyond your target date.</strong><span>${plan.summary.unscheduledLessons || 0} lesson(s) and ${plan.summary.unscheduledReviews || 0} review(s) could not fit into the available weekly study blocks. Shorten sessions, add study days, or extend your target date to fit more.</span></div>`
    : '';

  const planControl = plan.status === 'paused' ? '<button class="button button-primary" data-action="resume-study-plan">Resume plan</button>' : '<button class="button button-secondary" data-action="pause-study-plan">Pause plan</button>';
  const refreshControl = '<button class="button button-secondary" data-action="refresh-study-plan">Refresh from saved progress</button>';
  return `${renderPageHeader('PERSONAL STUDY PLAN', 'Your study calendar', 'A dated plan that adapts its task status to real lesson completion and saved spaced-repetition evidence.', `${planControl}${refreshControl}<a class="button button-secondary" href="#/dashboard">Back to Learn home</a>`)}
    <section class="study-plan-hero panel ${plan.status === 'paused' ? 'is-paused' : ''}"><div class="study-plan-hero-main"><div class="eyebrow">${esc(course?.pathId ? (learningPaths.find(path => path.id === course.pathId)?.shortTitle || 'COURSE GOAL') : 'COURSE GOAL')}</div><h2>${esc(plan.courseTitle || course?.title || 'Study goal')}</h2><p>Target date: <strong>${formatDate(plan.targetDate)}</strong> · ${targetState}</p><div class="study-plan-progress-track"><i style="width:${pct(stats.percent)}%"></i></div><div class="study-plan-progress-meta"><span>${done} of ${stats.total} scheduled sessions completed</span><strong>${stats.percent}%</strong></div></div><div class="study-plan-hero-side"><span class="study-plan-status ${plan.status === 'paused' ? 'is-paused' : 'is-active'}">${plan.status === 'paused' ? 'PAUSED' : courseRemaining === 0 ? 'GOAL COMPLETE' : 'ACTIVE PLAN'}</span><strong>${plan.weeklyHours} hrs</strong><small>per week</small><strong>${plan.sessionMinutes} min</strong><small>per session</small></div></section>
    <section class="study-plan-metrics"><article class="panel"><span>SESSIONS TODAY</span><strong>${todayTasks.length}</strong><small>${todayTasks.filter(task => task.type === 'review').length} reviews · ${todayTasks.filter(task => task.type === 'lesson').length} lessons</small></article><article class="panel"><span>OVERDUE SESSIONS</span><strong>${stats.overdue}</strong><small>Tasks scheduled before today</small></article><article class="panel"><span>UPCOMING SESSIONS</span><strong>${stats.upcoming}</strong><small>Future scheduled tasks</small></article><article class="panel"><span>WAITING ON PREREQUISITES</span><strong>${stats.locked}</strong><small>Unlock as you complete earlier lessons</small></article></section>
    <section class="study-plan-next panel"><div><div class="eyebrow">NEXT ACTION</div><h3>${nextTask ? esc(nextTask.lessonTitle) : stats.total ? 'Your scheduled sessions are complete' : 'No sessions fit in the target window'}</h3><p>${nextTask ? `${nextTask.type === 'review' ? 'Spaced repetition' : 'Course lesson'} · ${esc(nextTask.courseTitle)} · ${nextTask.status === 'overdue' ? 'This session is overdue.' : nextTask.status === 'today' ? 'Scheduled for today.' : nextTask.status === 'locked' ? 'Complete the preceding lesson first.' : `Scheduled for ${formatDate(nextTask.date)}.`}` : stats.total ? 'You have completed every scheduled task in this plan. Continue to your next course goal when ready.' : 'No sessions fit on your selected study days before this target date. Adjust your study days or extend your target date.'}</p></div>${nextAction}</section>
    ${plan.status === 'paused' ? '<div class="study-plan-notice"><strong>This plan is paused.</strong><span>Resume it to make scheduled lessons and reviews actionable again.</span></div>' : ''}
    ${notice}
    ${calendarMarkup(state, plan, weekStart, views)}
    ${plannerForm(state, plan, false)}
    ${historyMarkup(state.studyPlanHistory)}`;
}

export function studyPlanFormToPlan(form, state = store.get(), options = {}) {
  const data = new FormData(form);
  return generateStudyPlan(state, {
    courseId: data.get('courseId'),
    targetDate: data.get('targetDate'),
    weeklyHours: Number(data.get('weeklyHours')),
    sessionMinutes: Number(data.get('sessionMinutes')),
    studyDays: data.getAll('studyDays').map(Number)
  }, options);
}
