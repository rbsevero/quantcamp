import { esc } from './utils.js';

/**
 * Parse the course-authoring section editor format:
 * each block starts with a Markdown-style heading and blocks are separated by a line containing ---.
 * Content is kept as plain text/LaTeX and escaped by the learner renderer.
 */
export function parseLessonSections(value) {
  const blocks = String(value || '').split(/^\s*---\s*$/m).map(block => block.trim()).filter(Boolean);
  return blocks.map((block, index) => {
    const lines = block.split(/\r?\n/);
    const first = lines[0] || '';
    const heading = first.startsWith('#') ? first.replace(/^#+\s*/, '').trim() : `Section ${index + 1}`;
    const body = (first.startsWith('#') ? lines.slice(1) : lines).join('\n').trim();
    return { heading, body };
  }).filter(section => section.heading && section.body);
}

export function parseLineItems(value, limit = 8) {
  return String(value || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean).slice(0, limit);
}

export function authoringPreviewMarkup(draft = {}) {
  const heading = `<div class="eyebrow">LEARNER PREVIEW · ${esc(draft.kind || 'content')}</div><h2>${esc(draft.title || 'Untitled draft')}</h2>`;
  if (draft.kind === 'lesson-blueprint') {
    const objectives = (draft.objectives || []).map(item => `<li>${esc(item)}</li>`).join('');
    const prerequisites = (draft.prerequisiteLessonIds || []).map(item => `<li>${esc(item)}</li>`).join('');
    const sections = (draft.sections || []).map(section => `<section class="authoring-preview-section"><h3>${esc(section.heading)}</h3><p>${esc(section.body).replaceAll('\n', '<br>')}</p></section>`).join('');
    return `<article class="authoring-preview">${heading}<h3>Learning objectives</h3><ul>${objectives}</ul>${prerequisites ? `<h3>Recommended prerequisites</h3><ul>${prerequisites}</ul>` : ''}${sections}</article>`;
  }
  if (draft.kind === 'knowledge-check') return `<article class="authoring-preview">${heading}<p>${esc(draft.prompt || '')}</p><ol>${(draft.choices || []).map(choice => `<li>${esc(choice)}</li>`).join('')}</ol><small>Correct-answer feedback is shown only after server-side checking.</small></article>`;
  if (draft.kind === 'numerical-check') return `<article class="authoring-preview">${heading}<p>${esc(draft.prompt || '')}</p><p class="muted-note">Learner input: numeric answer ${esc(draft.unit || '')}</p><small>Expected value and tolerance remain server-side.</small></article>`;
  if (draft.kind === 'written-assessment') return `<article class="authoring-preview">${heading}<p>${esc(draft.prompt || '')}</p><h3>Evaluation rubric</h3><ul>${(draft.rubric || []).map(item => `<li>${esc(item)}</li>`).join('')}</ul><small>Written answers are learner-authored and are not automatically graded.</small></article>`;
  if (draft.kind === 'coding-challenge') return `<article class="authoring-preview">${heading}<p>${esc(draft.prompt || '')}</p><pre>${esc(draft.starterCode || '')}</pre><small>Coding drafts remain unpublished until isolated execution is available.</small></article>`;
  return `<article class="authoring-preview">${heading}<p>${esc(draft.body || '') .replaceAll('\n', '<br>')}</p></article>`;
}

export function buildAuthoringDraft(formValues) {
  const kind = String(formValues.kind || 'knowledge-check');
  const draft = {
    id: formValues.id || undefined,
    kind,
    courseId: String(formValues.courseId || ''),
    lessonId: String(formValues.lessonId || ''),
    title: String(formValues.title || '').trim()
  };
  if (kind === 'course-note') draft.body = String(formValues.body || '');
  if (kind === 'knowledge-check') Object.assign(draft, {
    prompt: String(formValues.prompt || ''),
    choices: [1, 2, 3, 4].map(index => String(formValues[`choice${index}`] || '')),
    answerIndex: Number(formValues.answerIndex), explanation: String(formValues.explanation || '')
  });
  if (kind === 'numerical-check') Object.assign(draft, {
    prompt: String(formValues.prompt || ''), correctValue: formValues.correctValue,
    tolerance: formValues.tolerance, unit: String(formValues.unit || ''), explanation: String(formValues.explanation || '')
  });
  if (kind === 'written-assessment') Object.assign(draft, {
    prompt: String(formValues.prompt || ''), rubric: parseLineItems(formValues.rubric, 8), instructions: String(formValues.instructions || '')
  });
  if (kind === 'lesson-blueprint') Object.assign(draft, {
    objectives: parseLineItems(formValues.objectives, 8),
    prerequisiteLessonIds: parseLineItems(formValues.prerequisiteLessonIds, 8),
    sections: parseLessonSections(formValues.sections)
  });
  if (kind === 'coding-challenge') Object.assign(draft, {
    prompt: String(formValues.prompt || ''), starterCode: String(formValues.starterCode || ''),
    testCode: String(formValues.testCode || ''), explanation: String(formValues.explanation || '')
  });
  return draft;
}
