import { courseCatalog, getCourse, getPath } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { esc, pct } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';

function renderLessonAssessments(course, lesson) {
  const check = lesson.knowledgeCheck;
  const exercise = lesson.codingExercise;
  const priorCodingAttempts = store.get().codingAttempts.filter(item => item.courseId === course.id && item.lessonId === lesson.id);
  const checks = check ? [check, ...(lesson.additionalChecks || [])] : [];
  const checkMarkup = checks.map((item, i) => { const sfx = i ? `-${i}` : ''; return `<section class="lesson-assessment-card"><div class="eyebrow">KNOWLEDGE CHECK${checks.length > 1 ? ` ${i + 1} OF ${checks.length}` : ''}</div><h2>${esc(item.prompt ?? item.question)}</h2><div class="lesson-check-options">${item.choices.map((choice, index) => `<label><input type="radio" name="lesson-check-${lesson.id}${sfx}" value="${index}"><span>${esc(choice)}</span></label>`).join('')}</div><button class="button button-secondary button-small" data-action="lesson-check" data-course="${course.id}" data-lesson="${lesson.id}" data-check-index="${i}">Check answer</button><div id="lesson-check-feedback-${lesson.id}${sfx}" class="assessment-feedback" aria-live="polite"></div></section>`; }).join('');
  const codingMarkup = exercise ? `<section class="lesson-assessment-card coding-assessment"><div class="eyebrow">EXECUTABLE PYTHON CHALLENGE</div><h2>${esc(exercise.prompt)}</h2><p class="muted-copy">Edit the starter code, then run it against hidden assertions. The code executes in your browser using the Pyodide Python runtime.</p><textarea id="lesson-code-${lesson.id}" class="lesson-code-editor" spellcheck="false">${esc(exercise.starterCode)}</textarea><div class="lesson-code-actions"><button class="button button-primary button-small" data-action="run-lesson-code" data-course="${course.id}" data-lesson="${lesson.id}">Run & validate</button><button class="button button-ghost button-small" data-action="lesson-code-reset" data-course="${course.id}" data-lesson="${lesson.id}">Reset code</button><button class="button button-ghost button-small" data-action="lesson-code-hint" data-course="${course.id}" data-lesson="${lesson.id}">Show hint</button><button class="button button-ghost button-small" data-action="lesson-code-solution" data-course="${course.id}" data-lesson="${lesson.id}" ${priorCodingAttempts.length ? '' : 'disabled'}>Show solution</button><a class="button button-ghost button-small" href="#/playground">Open full playground ↗</a></div><pre id="lesson-code-output-${lesson.id}" class="lesson-code-output" aria-live="polite">Python runtime loads when you run the challenge. An internet connection is required for the first load.</pre></section>` : '';
  return `${checkMarkup}${codingMarkup}`;
}

function courseProgress(course) {
  if (!course.lessons.length) return 0;
  return course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length / course.lessons.length * 100;
}

export function coursePage(courseId) {
  const course = getCourse(courseId);
  if (!course) return `<section class="not-found"><h1>Course not found</h1><a href="#/courses">Return to catalog</a></section>`;
  const path = getPath(course.pathId);
  const progress = courseProgress(course);
  const bookmarked = store.get().bookmarks.includes(course.id);
  const lessonList = course.lessons.map((lesson, index) => {
    const complete = store.isLessonComplete(course.id, lesson.id);
    return `<a class="course-lesson-row" href="#/lesson/${course.id}/${lesson.id}"><span class="lesson-row-number ${complete ? 'done' : ''}">${complete ? '✓' : String(index + 1).padStart(2,'0')}</span><span class="lesson-row-main"><strong>${esc(lesson.title)}</strong><small>${esc(lesson.chapter)} · ${lesson.minutes} min</small></span><span class="lesson-row-arrow">↗</span></a>`;
  }).join('');
  const firstIncomplete = course.lessons.find(lesson => !store.isLessonComplete(course.id, lesson.id)) || course.lessons[0];
  const startHref = firstIncomplete ? `#/lesson/${course.id}/${firstIncomplete.id}` : `#/lesson/${course.id}/${course.lessons[0].id}`;
  const progressPanel = course.status === 'available' ? `<div class="course-progress-box"><div class="progress-large-copy"><span>YOUR COURSE PROGRESS</span><strong>${pct(progress)}</strong></div><div class="progress-track"><span style="width:${pct(progress)}"></span></div><small>${course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length} of ${course.lessons.length} lessons completed</small></div>` : '';
  const latestAssessment = (store.get().examAttempts || []).filter(attempt => attempt.scope === `course:${course.id}`).slice(-1)[0];
  const assessmentPercent = latestAssessment && latestAssessment.total ? Math.round(latestAssessment.score / latestAssessment.total * 100) : null;
  const assessmentPanel = course.status === 'available' ? `<section class="course-assessment-panel"><div><div class="eyebrow">COURSE MASTERY CHECK</div><h2>${latestAssessment ? (assessmentPercent >= 80 ? 'Suggested mastery target reached' : 'Keep strengthening this course') : 'Test what you have learned'}</h2><p>${latestAssessment ? `Latest assessment: ${assessmentPercent}% · ${new Date(latestAssessment.date).toLocaleDateString()}. ${assessmentPercent >= 80 ? 'Try a path assessment to test how well you connect ideas across courses.' : 'Use the lesson-linked remediation in your latest result, then try again.'}` : 'Take a focused assessment built from this course’s knowledge checks and Python coding challenges. Your result will recommend lessons to revisit.'}</p></div><div class="course-assessment-actions">${latestAssessment ? `<span class="course-mastery-score ${assessmentPercent >= 80 ? 'is-mastered' : ''}">${assessmentPercent}%</span>` : ''}<a class="button button-primary button-small" href="#/exams/${course.id}">${latestAssessment ? 'Retake assessment' : 'Take course assessment'} →</a></div></section>` : '';
  const contentPanel = course.status === 'available'
    ? `<div class="course-content-panel"><div class="course-content-heading"><div><div class="eyebrow">COURSE CONTENT</div><h2>Lessons and chapters</h2></div><span>${course.lessons.length} LESSONS</span></div>${lessonList}</div>`
    : `<div class="planned-course-panel"><div class="planned-icon">◷</div><div><span class="course-label">CURRICULUM MAPPED</span><h2>This course is part of the QuantCamp curriculum.</h2><p>The course outline is mapped. Its complete instructional modules are being authored and will become available in later curriculum releases.</p><a class="text-link" href="#/courses">Explore available courses <span>↗</span></a></div></div>`;
  return `${renderPageHeader(`${path.code} · ${esc(path.shortTitle.toUpperCase())}`, esc(course.title), esc(course.description), `<a class="button button-ghost" href="#/courses">← Course catalog</a>`)}
    <div class="course-detail-layout"><div class="course-detail-main">
      <section class="course-hero-card"><div class="course-hero-meta"><span class="course-label">${course.status === 'available' ? 'INTERACTIVE COURSE' : 'IN CURRICULUM'}</span><span class="level-pill level-${course.level.toLowerCase()}">${esc(course.level)}</span><span class="course-time">◷ ${course.minutes ? `${course.minutes} min` : 'Duration to be defined'}</span></div><h2>${esc(course.title)}</h2><p>${esc(course.description)}</p><div class="course-hero-actions">${course.status === 'available' ? `<a class="button button-primary" href="${startHref}">${progress > 0 ? 'Continue course' : 'Start course'} <span>→</span></a>` : '<span class="button button-disabled">Coming in a future phase</span>'}<button class="button button-secondary" data-action="bookmark-course" data-course="${course.id}">${bookmarked ? '★ Bookmarked' : '☆ Bookmark course'}</button></div></section>
      <section class="course-info-grid"><div class="course-info-card"><span class="info-icon">◎</span><div><small>PREREQUISITES</small><p>${esc(course.prerequisites)}</p></div></div><div class="course-info-card"><span class="info-icon">◈</span><div><small>LEARNING PATH</small><p>${esc(path.title)}</p></div></div></section>
      <section class="learning-outcomes"><div class="eyebrow">WHAT YOU WILL LEARN</div><h2>Learning objectives</h2>${course.outcomes.length ? `<ul>${course.outcomes.map(item => `<li><span>✓</span>${esc(item)}</li>`).join('')}</ul>` : `<p class="muted-copy">The detailed learning objectives will be published with this course’s lesson modules.</p>`}</section>
      ${progressPanel}${assessmentPanel}${contentPanel}
    </div><aside class="course-detail-aside"><div class="aside-card"><div class="eyebrow">COURSE AT A GLANCE</div><div class="aside-metric"><strong>${course.lessons.length || '—'}</strong><span>Lessons available</span></div><div class="aside-metric"><strong>${course.minutes || '—'}</strong><span>Estimated minutes</span></div><div class="aside-metric"><strong>${esc(course.level)}</strong><span>Difficulty level</span></div><div class="aside-divider"></div><div class="aside-path-link"><span class="path-icon ${path.color}">${path.icon}</span><div><small>PART OF</small><strong>${esc(path.shortTitle)}</strong><a href="#/paths">View path →</a></div></div></div><div class="aside-note"><span>ⓘ</span><p>QuantCamp is an educational platform. Examples are for learning and are not investment advice.</p></div></aside></div>`;
}

export function lessonPage(courseId, lessonId) {
  const course = getCourse(courseId);
  if (!course || !course.lessons.length) return `<section class="not-found"><h1>Lesson unavailable</h1><p>This course does not yet have interactive lessons in the current release.</p><a class="button button-secondary" href="#/course/${courseId}">Return to course</a></section>`;
  const lessonIndex = course.lessons.findIndex(lesson => lesson.id === lessonId);
  if (lessonIndex < 0) return `<section class="not-found"><h1>Lesson not found</h1><a href="#/course/${courseId}">Return to course</a></section>`;
  const lesson = course.lessons[lessonIndex];
  const path = getPath(course.pathId);
  const complete = store.isLessonComplete(course.id, lesson.id);
  const doneCount = course.lessons.filter(item => store.isLessonComplete(course.id, item.id)).length;
  const progress = doneCount / course.lessons.length * 100;
  const previous = course.lessons[lessonIndex - 1];
  const next = course.lessons[lessonIndex + 1];
  const content = lesson.sections.map((section, index) => `<section class="lesson-section"><div class="lesson-section-heading"><span class="section-number">${String(index + 1).padStart(2,'0')}</span><h2>${esc(section.heading)}</h2></div>${(section.body || []).map(p => `<p>${esc(p)}</p>`).join('')}${section.formula ? `<div class="formula-box"><span>KEY RELATIONSHIP</span><div>${esc(section.formula).replaceAll('\n','<br>')}</div></div>` : ''}${section.code ? `<div class="lesson-code"><div class="code-window-top"><span class="code-dots"><i></i><i></i><i></i></span><span>PYTHON EXAMPLE</span><button data-action="copy-code" data-code="${esc(section.code)}">Copy code</button></div><pre><code>${esc(section.code)}</code></pre></div>` : ''}${section.note ? `<div class="lesson-note"><span>NOTE</span><p>${esc(section.note)}</p></div>` : ''}</section>`).join('');
  const objectivesMarkup = lesson.objectives?.length ? `<section class="lesson-detail-card lesson-objectives"><div class="eyebrow">LEARNING OBJECTIVES</div><ul>${lesson.objectives.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>` : '';
  const keyTermsMarkup = lesson.keyTerms?.length ? `<section class="lesson-detail-card lesson-key-terms"><div class="eyebrow">KEY TERMS</div><div class="key-term-list">${lesson.keyTerms.map(item => `<span>${esc(item)}</span>`).join('')}</div></section>` : '';
  const lessonNav = course.lessons.map((item, index) => {
    const isActive = item.id === lesson.id;
    const isDone = store.isLessonComplete(course.id, item.id);
    return `<a class="lesson-nav-item ${isActive ? 'active' : ''}" href="#/lesson/${course.id}/${item.id}"><span class="lesson-nav-state ${isDone ? 'done' : ''}">${isDone ? '✓' : String(index + 1).padStart(2,'0')}</span><span><strong>${esc(item.title)}</strong><small>${item.minutes} min</small></span></a>`;
  }).join('');
  return `<div class="lesson-topline"><a href="#/course/${course.id}" class="back-course">← ${esc(course.title)}</a><span>${path.code} <i>·</i> ${esc(path.shortTitle)}</span></div>
    <div class="lesson-workspace"><aside class="lesson-sidebar"><div class="lesson-sidebar-course"><span class="course-label">COURSE CONTENT</span><h3>${esc(course.title)}</h3><div class="lesson-sidebar-progress"><div class="progress-track"><span style="width:${pct(progress)}"></span></div><small>${doneCount} / ${course.lessons.length} lessons complete</small></div></div><div class="lesson-nav-list">${lessonNav}</div><a href="#/course/${course.id}" class="lesson-sidebar-back">← Course overview</a></aside>
    <article class="lesson-reader"><div class="lesson-reader-meta"><span class="chapter-tag">${esc(lesson.chapter)}</span><span>LESSON ${String(lessonIndex + 1).padStart(2,'0')} OF ${String(course.lessons.length).padStart(2,'0')}</span><span>◷ ${lesson.minutes} MIN</span></div><h1>${esc(lesson.title)}</h1><p class="lesson-deck">${esc(lesson.summary)}</p><div class="lesson-learning-card"><span class="learning-card-icon">◎</span><div><strong>In this lesson</strong><p>${lesson.objectives?.length ? 'Work through the objectives below, follow the derivations and examples, then test your understanding.' : 'Build an intuition for the concept, understand the mathematical structure, and connect it to quantitative finance.'}</p></div></div>${objectivesMarkup}${keyTermsMarkup}${content}
      ${renderLessonAssessments(course, lesson)}
      <div class="lesson-completion-panel"><div><span class="eyebrow">LESSON CHECKPOINT</span><h2>${complete ? 'Lesson completed.' : 'Ready to move forward?'}</h2><p>${complete ? 'Your progress is saved on this device. You can revisit this lesson at any time.' : 'Mark this lesson as complete when you are comfortable with the key ideas. You can return to it whenever you need a refresher.'}</p></div><div class="completion-actions">${previous ? `<a class="button button-secondary button-small" href="#/lesson/${course.id}/${previous.id}">← Previous</a>` : ''}${complete ? (next ? `<a class="button button-primary button-small" href="#/lesson/${course.id}/${next.id}">Next lesson →</a>` : `<a class="button button-primary button-small" href="#/course/${course.id}">Back to course →</a>`) : `<button class="button button-primary button-small" data-action="complete-lesson" data-course="${course.id}" data-lesson="${lesson.id}">Mark as complete ✓</button>`}</div></div>
      ${next && complete ? `<div class="next-lesson-card"><span class="course-label">UP NEXT</span><strong>${esc(next.title)}</strong><a href="#/lesson/${course.id}/${next.id}">Continue to next lesson →</a></div>` : ''}
    </article></div>`;
}
