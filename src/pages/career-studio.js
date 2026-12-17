import { renderPageHeader } from '../components/layout.js';
import { esc, pct } from '../core/utils.js';
import { learningPaths } from '../data/curriculum.js';
import {
  buildCareerCompetencyProfile, buildCareerPortfolio, buildCareerRoadmap,
  getCareerInterviewQuestions, getCareerRoles
} from '../core/career-development.js';

function evidenceLabel(status) {
  return ({ measured: 'PERFORMANCE EVIDENCE', emerging: 'EARLY PERFORMANCE SIGNAL', 'self-reported': 'SELF-REPORTED ONLY', unassessed: 'NOT ASSESSED' })[status] || 'NOT ASSESSED';
}

function competencyCard(domain) {
  const score = domain.score === null ? '—' : `${domain.score}`;
  const progress = domain.score === null ? 0 : domain.score;
  const scoreTone = domain.evidenceStatus === 'measured' ? 'is-measured' : domain.evidenceStatus === 'emerging' ? 'is-emerging' : 'is-unverified';
  return `<article class="career-skill-card ${scoreTone}">
    <div class="career-skill-top"><span class="career-skill-icon">${domain.id === 'mathematics' ? '∑' : domain.id === 'probability' ? 'σ' : domain.id === 'programming' ? '{ }' : domain.id === 'markets' ? '⌁' : domain.id === 'quantFinance' ? '◇' : domain.id === 'risk' ? '△' : '▥'}</span><span class="career-evidence-pill">${evidenceLabel(domain.evidenceStatus)}</span></div>
    <h3>${esc(domain.label)}</h3><div class="career-score-line"><strong>${score}</strong><span>${domain.score === null ? 'No score' : '/100'}</span></div>
    <div class="progress-track"><span style="width:${pct(progress)}"></span></div>
    <p>${esc(domain.confidence)} · ${domain.evidenceCount} linked response${domain.evidenceCount === 1 ? '' : 's'} across ${domain.evidenceLessons} lesson${domain.evidenceLessons === 1 ? '' : 's'}.</p>
    <small>${domain.completedLessons}/${domain.totalLessons} lessons completed in ${esc(domain.path?.shortTitle || domain.pathId || 'this domain')}.</small>
  </article>`;
}

function roadmapCard(item, index) {
  const courseLink = item.course ? `<a class="button button-secondary button-small" href="#/course/${encodeURIComponent(item.course.id)}">${item.lesson ? `Continue ${esc(item.course.title)}` : `Explore ${esc(item.course.title)}`} ↗</a>` : '<a class="text-link" href="#/courses">Browse courses ↗</a>';
  return `<article class="career-roadmap-card"><div class="career-roadmap-index">${String(index + 1).padStart(2, '0')}</div><div class="career-roadmap-main"><div class="eyebrow">${esc(item.path?.shortTitle || item.label)} · ${esc(item.status.replaceAll('-', ' ').toUpperCase())}</div><h3>${esc(item.label)}</h3><p>${esc(item.reason)}</p>${item.course ? `<small>Next course: ${esc(item.course.title)}${item.lesson ? ` · First available next lesson: ${esc(item.lesson.title)}` : ''}</small>` : ''}</div><div class="career-roadmap-action">${item.score === null ? '<span class="career-no-score">—</span>' : `<strong>${item.score}/100</strong>`}${courseLink}</div></article>`;
}

function portfolioCard(item) {
  const target = item.id.startsWith('research:') ? `#/thesisstudio/${encodeURIComponent(item.id.slice(9))}`
    : item.id.startsWith('course:') ? `#/course/${encodeURIComponent(item.id.slice(7))}` : '#/projects';
  return `<article class="career-portfolio-card"><div class="career-portfolio-top"><span class="career-evidence-pill">${esc(item.sourceType.toUpperCase())}</span><span class="career-portfolio-progress">${item.progress}%</span></div><h3>${esc(item.title)}</h3><p>${esc(item.summary || 'No summary supplied.')}</p><div class="career-portfolio-meta"><span>${esc(item.status)}</span>${item.artifact ? `<small>${esc(item.artifact)}</small>` : ''}</div><div class="career-portfolio-skills">${esc(item.skills || 'Skills not specified')}</div><div class="career-portfolio-actions"><a class="text-link" href="${target}">Open source ↗</a><button class="button ${item.featured ? 'button-primary' : 'button-secondary'} button-small" data-action="career-toggle-portfolio" data-id="${esc(item.id)}">${item.featured ? '★ Featured · Remove' : '☆ Feature in portfolio'}</button></div></article>`;
}

function interviewQuestionCard(question, saved) {
  return `<article class="career-interview-card"><div class="career-interview-heading"><span class="career-question-category">${esc(question.category.toUpperCase())}</span>${saved ? `<span class="career-saved-answer">Saved · confidence ${saved.confidence}/5</span>` : '<span class="career-unsaved-answer">Not yet saved</span>'}</div><h3>${esc(question.question)}</h3><details class="career-answer-framework"><summary>What a strong answer could cover</summary><p>${esc(question.framework)}</p></details><form class="career-interview-form" data-career-role="${esc(question.roleId)}" data-career-question="${esc(question.id)}"><label class="field-label">Your practice answer<textarea name="answer" rows="4" maxlength="4000" placeholder="Structure your response, use a concrete example, and state assumptions where relevant.">${esc(saved?.answer || '')}</textarea></label><div class="career-answer-controls"><label class="field-label">How confident are you?<select name="confidence">${[1,2,3,4,5].map(value => `<option value="${value}" ${Number(saved?.confidence || 3) === value ? 'selected' : ''}>${value} · ${['Not confident','Slightly confident','Moderate','Confident','Very confident'][value - 1]}</option>`).join('')}</select></label><button class="button button-primary button-small" type="submit">Save practice answer</button></div></form></article>`;
}

export function careerStudioPage(state = {}) {
  const roles = getCareerRoles();
  const activeRole = roles.find(role => role.id === state.careerDevelopment?.targetRole) || roles.find(role => role.id === 'quantitative-analyst');
  const profile = buildCareerCompetencyProfile(state, activeRole.id);
  const roadmap = buildCareerRoadmap(state, activeRole.id);
  const portfolio = buildCareerPortfolio(state);
  const roleResponses = (state.careerDevelopment?.interviewResponses || []).filter(item => item.roleId === activeRole.id);
  const responseMap = new Map(roleResponses.map(item => [item.questionId, item]));
  const questionCards = getCareerInterviewQuestions(activeRole.id).map(question => interviewQuestionCard(question, responseMap.get(question.id))).join('');
  const pathwayChips = activeRole.pathways.map(id => {
    const path = learningPaths.find(item => item.id === id);
    return path ? `<span class="career-path-chip">${esc(path.icon)} ${esc(path.shortTitle || path.title)}</span>` : '';
  }).join('');
  const featuredMarkup = portfolio.featured.length
    ? portfolio.featured.map(item => portfolioCard(item)).join('')
    : `<div class="career-empty"><strong>Your featured portfolio is empty.</strong><p>Save a guided project submission, complete project milestones, attach research analyses, or complete a course. Eligible work can then be featured here.</p><a class="button button-secondary button-small" href="#/projects">Explore quantitative projects ↗</a></div>`;
  const candidateMarkup = portfolio.items.filter(item => item.eligible && !item.featured).map(item => portfolioCard(item)).join('');
  const inProgressMarkup = portfolio.inProgress.slice(0, 5).map(item => `<div class="career-inprogress-row"><span><strong>${esc(item.title)}</strong><small>${esc(item.sourceType)} · ${esc(item.status)}</small></span><b>${item.progress}%</b></div>`).join('');
  const readinessLabel = profile.readinessScore === null ? 'Not enough evidence' : `${profile.readinessScore}/100`;
  const confidenceNote = profile.readinessScore === null
    ? 'Complete linked practice or lesson assessments to build an evidence-backed competency profile.'
    : `Based on ${profile.measuredDomains} of ${profile.totalDomains} required domains. Evidence coverage: ${profile.coveragePct}%.`;
  return `${renderPageHeader('CAREER DEVELOPMENT', 'Career pathways & portfolio', 'Turn your QuantCamp learning, assessment evidence, and research work into a practical development plan for a quantitative career.', '<a class="button button-secondary" href="#/employment">Career launchpad ↗</a><a class="button button-ghost" href="#/profile">Profile settings ↗</a>')}
    <section class="career-hero panel"><div class="career-hero-copy"><div class="eyebrow">YOUR TARGET ROLE</div><h2>${esc(activeRole.label)}</h2><p>${esc(activeRole.summary)}</p><div class="career-path-chips">${pathwayChips}</div></div><div class="career-target-control"><form id="career-target-form"><label class="field-label">Choose a career pathway<select name="roleId">${roles.map(role => `<option value="${esc(role.id)}" ${role.id === activeRole.id ? 'selected' : ''}>${esc(role.label)}</option>`).join('')}</select></label><button type="submit" class="button button-primary">Update pathway ↗</button></form><small>Changing this target updates your skill priorities, roadmap, and interview questions. Saved answers for other roles remain available in your local data export.</small></div></section>
    <section class="career-readiness-grid"><article class="career-readiness-card career-index-card"><span class="eyebrow">EVIDENCE-BACKED COMPETENCY INDEX</span><strong>${readinessLabel}</strong><p>${esc(confidenceNote)}</p><small>This is a learning diagnostic, not a hiring probability or professional certification.</small></article><article class="career-readiness-card"><span class="eyebrow">REQUIRED SKILL COVERAGE</span><strong>${profile.coveragePct}%</strong><p>${profile.measuredDomains} of ${profile.totalDomains} domains have at least two linked performance records.</p><div class="progress-track"><span style="width:${pct(profile.coveragePct)}"></span></div></article><article class="career-readiness-card"><span class="eyebrow">DEVELOPMENT PRIORITIES</span><strong>${profile.skillGaps.length + profile.evidenceGaps.length}</strong><p>${profile.skillGaps.length} measured skill gaps · ${profile.evidenceGaps.length} domains need more evidence.</p><a href="#career-roadmap" class="text-link">View development plan ↓</a></article></section>
    <section class="career-section"><div class="career-section-heading"><div><div class="eyebrow">COMPETENCY PROFILE</div><h2>What your learning record demonstrates</h2><p>Scores use linked assessment and exercise evidence. Self-assessment is shown separately and cannot independently establish measured proficiency.</p></div><a class="text-link" href="#/roadmap">Open learning roadmap ↗</a></div><div class="career-skills-grid">${profile.domains.map(competencyCard).join('')}</div><div class="career-evidence-legend"><span><i class="measured"></i> Performance evidence (2+ responses)</span><span><i class="emerging"></i> Early signal (1 response)</span><span><i class="unverified"></i> Self-reported or unassessed</span></div></section>
    <section class="career-section" id="career-roadmap"><div class="career-section-heading"><div><div class="eyebrow">PERSONALIZED DEVELOPMENT ROADMAP</div><h2>Build the competencies this role uses</h2><p>Priorities come from actual evidence gaps. Course links open the next incomplete course in the corresponding QuantCamp learning path.</p></div><span class="career-section-count">${roadmap.recommendations.length} skill domains</span></div><div class="career-roadmap-list">${roadmap.recommendations.map(roadmapCard).join('')}</div></section>
    <section class="career-section"><div class="career-section-heading"><div><div class="eyebrow">QUANTITATIVE PROJECT PORTFOLIO</div><h2>Show work you have actually completed</h2><p>Portfolio candidates are generated from saved guided-project submissions, completed project milestones, attached research analyses, and fully completed courses.</p></div><a class="text-link" href="#/projects">Open project lab ↗</a></div><div class="career-portfolio-summary"><strong>${portfolio.featuredCount} featured</strong><span>${portfolio.eligibleCount} eligible items · ${portfolio.inProgress.length} in progress</span><div class="career-export-actions"><button class="button button-secondary button-small" data-action="career-export-json">Export JSON ↓</button><button class="button button-secondary button-small" data-action="career-export-markdown">Export Markdown ↓</button></div></div><div class="career-portfolio-grid">${featuredMarkup}</div>${candidateMarkup ? `<div class="career-subsection-heading"><h3>Eligible work to feature</h3><span>${portfolio.eligibleCount - portfolio.featuredCount} items</span></div><div class="career-portfolio-grid">${candidateMarkup}</div>` : ''}${inProgressMarkup ? `<div class="career-subsection-heading"><h3>Work in progress</h3></div><div class="career-inprogress-list">${inProgressMarkup}</div>` : ''}</section>
    <section class="career-section"><div class="career-section-heading"><div><div class="eyebrow">ROLE-SPECIFIC INTERVIEW PRACTICE</div><h2>Prepare to explain your thinking</h2><p>Practice technical, research, project, and behavioral questions. The guidance opens a self-review rubric; QuantCamp does not automatically grade free-text answers.</p></div><span class="career-section-count">${roleResponses.length}/${getCareerInterviewQuestions(activeRole.id).length} saved</span></div><div class="career-interview-grid">${questionCards}</div></section>
    <div class="career-disclaimer"><span>ⓘ</span><p><strong>How to interpret this page:</strong> Competency indices summarize records in this browser and may be affected by which topics have been assessed. Completion is not the same as professional competence. Portfolio items are local records, not hosted public projects. Interview prompts are practice material, not employer-specific hiring criteria.</p></div>`;
}
