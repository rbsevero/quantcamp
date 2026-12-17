import { courseCatalog, learningPaths, getCourse } from '../data/curriculum.js';

const clean = (value, max = 1000) => String(value ?? '').trim().slice(0, max);

export function buildAdminCatalog() {
  const pathNames = new Map(learningPaths.map(path => [path.id, path.title || path.shortTitle || path.id]));
  return courseCatalog.map(course => {
    const lessons = (course.lessons || []).map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      chapter: lesson.chapter || '',
      minutes: Number(lesson.minutes) || 0,
      sections: Array.isArray(lesson.sections) ? lesson.sections.length : 0,
      knowledgeChecks: (lesson.knowledgeCheck ? 1 : 0) + (Array.isArray(lesson.additionalChecks) ? lesson.additionalChecks.length : 0),
      codingChallenges: lesson.codingExercise ? 1 : 0
    }));
    return {
      id: course.id,
      title: course.title,
      pathId: course.pathId,
      pathTitle: pathNames.get(course.pathId) || course.pathId,
      level: course.level,
      status: course.status,
      lessons: lessons.length,
      knowledgeChecks: lessons.reduce((sum, item) => sum + item.knowledgeChecks, 0),
      codingChallenges: lessons.reduce((sum, item) => sum + item.codingChallenges, 0),
      lessonDetails: lessons
    };
  });
}

export function buildAdminQuestionBank() {
  const questions = [];
  for (const course of courseCatalog) {
    for (const lesson of course.lessons || []) {
      if (lesson.knowledgeCheck) {
        questions.push({
          id: `kc:${course.id}:${lesson.id}`,
          courseId: course.id, courseTitle: course.title,
          lessonId: lesson.id, lessonTitle: lesson.title,
          type: 'knowledge-check', prompt: lesson.knowledgeCheck.prompt,
          choices: lesson.knowledgeCheck.choices,
          answerIndex: lesson.knowledgeCheck.answer,
          explanation: lesson.knowledgeCheck.explanation,
          source: 'curriculum'
        });
      }
      (lesson.additionalChecks || []).forEach((check, index) => questions.push({
        id: `kc-extra:${course.id}:${lesson.id}:${index}`,
        courseId: course.id, courseTitle: course.title,
        lessonId: lesson.id, lessonTitle: lesson.title,
        type: 'knowledge-check', prompt: check.prompt || check.question || '',
        choices: check.choices || [], answerIndex: check.answer,
        explanation: check.explanation || '', source: 'curriculum'
      }));
      if (lesson.codingExercise) questions.push({
        id: `code:${course.id}:${lesson.id}`,
        courseId: course.id, courseTitle: course.title,
        lessonId: lesson.id, lessonTitle: lesson.title,
        type: 'coding-challenge', prompt: lesson.codingExercise.prompt,
        starterCode: lesson.codingExercise.starterCode || '',
        hasReferenceSolution: Boolean(lesson.codingExercise.solutionCode),
        source: 'curriculum'
      });
    }
  }
  return questions;
}

export function validateAdminDraft(input, { existingId = null, existingDraft = null } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, reason: 'Provide a valid draft object.' };
  const kind = clean(input.kind, 40);
  const allowed = ['course-note', 'knowledge-check', 'coding-challenge', 'lesson-blueprint', 'numerical-check', 'written-assessment'];
  if (!allowed.includes(kind)) return { valid: false, reason: 'Choose a supported lesson note, blueprint, or assessment type.' };
  const courseId = clean(input.courseId, 120);
  const course = getCourse(courseId);
  if (!course) return { valid: false, reason: 'Select an existing QuantCamp course.' };
  const lessonId = clean(input.lessonId, 140);
  if (!course.lessons.some(lesson => lesson.id === lessonId)) return { valid: false, reason: 'Select a lesson that belongs to the chosen course.' };
  const title = clean(input.title, 160);
  if (title.length < 3) return { valid: false, reason: 'Draft title must contain at least three characters.' };
  const draft = { id: existingId || (typeof input.id === 'string' ? input.id.slice(0, 80) : undefined), kind, courseId, lessonId, title };
  // Revision lineage is copied only from the already stored draft, never trusted from the request body.
  if (existingDraft && typeof existingDraft === 'object') {
    if (existingDraft.contentSeriesId && (existingDraft.courseId !== courseId || existingDraft.lessonId !== lessonId || existingDraft.kind !== kind)) {
      return { valid: false, reason: 'A revision must remain attached to the original course, lesson, and content type.' };
    }
    for (const key of ['contentSeriesId', 'revisionOfReleaseId', 'rollbackOfReleaseId']) {
      if (typeof existingDraft[key] === 'string' && /^[0-9a-f-]{36}$/i.test(existingDraft[key])) draft[key] = existingDraft[key];
    }
  }

  if (kind === 'course-note') {
    const body = clean(input.body, 8000);
    if (body.length < 20) return { valid: false, reason: 'Course note must contain at least 20 characters.' };
    draft.body = body;
  }
  if (kind === 'knowledge-check') {
    const prompt = clean(input.prompt, 2000);
    const choices = Array.isArray(input.choices) ? input.choices.slice(0, 4).map(value => clean(value, 400)) : [];
    const answerIndex = Number(input.answerIndex);
    const explanation = clean(input.explanation, 2000);
    if (prompt.length < 10) return { valid: false, reason: 'Question prompt must contain at least 10 characters.' };
    if (choices.length !== 4 || choices.some(choice => choice.length < 1)) return { valid: false, reason: 'A knowledge check needs exactly four non-empty answer choices.' };
    if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return { valid: false, reason: 'Select the correct answer index from 1 to 4.' };
    if (explanation.length < 10) return { valid: false, reason: 'Explanation must contain at least 10 characters.' };
    draft.prompt = prompt; draft.choices = choices; draft.answerIndex = answerIndex; draft.explanation = explanation;
  }
  if (kind === 'numerical-check') {
    const prompt = clean(input.prompt, 2000);
    const correctValue = Number(input.correctValue);
    const tolerance = Number(input.tolerance ?? 0);
    const unit = clean(input.unit, 50);
    const explanation = clean(input.explanation, 2000);
    if (prompt.length < 10) return { valid: false, reason: 'Numerical assessment prompt must contain at least 10 characters.' };
    if (input.correctValue === '' || !Number.isFinite(correctValue) || Math.abs(correctValue) > 1e12) return { valid: false, reason: 'Enter a finite numerical answer with absolute value no greater than 1 trillion.' };
    if (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 1e6) return { valid: false, reason: 'Numerical tolerance must be between zero and 1,000,000.' };
    if (explanation.length < 10) return { valid: false, reason: 'Provide an explanation of at least 10 characters.' };
    draft.prompt = prompt; draft.correctValue = correctValue; draft.tolerance = tolerance; draft.unit = unit; draft.explanation = explanation;
  }
  if (kind === 'written-assessment') {
    const prompt = clean(input.prompt, 3000);
    const rubric = Array.isArray(input.rubric) ? input.rubric.slice(0, 8).map(value => clean(value, 400)).filter(Boolean) : [];
    const instructions = clean(input.instructions, 1200);
    if (prompt.length < 20) return { valid: false, reason: 'Written assessment prompt must contain at least 20 characters.' };
    if (rubric.length < 1) return { valid: false, reason: 'Add at least one rubric criterion for written responses.' };
    draft.prompt = prompt; draft.rubric = rubric; draft.instructions = instructions;
  }
  if (kind === 'lesson-blueprint') {
    const objectives = Array.isArray(input.objectives) ? input.objectives.slice(0, 8).map(value => clean(value, 240)).filter(Boolean) : [];
    const prerequisites = Array.isArray(input.prerequisiteLessonIds) ? [...new Set(input.prerequisiteLessonIds.map(value => clean(value, 140)).filter(Boolean))].slice(0, 8) : [];
    const sections = Array.isArray(input.sections) ? input.sections.slice(0, 10).map(section => ({ heading: clean(section?.heading, 160), body: clean(section?.body, 5000) })) : [];
    if (!objectives.length) return { valid: false, reason: 'A lesson blueprint needs at least one learning objective.' };
    if (!sections.length || sections.some(section => section.heading.length < 2 || section.body.length < 10)) return { valid: false, reason: 'Add at least one content section with a heading and 10 or more characters.' };
    if (prerequisites.includes(lessonId)) return { valid: false, reason: 'A lesson cannot be its own prerequisite.' };
    const validLessonIds = new Set(course.lessons.map(lesson => lesson.id));
    if (prerequisites.some(id => !validLessonIds.has(id))) return { valid: false, reason: 'Every prerequisite must be a lesson in the same course.' };
    draft.objectives = objectives; draft.prerequisiteLessonIds = prerequisites; draft.sections = sections;
  }
  if (kind === 'coding-challenge') {
    const prompt = clean(input.prompt, 2000);
    const starterCode = clean(input.starterCode, 6000);
    const testCode = clean(input.testCode, 6000);
    const explanation = clean(input.explanation, 2000);
    if (prompt.length < 10 || starterCode.length < 5 || testCode.length < 5) return { valid: false, reason: 'A coding draft needs a prompt, starter code, and acceptance tests.' };
    draft.prompt = prompt; draft.starterCode = starterCode; draft.testCode = testCode; draft.explanation = explanation;
  }
  return { valid: true, draft };
}
