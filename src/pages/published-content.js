import { esc } from '../core/utils.js';

const formatBody = value => String(value || '').split(/\n{2,}/).map(part => `<p>${esc(part).replaceAll('\n', '<br>')}</p>`).join('');

export function publishedLessonContentMarkup(items = [], { authenticated = false, error = '', writtenResponses = [] } = {}) {
  if (error) return `<section class="lesson-detail-card published-content-panel"><div class="eyebrow">INSTRUCTOR MATERIALS</div><p class="muted-note">${esc(error)}</p></section>`;
  if (!Array.isArray(items) || !items.length) return '';
  const responseMap = new Map((Array.isArray(writtenResponses) ? writtenResponses : []).map(item => [item.releaseId, item.response]));
  const cards = items.map(item => {
    const heading = `<div class="lesson-section-heading"><span class="section-number">+</span><h2>${esc(item.title || 'Instructor supplement')}</h2></div>`;
    if (item.kind === 'course-note') {
      return `<article class="published-content-card published-note">${heading}<div class="published-content-body">${formatBody(item.body)}</div><small class="muted-note">Instructor supplement · Version ${Number(item.version) || 1}</small></article>`;
    }
    if (item.kind === 'lesson-blueprint') {
      const objectives = (item.objectives || []).map(value => `<li>${esc(value)}</li>`).join('');
      const prerequisites = (item.prerequisiteLessonIds || []).map(id => `<li><a href="#/course/${encodeURIComponent(item.courseId || '')}">${esc(id)}</a></li>`).join('');
      const sections = (item.sections || []).map(section => `<section class="published-blueprint-section"><h3>${esc(section.heading)}</h3><div>${formatBody(section.body)}</div></section>`).join('');
      return `<article class="published-content-card published-blueprint">${heading}<h3>Learning objectives</h3><ul>${objectives}</ul>${prerequisites ? `<div class="published-prerequisites"><h3>Recommended prerequisite lessons</h3><ul>${prerequisites}</ul><small class="muted-note">These are instructor-declared recommendations. Core course unlocking rules remain unchanged.</small></div>` : ''}${sections}<small class="muted-note">Supplemental lesson plan · Version ${Number(item.version) || 1}</small></article>`;
    }
    if (item.kind === 'knowledge-check') {
      const choices = (Array.isArray(item.choices) ? item.choices : []).slice(0, 4).map((choice, index) => `<label class="published-check-choice"><input type="radio" name="answer" value="${index}" required><span>${esc(choice)}</span></label>`).join('');
      return `<article class="published-content-card published-knowledge-check" data-published-release="${esc(item.id)}">${heading}<p>${esc(item.prompt)}</p><form class="published-check-form" data-published-check-form="${esc(item.id)}"><div class="published-check-choices">${choices}</div>${authenticated ? '<button class="button button-primary button-small" type="submit">Check answer</button>' : '<p class="muted-note">Sign in to submit this instructor knowledge check. <a href="#/account">Open account sign-in</a>.</p>'}</form><div class="published-check-feedback" data-published-feedback="${esc(item.id)}" aria-live="polite"></div><small class="muted-note">Instructor knowledge check · Version ${Number(item.version) || 1}</small></article>`;
    }
    if (item.kind === 'numerical-check') {
      return `<article class="published-content-card published-numerical-check" data-published-release="${esc(item.id)}">${heading}<p>${esc(item.prompt)}</p><form class="published-check-form" data-published-numeric-form="${esc(item.id)}"><label class="field-label">Your numerical answer<input name="numericAnswer" type="number" inputmode="decimal" step="any" required>${item.unit ? `<small>Unit: ${esc(item.unit)}</small>` : ''}</label>${authenticated ? '<button class="button button-primary button-small" type="submit">Check answer</button>' : '<p class="muted-note">Sign in to submit this assessment. <a href="#/account">Open account sign-in</a>.</p>'}</form><div class="published-check-feedback" data-published-feedback="${esc(item.id)}" aria-live="polite"></div><small class="muted-note">Numerical assessment · Expected value and tolerance are checked securely by the server.</small></article>`;
    }
    if (item.kind === 'written-assessment') {
      const response = responseMap.get(item.id) || '';
      const rubric = (item.rubric || []).map(value => `<li>${esc(value)}</li>`).join('');
      return `<article class="published-content-card published-written-assessment" data-published-release="${esc(item.id)}">${heading}<p>${esc(item.prompt)}</p>${item.instructions ? `<p class="muted-note">${esc(item.instructions)}</p>` : ''}<h3>Self-review rubric</h3><ul>${rubric}</ul><form data-published-written-form="${esc(item.id)}"><label class="field-label">Your response<textarea name="response" rows="7" maxlength="6000" placeholder="Develop your answer here…">${esc(response)}</textarea></label><button class="button button-secondary button-small" type="submit">Save response on this device</button></form><div class="published-check-feedback" data-published-feedback="${esc(item.id)}" aria-live="polite"></div><small class="muted-note">Written assessment · Responses are saved locally and are not automatically graded or sent to instructors.</small></article>`;
    }
    return '';
  }).join('');
  return `<section class="published-content-panel"><div class="eyebrow">INSTRUCTOR MATERIALS</div><h2>Additional learning resources</h2><p class="muted-note">These reviewed supplements are provided by QuantCamp instructors and are separate from the version-controlled core lesson.</p>${cards}</section>`;
}
