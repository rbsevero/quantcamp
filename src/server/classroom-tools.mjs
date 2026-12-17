import { getCourse } from '../data/curriculum.js';

const clean = (value, max = 1000) => String(value ?? '').trim().slice(0, max);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateClassroomInput(input = {}) {
  const title = clean(input.title, 100);
  const description = clean(input.description, 1000);
  const courseId = clean(input.courseId, 120);
  if (title.length < 3) return { valid: false, reason: 'Classroom name must contain at least three characters.' };
  if (description.length > 1000) return { valid: false, reason: 'Classroom description is too long.' };
  const course = getCourse(courseId);
  if (!course) return { valid: false, reason: 'Choose an existing QuantCamp course for this classroom.' };
  return { valid: true, value: { title, description, courseId } };
}

export function validateAnnouncementInput(input = {}) {
  const title = clean(input.title, 120);
  const body = clean(input.body, 3000);
  if (title.length < 3) return { valid: false, reason: 'Announcement title must contain at least three characters.' };
  if (body.length < 10) return { valid: false, reason: 'Announcement must contain at least ten characters.' };
  return { valid: true, value: { title, body } };
}

export function validateAssignmentInput(input = {}, classroom = null) {
  const title = clean(input.title, 140);
  const instructions = clean(input.instructions, 8000);
  const dueAtRaw = clean(input.dueAt, 40);
  const maxPoints = Number(input.maxPoints);
  const rubric = Array.isArray(input.rubric) ? [...new Set(input.rubric.map(item => clean(item, 300)).filter(Boolean))].slice(0, 10) : [];
  if (!classroom) return { valid: false, reason: 'Classroom was not found.' };
  if (title.length < 3) return { valid: false, reason: 'Assignment title must contain at least three characters.' };
  if (instructions.length < 20) return { valid: false, reason: 'Assignment instructions must contain at least twenty characters.' };
  if (!Number.isFinite(maxPoints) || maxPoints < 1 || maxPoints > 1000) return { valid: false, reason: 'Maximum points must be between 1 and 1,000.' };
  let dueAt = null;
  if (dueAtRaw) {
    const parsed = Date.parse(dueAtRaw);
    if (!Number.isFinite(parsed)) return { valid: false, reason: 'Enter a valid assignment deadline.' };
    dueAt = new Date(parsed).toISOString();
  }
  const lessonId = clean(input.lessonId, 140);
  if (lessonId) {
    const course = getCourse(classroom.courseId);
    if (!course?.lessons?.some(item => item.id === lessonId)) return { valid: false, reason: 'The linked lesson must belong to the classroom course.' };
  }
  if (rubric.length > 10) return { valid: false, reason: 'Use no more than ten rubric criteria.' };
  return { valid: true, value: { title, instructions, dueAt, maxPoints, lessonId: lessonId || null, rubric } };
}

export function validateSubmissionInput(input = {}) {
  const response = clean(input.response, 15000);
  if (response.length < 10) return { valid: false, reason: 'Submission must contain at least ten characters.' };
  return { valid: true, value: { response } };
}

export function validateGradeInput(input = {}, maxPoints = 0) {
  if (input.score === '' || input.score === undefined || input.score === null) return { valid: false, reason: 'Enter a numeric score.' };
  const score = Number(input.score);
  const feedback = clean(input.feedback, 4000);
  if (!Number.isFinite(score) || score < 0 || score > Number(maxPoints)) return { valid: false, reason: `Score must be between 0 and ${Number(maxPoints)}.` };
  if (feedback.length < 10) return { valid: false, reason: 'Feedback must contain at least ten characters.' };
  return { valid: true, value: { score, feedback } };
}

export function validateClassJoinCode(value) {
  const code = clean(value, 24).toUpperCase().replace(/\s+/g, '');
  return /^[A-F0-9]{10}$/.test(code) ? { valid: true, code } : { valid: false, reason: 'Enter the ten-character classroom join code.' };
}

export function isClassroomId(value) {
  return UUID_RE.test(String(value || ''));
}
