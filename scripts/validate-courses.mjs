import { courseCatalog } from '../src/data/curriculum.js';
import { phase5Courses } from '../src/data/courses/registry.js';
import { phase16DepthExpansions } from '../src/data/courses/phase16-depth-expansion.js';
import { phase16DepthExpansionStage1B } from '../src/data/courses/phase16-depth-expansion-stage1b.js';
import { phase16DepthExpansionStage1C } from '../src/data/courses/phase16-depth-expansion-stage1c.js';
import { phase16DepthExpansionStage1D } from '../src/data/courses/phase16-depth-expansion-stage1d.js';
import { phase16DepthExpansionStage1E } from '../src/data/courses/phase16-depth-expansion-stage1e.js';
import { phase16DepthExpansionStage1F } from '../src/data/courses/phase16-depth-expansion-stage1f.js';
import { phase16DepthExpansionStage1G } from '../src/data/courses/phase16-depth-expansion-stage1g.js';
import { phase16DepthExpansionStage1H } from '../src/data/courses/phase16-depth-expansion-stage1h.js';
import { phase16DepthExpansionStage1I } from '../src/data/courses/phase16-depth-expansion-stage1i.js';
import { phase16DepthExpansionStage1J } from '../src/data/courses/phase16-depth-expansion-stage1j.js';
import { phase16DepthExpansionStage1K } from '../src/data/courses/phase16-depth-expansion-stage1k.js';
import { phase16DepthExpansionStage1L } from '../src/data/courses/phase16-depth-expansion-stage1l.js';
import { phase17DepthExpansionStageA } from '../src/data/courses/phase17-depth-expansion-stage-a.js';
import { phase17DepthExpansionStageB } from '../src/data/courses/phase17-depth-expansion-stage-b.js';
import { phase17DepthExpansionStageC } from '../src/data/courses/phase17-depth-expansion-stage-c.js';
import { phase17DepthExpansionStageD } from '../src/data/courses/phase17-depth-expansion-stage-d.js';
const allDepthExpansions = [phase16DepthExpansions, phase16DepthExpansionStage1B, phase16DepthExpansionStage1C, phase16DepthExpansionStage1D, phase16DepthExpansionStage1E, phase16DepthExpansionStage1F, phase16DepthExpansionStage1G, phase16DepthExpansionStage1H, phase16DepthExpansionStage1I, phase16DepthExpansionStage1J, phase16DepthExpansionStage1K, phase16DepthExpansionStage1L, phase17DepthExpansionStageA, phase17DepthExpansionStageB, phase17DepthExpansionStageC, phase17DepthExpansionStageD].reduce((merged, batch) => {
  for (const [courseId, module] of Object.entries(batch)) {
    const previous = merged[courseId];
    merged[courseId] = previous ? { minutes: previous.minutes + module.minutes, outcomes: [...previous.outcomes, ...module.outcomes], lessons: [...previous.lessons, ...module.lessons] } : module;
  }
  return merged;
}, {});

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
for (const [courseId, module] of Object.entries(allDepthExpansions)) {
  if (!catalogIds.has(courseId)) errors.push(`Curriculum expansion ${courseId}: not found in the course catalog`);
  if (!Number.isInteger(module.minutes) || module.minutes < 1) errors.push(`Curriculum expansion ${courseId}: invalid additional duration`);
  if (!module.outcomes?.length) errors.push(`Curriculum expansion ${courseId}: expected additional learning outcomes`);
  if (!Array.isArray(module.lessons) || module.lessons.length < 1) errors.push(`Curriculum expansion ${courseId}: expected at least one deep-dive lesson`);
  const existingCourse = courseCatalog.find(course => course.id === courseId);
  for (const lesson of module.lessons ?? []) {
    if ((existingCourse?.lessons.filter(item => item.id === lesson.id).length ?? 0) > 1) errors.push(`Curriculum expansion ${courseId}: duplicate lesson id ${lesson.id}`);
    if (!lesson.objectives?.length || !lesson.keyTerms?.length) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: learning objectives and key terms are required`);
    if (!Array.isArray(lesson.sections) || lesson.sections.length < 8) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: expected at least eight deep instructional sections`);
    for (const section of lesson.sections ?? []) {
      if (!section.heading || !Array.isArray(section.body) || section.body.length < 3) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: each section needs a heading and at least three explanatory paragraphs`);
      for (const paragraph of section.body ?? []) {
        if (typeof paragraph !== 'string' || paragraph.trim().split(/\s+/).length < 25) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: explanatory paragraphs must be substantive (at least 25 words)`);
      }
    }
    const check = lesson.knowledgeCheck;
    if (!check || !Array.isArray(check.choices) || check.choices.length < 4 || !Number.isInteger(check.answer) || check.answer < 0 || check.answer >= check.choices.length || !check.explanation) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: invalid knowledge check`);
    for (const [index, extra] of (lesson.additionalChecks || []).entries()) {
      if (!(extra.prompt ?? extra.question) || !Array.isArray(extra.choices) || extra.choices.length < 4 || !Number.isInteger(extra.answer) || extra.answer < 0 || extra.answer >= extra.choices.length || !extra.explanation) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: additional check ${index + 2} is incomplete`);
    }
    const coding = lesson.codingExercise;
    if (!coding?.prompt || !coding?.starterCode || !coding?.testCode?.includes('assert') || !coding?.hint || !coding?.solutionCode) errors.push(`Curriculum expansion ${courseId}/${lesson.id}: incomplete coding exercise`);
  }
}
if (errors.length) {
  console.error(`Course validation failed (${errors.length} issue(s)):\n- ${errors.join('\n- ')}`);
  process.exitCode = 1;
} else {
  const lessons = Object.values(phase5Courses).reduce((sum, item) => sum + item.lessons.length, 0);
  const depthLessons = Object.values(allDepthExpansions).reduce((sum, item) => sum + item.lessons.length, 0);
  const checks = lessons + depthLessons;
  const coding = checks;
  console.log(`Course validation passed: ${Object.keys(phase5Courses).length} registered modules, ${lessons} registered lessons, ${Object.keys(allDepthExpansions).length} expanded courses with ${depthLessons} deep-dive lessons, ${checks} knowledge checks, and ${coding} executable coding exercises.`);
}
