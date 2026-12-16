import { courseCatalog, getCourse } from '../data/curriculum.js';
import { buildAdaptivePlan } from './adaptive.js';

/** Central Stage H policy. Keep checkpoint and review defaults in one place. */
export const LEARNING_CONFIG = Object.freeze({
  checkpoint: Object.freeze({ defaultPassingScore: 80, minimumPassingScore: 50, maximumPassingScore: 100 }),
  spacedRepetition: Object.freeze({ intervalsDays: Object.freeze([1, 3, 7, 14, 30]), failedReviewIntervalDays: 1, minimumSuccessScore: 80 }),
  mastery: Object.freeze({ rollingWindow: 12, priorScore: 70, priorWeight: 1.5, masteredMinimumAttempts: 8 }),
  weakAreas: Object.freeze({ minimumAttempts: 4, maximumScore: 70 })
});


const SOURCE_WEIGHTS = Object.freeze({
  'knowledge check': 1,
  'interactive exercise': 1.25,
  'coding challenge': 1.5,
  'practice exercise': 1,
  'course assessment': 1.15
});

export function localDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return localDateKey(new Date());
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function addLocalDays(dateKey, days) {
  const [year, month, day] = String(dateKey).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + Number(days || 0));
  return localDateKey(date);
}

export function isLessonUnlocked(course, completedLessons = [], lessonId) {
  if (!course || !Array.isArray(course.lessons)) return false;
  const index = course.lessons.findIndex(lesson => lesson.id === lessonId);
  if (index < 0) return false;
  const key = `${course.id}:${lessonId}`;
  // A learner can always revisit a lesson they have already completed.
  if (completedLessons.includes(key)) return true;
  if (index === 0) return true;
  return completedLessons.includes(`${course.id}:${course.lessons[index - 1].id}`);
}

function validScore(value) {
  const score = Number(value);
  if (!Number.isFinite(score)) return null;
  return Math.max(0, Math.min(1, score));
}

/** Collect only evidence explicitly linked to this course and lesson. */
export function collectLessonEvidence(state = {}, courseId, lessonId) {
  const evidence = [];
  const add = (items, source, scoreOf = item => item.correct ? 1 : 0) => {
    for (const item of Array.isArray(items) ? items : []) {
      if (item.courseId !== courseId || item.lessonId !== lessonId) continue;
      const score = validScore(scoreOf(item));
      if (score === null) continue;
      evidence.push({ source, score, at: item.at || item.date || null, weight: SOURCE_WEIGHTS[source] || 1 });
    }
  };

  add(state.lessonChecks, 'knowledge check');
  add(state.interactiveExerciseAttempts, 'interactive exercise');
  add(state.codingAttempts, 'coding challenge');
  add(state.practiceAttempts, 'practice exercise');

  for (const attempt of Array.isArray(state.examAttempts) ? state.examAttempts : []) {
    for (const response of Array.isArray(attempt.responses) ? attempt.responses : []) {
      if (response.courseId !== courseId || response.lessonId !== lessonId) continue;
      const score = validScore(response.score);
      if (score === null) continue;
      evidence.push({ source: 'course assessment', score, at: attempt.date || attempt.at || null, weight: SOURCE_WEIGHTS['course assessment'] });
    }
  }

  return evidence.map((item, index) => ({ ...item, _index: index }))
    .sort((a, b) => new Date(a.at || 0).getTime() - new Date(b.at || 0).getTime() || a._index - b._index)
    .map(({ _index, ...item }) => item);
}

export function masteryFromEvidence(evidence = []) {
  const all = Array.isArray(evidence) ? evidence : [];
  const recent = all.slice(-LEARNING_CONFIG.mastery.rollingWindow);
  if (!recent.length) {
    return { score: null, level: 'Beginning', attempts: 0, latestEvidenceAt: null, hasEvidence: false, sourceCounts: {} };
  }
  const weightedPoints = recent.reduce((sum, item) => sum + item.score * (item.weight || 1), 0);
  const totalWeight = recent.reduce((sum, item) => sum + (item.weight || 1), 0);
  const priorWeight = LEARNING_CONFIG.mastery.priorWeight;
  // Evidence scores are stored as fractions (0..1), while the prior and UI use percentages (0..100).
  const score = Math.round(((weightedPoints + (LEARNING_CONFIG.mastery.priorScore / 100) * priorWeight) / (totalWeight + priorWeight)) * 1000) / 10;
  let level = score < 60 ? 'Beginning' : score < 80 ? 'Developing' : score < 95 ? 'Proficient' : 'Mastered';
  if (level === 'Mastered' && all.length < LEARNING_CONFIG.mastery.masteredMinimumAttempts) level = 'Proficient';
  const sourceCounts = {};
  recent.forEach(item => { sourceCounts[item.source] = (sourceCounts[item.source] || 0) + 1; });
  const latestEvidenceAt = recent.reduce((latest, item) => {
    if (!item.at) return latest;
    const time = new Date(item.at).getTime();
    return Number.isFinite(time) && (!latest || time > new Date(latest).getTime()) ? item.at : latest;
  }, null);
  return { score, level, attempts: all.length, rollingAttempts: recent.length, latestEvidenceAt, hasEvidence: true, sourceCounts };
}

export function getLessonMastery(state, courseId, lessonId) {
  const evidence = collectLessonEvidence(state, courseId, lessonId);
  return masteryFromEvidence(evidence);
}

export function getMasterySummary(state) {
  const summary = { Beginning: 0, Developing: 0, Proficient: 0, Mastered: 0, total: 0, evidenceBacked: 0 };
  for (const course of courseCatalog.filter(item => item.status === 'available')) {
    for (const lesson of course.lessons) {
      const mastery = getLessonMastery(state, course.id, lesson.id);
      summary[mastery.level]++;
      summary.total++;
      if (mastery.hasEvidence) summary.evidenceBacked++;
    }
  }
  return summary;
}

export function getReviewInterval(successfulReviews) {
  const intervals = LEARNING_CONFIG.spacedRepetition.intervalsDays;
  const count = Math.max(1, Number(successfulReviews) || 1);
  return intervals[Math.min(count - 1, intervals.length - 1)];
}

export function getReviewQueue(state, today = localDateKey()) {
  const records = Object.values(state.reviewSchedule || {}).filter(record => record?.courseId && record?.lessonId && record.nextReviewDate);
  const overdue = [];
  const dueToday = [];
  const upcoming = [];
  for (const record of records) {
    const course = getCourse(record.courseId);
    const lesson = course?.lessons.find(item => item.id === record.lessonId);
    if (!course || !lesson) continue;
    // A diagnostic can exist for a lesson encountered in a course exam before its sequence is unlocked.
    // Keep that review record, but surface it only after the learner can actually open the lesson.
    if (!isLessonUnlocked(course, state.completedLessons || [], record.lessonId)) continue;
    const enriched = { ...record, course, lesson, key: `${record.courseId}:${record.lessonId}` };
    if (record.nextReviewDate < today) overdue.push(enriched);
    else if (record.nextReviewDate === today) dueToday.push(enriched);
    else upcoming.push(enriched);
  }
  const sortDue = (a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate);
  overdue.sort(sortDue);
  dueToday.sort(sortDue);
  upcoming.sort(sortDue);
  return { overdue, dueToday, upcoming, dueCount: overdue.length + dueToday.length };
}

export function identifyWeakAreas(state) {
  const weak = [];
  const evidenceConfig = LEARNING_CONFIG.weakAreas;
  for (const course of courseCatalog.filter(item => item.status === 'available')) {
    for (const lesson of course.lessons) {
      const evidence = collectLessonEvidence(state, course.id, lesson.id);
      if (evidence.length < evidenceConfig.minimumAttempts) continue;
      const mastery = masteryFromEvidence(evidence);
      if (mastery.score === null || mastery.score >= evidenceConfig.maximumScore) continue;
      const unlocked = isLessonUnlocked(course, state.completedLessons || [], lesson.id);
      weak.push({
        courseId: course.id, courseTitle: course.title,
        lessonId: lesson.id, lessonTitle: lesson.title,
        topic: lesson.title, score: mastery.score, attempts: evidence.length,
        latestEvidenceAt: mastery.latestEvidenceAt, masteryLevel: mastery.level, unlocked,
        suggestedAction: !unlocked ? 'Continue course to unlock' : mastery.score < 60 ? 'Review lesson' : 'Practice more',
        href: unlocked ? `#/lesson/${course.id}/${lesson.id}` : `#/course/${course.id}`
      });
    }
  }
  return weak.sort((a, b) => a.score - b.score || b.attempts - a.attempts);
}

function findNextLesson(state, preferredCourseId = null) {
  const courses = courseCatalog.filter(item => item.status === 'available');
  const ordered = [];
  const preferred = getCourse(preferredCourseId || state.lastVisited?.courseId);
  if (preferred) ordered.push(preferred);
  for (const id of [...(state.startedCourses || [])].reverse()) {
    const course = getCourse(id);
    if (course && !ordered.some(item => item.id === course.id)) ordered.push(course);
  }
  for (const course of courses) if (!ordered.some(item => item.id === course.id)) ordered.push(course);
  for (const course of ordered) {
    const lesson = course.lessons.find(item => !((state.completedLessons || []).includes(`${course.id}:${item.id}`)) && isLessonUnlocked(course, state.completedLessons || [], item.id));
    if (lesson) return { course, lesson };
  }
  return null;
}

/** Priority order: reviews, weak lessons, next sequential lesson, career-aligned expansion. */
export function buildLearningRecommendations(state) {
  const recommendations = [];
  const seen = new Set();
  const add = item => {
    const key = `${item.courseId}:${item.lessonId}`;
    if (!item.courseId || !item.lessonId || seen.has(key)) return;
    seen.add(key);
    recommendations.push(item);
  };
  const queue = getReviewQueue(state);
  for (const item of [...queue.overdue, ...queue.dueToday]) {
    const mastery = getLessonMastery(state, item.courseId, item.lessonId);
    const overdueDays = Math.max(0, Math.round((new Date(`${localDateKey()}T12:00:00`) - new Date(`${item.nextReviewDate}T12:00:00`)) / 86400000));
    add({ priority: 1, type: 'review', courseId: item.courseId, lessonId: item.lessonId,
      title: `Review ${item.lesson.title}`, description: item.nextReviewDate < localDateKey() ? 'This scheduled review is overdue.' : 'Your scheduled review is due today.',
      reason: item.nextReviewDate < localDateKey() ? `Your review is ${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue.` : 'This lesson is scheduled for review today.',
      evidence: mastery.hasEvidence ? `Latest evidence: ${mastery.score}% across ${mastery.attempts} recorded attempts; mastery is ${mastery.level.toLowerCase()}.` : 'Revisit the key ideas and complete a knowledge check.',
      href: `#/lesson/${item.courseId}/${item.lessonId}`, actionLabel: 'Start review', nextReviewDate: item.nextReviewDate });
  }
  for (const weak of identifyWeakAreas(state)) {
    const mastery = getLessonMastery(state, weak.courseId, weak.lessonId);
    add({ priority: 2, type: 'weak-area', courseId: weak.courseId, lessonId: weak.lessonId,
      title: `${weak.suggestedAction}: ${weak.lessonTitle}`,
      description: `Recent performance is ${weak.score}% across ${weak.attempts} linked attempts.`,
      reason: !weak.unlocked ? `Your lesson-level diagnostics show this topic needs reinforcement. Complete the preceding lesson to unlock ${weak.lessonTitle}.` : weak.score < 60 ? 'Repeated assessment evidence suggests this concept needs reinforcement.' : 'Your performance is developing; additional practice should strengthen retention.',
      evidence: `${mastery.attempts} attempts · ${mastery.score}% rolling evidence score · ${mastery.level} mastery.`,
      href: weak.href, actionLabel: weak.unlocked ? 'Study lesson' : 'Continue course' });
  }
  const next = findNextLesson(state);
  if (next) {
    const mastery = getLessonMastery(state, next.course.id, next.lesson.id);
    add({ priority: 3, type: 'next-lesson', courseId: next.course.id, lessonId: next.lesson.id,
      title: `Continue: ${next.lesson.title}`, description: `${next.course.title} · ${next.lesson.minutes || 10} min`,
      reason: 'This is the next lesson available in your current course progression.',
      evidence: mastery.hasEvidence ? `${mastery.score}% mastery evidence from ${mastery.attempts} attempts.` : 'No assessment evidence yet. Complete a knowledge check to begin building mastery.',
      href: `#/lesson/${next.course.id}/${next.lesson.id}`, actionLabel: 'Continue lesson' });
  }

  const adaptive = buildAdaptivePlan(state);
  for (const metric of adaptive.recommended) {
    const course = getCourse(metric.courseId);
    const lesson = course?.lessons.find(item => isLessonUnlocked(course, state.completedLessons || [], item.id) && !(state.completedLessons || []).includes(`${course.id}:${item.id}`));
    if (!course || !lesson) continue;
    add({ priority: 4, type: 'career-expansion', courseId: course.id, lessonId: lesson.id,
      title: `Explore ${course.title}`, description: `${metric.label} supports your ${adaptive.career} learning plan.`,
      reason: `Your career goal is ${adaptive.career}; this learning domain is part of that career profile.`,
      evidence: metric.basis === 'Estimated from selected level; not measured' ? `Profile level: ${state.profile?.level || 'Beginner'}. Skill readiness is estimated until assessed.` : `${metric.basis}; estimated domain readiness is ${metric.score}%.`,
      href: `#/lesson/${course.id}/${lesson.id}`, actionLabel: 'Explore lesson' });
  }
  return recommendations.sort((a, b) => a.priority - b.priority).slice(0, 12);
}

export function getCheckpointStatus(state, courseId, passingScore = LEARNING_CONFIG.checkpoint.defaultPassingScore) {
  const attempts = (state.examAttempts || []).filter(item => item.scope === `course:${courseId}`);
  const latest = attempts.at(-1) || null;
  const rawScore = latest && Number(latest.total) > 0 ? (Number(latest.score) / Number(latest.total)) * 100 : null;
  const score = rawScore === null ? null : Math.round(rawScore * 10) / 10;
  return {
    attempts: attempts.length,
    latest,
    score,
    passingScore,
    status: !latest ? 'Not attempted' : rawScore >= passingScore ? 'Passed' : 'Failed'
  };
}

export function courseProgression(course, state) {
  return (course?.lessons || []).map((lesson, index) => {
    const completed = (state.completedLessons || []).includes(`${course.id}:${lesson.id}`);
    const unlocked = isLessonUnlocked(course, state.completedLessons || [], lesson.id);
    return { lesson, index, completed, unlocked, mastery: getLessonMastery(state, course.id, lesson.id), state: completed ? 'completed' : unlocked ? 'available' : 'locked' };
  });
}
