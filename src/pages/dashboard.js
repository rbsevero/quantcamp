import { learningPaths, courseCatalog, getCourse } from '../data/curriculum.js';
import { store } from '../core/store.js';
import { esc, pct } from '../core/utils.js';
import { courseCard } from '../components/course-card.js';
import { buildAdaptivePlan } from '../core/adaptive.js';
import { achievementCatalog } from '../core/store.js';
import { buildLearningRecommendations, courseProgression, getCheckpointStatus, getLessonMastery, getMasterySummary, getReviewQueue, identifyWeakAreas, localDateKey } from '../core/learning-progression.js';
import { getStudyPlanStats } from '../core/study-planner.js';
import { buildExamReadiness, adaptivePracticeStats } from '../core/adaptive-practice.js';
import { buildCareerCompetencyProfile, buildCareerPortfolio } from '../core/career-development.js';

function progressFor(course) {
  if (!course?.lessons?.length) return 0;
  const done = course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length;
  return done / course.lessons.length * 100;
}
function pathStats(path) {
  const courses = courseCatalog.filter(course => course.pathId === path.id);
  const available = courses.filter(course => course.status === 'available');
  const total = available.reduce((sum, course) => sum + course.lessons.length, 0);
  const completed = available.reduce((sum, course) => sum + course.lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length, 0);
  return { courses, available, total, completed, progress: total ? completed / total * 100 : 0 };
}
function lessonState(course, lesson, currentKey) {
  if (store.isLessonComplete(course.id, lesson.id)) return 'completed';
  if (!store.isLessonUnlocked(course.id, lesson.id)) return 'locked';
  if (`${course.id}:${lesson.id}` === currentKey) return 'current';
  return 'available';
}
function renderUnit(course, unitIndex, currentKey) {
  const isLocked = course.status !== 'available';
  const lessons = course.lessons || [];
  const complete = lessons.filter(lesson => store.isLessonComplete(course.id, lesson.id)).length;
  const nodes = isLocked
    ? `<div class="qc-locked-preview"><span class="qc-lock">⌑</span><span>Course content unlocks as this curriculum module is released.</span></div>`
    : lessons.map((lesson, index) => {
        const state = lessonState(course, lesson, currentKey);
        const side = index % 2 ? 'right' : 'left';
        const href = `#/lesson/${encodeURIComponent(course.id)}/${encodeURIComponent(lesson.id)}`;
        const icon = state === 'completed' ? '✓' : state === 'current' ? '▶' : state === 'locked' ? '🔒' : '•';
        const mastery = getLessonMastery(store.get(), course.id, lesson.id);
        const status = state === 'completed' ? `COMPLETED · ${mastery.hasEvidence ? `${mastery.level.toUpperCase()} ${mastery.score}% MASTERY` : 'NO MASTERY EVIDENCE'}` : state === 'current' ? `CONTINUE HERE · ${mastery.hasEvidence ? `${mastery.level.toUpperCase()} ${mastery.score}%` : 'NO MASTERY EVIDENCE'}` : state === 'locked' ? 'LOCKED · COMPLETE THE PRIOR LESSON' : `${lesson.minutes || 10} MIN · ${mastery.hasEvidence ? `${mastery.level.toUpperCase()} ${mastery.score}%` : 'AVAILABLE'}`;
        const node = `<span class="qc-lesson-node ${state}" aria-label="${esc(lesson.title)} — ${state}"><span>${icon}</span></span><span class="qc-lesson-label ${state}"><strong>${esc(lesson.title)}</strong><small>${status}</small></span>`;
        return `<div class="qc-map-node-row ${side} ${state}">${state === 'locked' ? `<div class="qc-lesson-map-locked" aria-disabled="true" title="Complete the preceding lesson to unlock">${node}</div>` : `<a class="qc-lesson-map-link" href="${href}" aria-label="Open ${esc(lesson.title)}">${node}</a>`}</div>`;
      }).join('');
  return `<section class="qc-unit ${isLocked ? 'is-locked' : ''}">
    <div class="qc-unit-heading">
      <div class="qc-unit-number">${String(unitIndex + 1).padStart(2, '0')}</div>
      <div class="qc-unit-title"><span>UNIT ${String(unitIndex + 1).padStart(2, '0')} · ${esc(course.level || 'QUANT FOUNDATIONS').toUpperCase()}</span><h3>${esc(course.title)}</h3><p>${esc(course.description)}</p></div>
      <div class="qc-unit-progress">${isLocked ? 'LOCKED' : `${complete}/${lessons.length}`}<small>${isLocked ? 'COMING SOON' : 'LESSONS'}</small></div>
    </div>
    <div class="qc-unit-map">${nodes || '<div class="qc-no-lessons">Instructional lessons are being prepared for this course.</div>'}</div>
    ${!isLocked ? `<a class="qc-unit-footer" href="#/course/${encodeURIComponent(course.id)}">Course overview <span>↗</span></a>` : ''}
  </section>`;
}
function renderPathMap(path, currentKey) {
  const stats = pathStats(path);
  // Keep the full curriculum visible, including planned courses, while rendering every available lesson.
  const units = stats.courses.map((course, index) => renderUnit(course, index, currentKey)).join('');
  return `<div class="qc-path-map">
    <div class="qc-path-intro"><div><span class="qc-map-eyebrow">${esc(path.code)} · ${esc(path.level)}</span><h2>${esc(path.title)}</h2><p>${esc(path.description)}</p></div><div class="qc-map-progress"><strong>${pct(stats.progress)}</strong><span>AVAILABLE LESSONS</span><div class="progress-track"><i style="width:${pct(stats.progress)}%"></i></div><small>${stats.completed} of ${stats.total} completed</small></div></div>
    <div class="qc-start-marker"><span>✦</span><div><strong>Your learning trail</strong><small>Complete lessons to build momentum through this pathway.</small></div></div>
    ${units}
    <div class="qc-finish-marker"><span>◎</span><div><strong>Pathway milestone</strong><small>Keep progressing through the available curriculum.</small></div></div>
  </div>`;
}
function renderGamificationPanel(state) {
  const game = state.gamification;
  const todayXP = store.getDailyXP();
  const goal = game.dailyGoal || 20;
  const goalPct = Math.min(100, Math.round(todayXP / goal * 100));
  const streak = store.getCurrentStreak();
  const weeklyXP = store.getWeeklyXP();
  const tier = weeklyXP >= 900 ? 'Diamond' : weeklyXP >= 500 ? 'Platinum' : weeklyXP >= 250 ? 'Gold' : weeklyXP >= 100 ? 'Silver' : 'Bronze';
  const peers = [
    { name: 'Delta Learner', initials: 'Δ', xp: 420 },
    { name: 'Market Mapper', initials: 'M', xp: 285 },
    { name: 'Sigma Scholar', initials: 'Σ', xp: 160 },
    { name: 'Vector Pilot', initials: 'V', xp: 75 }
  ];
  const rank = 1 + peers.filter(peer => peer.xp >= weeklyXP).length;
  const leaderboard = [...peers, { name: 'You', initials: 'YOU', xp: weeklyXP, isYou: true }]
    .sort((a, b) => b.xp - a.xp)
    .map((entry, index) => `<div class="qc-league-row ${entry.isYou ? 'is-you' : ''}"><span class="qc-league-rank">${index + 1}</span><span class="qc-league-avatar">${entry.initials}</span><strong>${entry.name}</strong><b>${entry.xp} XP</b></div>`).join('');
  const unlocked = achievementCatalog.filter(item => game.achievements.includes(item.id));
  const badgeCards = achievementCatalog.map(item => {
    const earned = game.achievements.includes(item.id);
    return `<article class="qc-badge-card ${earned ? 'earned' : 'locked'}"><span class="qc-badge-icon">${item.icon}</span><div><strong>${item.title}</strong><small>${item.description}</small></div><b>${earned ? '✓' : '⌑'}</b></article>`;
  }).join('');
  const goalOptions = [10,20,30,50].map(value => `<option value="${value}" ${goal === value ? 'selected' : ''}>${value} XP / day</option>`).join('');
  return `<section class="qc-gamification-grid">
    <article class="qc-game-card qc-goal-card"><div class="qc-game-card-top"><span class="qc-card-eyebrow">DAILY QUEST</span><span class="qc-game-emoji">✦</span></div><h3>${todayXP >= goal ? 'Daily goal complete!' : 'A little progress adds up.'}</h3><div class="qc-goal-numbers"><strong>${todayXP}<small> / ${goal} XP</small></strong><span>${goalPct}%</span></div><div class="qc-game-progress"><i style="width:${goalPct}%"></i></div><div class="qc-goal-controls"><label for="qc-daily-goal">Daily target</label><select id="qc-daily-goal">${goalOptions}</select></div><p>${todayXP >= goal ? 'You reached today’s XP target. Keep learning at your own pace.' : `${goal - todayXP} XP to reach today’s target.`}</p></article>
    <article class="qc-game-card qc-streak-card"><div class="qc-game-card-top"><span class="qc-card-eyebrow">LEARNING STREAK</span><span class="qc-game-emoji">🔥</span></div><div class="qc-streak-number">${streak}<small> day${streak === 1 ? '' : 's'}</small></div><p>${streak ? 'Your consecutive learning days are counted using your local calendar.' : 'Complete a lesson or learning activity today to start your streak.'}</p><div class="qc-streak-best">Longest streak <strong>${game.streakBest || 0} days</strong></div></article>
    <article class="qc-game-card qc-hearts-card"><div class="qc-game-card-top"><span class="qc-card-eyebrow">PRACTICE HEARTS</span><span class="qc-game-emoji">♥</span></div><div class="qc-hearts-display">${game.heartsEnabled ? '♥'.repeat(game.hearts) + '♡'.repeat(game.maxHearts - game.hearts) : '<span class="qc-hearts-off">OFF</span>'}</div><p>${game.heartsEnabled ? `${game.hearts} of ${game.maxHearts} hearts available. Incorrect graded practice answers use one heart.` : 'Practice without lives is enabled. You can still use mistake review to strengthen concepts.'}</p><button class="button button-ghost button-small" data-action="toggle-hearts">${game.heartsEnabled ? 'Turn hearts off' : 'Turn hearts on'}</button><a class="qc-review-link" href="#/practice">Review missed questions ↗</a></article>
  </section>
  <section class="qc-social-grid">
    <article class="qc-game-card qc-league-card"><div class="qc-social-heading"><div><span class="qc-card-eyebrow">WEEKLY XP LEAGUE</span><h3>${tier} League</h3></div><span class="qc-league-medal">${tier === 'Diamond' ? '◆' : tier === 'Platinum' ? '✧' : tier === 'Gold' ? '★' : tier === 'Silver' ? '◇' : '●'}</span></div><div class="qc-league-status"><strong>#${rank}</strong><span>your position in this local demo</span><b>${weeklyXP} XP this week</b></div><div class="qc-league-list">${leaderboard}</div><p class="qc-demo-note">Local demonstration only. Sample learner names and scores are illustrative benchmarks, not real users. QuantCamp has no multiplayer league service or account sync.</p></article>
    <article class="qc-game-card qc-achievements-card"><div class="qc-social-heading"><div><span class="qc-card-eyebrow">MILESTONES & BADGES</span><h3>Achievements</h3></div><strong class="qc-achievement-count">${unlocked.length}/${achievementCatalog.length}</strong></div><div class="qc-achievement-grid">${badgeCards}</div><p class="qc-demo-note">Badges unlock automatically when their saved learning conditions are met.</p></article>
  </section>`;
}


function renderStudyPlanOverview(state) {
  const plan = state.studyPlan;
  if (!plan) return `<section class="dashboard-study-plan dashboard-study-plan-empty"><div class="dashboard-study-plan-icon">▦</div><div><div class="eyebrow">YOUR NEXT MILESTONE</div><h2>Build a personal study schedule</h2><p>Turn a course goal and your weekly availability into dated lessons and review sessions.</p></div><a class="button button-primary button-small" href="#/plan">Create a plan →</a></section>`;
  const stats = getStudyPlanStats(state, plan);
  const next = stats.nextTask;
  const nextLabel = next ? `${next.status === 'locked' ? 'Waiting for prerequisite · ' : ''}${next.type === 'review' ? 'Review' : 'Lesson'} · ${next.lessonTitle}` : stats.total ? 'All scheduled sessions completed' : (plan.summary?.unscheduledLessons || plan.summary?.unscheduledReviews) ? 'No sessions fit within this target window' : 'All planned learning completed';
  return `<section class="dashboard-study-plan"><div class="dashboard-study-plan-icon">▦</div><div class="dashboard-study-plan-main"><div class="eyebrow">YOUR STUDY PLAN · ${plan.status === 'paused' ? 'PAUSED' : 'ACTIVE'}</div><h2>${esc(plan.courseTitle || 'Course goal')}</h2><p>${stats.completed}/${stats.total} scheduled sessions complete · target ${esc(plan.targetDate)}</p><div class="dashboard-study-plan-track"><i style="width:${stats.percent}%"></i></div><small>${esc(nextLabel)}</small></div><div class="dashboard-study-plan-side"><strong>${stats.percent}%</strong><a href="#/plan">Open calendar →</a></div></section>`;
}

function renderAdaptiveLearning(state) {
  const mastery = getMasterySummary(state);
  const queue = getReviewQueue(state);
  const weakAreas = identifyWeakAreas(state);
  const recommendations = buildLearningRecommendations(state);
  const dueItems = [...queue.overdue, ...queue.dueToday].slice(0, 4);
  const reviewMarkup = dueItems.length ? dueItems.map(item => {
    const overdue = item.nextReviewDate < localDateKey();
    return `<div class="adaptive-review-item ${overdue ? 'is-overdue' : 'is-due'}"><span class="adaptive-review-status">${overdue ? 'OVERDUE' : 'DUE TODAY'}</span><span class="adaptive-review-main"><strong>${esc(item.lesson.title)}</strong><small>${esc(item.course.title)} · next review ${esc(item.nextReviewDate)}</small></span><button class="button button-secondary button-small" data-action="start-review" data-course="${item.courseId}" data-lesson="${item.lessonId}">Review →</button></div>`;
  }).join('') : `<div class="adaptive-empty"><strong>No reviews due today.</strong><p>Great work keeping up with your learning schedule.</p></div>`;
  const upcomingMarkup = queue.upcoming.slice(0, 4).map(item => `<div class="adaptive-upcoming-item"><span><strong>${esc(item.lesson.title)}</strong><small>${esc(item.course.title)}</small></span><b>${esc(item.nextReviewDate)}</b></div>`).join('') || `<div class="adaptive-empty compact">No upcoming reviews have been scheduled yet.</div>`;
  const weakMarkup = weakAreas.slice(0, 4).map(item => `<a class="adaptive-weak-item" href="${item.href}"><span><strong>${esc(item.topic)}</strong><small>${esc(item.courseTitle)} · ${item.attempts} attempts</small></span><b>${item.score}%</b><em>${esc(item.suggestedAction)} →</em></a>`).join('') || `<div class="adaptive-empty"><strong>No weak areas detected.</strong><p>A topic appears here after at least four linked attempts show low performance. Keep completing checks and exercises.</p></div>`;
  const next = recommendations[0];
  const nextMarkup = next ? `<article class="adaptive-recommendation-card"><div class="adaptive-recommend-priority">PRIORITY ${next.priority} · ${esc(next.type.replaceAll('-', ' ').toUpperCase())}</div><h3>${esc(next.title)}</h3><p>${esc(next.description)}</p><div class="adaptive-recommend-reason"><strong>Why this is recommended</strong><span>${esc(next.reason)}</span><small>${esc(next.evidence)}</small></div>${next.type === 'review' ? `<button class="button button-primary button-small" data-action="start-review" data-course="${next.courseId}" data-lesson="${next.lessonId}">${esc(next.actionLabel)} →</button>` : `<a class="button button-primary button-small" href="${next.href}">${esc(next.actionLabel)} →</a>`}</article>` : `<div class="adaptive-empty"><strong>Your next learning step will appear here.</strong><p>Complete an assessment or continue an available course to generate recommendations.</p></div>`;
  const examReadiness = buildExamReadiness(state);
  const practiceStats = adaptivePracticeStats(state);
  const readinessScore = examReadiness.readinessScore === null ? '—' : `${examReadiness.readinessScore}%`;
  const courseMarkup = state.startedCourses.slice(0, 4).map(id => {
    const course = courseCatalog.find(item => item.id === id && item.status === 'available');
    if (!course) return '';
    const progression = courseProgression(course, state);
    const completed = progression.filter(item => item.completed).length;
    const checkpoint = getCheckpointStatus(state, course.id, store.getCheckpointPassingScore(course.id));
    const proficient = progression.filter(item => ['Proficient', 'Mastered'].includes(item.mastery.level)).length;
    return `<a class="adaptive-course-row" href="#/course/${course.id}"><span><strong>${esc(course.title)}</strong><small>${completed}/${course.lessons.length} completed · ${proficient} proficient/mastered · checkpoint ${checkpoint.status.toLowerCase()}</small></span><b>${Math.round(completed / Math.max(1, course.lessons.length) * 100)}%</b></a>`;
  }).join('') || `<div class="adaptive-empty compact">Start a course to track lesson progression and its checkpoint here.</div>`;
  return `<section class="adaptive-learning-section">
    <div class="adaptive-section-heading"><div><div class="eyebrow">PERSONALIZED LEARNING</div><h2>Adaptive learning</h2><p>Recommendations update as you complete checks, exercises, coding challenges, and assessments.</p></div><a class="text-link" href="#/progress">Learning analytics ↗</a></div>
    <div class="adaptive-mastery-overview"><div class="mastery-mastered"><strong>${mastery.Mastered}</strong><span>Mastered</span></div><div class="mastery-proficient"><strong>${mastery.Proficient}</strong><span>Proficient</span></div><div class="mastery-developing"><strong>${mastery.Developing}</strong><span>Developing</span></div><div class="mastery-beginning"><strong>${mastery.Beginning}</strong><span>Beginning</span></div><small>${mastery.evidenceBacked} of ${mastery.total} lessons have performance evidence. Lessons without evidence remain at Beginning and are not treated as mastered.</small></div>
    <div class="adaptive-dashboard-grid">
      <section class="adaptive-panel adaptive-review-panel"><div class="adaptive-panel-heading"><div><span class="eyebrow">SPACED REPETITION</span><h3>Review queue</h3></div><strong>${queue.dueCount} due</strong></div><div class="adaptive-review-list">${reviewMarkup}</div><div class="adaptive-upcoming"><div class="adaptive-subheading">UPCOMING REVIEWS</div>${upcomingMarkup}</div></section>
      <section class="adaptive-panel adaptive-weak-panel"><div class="adaptive-panel-heading"><div><span class="eyebrow">SKILL GAPS</span><h3>Topics to reinforce</h3></div><strong>${weakAreas.length}</strong></div><div class="adaptive-weak-list">${weakMarkup}</div></section>
      <section class="adaptive-panel adaptive-next-panel"><div class="adaptive-panel-heading"><div><span class="eyebrow">ADAPTIVE NEXT STEP</span><h3>Recommended for you</h3></div><span class="adaptive-spark">✦</span></div>${nextMarkup}<div class="adaptive-recommendation-list">${recommendations.slice(1, 4).map(item => `<div class="adaptive-secondary-recommendation"><span><strong>${esc(item.title)}</strong><small>${esc(item.reason)}</small></span><a href="${item.href}">Open →</a></div>`).join('')}</div></section>
      <section class="adaptive-panel adaptive-courses-panel"><div class="adaptive-panel-heading"><div><span class="eyebrow">COURSE PROGRESSION</span><h3>Your active courses</h3></div><a class="text-link" href="#/courses">Browse ↗</a></div><div class="adaptive-course-list">${courseMarkup}</div></section>
    </div>
    <section class="adaptive-exam-readiness"><div class="adaptive-exam-readiness-copy"><div class="eyebrow">ASSESSMENT PREPARATION</div><h3>Exam readiness · ${esc(examReadiness.status)}</h3><p>${esc(examReadiness.recommendation)}</p><small>${examReadiness.attempts} recent mapped assessments · ${practiceStats.sessionsCompleted} adaptive practice sessions completed</small></div><div class="adaptive-exam-readiness-score"><strong>${readinessScore}</strong><a class="button button-primary button-small" href="#/exams">View readiness →</a></div></section>
  </section>`;
}


function renderCareerOverview(state) {
  const competency = buildCareerCompetencyProfile(state);
  const portfolio = buildCareerPortfolio(state);
  const score = competency.readinessScore === null ? '—' : `${competency.readinessScore}/100`;
  const nextGap = competency.skillGaps[0] || competency.evidenceGaps[0];
  return `<section class="career-dashboard-card"><div class="career-dashboard-copy"><div class="eyebrow">CAREER DEVELOPMENT</div><h2>${esc(competency.role.label)}</h2><p>${esc(competency.readinessScore === null ? 'Build your competency profile with linked lesson checks and practical exercises.' : `${competency.measuredDomains} of ${competency.totalDomains} required skills have performance evidence.`)}</p>${nextGap ? `<small>Next focus: ${esc(nextGap.label)} · ${esc(nextGap.evidenceStatus === 'measured' ? `${nextGap.score}% evidence score` : 'more evidence needed')}</small>` : ''}</div><div class="career-dashboard-kpis"><strong>${score}</strong><span>Evidence index</span><strong>${portfolio.featuredCount}</strong><span>Featured portfolio items</span></div><a class="button button-primary button-small" href="#/career">Open career pathways →</a></section>`;
}

export function dashboardPage() {
  const state = store.get();
  const profile = state.profile;
  const started = state.startedCourses.map(id => getCourse(id)).filter(Boolean);
  const recent = state.lastVisited ? getCourse(state.lastVisited.courseId) : (started[0] || getCourse('mathematical-foundations'));
  const defaultPath = learningPaths.find(path => path.id === (profile.learningPath || recent?.pathId || 'mathematics')) || learningPaths[0];
  const selectedPath = defaultPath || learningPaths[0];
  const firstIncomplete = courseCatalog
    .filter(course => course.pathId === selectedPath.id && course.status === 'available')
    .flatMap(course => course.lessons.map(lesson => ({course, lesson})))
    .find(item => !store.isLessonComplete(item.course.id, item.lesson.id) && store.isLessonUnlocked(item.course.id, item.lesson.id));
  let currentKey = firstIncomplete ? `${firstIncomplete.course.id}:${firstIncomplete.lesson.id}` : null;
  let resume = firstIncomplete;
  if (state.lastVisited) {
    const lastCourse = getCourse(state.lastVisited.courseId);
    const lastLesson = lastCourse?.lessons.find(lesson => lesson.id === state.lastVisited.lessonId);
    if (lastCourse && lastLesson && lastCourse.pathId === selectedPath.id && !store.isLessonComplete(lastCourse.id, lastLesson.id) && store.isLessonUnlocked(lastCourse.id, lastLesson.id)) resume = {course:lastCourse, lesson:lastLesson};
  }
  if (resume) currentKey = `${resume.course.id}:${resume.lesson.id}`;
  const adaptive = buildAdaptivePlan(state);
  const suggested = adaptive.recommended[0]?.course || getCourse('mathematical-foundations');
  const learningRecommendations = buildLearningRecommendations(state);
  const topRecommendation = learningRecommendations[0];
  const allStats = learningPaths.map(path => ({path, ...pathStats(path)}));
  const completed = state.completedLessons.length;
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7)); weekStart.setHours(0,0,0,0);
  const activeDays = state.activity.filter(day => new Date(`${day}T00:00:00`).getTime() >= weekStart.getTime()).length;
  const firstName = (profile.name || 'Learner').split(' ')[0];
  const hour = new Date().getHours();
  const salutation = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const continueHref = resume ? `#/lesson/${resume.course.id}/${resume.lesson.id}` : '#/paths';
  const continueTitle = resume?.lesson.title || 'Explore your learning paths';
  const pathOptions = learningPaths.map(path => `<option value="${path.id}" ${path.id === selectedPath.id ? 'selected' : ''}>${esc(path.shortTitle || path.title)}</option>`).join('');
  const pathMap = renderPathMap(selectedPath, currentKey);
  const featured = [getCourse('mathematical-foundations'),getCourse('probability-introduction'),getCourse('python-fundamentals')].filter(Boolean);
  return `<section class="qc-home-hero">
      <div class="qc-hero-copy"><div class="qc-hello">${salutation}, ${esc(firstName)} <span class="qc-wave">✦</span></div><h1>Small steps.<br><em>Serious quant skills.</em></h1><p>Your learning path turns mathematical foundations, statistics, programming, and financial models into a clear daily journey.</p><a class="button button-primary" href="${continueHref}">${resume ? 'Continue learning' : 'Explore learning paths'} <span>→</span></a></div>
      <div class="qc-mascot" aria-label="QuantCamp mascot, a friendly mathematical owl"><div class="qc-mascot-orbit orbit-a"></div><div class="qc-mascot-orbit orbit-b"></div><div class="qc-owl"><div class="qc-owl-ear left"></div><div class="qc-owl-ear right"></div><div class="qc-owl-eyes"><i></i><i></i></div><div class="qc-owl-beak"></div><div class="qc-owl-belly">∑</div></div><span class="qc-mascot-note">YOUR QUANT COMPANION</span></div>
    </section>
    <section class="qc-continue-card">
      <div class="qc-continue-icon">▶</div><div class="qc-continue-main"><span class="qc-map-eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>${esc(continueTitle)}</h2><p>${resume ? `${esc(resume.course.title)} · ${resume.lesson.minutes || 10} min lesson` : 'Choose a pathway and begin your next lesson.'}</p></div><a class="button button-primary button-small" href="${continueHref}">${resume ? 'Continue' : 'Choose path'} <span>→</span></a>
    </section>
    <section class="qc-overview-grid">
      <article class="qc-overview-card"><span class="qc-overview-icon">✓</span><div><strong>${completed}</strong><small>Lessons completed</small></div></article>
      <article class="qc-overview-card"><span class="qc-overview-icon">▤</span><div><strong>${state.startedCourses.length}</strong><small>Courses started</small></div></article>
      <article class="qc-overview-card"><span class="qc-overview-icon">◷</span><div><strong>${activeDays}</strong><small>Active days this week</small></div></article>
      <article class="qc-overview-card"><span class="qc-overview-icon">⌘</span><div><strong>${learningPaths.length}</strong><small>Learning paths</small></div></article>
    </section>
    ${renderGamificationPanel(state)}
    ${renderStudyPlanOverview(state)}
    ${renderAdaptiveLearning(state)}
    ${renderCareerOverview(state)}
    <section class="qc-map-section">
      <div class="qc-map-toolbar"><div><span class="qc-map-eyebrow">YOUR LEARNING ADVENTURE</span><h2>Learning path</h2><p>Follow the trail, one concept at a time.</p></div><label class="qc-path-picker"><span>PATHWAY</span><select id="qc-path-select">${pathOptions}</select></label></div>
      ${pathMap}
    </section>
    <section class="qc-lower-grid">
      <article class="qc-daily-card"><div class="qc-card-eyebrow">YOUR WEEKLY RHYTHM</div><h3>Build a steady study habit</h3><p>You planned ${profile.weeklyHours || 6} study hours each week. ${activeDays} day${activeDays===1?'':'s'} with learning activity recorded so far this week.</p><div class="qc-week-dots">${['M','T','W','T','F','S','S'].map((day,i)=>{const d=new Date(weekStart);d.setDate(d.getDate()+i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return `<span class="${state.activity.includes(key)?'active':''}"><i>${day}</i><b>${state.activity.includes(key)?'✓':'·'}</b></span>`}).join('')}</div><a href="#/progress" class="qc-subtle-link">View learning analytics ↗</a></article>
      <article class="qc-recommend-card"><div class="qc-card-eyebrow">RECOMMENDED NEXT STEP</div><h3>${esc(topRecommendation?.title || suggested.title)}</h3><p>${esc(topRecommendation?.reason || suggested.description)}</p><div class="qc-recommend-foot"><span>${esc(topRecommendation?.evidence || `${suggested.minutes || '—'} min · ${suggested.lessons.length} lessons`)}</span><a href="${topRecommendation?.href || `#/course/${suggested.id}`}">${topRecommendation?.actionLabel || 'Explore course'} ↗</a></div></article>
    </section>
    <section class="qc-featured"><div class="section-heading"><div><div class="eyebrow">KEEP BUILDING YOUR TOOLKIT</div><h2>Featured courses</h2></div><a class="text-link" href="#/courses">Browse course catalog ↗</a></div><div class="course-grid course-grid-three">${featured.map(course=>courseCard(course,progressFor(course),true)).join('')}</div></section>
    <section class="qc-path-overview"><div class="section-heading"><div><div class="eyebrow">THE BIG PICTURE</div><h2>Explore all learning paths</h2><p>Move from core mathematics toward research, pricing, and risk.</p></div><a class="text-link" href="#/paths">All paths ↗</a></div><div class="qc-path-pills">${allStats.map(({path,progress})=>`<a href="#/paths"><span>${path.icon}</span><strong>${esc(path.shortTitle || path.title)}</strong><small>${pct(progress)} complete</small></a>`).join('')}</div></section>`;
}
