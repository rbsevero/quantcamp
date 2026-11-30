import { courseCatalog, learningPaths } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { esc, pct } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';
import { courseCard } from '../components/course-card.js';

export function coursesPage() {
  const currentFilter = new URLSearchParams(window.location.hash.split('?')[1] || '').get('path') || 'all';
  const pathOptions = learningPaths.map(path => `<option value="${path.id}" ${currentFilter === path.id ? 'selected' : ''}>${esc(path.shortTitle)}</option>`).join('');
  const cards = courseCatalog.map(course => {
    const done = course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length;
    const progress = course.lessons.length ? done / course.lessons.length * 100 : 0;
    const path = learningPaths.find(p => p.id === course.pathId);
    return `<div class="catalog-item" data-path="${course.pathId}" data-level="${course.level}" data-status="${course.status}" data-search="${esc((course.title + ' ' + course.description + ' ' + path.title).toLowerCase())}">${courseCard(course, progress, true)}<div class="catalog-path"><span class="catalog-path-dot ${path.color}"></span>${esc(path.shortTitle)}</div></div>`;
  }).join('');
  const availableCount = courseCatalog.filter(course => course.status === 'available').length;
  return `${renderPageHeader('THE COURSE LIBRARY', 'Course catalog', 'Search the curriculum, inspect prerequisites, and start the currently available interactive courses.', `<span class="catalog-count"><strong>${courseCatalog.length}</strong> COURSES MAPPED</span>`)}
    <div class="catalog-toolbar"><div class="search-field"><span>⌕</span><input id="course-search" type="search" placeholder="Search courses, topics, or skills…" autocomplete="off"><kbd>/</kbd></div><div class="catalog-filters"><label><span>PATH</span><select id="path-filter"><option value="all">All learning paths</option>${pathOptions}</select></label><label><span>LEVEL</span><select id="level-filter"><option value="all">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select></label><label><span>AVAILABILITY</span><select id="status-filter"><option value="all">All courses</option><option value="available">Available now</option><option value="planned">In curriculum</option></select></label></div></div>
    <div class="catalog-summary"><span id="catalog-result-count">Showing ${courseCatalog.length} courses</span><span><i class="status-dot available"></i>${availableCount} interactive now <i class="status-dot planned"></i>${courseCatalog.length - availableCount} mapped for later phases</span></div>
    <div class="course-grid catalog-grid" id="course-grid">${cards}</div>
    <div class="empty-state hidden" id="course-empty"><span>⌕</span><h3>No courses match those filters.</h3><p>Try another topic or clear one of the filters.</p><button class="button button-secondary button-small" data-action="clear-course-filters">Clear filters</button></div>`;
}
