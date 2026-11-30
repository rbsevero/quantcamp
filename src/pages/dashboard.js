import { learningPaths, courseCatalog, getCourse } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { esc, pct, initials } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';
import { courseCard } from '../components/course-card.js';
import { buildAdaptivePlan } from '../core/adaptive.js';

function completionCount() { return store.get().completedLessons.length; }
function progressFor(course) {
  if (!course?.lessons.length) return 0;
  const done = course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length;
  return done / course.lessons.length * 100;
}
function pathProgress(path) {
  const available = courseCatalog.filter(course => course.pathId === path.id && course.status === 'available');
  const total = available.reduce((n, course) => n + course.lessons.length, 0);
  const done = available.reduce((n, course) => n + course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length, 0);
  return total ? done / total * 100 : 0;
}

export function dashboardPage() {
  const state = store.get();
  const profile = state.profile;
  const doneCount = completionCount();
  const started = state.startedCourses.map(id => getCourse(id)).filter(Boolean);
  const recent = state.lastVisited ? getCourse(state.lastVisited.courseId) : (started[0] || getCourse('mathematical-foundations'));
  let resumeHref = '#/course/mathematical-foundations';
  let resumeLabel = 'Start your first lesson';
  let resumeLesson = 'Functions, variables, and notation';
  if (recent?.lessons?.length) {
    const lastId = state.lastVisited?.courseId === recent.id ? state.lastVisited.lessonId : null;
    const selected = recent.lessons.find(lesson => lesson.id === lastId) || recent.lessons.find(lesson => !store.isLessonComplete(recent.id, lesson.id)) || recent.lessons[0];
    resumeHref = `#/lesson/${recent.id}/${selected.id}`;
    resumeLabel = lastId ? 'Resume learning' : (progressFor(recent) > 0 ? 'Continue course' : 'Start learning');
    resumeLesson = selected.title;
  }
  const adaptivePlan = buildAdaptivePlan(state);
  const suggested = adaptivePlan.recommended[0]?.course || getCourse('mathematical-foundations');
  const pathCards = learningPaths.slice(0, 4).map(path => {
    const p = pathProgress(path);
    return `<a class="path-mini-card" href="#/paths"><span class="path-icon ${path.color}">${path.icon}</span><span class="path-mini-copy"><strong>${esc(path.shortTitle)}</strong><small>${path.courses.length} courses · ${esc(path.level)}</small><span class="progress-track"><i style="width:${pct(p)}"></i></span></span><b>${pct(p)}</b></a>`;
  }).join('');
  const firstName = profile.name.split(' ')[0] || 'Learner';
  const hour = new Date().getHours();
  const salutation = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return `${renderPageHeader('YOUR QUANT JOURNEY', `${salutation}, ${esc(firstName)}.`, 'A focused learning environment for the mathematics, code, and models behind quantitative finance.', `<a class="button button-primary" href="#/roadmap">View my adaptive roadmap <span>↗</span></a>`)}
    <section class="welcome-strip"><div class="welcome-copy"><div class="welcome-kicker"><span class="live-dot"></span> YOUR LEARNING WORKSPACE</div><h2>Build the foundations.<br><em>Think like a quant.</em></h2><p>Follow a structured path from core mathematics to quantitative models, with recommendations that adapt to your learning evidence.</p><div class="welcome-tags"><span>MATHEMATICS</span><span>STATISTICS</span><span>PYTHON</span><span>FINANCE</span></div></div><div class="welcome-graphic" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="graph-axis"></div><svg viewBox="0 0 310 190" role="img" aria-label="Abstract rising quantitative curve"><path d="M12 158 C54 154 63 131 91 137 S135 113 154 105 S183 94 198 70 S237 59 250 39 S280 21 300 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 158 C54 154 63 131 91 137 S135 113 154 105 S183 94 198 70 S237 59 250 39 S280 21 300 15 L300 180 L12 180 Z" fill="url(#curveFade)" opacity=".24"/><defs><linearGradient id="curveFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><circle cx="198" cy="70" r="4" fill="currentColor"/><circle cx="250" cy="39" r="4" fill="currentColor"/></svg><span class="graph-label label-a">μ = E[R]</span><span class="graph-label label-b">σ²</span><span class="graph-label label-c">dS / S</span></div><div class="welcome-index">QC / 001</div></section>
    <section class="stats-grid">
      <div class="stat-card"><div class="stat-top"><span>Lessons completed</span><span class="stat-icon teal">✓</span></div><strong>${doneCount}</strong><small>Across all available courses</small></div>
      <div class="stat-card"><div class="stat-top"><span>Courses started</span><span class="stat-icon blue">▤</span></div><strong>${state.startedCourses.length}</strong><small>Keep building consistent momentum</small></div>
      <div class="stat-card"><div class="stat-top"><span>Learning paths</span><span class="stat-icon violet">⌘</span></div><strong>${learningPaths.length}</strong><small>Structured tracks to explore</small></div>
      <div class="stat-card"><div class="stat-top"><span>Weekly study target</span><span class="stat-icon amber">◷</span></div><strong>${profile.weeklyHours}<small class="stat-unit"> hrs</small></strong><small>Planned hours per week</small></div>
    </section>
    <div class="dashboard-grid">
      <section class="panel continue-panel"><div class="panel-heading"><div><div class="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Continue learning</h2></div><span class="panel-index">01 / LEARN</span></div><div class="continue-course"><div class="continue-symbol">${recent?.pathId ? learningPaths.find(path => path.id === recent.pathId)?.icon || '∑' : '∑'}</div><div class="continue-main"><span class="course-label">${esc(recent?.pathCode || 'PATH A')} · ${recent?.status === 'available' ? 'INTERACTIVE COURSE' : 'COURSE'}</span><h3>${esc(recent?.title || 'Mathematical Foundations')}</h3><p>${esc(resumeLesson)}</p><div class="mini-progress"><div class="mini-progress-label"><span>Course progress</span><strong>${pct(progressFor(recent))}</strong></div><div class="progress-track"><span style="width:${pct(progressFor(recent))}"></span></div></div><a class="button button-primary button-small" href="${resumeHref}">${resumeLabel} <span>→</span></a></div></div></section>
      <section class="panel recommendation-panel"><div class="panel-heading"><div><div class="eyebrow">SUGGESTED NEXT STEP</div><h2>Recommended next step</h2></div><span class="recommendation-spark">✦</span></div><div class="recommendation-level">${esc(profile.level.toUpperCase())} TRACK <span>·</span> ${esc(profile.careerGoal.toUpperCase())}</div><h3>${esc(suggested.title)}</h3><p>${esc(suggested.description)}</p><div class="recommendation-footer"><span>◷ ${suggested.minutes} min · ${suggested.lessons.length} lessons</span><a href="#/course/${suggested.id}">View course ↗</a></div></section>
    </div>
    <section class="section-block"><div class="section-heading"><div><div class="eyebrow">STRUCTURED CURRICULUM</div><h2>Explore learning paths</h2><p>Seven carefully sequenced tracks for the modern quantitative professional.</p></div><a class="text-link" href="#/paths">View all paths <span>↗</span></a></div><div class="path-mini-grid">${pathCards}</div></section>
    <section class="section-block"><div class="section-heading"><div><div class="eyebrow">START WITH THE ESSENTIALS</div><h2>Featured courses</h2></div><a class="text-link" href="#/courses">Browse catalog <span>↗</span></a></div><div class="course-grid course-grid-three">${courseCard(getCourse('mathematical-foundations'), progressFor(getCourse('mathematical-foundations')), true)}${courseCard(getCourse('probability-introduction'), progressFor(getCourse('probability-introduction')), true)}${courseCard(getCourse('python-fundamentals'), progressFor(getCourse('python-fundamentals')), true)}</div></section>
    <section class="phase-roadmap"><div><div class="eyebrow">PRODUCT ROADMAP</div><h2>The curriculum is expanding.</h2><p>QuantCamp now includes 12 additional priority courses with executable Python challenges, lesson-level knowledge checks, mixed-format mock exams, and a data-driven authoring workflow. Cloud accounts and a hardened remote execution service remain future infrastructure work.</p></div><div class="phase-steps"><span class="phase-step active"><b>01</b><small>Core platform</small><i>Built</i></span><span class="phase-step active"><b>02</b><small>Interactive learning</small><i>Built</i></span><span class="phase-step active"><b>03</b><small>Advanced features</small><i>Built</i></span><span class="phase-step active"><b>04</b><small>Intelligent learning</small><i>MVP</i></span><span class="phase-step active"><b>05</b><small>Curriculum depth</small><i>MVP</i></span></div></section>
  `;
}
