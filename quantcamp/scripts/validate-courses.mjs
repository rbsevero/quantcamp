import { courseCatalog } from '../src/data/curriculum.js';
import { phase5Courses } from '../src/data/courses/registry.js';

const errors = [];
const catalogIds = new Set(courseCatalog.map(course => course.id));
for (const [courseId, module] of Object.entries(phase5Courses)) {
  if (!catalogIds.has(courseId)) errors.push(`${courseId}: not found in the course catalog`);
  if (!Number.isInteger(module.minutes) || module.minutes < 1) errors.push(`${courseId}: invalid duration`);
  if (!module.prerequisites || !module.outcomes?.length) errors.push(`${courseId}: prerequisites and outcomes are required`);
  if (!Array.isArray(module.lessons) || module.lessons.length < 3) errors.push(`${courseId}: expected at least three lessons`);
  const lessonIds = new Set();
  for (const lesson of module.lessons || []) {
    if (lessonIds.has(lesson.id)) errors.push(`${courseId}: duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.title || !lesson.summary || !Number.isInteger(lesson.minutes)) errors.push(`${courseId}/${lesson.id}: missing lesson metadata`);
    if (!Array.isArray(lesson.sections) || lesson.sections.length < 2) errors.push(`${courseId}/${lesson.id}: expected at least two instructional sections`);
    for (const section of lesson.sections || []) {
      if (!section.heading || !Array.isArray(section.body) || section.body.length < 2) errors.push(`${courseId}/${lesson.id}: each section needs a heading and at least two explanatory paragraphs`);
    }
    const check = lesson.knowledgeCheck;
    if (!check || !Array.isArray(check.choices) || check.choices.length < 2 || !Number.isInteger(check.answer) || check.answer < 0 || check.answer >= (check.choices?.length || 0) || !check.explanation) errors.push(`${courseId}/${lesson.id}: invalid knowledge check`);
    const coding = lesson.codingExercise;
    if (!coding?.prompt || !coding?.starterCode || !coding?.testCode || !coding?.hint || !coding?.solutionCode) errors.push(`${courseId}/${lesson.id}: incomplete coding exercise`);
    if (coding) {
      const executable = `${coding.starterCode}\n${coding.testCode}\n${coding.solutionCode}`;
      if (/\bnp\./.test(executable) && !/import\s+numpy\s+as\s+np/.test(coding.starterCode)) errors.push(`${courseId}/${lesson.id}: NumPy is used but the starter code does not import numpy as np`);
      if (/\bmath\./.test(executable) && !/import\s+math\b/.test(coding.starterCode)) errors.push(`${courseId}/${lesson.id}: math is used but the starter code does not import math`);
    }
  }
}
if (errors.length) {
  console.error(`Course validation failed (${errors.length} issue(s)):\n- ${errors.join('\n- ')}`);
  process.exitCode = 1;
} else {
  const lessons = Object.values(phase5Courses).reduce((sum, item) => sum + item.lessons.length, 0);
  const checks = lessons;
  const coding = lessons;
  console.log(`Course validation passed: ${Object.keys(phase5Courses).length} course modules, ${lessons} lessons, ${checks} knowledge checks, ${coding} executable coding exercises, and ${lessons} reference solutions.`);
}
