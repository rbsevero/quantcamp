import { learningPaths, courseCatalog } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { esc, pct, formatDate } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';

function getCourseStats(course) {
  const completed = course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length;
  return { completed, total: course.lessons.length, progress: course.lessons.length ? completed / course.lessons.length * 100 : 0 };
}

export function progressPage() {
  const state = store.get();
  const available = courseCatalog.filter(course => course.status === 'available');
  const totalLessons = available.reduce((sum, course) => sum + course.lessons.length, 0);
  const completed = state.completedLessons.length;
  const startedCourses = state.startedCourses.length;
  const completedCourses = available.filter(course => getCourseStats(course).progress === 100).length;
  const overall = totalLessons ? completed / totalLessons * 100 : 0;
  const pathRows = learningPaths.map(path => {
    const courses = available.filter(course => course.pathId === path.id);
    const total = courses.reduce((sum, course) => sum + course.lessons.length, 0);
    const done = courses.reduce((sum, course) => sum + getCourseStats(course).completed, 0);
    return `<div class="analytics-path-row"><div class="analytics-path-title"><span class="path-icon ${path.color}">${path.icon}</span><div><strong>${esc(path.shortTitle)}</strong><small>${courses.length} available course${courses.length === 1 ? '' : 's'} · ${path.courses.length} mapped</small></div></div><div class="analytics-path-progress"><div class="progress-track"><span style="width:${pct(total ? done / total * 100 : 0)}"></span></div><small>${done}/${total} lessons</small></div><b>${pct(total ? done / total * 100 : 0)}</b></div>`;
  }).join('');
  const last14 = Array.from({length:14}, (_, i) => {
    const date = new Date(); date.setDate(date.getDate() - (13 - i));
    const key = date.toISOString().slice(0,10);
    return {key, label: date.toLocaleDateString(undefined,{weekday:'short'}).slice(0,1), active: state.activity.includes(key)};
  });
  const activityBars = last14.map(day => `<div class="activity-day"><div class="activity-bar ${day.active ? 'active' : ''}" title="${day.active ? 'Learning activity recorded' : 'No completed lessons recorded'}"></div><small>${day.label}</small></div>`).join('');
  const activeDays = state.activity.length;
  const courseRows = state.startedCourses.map(id => courseCatalog.find(course => course.id === id)).filter(Boolean).map(course => {
    const stats = getCourseStats(course);
    return `<a href="#/course/${course.id}" class="progress-course-row"><span class="progress-course-icon">${learningPaths.find(path => path.id === course.pathId)?.icon || '∑'}</span><span class="progress-course-name"><strong>${esc(course.title)}</strong><small>${stats.completed} of ${stats.total} lessons complete</small></span><span class="progress-course-track"><i style="width:${pct(stats.progress)}"></i></span><b>${pct(stats.progress)}</b></a>`;
  }).join('');
  return `${renderPageHeader('YOUR PERFORMANCE', 'Progress & analytics', 'A transparent view of your learning activity and course completion. Practice accuracy and exam analytics will appear when those modules are built.', '<a class="button button-secondary" href="#/courses">Continue learning <span>↗</span></a>')}
    <section class="analytics-overview"><div class="analytics-overall"><div class="eyebrow">OVERALL LESSON COMPLETION</div><div class="overall-ring" style="--progress:${Math.round(overall * 3.6)}deg"><div><strong>${pct(overall)}</strong><small>COMPLETE</small></div></div><p>${completed} of ${totalLessons} Phase 1 lessons completed</p></div><div class="analytics-kpis"><div class="analytics-kpi"><span>Lessons completed</span><strong>${completed}</strong><small>Across available courses</small></div><div class="analytics-kpi"><span>Courses started</span><strong>${startedCourses}</strong><small>Of ${available.length} available courses</small></div><div class="analytics-kpi"><span>Courses completed</span><strong>${completedCourses}</strong><small>All lessons marked complete</small></div><div class="analytics-kpi"><span>Active learning days</span><strong>${activeDays}</strong><small>Days with a completed lesson</small></div></div></section>
    <div class="analytics-main-grid"><section class="panel analytics-panel"><div class="panel-heading"><div><div class="eyebrow">CONSISTENCY</div><h2>Recent learning activity</h2></div><span class="panel-index">LAST 14 DAYS</span></div><div class="activity-chart">${activityBars}</div><div class="activity-legend"><span><i class="activity-legend-dot"></i>At least one lesson completed</span><span>Activity is recorded when a lesson is marked complete.</span></div></section><section class="panel analytics-panel"><div class="panel-heading"><div><div class="eyebrow">YOUR STUDY PLAN</div><h2>Weekly target</h2></div><span class="stat-icon teal">◷</span></div><div class="weekly-target"><strong>${state.profile.weeklyHours}<small> hrs</small></strong><span>Planned study time per week</span></div><p class="muted-copy">Study hours are not yet tracked automatically. This target is a planning preference, not a measured total.</p><a class="text-link" href="#/profile">Adjust learning preferences →</a></section></div>
    <section class="panel path-analytics-panel"><div class="panel-heading"><div><div class="eyebrow">PROGRESS BY CURRICULUM</div><h2>Learning path breakdown</h2></div><a class="text-link" href="#/paths">View paths ↗</a></div><div class="analytics-path-list">${pathRows}</div></section>
    <section class="panel progress-courses-panel"><div class="panel-heading"><div><div class="eyebrow">IN FLIGHT</div><h2>Course activity</h2></div><span class="panel-index">${startedCourses} STARTED</span></div>${courseRows || `<div class="empty-inline"><span>◫</span><div><strong>Your courses will appear here.</strong><p>Start an interactive course to begin tracking lesson completion.</p></div><a href="#/courses">Browse catalog →</a></div>`}</section>
    <div class="analytics-phase-note"><span>ⓘ</span><p><strong>Coming in Phase 2 and 3:</strong> quiz accuracy, topic mastery, performance by difficulty, mock exam scores, project completion, and study-time analytics. These metrics are intentionally not fabricated in this Phase 1 build.</p></div>`;
}
