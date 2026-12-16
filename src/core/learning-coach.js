import { courseCatalog, getCourse } from '../data/curriculum.js';
import { getLessonMastery, getReviewQueue, identifyWeakAreas, isLessonUnlocked } from './learning-progression.js';

export const LEARNING_COACH_CONFIG = Object.freeze({
  maximumContextCharacters: 9000,
  maximumRecentEvidence: 6,
  maximumWeakAreas: 5,
  maximumLessonSections: 8,
  maximumSectionParagraphs: 3,
  maximumParagraphCharacters: 850
});

function clip(value, limit = 850) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, limit);
}

function validSelection(state, courseId, lessonId) {
  const course = getCourse(courseId);
  if (!course || course.status !== 'available') return null;
  const lesson = course.lessons.find(item => item.id === lessonId);
  if (!lesson || !isLessonUnlocked(course, state.completedLessons || [], lessonId)) return null;
  return { course, lesson };
}

export function getCoachCourseOptions() {
  return courseCatalog.filter(course => course.status === 'available').map(course => ({ id: course.id, title: course.title, pathId: course.pathId }));
}

export function getCoachLessonOptions(state = {}, courseId) {
  const course = getCourse(courseId);
  if (!course || course.status !== 'available') return [];
  return course.lessons.filter(lesson => isLessonUnlocked(course, state.completedLessons || [], lesson.id))
    .map(lesson => ({ id: lesson.id, title: lesson.title, completed: (state.completedLessons || []).includes(`${course.id}:${lesson.id}`) }));
}

export function resolveCoachSelection(state = {}, requested = {}) {
  const saved = state.tutorContextSelection || {};
  const last = state.lastVisited || {};
  const preferredCourseId = requested.courseId || saved.courseId || last.courseId;
  const preferredLessonId = requested.lessonId || saved.lessonId || last.lessonId;
  const preferred = validSelection(state, preferredCourseId, preferredLessonId);
  if (preferred) return { courseId: preferred.course.id, lessonId: preferred.lesson.id };
  const course = getCourse(preferredCourseId) || courseCatalog.find(item => item.status === 'available');
  if (course) {
    const lesson = course.lessons.find(item => isLessonUnlocked(course, state.completedLessons || [], item.id));
    if (lesson) return { courseId: course.id, lessonId: lesson.id };
  }
  for (const candidate of courseCatalog.filter(item => item.status === 'available')) {
    const lesson = candidate.lessons.find(item => isLessonUnlocked(candidate, state.completedLessons || [], item.id));
    if (lesson) return { courseId: candidate.id, lessonId: lesson.id };
  }
  return { courseId: null, lessonId: null };
}

function serializeKnowledgeCheck(check) {
  if (!check || typeof check !== 'object') return null;
  return {
    question: clip(check.prompt || check.question, 700),
    choices: Array.isArray(check.choices) ? check.choices.slice(0, 6).map(value => clip(value, 250)) : [],
    correctChoiceIndex: check.answer !== undefined && check.answer !== null && check.answer !== '' && Number.isInteger(Number(check.answer)) ? Number(check.answer) : null,
    explanation: clip(check.explanation, 900)
  };
}

function selectedLessonContent(course, lesson) {
  return {
    courseId: course.id,
    courseTitle: clip(course.title, 160),
    path: clip(course.pathId, 80),
    courseLevel: clip(course.level, 100),
    lessonId: lesson.id,
    lessonTitle: clip(lesson.title, 180),
    summary: clip(lesson.summary, 900),
    objectives: (lesson.objectives || []).slice(0, 8).map(value => clip(value, 300)),
    keyTerms: (lesson.keyTerms || []).slice(0, 16).map(value => clip(value, 120)),
    sections: (lesson.sections || []).slice(0, LEARNING_COACH_CONFIG.maximumLessonSections).map(section => ({
      heading: clip(section.heading, 180),
      body: (Array.isArray(section.body) ? section.body : [section.body]).filter(Boolean)
        .slice(0, LEARNING_COACH_CONFIG.maximumSectionParagraphs)
        .map(value => clip(value, LEARNING_COACH_CONFIG.maximumParagraphCharacters)),
      formula: clip(section.formula, 500),
      note: clip(section.note, 450),
      code: clip(section.code, 700)
    })),
    knowledgeCheck: serializeKnowledgeCheck(lesson.knowledgeCheck),
    additionalChecks: (lesson.additionalChecks || []).slice(0, 4).map(serializeKnowledgeCheck).filter(Boolean),
    codingExercise: lesson.codingExercise ? {
      prompt: clip(lesson.codingExercise.prompt, 700),
      starterCode: clip(lesson.codingExercise.starterCode, 900),
      hint: clip(lesson.codingExercise.hint, 400)
    } : null
  };
}

function recentEvidence(state, courseId, lessonId) {
  const evidence = [];
  const collect = (items, kind, label = item => item.source || kind) => {
    for (const item of Array.isArray(items) ? items : []) {
      if (item.courseId !== courseId || item.lessonId !== lessonId) continue;
      evidence.push({
        kind: clip(label(item), 70),
        result: item.correct === undefined ? 'recorded' : item.correct ? 'correct' : 'incorrect',
        at: item.at || item.date || null,
        detail: clip(item.error || item.topic || '', 220)
      });
    }
  };
  collect(state.lessonChecks, 'knowledge check');
  collect(state.interactiveExerciseAttempts, 'interactive exercise');
  collect(state.practiceAttempts, 'practice question');
  collect(state.codingAttempts, 'coding challenge');
  for (const attempt of Array.isArray(state.examAttempts) ? state.examAttempts : []) {
    for (const response of Array.isArray(attempt.responses) ? attempt.responses : []) {
      if (response.courseId !== courseId || response.lessonId !== lessonId) continue;
      evidence.push({ kind: 'assessment response', result: Number(response.score) >= 1 ? 'correct' : Number(response.score) > 0 ? 'partial' : 'incorrect', at: attempt.date || attempt.at || null, detail: clip(response.topic || response.questionId || '', 220) });
    }
  }
  return evidence.sort((a, b) => Date.parse(a.at || 0) - Date.parse(b.at || 0)).slice(-LEARNING_COACH_CONFIG.maximumRecentEvidence);
}

function getRecentAssessmentSummary(state, courseId) {
  return (Array.isArray(state.examAttempts) ? state.examAttempts : [])
    .filter(attempt => attempt.scope === `course:${courseId}` || attempt.scope === 'all' || String(attempt.scope || '').startsWith('path:'))
    .slice()
    .sort((a, b) => Date.parse(a.date || a.at || 0) - Date.parse(b.date || b.at || 0))
    .slice(-3)
    .map(attempt => ({
      scope: clip(attempt.scope, 100),
      score: Number(attempt.total) > 0 ? Math.round(Number(attempt.score) / Number(attempt.total) * 1000) / 10 : null,
      date: attempt.date || attempt.at || null,
      total: Number(attempt.total) || 0
    }));
}

export function buildLearningCoachContext(state = {}, requested = {}) {
  const selection = resolveCoachSelection(state, requested);
  const selected = validSelection(state, selection.courseId, selection.lessonId);
  const weakAreas = identifyWeakAreas(state).slice(0, LEARNING_COACH_CONFIG.maximumWeakAreas).map(item => ({
    courseTitle: item.courseTitle, lessonTitle: item.lessonTitle, score: item.score,
    attempts: item.attempts, unlocked: item.unlocked, suggestedAction: item.suggestedAction
  }));
  const queue = getReviewQueue(state);
  const context = {
    learner: {
      level: clip(state.profile?.level || 'Beginner', 50),
      careerGoal: clip(state.profile?.careerGoal || 'Learning / Exploration', 100),
      weeklyHours: Number(state.profile?.weeklyHours) || null
    },
    selectedLesson: selected ? selectedLessonContent(selected.course, selected.lesson) : null,
    performance: selected ? {
      mastery: getLessonMastery(state, selected.course.id, selected.lesson.id),
      recentEvidence: recentEvidence(state, selected.course.id, selected.lesson.id),
      review: state.reviewSchedule?.[`${selected.course.id}:${selected.lesson.id}`] || null,
      recentAssessments: getRecentAssessmentSummary(state, selected.course.id)
    } : null,
    learningSignals: {
      weakAreas,
      reviewQueue: { overdue: queue.overdue.length, dueToday: queue.dueToday.length, upcoming: queue.upcoming.length },
      completedLessons: Array.isArray(state.completedLessons) ? state.completedLessons.length : 0
    }
  };
  // Keep the payload bounded even for unusually long authored sections or imported history.
  let serialized = JSON.stringify(context);
  if (serialized.length > LEARNING_COACH_CONFIG.maximumContextCharacters) {
    if (context.selectedLesson) {
      context.selectedLesson.summary = clip(context.selectedLesson.summary, 500);
      context.selectedLesson.sections = (context.selectedLesson.sections || []).slice(0, 4).map(section => ({
        ...section,
        body: (section.body || []).slice(0, 2).map(paragraph => clip(paragraph, 450)),
        code: clip(section.code, 350)
      }));
      context.selectedLesson.objectives = (context.selectedLesson.objectives || []).slice(0, 5);
      context.selectedLesson.keyTerms = (context.selectedLesson.keyTerms || []).slice(0, 8);
      context.selectedLesson.additionalChecks = (context.selectedLesson.additionalChecks || []).slice(0, 2);
    }
    context.learningSignals.weakAreas = context.learningSignals.weakAreas.slice(0, 3);
    if (context.performance) context.performance.recentEvidence = (context.performance.recentEvidence || []).slice(-3);
    serialized = JSON.stringify(context);
  }
  if (serialized.length > LEARNING_COACH_CONFIG.maximumContextCharacters) {
    if (context.selectedLesson) context.selectedLesson.sections = (context.selectedLesson.sections || []).slice(0, 2).map(section => ({ ...section, body: (section.body || []).slice(0, 1).map(paragraph => clip(paragraph, 280)), formula: clip(section.formula, 250), note: clip(section.note, 250), code: '' }));
    context.learningSignals.weakAreas = context.learningSignals.weakAreas.slice(0, 2);
    if (context.performance) context.performance.recentEvidence = (context.performance.recentEvidence || []).slice(-2);
    serialized = JSON.stringify(context);
  }
  return { ...context, serialized };
}

export function buildOfflineCoachSummary(state = {}, requested = {}) {
  const context = buildLearningCoachContext(state, requested);
  const queue = getReviewQueue(state);
  const weak = identifyWeakAreas(state);
  const selected = context.selectedLesson;
  const selectedMastery = context.performance?.mastery;
  const actions = [];
  if (queue.overdue[0]) actions.push({ priority: 'Review overdue', title: queue.overdue[0].lesson.title, detail: `Overdue since ${queue.overdue[0].nextReviewDate}.`, href: `#/lesson/${queue.overdue[0].courseId}/${queue.overdue[0].lessonId}` });
  else if (queue.dueToday[0]) actions.push({ priority: 'Review due today', title: queue.dueToday[0].lesson.title, detail: 'Complete a knowledge check to record review evidence.', href: `#/lesson/${queue.dueToday[0].courseId}/${queue.dueToday[0].lessonId}` });
  if (weak[0]) actions.push({ priority: 'Strengthen a weak area', title: weak[0].lessonTitle, detail: `${weak[0].score}% across ${weak[0].attempts} linked attempts.`, href: weak[0].href });
  if (selected) actions.push({ priority: 'Selected lesson', title: selected.lessonTitle, detail: selectedMastery?.hasEvidence ? `${selectedMastery.score}% mastery · ${selectedMastery.attempts} attempts.` : 'No lesson-linked performance evidence yet.', href: `#/lesson/${selected.courseId}/${selected.lessonId}` });
  return {
    context,
    actions: actions.slice(0, 3),
    configuredEvidence: Boolean(selected && (selectedMastery?.hasEvidence || (state.practiceAttempts || []).some(item => item.courseId === selected.courseId && item.lessonId === selected.lessonId)))
  };
}
