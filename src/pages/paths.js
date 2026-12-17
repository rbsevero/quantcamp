import { learningPaths, courseCatalog } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { esc, pct } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';

function pathStats(path) {
  const available = courseCatalog.filter(course => course.pathId === path.id && course.status === 'available');
  const totalLessons = available.reduce((sum, course) => sum + course.lessons.length, 0);
  const completed = available.reduce((sum, course) => sum + course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length, 0);
  return { available: available.length, totalLessons, completed, progress: totalLessons ? completed / totalLessons * 100 : 0 };
}

export function pathsPage() {
  const cards = learningPaths.map(path => {
    const stats = pathStats(path);
    const courseRows = path.courses.slice(0, 4).map(([id, title, desc, level], i) => `<div class="path-course-row"><span class="path-course-number">${String(i + 1).padStart(2,'0')}</span><span class="path-course-name">${esc(title)}</span><span class="path-course-status ${courseCatalog.find(c => c.id === id)?.status === 'available' ? 'available' : ''}">${courseCatalog.find(c => c.id === id)?.status === 'available' ? 'START HERE' : esc(level.toUpperCase())}</span></div>`).join('');
    return `<article class="path-card path-card-${path.color}"><div class="path-card-header"><div class="path-icon ${path.color}">${path.icon}</div><span class="path-code">${path.code}</span></div><div class="path-level">${esc(path.level)}</div><h2>${esc(path.title)}</h2><p>${esc(path.description)}</p><div class="path-skill-tags">${path.skills.map(skill => `<span>${esc(skill)}</span>`).join('')}</div><div class="path-card-progress"><div class="path-progress-copy"><span>${stats.completed} / ${stats.totalLessons} available lessons completed</span><b>${pct(stats.progress)}</b></div><div class="progress-track"><span style="width:${pct(stats.progress)}"></span></div></div><div class="path-courses-preview"><div class="preview-heading">CURRICULUM PREVIEW <span>${path.courses.length} COURSES</span></div>${courseRows}<div class="path-course-more">+ ${path.courses.length - 4} more courses in this path</div></div><div class="path-card-footer"><a class="button button-secondary button-small" href="#/courses?path=${path.id}">Explore this path <span>↗</span></a><span class="path-available-count">${stats.available} interactive course${stats.available === 1 ? '' : 's'} in the current release</span></div></article>`;
  }).join('');
  return `${renderPageHeader('YOUR CURRICULUM', 'Learning paths', 'Follow a structured sequence from mathematical foundations to advanced quantitative research and risk management.', '<a class="button button-secondary" href="#/courses">Browse all courses <span>↗</span></a><a class="button button-primary" href="#/career">Career pathways ↗</a>')}
    <div class="curriculum-banner"><div class="curriculum-banner-icon">⌘</div><div><strong>Seven connected learning paths. One coherent quant curriculum.</strong><p>Prerequisites are designed to build progressively. The catalog maps all 90 courses; 19 currently include interactive lesson modules, with more curriculum batches planned.</p></div><div class="curriculum-banner-count"><strong>7</strong><span>LEARNING PATHS</span></div></div>
    <div class="path-grid">${cards}</div>`;
}
