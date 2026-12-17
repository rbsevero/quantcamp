import { esc } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';
import { courseCatalog } from '../data/curriculum.js';
import {
  METHODOLOGY_GOALS, mapProjectToLessons, mapReferenceToLessons,
  buildDefenseQuestions, assessResearchProjectQuality, migrateProjectResearchIntelligence
} from '../core/research-intelligence.js';
import { isLessonUnlocked } from '../core/learning-progression.js';

function projectCard(project) {
  const stageR = migrateProjectResearchIntelligence(project).stageR;
  const mapped = stageR.lessonMappings.length;
  const answers = stageR.defenseResponses.filter(item => item.answer.trim()).length;
  const analysisCount = project.analyses?.length || 0;
  return `<a class="ri-project-card" href="#/researchintelligence/${encodeURIComponent(project.id)}"><span class="eyebrow">${esc(project.status || 'Draft')}</span><h3>${esc(project.title)}</h3><p>${esc(project.researchQuestion)}</p><div class="ri-project-meta"><span>${analysisCount} analyses</span><span>${mapped} lesson links</span><span>${answers} defense answers</span></div><strong>Open research intelligence ↗</strong></a>`;
}

function lessonAccessMarkup(item, state) {
  const completed = (state.completedLessons || []).includes(`${item.courseId}:${item.lessonId}`);
  const unlocked = isLessonUnlocked(courseCatalog.find(course => course.id === item.courseId), state.completedLessons || [], item.lessonId);
  if (unlocked) return `<a class="button button-secondary button-small" href="#/lesson/${encodeURIComponent(item.courseId)}/${encodeURIComponent(item.lessonId)}">${completed ? 'Review lesson' : 'Open lesson'} ↗</a>`;
  return `<a class="button button-ghost button-small" href="#/course/${encodeURIComponent(item.courseId)}">Locked · view course ↗</a>`;
}

function lessonCard(item, state, mapped = false) {
  const completed = (state.completedLessons || []).includes(`${item.courseId}:${item.lessonId}`);
  const unlocked = isLessonUnlocked(courseCatalog.find(course => course.id === item.courseId), state.completedLessons || [], item.lessonId);
  return `<article class="ri-lesson-card"><div class="ri-lesson-heading"><div><span class="eyebrow">${esc(item.courseTitle)} · ${esc(item.chapter || item.pathId || '')}</span><h4>${esc(item.lessonTitle)}</h4></div><span class="ri-match-score">${Math.round(item.score || 0)}% match</span></div><p>${esc(item.summary || 'Open the lesson to study its authored explanations and examples.')}</p>${item.matchedTerms?.length ? `<div class="ri-match-terms">Matched: ${item.matchedTerms.map(term => `<span>${esc(term)}</span>`).join('')}</div>` : ''}<div class="ri-lesson-actions">${lessonAccessMarkup(item, state)}${unlocked ? `<button class="button button-ghost button-small" data-action="ri-open-tutor" data-course-id="${esc(item.courseId)}" data-lesson-id="${esc(item.lessonId)}">Ask AI Tutor</button>` : ''}${mapped ? `<span class="ri-state-pill">${completed ? 'Completed' : 'Available'}</span>` : ''}</div></article>`;
}

function renderProjectMappings(project, state) {
  const stageR = migrateProjectResearchIntelligence(project).stageR;
  const confirmed = stageR.lessonMappings.map((mapping, index) => {
    const course = courseCatalog.find(item => item.id === mapping.courseId);
    const lesson = course?.lessons?.find(item => item.id === mapping.lessonId);
    const ref = project.references?.find(item => item.id === mapping.referenceId);
    if (!course || !lesson) return '';
    return `<article class="ri-saved-link"><div><span class="eyebrow">${ref ? `LITERATURE · ${esc(ref.title)}` : 'PROJECT CONCEPT'}</span><strong>${esc(lesson.title)}</strong><small>${esc(course.title)} · Linked ${esc(new Date(mapping.createdAt).toLocaleDateString())}</small></div><div class="ri-saved-link-actions">${lessonAccessMarkup({ courseId: course.id, lessonId: lesson.id }, state)}<button class="button button-ghost button-small" data-action="ri-remove-mapping" data-project-id="${esc(project.id)}" data-index="${index}">Remove</button></div></article>`;
  }).join('');

  const refs = (project.references || []).slice(0, 50);
  const refSuggestions = refs.map(reference => {
    const matches = mapReferenceToLessons(reference, { limit: 3 });
    if (!matches.length) return `<article class="ri-reference-map"><div><strong>${esc(reference.title)}</strong><small>${esc(reference.year || 'Year not supplied')} · No strong lesson match found from title/notes.</small></div><span class="muted-note">Manual mapping may be more appropriate</span></article>`;
    return `<article class="ri-reference-map"><div><strong>${esc(reference.title)}</strong><small>${esc(reference.year || 'Year not supplied')} · Suggested matches are keyword-based, not semantic verification.</small></div><div class="ri-reference-suggestions">${matches.map(match => {
      const already = stageR.lessonMappings.some(item => item.referenceId === reference.id && item.courseId === match.courseId && item.lessonId === match.lessonId);
      return `<div class="ri-reference-suggestion"><span>${esc(match.lessonTitle)} <small>${esc(match.courseTitle)} · ${Math.round(match.score)}% match</small></span><button class="button button-ghost button-small" data-action="ri-add-mapping" data-project-id="${esc(project.id)}" data-reference-id="${esc(reference.id)}" data-course-id="${esc(match.courseId)}" data-lesson-id="${esc(match.lessonId)}" ${already ? 'disabled' : ''}>${already ? 'Linked' : 'Link'}</button></div>`;
    }).join('')}</div></article>`;
  }).join('');

  const conceptMatches = mapProjectToLessons(project, { limit: 6 });
  return `<section class="panel ri-section"><div class="ri-section-head"><div><div class="eyebrow">LITERATURE ↔ CURRICULUM</div><h2>Connect research to what you learn</h2><p>Suggested lessons are ranked by overlapping terms in your project and authored QuantCamp lesson text. This is a discovery aid, not a semantic literature review.</p></div><span class="ri-section-icon">∑</span></div>
    <div class="ri-subsection"><h3>Research concepts relevant to your project</h3><div class="ri-lesson-grid">${conceptMatches.length ? conceptMatches.map(item => lessonCard(item, state)).join('') : '<div class="ri-empty">Add a more specific research question, objectives, or variables to discover related lessons.</div>'}</div></div>
    <div class="ri-subsection"><h3>Reference-to-lesson suggestions</h3>${refSuggestions || '<div class="ri-empty">Add references in Publication Center to map the literature to course material.</div>'}</div>
    <div class="ri-subsection"><div class="ri-subsection-heading"><h3>Confirmed research-to-lesson connections</h3><span>${stageR.lessonMappings.length} saved</span></div>${confirmed || '<div class="ri-empty">No confirmed lesson links yet. Review the suggestions and choose connections that genuinely support your project.</div>'}</div>
  </section>`;
}

function renderMethodology(project) {
  const saved = migrateProjectResearchIntelligence(project).stageR.methodologyPlan;
  const columns = project.dataset?.columnNames || [];
  const optionMarkup = (selected = '') => `<option value="">Select a dataset column…</option>${columns.map(column => `<option value="${esc(column)}" ${selected === column ? 'selected' : ''}>${esc(column)}</option>`).join('')}`;
  const goals = METHODOLOGY_GOALS.map(item => `<option value="${esc(item.id)}" ${saved?.goal === item.id ? 'selected' : ''}>${esc(item.label)}</option>`).join('');
  const output = saved ? methodologyOutput(saved) : '<div class="ri-empty">Choose an objective and run the advisor to see candidate methods, assumptions, diagnostics, and related lessons.</div>';
  return `<section class="panel ri-section"><div class="ri-section-head"><div><div class="eyebrow">METHOD SELECTION DECISION AID</div><h2>Methodology advisor</h2><p>Choose the research objective first. The advisor uses your saved dataset schema and sample size to surface methods and checks to consider.</p></div><span class="ri-section-icon">▥</span></div>
    <div class="ri-method-form"><label class="field-label">Primary research objective<select id="ri-method-goal">${goals}</select></label><div class="ri-method-vars"><label class="field-label">Outcome / series column<select id="ri-method-outcome">${optionMarkup(saved?.selectedVariables?.outcome)}</select></label><label class="field-label">Predictor column (where relevant)<select id="ri-method-predictor">${optionMarkup(saved?.selectedVariables?.predictor)}</select></label><label class="field-label">Group / category column<select id="ri-method-grouping">${optionMarkup(saved?.selectedVariables?.grouping)}</select></label></div><button class="button button-primary" data-action="ri-run-methodology" data-project-id="${esc(project.id)}">Run methodology advisor</button></div>
    <div id="ri-methodology-result">${output}</div>
  </section>`;
}

function methodologyOutput(plan) {
  if (!plan) return '';
  const list = (label, values) => `<div class="ri-method-list"><h4>${label}</h4><ul>${(values || []).map(item => `<li>${esc(item)}</li>`).join('')}</ul></div>`;
  return `<div class="ri-method-result"><div class="ri-method-primary"><span class="eyebrow">PRIMARY CANDIDATE</span><h3>${esc(plan.primary)}</h3><p>${esc(plan.rationale)}</p><div class="ri-variable-pills">${Object.entries(plan.selectedVariables || {}).filter(([, value]) => value).map(([key, value]) => `<span>${esc(key)}: ${esc(value)}</span>`).join('') || '<span>No variables selected</span>'}</div></div>${plan.warnings?.length ? `<div class="ri-warnings"><strong>Check before proceeding</strong><ul>${plan.warnings.map(item => `<li>${esc(item)}</li>`).join('')}</ul></div>` : ''}<div class="ri-method-grid">${list('Assumptions to assess', plan.assumptions)}${list('Diagnostics and reporting', plan.diagnostics)}${list('Alternatives to consider', plan.alternatives)}</div>${plan.relatedLessons?.length ? `<div class="ri-related-lessons"><h4>Relevant QuantCamp lessons</h4>${plan.relatedLessons.map(item => `<a href="#/course/${esc(item.courseId)}">${esc(item.lessonTitle)} · ${esc(item.courseTitle)} ↗</a>`).join('')}</div>` : ''}<p class="muted-note">${esc(plan.disclaimer)}</p></div>`;
}

function renderDefense(project) {
  const stageR = migrateProjectResearchIntelligence(project).stageR;
  const questions = buildDefenseQuestions(project);
  const answers = new Map(stageR.defenseResponses.map(item => [item.questionId, item]));
  return `<section class="panel ri-section"><div class="ri-section-head"><div><div class="eyebrow">ORAL DEFENSE PRACTICE</div><h2>Research defense simulator</h2><p>Questions below are generated from your saved research question, design, dataset, methods, references, and attached analysis output.</p></div><span class="ri-section-icon">◉</span></div><div class="ri-defense-summary"><strong>${stageR.defenseResponses.filter(item => item.answer.trim()).length} of ${questions.length} responses saved</strong><span>Self-assessment is for practice; it is not an automatic grade.</span></div><div class="ri-defense-list">${questions.map((item, index) => {
    const saved = answers.get(item.id) || {};
    return `<article class="ri-defense-card"><div class="ri-defense-top"><span class="eyebrow">QUESTION ${index + 1} · ${esc(item.area)}</span><span class="ri-response-status">${saved.answer ? 'Saved response' : 'Not answered'}</span></div><h3>${esc(item.question)}</h3><p class="ri-evidence-basis">Based on: ${esc(item.basis)}</p><details class="ri-defense-prompts"><summary>What a strong answer should address</summary><ul>${item.prompts.map(prompt => `<li>${esc(prompt)}</li>`).join('')}</ul></details><label class="field-label">Your spoken-answer notes<textarea id="ri-defense-answer-${esc(item.id)}" maxlength="2400" rows="3" placeholder="Outline your answer in your own words…">${esc(saved.answer || '')}</textarea></label><div class="ri-defense-actions"><label class="field-label">Self-assessment<select id="ri-defense-rating-${esc(item.id)}"><option value="partial" ${saved.selfAssessment === 'partial' || !saved.selfAssessment ? 'selected' : ''}>Partly prepared</option><option value="strong" ${saved.selfAssessment === 'strong' ? 'selected' : ''}>Confident</option><option value="revisit" ${saved.selfAssessment === 'revisit' ? 'selected' : ''}>Needs more work</option></select></label><button class="button button-secondary button-small" data-action="ri-save-defense" data-project-id="${esc(project.id)}" data-question-id="${esc(item.id)}">Save answer</button></div></article>`;
  }).join('')}</div></section>`;
}

function renderQuality(project) {
  const saved = migrateProjectResearchIntelligence(project).stageR.qualityReport;
  const report = saved || assessResearchProjectQuality(project);
  const statusClass = item => item.status === 'complete' ? 'is-complete' : item.status === 'review' ? 'needs-review' : 'is-missing';
  return `<section class="panel ri-section"><div class="ri-section-head"><div><div class="eyebrow">TRANSPARENT PROJECT CHECKLIST</div><h2>Research quality assessment</h2><p>Checks completeness, provenance links, and internal documentation. It does not judge originality, scientific merit, or correctness.</p></div><span class="ri-section-icon">✓</span></div><div class="ri-quality-overview"><div class="ri-quality-score"><strong>${report.score}%</strong><span>Project completeness</span></div><div class="ri-quality-progress"><div class="progress-track"><span style="width:${report.score}%"></span></div><p>${report.completed} complete · ${report.review} review · ${report.missing} missing</p><small>Last calculated: ${saved?.generatedAt ? esc(new Date(saved.generatedAt).toLocaleString()) : 'Preview · not yet saved'}</small></div><button class="button button-primary" data-action="ri-refresh-quality" data-project-id="${esc(project.id)}">Run and save checks</button></div><div class="ri-quality-checks">${report.checks.map(item => `<article class="ri-quality-check ${statusClass(item)}"><span class="ri-check-marker">${item.status === 'complete' ? '✓' : item.status === 'review' ? '!' : '○'}</span><div><strong>${esc(item.label)}</strong><p>${esc(item.detail)}</p>${item.status !== 'complete' && item.action ? `<small>Next: ${esc(item.action)}</small>` : ''}</div><span class="ri-check-label">${item.status === 'complete' ? 'Complete' : item.status === 'review' ? 'Review' : 'Missing'}</span></article>`).join('')}</div><p class="muted-note">${esc(report.interpretation)}</p></section>`;
}

function projectPage(state, rawProject) {
  const project = migrateProjectResearchIntelligence(rawProject);
  const qa = assessResearchProjectQuality(project);
  return `${renderPageHeader('STAGE R · RESEARCH INTELLIGENCE', 'Connect research, learning & defense', 'Map literature to authored QuantCamp lessons, choose methods deliberately, prepare for an oral defense, and inspect project completeness.', `<a class="button button-secondary" href="#/thesisstudio/${encodeURIComponent(project.id)}">Thesis Studio ↗</a>`)}
  <div class="ri-project-header"><div><span class="eyebrow">CURRENT RESEARCH PROJECT</span><h2>${esc(project.title)}</h2><p>${esc(project.researchQuestion)}</p></div><div class="ri-project-header-stats"><span><strong>${project.references?.length || 0}</strong><small>References</small></span><span><strong>${project.analyses?.length || 0}</strong><small>Analyses</small></span><span><strong>${qa.score}%</strong><small>Completeness</small></span></div></div>
  ${renderProjectMappings(project, state)}
  ${renderMethodology(project)}
  ${renderDefense(project)}
  ${renderQuality(project)}
  <div class="ri-footer-actions"><a class="button button-secondary" href="#/publicationcenter/${encodeURIComponent(project.id)}">Manage bibliography ↗</a><a class="button button-ghost" href="#/researchstudio">Open Research Studio ↗</a></div>`;
}

export function researchIntelligencePage(state, projectId = null) {
  const projects = Array.isArray(state.researchProjects) ? state.researchProjects : [];
  if (projectId) {
    const project = projects.find(item => item.id === projectId);
    if (!project) return `${renderPageHeader('STAGE R · RESEARCH INTELLIGENCE', 'Project not found', 'This project may have been deleted or failed validation.', '<a class="button button-primary" href="#/researchintelligence">Return to projects</a>')}`;
    return projectPage(state, project);
  }
  return `${renderPageHeader('STAGE R · RESEARCH INTELLIGENCE', 'Research intelligence & learning integration', 'Connect your research with QuantCamp lessons and turn your project into a structured defense-preparation workflow.', '<a class="button button-secondary" href="#/thesisstudio">Create research project ↗</a>')}<section class="ri-intro-grid"><article class="panel"><span class="eyebrow">LEARN</span><h2>Literature-to-lesson mapping</h2><p>Discover related course material using your saved research topics and reference titles.</p></article><article class="panel"><span class="eyebrow">DECIDE</span><h2>Methodology guidance</h2><p>Compare methods, assumptions, diagnostics, and related curriculum before choosing an approach.</p></article><article class="panel"><span class="eyebrow">PREPARE</span><h2>Defense practice</h2><p>Draft answers to questions grounded in the project details and saved quantitative results.</p></article></section><section class="ri-project-section"><div class="section-heading"><div><div class="eyebrow">YOUR PROJECTS</div><h2>Select a research project</h2></div><span class="section-count">${projects.length} / 5</span></div>${projects.length ? `<div class="ri-project-grid">${projects.map(projectCard).join('')}</div>` : '<div class="panel ri-empty"><h3>No research projects yet</h3><p>Create a project in Thesis Studio, then return here to connect lessons, methods, and defense preparation.</p><a class="button button-primary" href="#/thesisstudio">Create a project</a></div>'}</section>`;
}
