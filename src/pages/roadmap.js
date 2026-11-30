import { buildAdaptivePlan, getSkillBand, skillDomains } from '../core/adaptive.js';
import { store } from '../core/store.js';
import { esc, pct } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';

const ratingOptions = [
  ['', 'Choose a level'],
  ['1', '1 · New to this'],
  ['2', '2 · Basic familiarity'],
  ['3', '3 · Working knowledge'],
  ['4', '4 · Strong understanding'],
  ['5', '5 · Advanced / confident']
];

function ratingSelect(domain, saved) {
  return `<label class="field-label">${esc(domain.label)}<select name="${domain.id}">${ratingOptions.map(([value, label]) => `<option value="${value}" ${String(saved || '') === value ? 'selected' : ''}>${label}</option>`).join('')}</select><small>${esc(domain.description)}</small></label>`;
}

export function roadmapPage() {
  const state = store.get();
  const plan = buildAdaptivePlan(state);
  const cards = plan.metrics.map((item, index) => `<article class="skill-score-card"><div class="skill-score-top"><span class="skill-score-icon">${String(index + 1).padStart(2, '0')}</span><span class="skill-band">${getSkillBand(item.score)}</span></div><h3>${esc(item.label)}</h3><div class="skill-score-number">${item.score}<small>/100</small></div><div class="progress-track"><span style="width:${pct(item.score)}"></span></div><p>${esc(item.basis)}</p>${item.attempts ? `<small class="skill-evidence">Practice accuracy: ${item.practiceScore}% · ${item.attempts} attempts</small>` : ''}</article>`).join('');
  const recommendations = plan.recommended.map((item, index) => `<article class="roadmap-recommendation"><span class="roadmap-rank">${String(index + 1).padStart(2, '0')}</span><div class="roadmap-rec-main"><div class="eyebrow">${esc(item.path?.shortTitle || item.label)} · ${esc(item.course?.level || 'Foundation')}</div><h3>${esc(item.course?.title || item.label)}</h3><p>${esc(item.course?.description || item.description)}</p><div class="roadmap-rec-meta"><span>${item.score}/100 readiness · ${getSkillBand(item.score)}</span><a href="#/course/${item.courseId}">Open course ↗</a></div></div></article>`).join('');
  const weeks = plan.weeks.map(week => `<article class="study-week"><div class="study-week-number">WEEK ${String(week.week).padStart(2, '0')}</div><div class="study-week-main"><h3>${esc(week.focus.label)}</h3><p>${esc(week.objective)}</p><div class="study-week-links"><a href="#/course/${week.focus.courseId}">${esc(week.focus.course?.title || 'Open course')} ↗</a><span>Reinforce: ${esc(week.reinforcement.label)}</span></div></div><div class="study-week-hours"><strong>${week.hours}</strong><small>hrs / week</small></div></article>`).join('');

  return `${renderPageHeader('INTELLIGENT LEARNING','Your adaptive roadmap','A transparent study plan built from your self-assessment, practice results, career direction, and available study time.', '<a class="button button-secondary" href="#/profile">Edit preferences ↗</a>')}
    <section class="roadmap-summary panel"><div><div class="eyebrow">CAREER TRACK</div><h2>${esc(plan.career)}</h2><p>${plan.hours} study hours per week · Four-week rolling plan</p></div><div class="roadmap-summary-side"><span class="live-dot"></span><span>${plan.assessed ? 'Personal assessment saved' : 'Initial estimate — assessment recommended'}</span></div></section>
    <section class="roadmap-section"><div class="section-heading"><div><div class="eyebrow">SKILL PROFILE</div><h2>Current readiness by domain</h2><p>Scores are planning indicators, not validated professional competency ratings.</p></div><span class="panel-index">7 DOMAINS</span></div><div class="skill-score-grid">${cards}</div></section>
    <section class="roadmap-columns"><section class="panel roadmap-form-panel"><div class="eyebrow">PERSONALIZE THE MODEL</div><h2>Complete your skills check</h2><p class="muted-copy">Rate your current understanding. Leave any domain blank when you are unsure. These responses stay in this browser.</p><form id="skills-form"><div class="skills-assessment-grid">${skillDomains.map(domain => ratingSelect(domain, state.profile.skillRatings?.[domain.id])).join('')}</div><button type="submit" class="button button-primary">Update my roadmap <span>→</span></button></form></section><section class="panel roadmap-recs-panel"><div class="eyebrow">ADAPTIVE RECOMMENDATIONS</div><h2>What to study next</h2><p class="muted-copy">Recommendations prioritize lower readiness in areas relevant to your career objective.</p><div class="roadmap-recommendations-list">${recommendations}</div></section></section>
    <section class="panel study-plan-panel"><div class="section-heading"><div><div class="eyebrow">YOUR NEXT FOUR WEEKS</div><h2>Suggested study schedule</h2><p>Each week uses your current weekly study-hour target. Adjust the target in Profile & Settings.</p></div><a href="#/profile" class="text-link">Change study time ↗</a></div><div class="study-weeks">${weeks}</div></section>
    <div class="roadmap-method-note"><strong>How recommendations work</strong><p>Self-ratings are combined with practice accuracy when at least two relevant practice attempts exist. Without enough evidence, QuantCamp uses your selected learning level as a clearly labeled baseline estimate. Career relevance influences priority. The roadmap does not claim that a short quiz can certify quant competence.</p></div>`;
}
