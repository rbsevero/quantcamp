import { courseCatalog, getCourse } from '../data/curriculum.js';
import { getLessonMastery, getReviewQueue, identifyWeakAreas, isLessonUnlocked, localDateKey } from './learning-progression.js';

export const ADAPTIVE_PRACTICE_CONFIG = Object.freeze({
  defaultQuestionCount: 5,
  minimumQuestionCount: 3,
  maximumQuestionCount: 15,
  recentAttemptWindow: 5,
  recentlySeenDays: 7,
  masteryBands: [
    { minimum: 0, maximum: 59.999, label: 'Beginning', rankAdjustment: -1 },
    { minimum: 60, maximum: 79.999, label: 'Developing', rankAdjustment: 0 },
    { minimum: 80, maximum: 100, label: 'Proficient or Mastered', rankAdjustment: 1 }
  ],
  readiness: {
    recentAttempts: 5,
    minimumAttemptsForReady: 2,
    minimumAverageForReady: 85,
    minimumLatestForReady: 80,
    minimumCoverageForReady: 60,
    scoreWeight: 0.75,
    coverageWeight: 0.25,
    coverageLessonTarget: 5
  }
});

const DIFFICULTY_RANK = Object.freeze({ Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 });
const DIFFICULTY_BY_RANK = Object.freeze(['Beginner', 'Intermediate', 'Advanced', 'Expert']);

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function validQuestion(question) {
  const answerPresent = question?.a !== undefined && question?.a !== null && question?.a !== '';
  const answerIndex = answerPresent ? Number(question.a) : Number.NaN;
  return Boolean(question && typeof question.id === 'string' && question.id.trim()
    && question.type !== 'coding'
    && Array.isArray(question.opts) && question.opts.length >= 2
    && question.opts.every(option => option !== undefined && option !== null)
    && Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex < question.opts.length
    && typeof question.courseId === 'string' && question.courseId
    && typeof question.lessonId === 'string' && question.lessonId);
}

function attemptTimestamp(attempt) {
  const value = attempt?.date || attempt?.at;
  const timestamp = value ? Date.parse(value) : Number.NaN;
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function difficultyRank(value) {
  const normalized = String(value || 'Beginner').trim().toLowerCase();
  const match = Object.entries(DIFFICULTY_RANK).find(([label]) => label.toLowerCase() === normalized);
  return match?.[1] || 1;
}

function dateAgeDays(value, today) {
  if (!value) return Infinity;
  const left = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  const right = new Date(`${today}T12:00:00`);
  if (Number.isNaN(left.getTime()) || Number.isNaN(right.getTime())) return Infinity;
  return Math.floor((right.getTime() - left.getTime()) / 86400000);
}

function masteryTargetDifficulty(mastery, baseRank) {
  const adjustment = mastery?.hasEvidence
    ? (mastery.score < 60 ? -1 : mastery.score < 80 ? 0 : 1)
    : 0;
  return clamp(baseRank + adjustment, 1, 4);
}

function questionReason({ review, weak, mastery, latestAttempt }) {
  if (review) return `A spaced-repetition review is due for ${review.lessonTitle || 'this lesson'}.`;
  if (weak) return `Your rolling performance is ${mastery.score}% across ${mastery.attempts} linked attempts, so this topic needs reinforcement.`;
  if (mastery.hasEvidence && mastery.score < 80) return `Your current mastery evidence is ${mastery.score}%; another question will help consolidate the concept.`;
  if (!mastery.hasEvidence) return 'This lesson has little or no recorded performance evidence, so the session is checking your starting point.';
  if (latestAttempt && !latestAttempt.correct) return 'Your most recent answer was incorrect, so this concept is included for another attempt.';
  return `Your ${mastery.level.toLowerCase()} performance supports a slightly more challenging question.`;
}

/**
 * Build a lesson-linked MCQ session using published curriculum checks and the
 * existing starter practice bank. Course level is the fallback difficulty tag;
 * explicit question difficulty metadata takes precedence when present.
 */
export function buildAdaptivePracticeSession(state, questionPool, options = {}) {
  const count = clamp(Math.round(Number(options.count) || ADAPTIVE_PRACTICE_CONFIG.defaultQuestionCount), ADAPTIVE_PRACTICE_CONFIG.minimumQuestionCount, ADAPTIVE_PRACTICE_CONFIG.maximumQuestionCount);
  const today = String(options.today || localDateKey());
  const random = typeof options.random === 'function' ? options.random : Math.random;
  const preferredCourseId = options.courseId || null;
  const weakAreas = identifyWeakAreas(state || {});
  const weakByKey = new Map(weakAreas.map(item => [`${item.courseId}:${item.lessonId}`, item]));
  const reviewQueue = getReviewQueue(state || {}, today);
  const reviewByKey = new Map([...reviewQueue.overdue, ...reviewQueue.dueToday].map(item => [item.key, item]));
  const attempts = Array.isArray(state?.practiceAttempts) ? state.practiceAttempts : [];
  const latestByQuestion = new Map();
  const attemptsByQuestion = new Map();
  for (const attempt of attempts) {
    if (!attempt?.questionId) continue;
    latestByQuestion.set(attempt.questionId, attempt);
    attemptsByQuestion.set(attempt.questionId, (attemptsByQuestion.get(attempt.questionId) || 0) + 1);
  }

  const candidates = [];
  for (const raw of Array.isArray(questionPool) ? questionPool : []) {
    if (!validQuestion(raw)) continue;
    if (preferredCourseId && raw.courseId !== preferredCourseId) continue;
    const course = getCourse(raw.courseId);
    const lesson = course?.lessons.find(item => item.id === raw.lessonId);
    if (!course || course.status !== 'available' || !lesson || !isLessonUnlocked(course, state?.completedLessons || [], raw.lessonId)) continue;
    const key = `${raw.courseId}:${raw.lessonId}`;
    const mastery = getLessonMastery(state || {}, raw.courseId, raw.lessonId);
    const weak = weakByKey.get(key) || null;
    const review = reviewByKey.get(key) || null;
    const latestAttempt = latestByQuestion.get(raw.id) || null;
    const baseDifficulty = raw.difficulty || lesson.difficulty || course.level || 'Beginner';
    const baseRank = difficultyRank(baseDifficulty);
    const targetRank = masteryTargetDifficulty(mastery, baseRank);
    const attemptsForQuestion = attemptsByQuestion.get(raw.id) || 0;
    const age = dateAgeDays(latestAttempt?.at, today);
    const seenRecently = age <= ADAPTIVE_PRACTICE_CONFIG.recentlySeenDays;
    const priority = (review ? 120 : 0)
      + (weak ? 100 + Math.max(0, 60 - (mastery.score || 0)) : 0)
      + (mastery.hasEvidence && mastery.score < 80 ? 35 : 0)
      + (!mastery.hasEvidence ? 20 : 0)
      + (!latestAttempt ? 18 : 0)
      + (latestAttempt && !latestAttempt.correct ? 12 : 0)
      + Math.max(-15, 8 - attemptsForQuestion * 3)
      - (seenRecently ? 18 : 0)
      - Math.abs(baseRank - targetRank) * 5
      + random();
    candidates.push({
      question: {
        ...raw,
        type: 'mcq',
        difficulty: baseDifficulty,
        courseTitle: raw.courseTitle || course.title,
        lessonTitle: raw.lessonTitle || lesson.title,
        topic: raw.topic || lesson.title,
        why: raw.why || raw.explanation || 'Review the lesson explanation and retry the concept.',
        subject: raw.subject || course.pathId
      },
      key,
      priority,
      baseDifficulty,
      targetDifficulty: DIFFICULTY_BY_RANK[targetRank - 1],
      reason: questionReason({ review, weak, mastery, latestAttempt }),
      masteryScore: mastery.score,
      weak: Boolean(weak),
      review: Boolean(review)
    });
  }

  if (!candidates.length) return { valid: false, reason: 'No unlocked lesson-linked questions are available for this practice session.' };

  // First select one item per lesson to improve topic breadth, then allow a
  // second question from a lesson only when the unique-lesson pool is exhausted.
  const selected = [];
  const remaining = [...candidates];
  const selectedQuestions = new Set();
  const selectedLessons = new Set();
  while (selected.length < Math.min(count, candidates.length)) {
    let eligible = remaining.filter(item => !selectedQuestions.has(item.question.id) && !selectedLessons.has(item.key));
    if (!eligible.length) eligible = remaining.filter(item => !selectedQuestions.has(item.question.id));
    if (!eligible.length) break;
    eligible.sort((a, b) => b.priority - a.priority);
    const next = eligible[0];
    selected.push(next);
    selectedQuestions.add(next.question.id);
    selectedLessons.add(next.key);
    remaining.splice(remaining.indexOf(next), 1);
  }

  const now = options.now instanceof Date ? options.now : new Date();
  const id = `adaptive-${now.getTime()}-${Math.floor(random() * 1_000_000).toString(36)}`;
  const questionIds = selected.map(item => item.question.id);
  return {
    valid: true,
    session: {
      id,
      mode: 'adaptive',
      source: 'curriculum-knowledge-checks',
      status: 'active',
      createdAt: now.toISOString(),
      courseId: preferredCourseId,
      questionIds,
      questionMeta: selected.map(item => ({
        questionId: item.question.id,
        courseId: item.question.courseId,
        lessonId: item.question.lessonId,
        difficulty: item.baseDifficulty,
        targetDifficulty: item.targetDifficulty,
        reason: item.reason,
        weak: item.weak,
        review: item.review
      })),
      targetDifficulty: selected.length ? selected[Math.floor(selected.length / 2)].targetDifficulty : 'Beginner',
      plannedCount: selected.length
    },
    questions: selected.map(item => item.question)
  };
}

function attemptPercent(attempt) {
  const total = Number(attempt?.total) || 0;
  const score = Number(attempt?.score) || 0;
  return total > 0 ? clamp(score / total * 100, 0, 100) : 0;
}

/**
 * Exam readiness is a transparent practice indicator, not a certification.
 * Formula: 75% mean score across the five latest mapped assessments + 25%
 * diagnostic breadth (distinct lesson-linked topics out of up to five lessons).
 */
export function buildExamReadiness(state, questionPool = [], scope = 'all') {
  const rawAttempts = Array.isArray(state?.examAttempts) ? state.examAttempts : [];
  const mapped = rawAttempts
    .filter(attempt => attempt && attempt.scope && attempt.scope !== 'general' && (attempt.responses || []).some(response => response.courseId && response.lessonId))
    .map((attempt, index) => ({ attempt, index }))
    .sort((a, b) => attemptTimestamp(a.attempt) - attemptTimestamp(b.attempt) || a.index - b.index)
    .map(item => item.attempt);
  const scopeMatches = attempt => {
    if (scope === 'all') return true;
    if (scope.startsWith('course:')) return attempt.scope === scope;
    if (scope.startsWith('path:')) return attempt.scope === scope;
    return false;
  };
  const attempts = mapped.filter(scopeMatches).slice(-ADAPTIVE_PRACTICE_CONFIG.readiness.recentAttempts);
  const latest = attempts.at(-1) || null;
  if (!attempts.length) {
    return {
      status: 'Not assessed', readinessScore: null, averageScore: null, latestScore: null,
      attempts: 0, distinctLessons: 0, coverageScore: 0, weakTopics: [],
      recommendation: 'Complete a course, learning-path, or cumulative assessment to establish an exam-readiness baseline.'
    };
  }

  const scores = attempts.map(attemptPercent);
  const averageScore = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  const latestScore = attemptPercent(latest);
  const lessonKeys = new Set(attempts.flatMap(attempt => (attempt.responses || [])
    .filter(response => response.courseId && response.lessonId)
    .map(response => `${response.courseId}:${response.lessonId}`)));
  const allQuestions = (Array.isArray(questionPool) ? questionPool : []).filter(validQuestion);
  const questionsInScope = allQuestions.filter(question => {
    if (scope === 'all') return true;
    if (scope.startsWith('course:')) return question.courseId === scope.slice(7);
    if (scope.startsWith('path:')) return getCourse(question.courseId)?.pathId === scope.slice(5);
    return false;
  });
  const availableLessons = new Set(questionsInScope.map(question => `${question.courseId}:${question.lessonId}`));
  if (!availableLessons.size) {
    for (const course of courseCatalog.filter(item => item.status === 'available')) {
      if (scope.startsWith('course:') && course.id !== scope.slice(7)) continue;
      if (scope.startsWith('path:') && course.pathId !== scope.slice(5)) continue;
      for (const lesson of course.lessons) {
        if (lesson.knowledgeCheck || (lesson.additionalChecks || []).length) availableLessons.add(`${course.id}:${lesson.id}`);
      }
    }
  }
  const coverageTarget = Math.min(
    ADAPTIVE_PRACTICE_CONFIG.readiness.coverageLessonTarget,
    Math.max(1, availableLessons.size || ADAPTIVE_PRACTICE_CONFIG.readiness.coverageLessonTarget)
  );
  const coverageScore = Math.round(Math.min(1, lessonKeys.size / coverageTarget) * 100);
  const readinessScore = Math.round(averageScore * ADAPTIVE_PRACTICE_CONFIG.readiness.scoreWeight + coverageScore * ADAPTIVE_PRACTICE_CONFIG.readiness.coverageWeight);
  const readyConfig = ADAPTIVE_PRACTICE_CONFIG.readiness;
  let status = 'Building foundations';
  if (attempts.length >= readyConfig.minimumAttemptsForReady
    && averageScore >= readyConfig.minimumAverageForReady
    && latestScore >= readyConfig.minimumLatestForReady
    && coverageScore >= readyConfig.minimumCoverageForReady) status = 'Exam ready';
  else if (averageScore >= 75 && readinessScore >= 70) status = 'Nearly ready';
  else if (averageScore >= 60) status = 'Developing';

  const topicMap = new Map();
  for (const attempt of attempts) {
    for (const response of attempt.responses || []) {
      if (!response.courseId || !response.lessonId) continue;
      const key = `${response.courseId}:${response.lessonId}`;
      const entry = topicMap.get(key) || { key, title: response.lessonTitle || response.topic || 'Lesson topic', courseTitle: response.courseTitle || '', points: 0, attempts: 0 };
      entry.points += clamp(Number(response.score) || 0, 0, 1);
      entry.attempts++;
      topicMap.set(key, entry);
    }
  }
  const weakTopics = [...topicMap.values()]
    .map(item => ({ ...item, percent: Math.round(item.points / Math.max(1, item.attempts) * 100) }))
    .filter(item => item.percent < 80)
    .sort((a, b) => a.percent - b.percent)
    .slice(0, 4);

  let recommendation;
  if (status === 'Exam ready') recommendation = 'Your recent assessments are consistently strong and cover several lesson topics. Maintain readiness with a mixed timed assessment and scheduled reviews.';
  else if (weakTopics.length) recommendation = `Reinforce ${weakTopics[0].title} (${weakTopics[0].percent}%) before taking another timed assessment.`;
  else if (attempts.length < readyConfig.minimumAttemptsForReady) recommendation = 'Complete another mapped assessment so readiness reflects more than one result.';
  else recommendation = 'Continue mixed practice and broaden the lesson topics covered by your assessments.';

  return {
    status,
    readinessScore,
    averageScore: Math.round(averageScore * 10) / 10,
    latestScore: Math.round(latestScore * 10) / 10,
    attempts: attempts.length,
    distinctLessons: lessonKeys.size,
    coverageScore,
    weakTopics,
    recommendation
  };
}

export function adaptivePracticeStats(state) {
  const sessions = Array.isArray(state?.adaptivePracticeSessions) ? state.adaptivePracticeSessions : [];
  const completed = sessions.filter(session => session.status === 'completed');
  const answered = completed.reduce((sum, session) => sum + (Number(session.answered) || 0), 0);
  const correct = completed.reduce((sum, session) => sum + (Number(session.correct) || 0), 0);
  return {
    sessionsCompleted: completed.length,
    questionsAnswered: answered,
    accuracy: answered ? Math.round(correct / answered * 100) : null,
    activeSession: state?.activeAdaptivePracticeSession || null,
    recentSessions: completed.slice(-5).reverse()
  };
}

export function getAvailableAdaptiveCourseCount() {
  return courseCatalog.filter(course => course.status === 'available').length;
}
