import { esc, pct } from '../core/utils.js';

export function courseCard(course, progress = 0, compact = false) {
  const available = course.status === 'available';
  const label = available ? 'INTERACTIVE COURSE' : 'IN CURRICULUM';
  const action = available
    ? `<a class="card-link" href="#/course/${course.id}">${progress > 0 ? 'Continue course' : 'Explore course'} <span>↗</span></a>`
    : `<a class="card-link muted-link" href="#/course/${course.id}">View course outline <span>↗</span></a>`;
  return `<article class="course-card ${compact ? 'course-card-compact' : ''} ${available ? '' : 'course-card-planned'}">
    <div class="course-card-top"><span class="course-label">${label}</span><span class="level-pill level-${course.level.toLowerCase()}">${esc(course.level)}</span></div>
    <h3>${esc(course.title)}</h3><p>${esc(course.description)}</p>
    <div class="course-card-meta"><span>◷ ${course.minutes || '—'} min${course.minutes ? ' estimated' : ''}</span><span>${available ? `${course.lessons.length} lessons` : 'Course outline'}</span></div>
    ${progress > 0 ? `<div class="mini-progress"><div class="mini-progress-label"><span>Course progress</span><strong>${pct(progress)}</strong></div><div class="progress-track"><span style="width:${pct(progress)}"></span></div></div>` : ''}
    <div class="course-card-bottom">${action}</div>
  </article>`;
}
