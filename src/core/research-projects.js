import { CITATION_STYLES, DOCUMENT_TEMPLATES, buildBibliography } from './publication-center.js';
// QuantCamp Stage P: structured research projects and reproducible thesis exports.
// Generated interpretations are deterministic summaries of stored statistics, not AI advice.

export const RESEARCH_PROJECT_LIMITS = Object.freeze({
  maxProjects: 5,
  maxAnalysesPerProject: 8,
  maxProjectChars: 350_000,
  maxDatasetSnapshotChars: 120_000,
  maxAnalysisChars: 25_000
});

const FIELD_LIMITS = Object.freeze({
  title: 140, abstract: 2_500, researchQuestion: 1_000, background: 5_000, problemStatement: 4_000,
  objectives: 3_000, nullHypothesis: 1_500, alternativeHypothesis: 1_500,
  scope: 3_000, literatureSynthesis: 5_000, literatureSources: 5_000,
  researchDesign: 3_000, dataDescription: 3_000, variables: 3_000,
  analysisPlan: 3_000, resultsDiscussion: 5_000, limitations: 3_000,
  conclusion: 3_000, recommendations: 3_000
});

const cleanText = (value, max) => String(value ?? '').replace(/\u0000/g, '').slice(0, max);
const nowIso = () => new Date().toISOString();
const stableId = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const safeNumber = value => Number.isFinite(Number(value)) ? Number(value) : null;

export function datasetFingerprint(dataset) {
  if (!dataset || !Array.isArray(dataset.columns) || !Array.isArray(dataset.rows)) return null;
  const source = JSON.stringify({ columns: dataset.columns, rows: dataset.rows });
  // FNV-1a 32-bit checksum: an accidental-change detector, not a cryptographic signature.
  let hash = 0x811c9dc5;
  for (let index = 0; index < source.length; index++) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function csvForDataset(dataset) {
  const quote = value => {
    const text = String(value ?? '');
    return /[",\r\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [dataset.columns, ...dataset.rows].map(row => row.map(quote).join(',')).join('\r\n');
}

export function snapshotResearchDataset(dataset) {
  if (!dataset || !Array.isArray(dataset.columns) || !Array.isArray(dataset.rows)) {
    throw new Error('Select a valid dataset before creating a research project.');
  }
  const csvSnapshot = csvForDataset(dataset);
  const includesData = csvSnapshot.length <= RESEARCH_PROJECT_LIMITS.maxDatasetSnapshotChars;
  return {
    id: cleanText(dataset.id || 'dataset', 100),
    name: cleanText(dataset.name || 'Untitled dataset', 120),
    fileName: cleanText(dataset.fileName || '', 140),
    source: cleanText(dataset.source || 'unknown', 80),
    rows: dataset.rows.length,
    columns: dataset.columns.length,
    columnNames: dataset.columns.map(column => cleanText(column, 80)),
    fingerprint: datasetFingerprint(dataset),
    capturedAt: nowIso(),
    cleaningLog: Array.isArray(dataset.cleaningLog) ? dataset.cleaningLog.slice(-20).map(item => ({
      missingStrategy: cleanText(item.missingStrategy || '', 30),
      duplicateStrategy: cleanText(item.duplicateStrategy || '', 30),
      rowsBefore: safeNumber(item.rowsBefore),
      rowsAfter: safeNumber(item.rowsAfter)
    })) : [],
    hasFullSnapshot: includesData,
    csvSnapshot: includesData ? csvSnapshot : null,
    snapshotNote: includesData
      ? 'A CSV snapshot is embedded in this project export.'
      : 'The dataset exceeds the embedded snapshot limit. Its schema, row count, and checksum are retained; keep the original source file to reproduce the analysis.'
  };
}

export function createResearchProjectRecord(input = {}, dataset) {
  const title = cleanText(input.title, FIELD_LIMITS.title).trim();
  const researchQuestion = cleanText(input.researchQuestion, FIELD_LIMITS.researchQuestion).trim();
  if (!title) throw new Error('Enter a research project title.');
  if (!researchQuestion) throw new Error('Enter a research question before creating the project.');
  const fields = {};
  for (const [key, limit] of Object.entries(FIELD_LIMITS)) fields[key] = cleanText(input[key], limit);
  return {
    schemaVersion: 1,
    id: stableId('research'),
    title,
    ...fields,
    status: 'Draft',
    dataset: snapshotResearchDataset(dataset),
    analyses: [],
    references: [],
    citationStyle: 'APA7',
    documentTemplate: 'APA7_STUDENT',
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function updateResearchProjectRecord(project, patch = {}) {
  if (!project || typeof project !== 'object') throw new Error('Research project not found.');
  const updated = { ...project };
  for (const [key, limit] of Object.entries(FIELD_LIMITS)) {
    if (Object.hasOwn(patch, key)) updated[key] = cleanText(patch[key], limit);
  }
  if (Object.hasOwn(patch, 'documentTemplate')) {
    if (!DOCUMENT_TEMPLATES.includes(patch.documentTemplate)) throw new Error('Choose a supported document template.');
    updated.documentTemplate = patch.documentTemplate;
  }
  if (Object.hasOwn(patch, 'citationStyle')) {
    if (!CITATION_STYLES.includes(patch.citationStyle)) throw new Error('Choose APA 7th, Harvard, or IEEE citation style.');
    updated.citationStyle = patch.citationStyle;
  }
  if (Object.hasOwn(patch, 'status')) {
    const status = String(patch.status);
    if (!['Draft', 'In progress', 'Ready for review'].includes(status)) throw new Error('Choose a valid project status.');
    updated.status = status;
  }
  updated.updatedAt = nowIso();
  if (JSON.stringify(updated).length > RESEARCH_PROJECT_LIMITS.maxProjectChars) throw new Error('This project is too large to save locally. Shorten the notes or reduce attached analysis results.');
  return updated;
}

export function updateProjectDatasetSnapshot(project, dataset) {
  if (!project) throw new Error('Research project not found.');
  const snapshot = snapshotResearchDataset(dataset);
  const analyses = (project.analyses || []).map(item => ({ ...item,
    verification: item.datasetFingerprint && item.datasetFingerprint === snapshot.fingerprint ? 'verified' : 'unverified'
  }));
  const updated = { ...project, dataset: snapshot, analyses, updatedAt: nowIso() };
  return updated;
}

function analysisIdentity(analysis) {
  return String(analysis?.id || `${analysis?.at || ''}|${analysis?.method || ''}|${analysis?.summary || ''}`).slice(0, 220);
}

export function attachAnalysisToProject(project, analysis) {
  if (!project || !analysis || typeof analysis !== 'object' || !analysis.result || typeof analysis.result !== 'object') {
    throw new Error('Choose a saved analysis with a result to attach.');
  }
  if (String(analysis.datasetId || '') !== String(project.dataset?.id || '')) {
    throw new Error('This analysis was produced from a different dataset. Only analyses linked to the project dataset can be attached.');
  }
  if (analysis.datasetFingerprint && project.dataset?.fingerprint && analysis.datasetFingerprint !== project.dataset.fingerprint) {
    throw new Error('The dataset has changed since this analysis was run. Refresh the project dataset snapshot or rerun the analysis before attaching it.');
  }
  const id = analysisIdentity(analysis);
  if ((project.analyses || []).some(item => item.id === id)) throw new Error('This analysis is already attached to the project.');
  if ((project.analyses || []).length >= RESEARCH_PROJECT_LIMITS.maxAnalysesPerProject) throw new Error(`A project can contain up to ${RESEARCH_PROJECT_LIMITS.maxAnalysesPerProject} attached analyses.`);
  const resultText = JSON.stringify(analysis.result);
  if (resultText.length > RESEARCH_PROJECT_LIMITS.maxAnalysisChars) throw new Error('This analysis result is too large to attach. Export it separately from the Research Studio.');
  const attached = {
    id,
    method: cleanText(analysis.method || analysis.result.method || 'Analysis', 100),
    summary: cleanText(analysis.summary || '', 220),
    at: analysis.at || nowIso(),
    datasetId: cleanText(analysis.datasetId, 100),
    datasetFingerprint: analysis.datasetFingerprint || null,
    verification: analysis.datasetFingerprint && analysis.datasetFingerprint === project.dataset?.fingerprint ? 'verified' : 'unverified',
    result: structuredClone(analysis.result)
  };
  return { ...project, analyses: [...(project.analyses || []), attached], updatedAt: nowIso() };
}

function numberText(value, digits = 4) {
  const n = safeNumber(value);
  return n == null ? 'not reported' : n.toFixed(digits);
}

export function interpretResearchAnalysis(analysis, alpha = 0.05) {
  const result = analysis?.result || analysis || {};
  const method = String(result.method || analysis?.method || 'Analysis');
  const p = safeNumber(result.pValue);
  const holdout = result.test || result.holdout || null;
  const lines = [];
  if (p != null) {
    lines.push(`The reported p-value is ${numberText(p, 5)}. At the ${numberText(alpha * 100, 1)}% significance level, this result ${p < alpha ? 'is nominally statistically significant under the test assumptions and provides evidence against the corresponding null hypothesis' : 'does not reach the conventional significance threshold; this is not proof that the null hypothesis is true'}. This template does not apply a multiple-testing adjustment.`);
  }
  if (method.includes('Welch')) {
    lines.push(`The observed sample mean difference (${cleanText(result.groupA, 60)} minus ${cleanText(result.groupB, 60)}) is ${numberText(result.difference)}. The reported group sizes are ${result.nA ?? 'not reported'} and ${result.nB ?? 'not reported'}. Consider the magnitude and context of the difference in addition to the p-value.`);
  } else if (method.includes('ANOVA')) {
    lines.push(`The F statistic is ${numberText(result.fStatistic)} and eta-squared is ${numberText(result.etaSquared)}. A statistically significant omnibus result indicates that at least one group mean differs; it does not identify which pairs differ.`);
  } else if (method.includes('Chi-square')) {
    lines.push(`Cramér’s V is ${numberText(result.cramersV)}, a descriptive measure of association strength. ${result.cellsBelowFive ? `${result.cellsBelowFive} expected cell counts are below five, so the chi-square approximation may be unreliable.` : 'No expected cell count below five was reported.'}`);
  }
  if (holdout && safeNumber(holdout.rmse) != null) {
    lines.push(`On the chronological holdout, RMSE is ${numberText(holdout.rmse)}${safeNumber(holdout.mae) == null ? '' : ` and MAE is ${numberText(holdout.mae)}`}${safeNumber(holdout.r2) == null ? '' : `; holdout R² is ${numberText(holdout.r2)}`}. These metrics describe predictive performance on the reported holdout, not causal validity or guaranteed future performance.`);
  }
  if (result.coefficientInference?.length) {
    const significant = result.coefficientInference.filter(row => safeNumber(row.pValue) != null && Number(row.pValue) < alpha && row.name !== 'Intercept');
    lines.push(`${significant.length} of ${Math.max(0, result.coefficientInference.length - 1)} reported non-intercept coefficients have p-values below ${alpha}. Review coefficient signs, units, confidence intervals, multicollinearity, specification, and sample design before making substantive claims.`);
  }
  if (Array.isArray(result.selected)) lines.push(`The AIC procedure selected: ${result.selected.length ? result.selected.join(', ') : 'an intercept-only model'}. Selection is exploratory and reflects the candidate set and training sample used.`);
  if (Array.isArray(result.featureImportance) && result.featureImportance.length) {
    const top = [...result.featureImportance].sort((a, b) => Number(b.share || 0) - Number(a.share || 0)).slice(0, 3).map(item => item.name || item.predictor).filter(Boolean);
    if (top.length) lines.push(`The largest reported impurity/split importance shares are associated with ${top.join(', ')}. Feature importance is not a causal effect.`);
  }
  if (!lines.length) lines.push('The saved result does not contain a recognized inferential or holdout metric for automatic interpretation. Inspect the full output and document the relevant statistics manually.');
  if (result.note) lines.push(`Method note: ${result.note}`);
  if (result.warning) lines.push(`Warning: ${result.warning}`);
  return lines;
}

const md = value => String(value || '').trim() || '_Not supplied._';
const mdList = value => {
  const entries = String(value || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean);
  return entries.length ? entries.map(item => `- ${item}`).join('\n') : '_Not supplied._';
};

export function buildThesisMarkdown(project) {
  if (!project) throw new Error('Research project not found.');
  const analyses = (project.analyses || []).map((item, index) => {
    const result = item.result || {};
    const interpretations = interpretResearchAnalysis(item).map(text => `- ${text}`).join('\n');
    return `### Analysis ${index + 1}: ${item.method}\n\n**Saved summary:** ${item.summary || 'No summary.'}  \n**Dataset match:** ${item.verification || 'unverified'}  \n**Saved:** ${item.at || 'Unknown date'}\n\n**Computed result interpretation**\n\n${interpretations}\n\n**Full result data**\n\n\`\`\`json\n${JSON.stringify(result, null, 2)}\n\`\`\``;
  }).join('\n\n');
  const bibliography = buildBibliography(project, project.citationStyle || 'APA7');
  const referencesMarkdown = bibliography.length ? bibliography.map(item => `${item.index + 1}. ${item.citation}`).join('\n') : '_No structured references have been added._';
  return `# ${project.title}\n\n**Citation style:** ${project.citationStyle || 'APA7'}  \n**Document template:** ${project.documentTemplate || 'APA7_STUDENT'}  \n**Status:** ${project.status || 'Draft'}  \n**Created:** ${project.createdAt || 'Unknown'}  \n**Last updated:** ${project.updatedAt || 'Unknown'}\n\n## Abstract\n\n${md(project.abstract)}\n\n# Chapter 1 — Introduction\n\n## Background of the Study\n\n${md(project.background)}\n\n## Statement of the Problem\n\n${md(project.problemStatement)}\n\n## Research Question\n\n${md(project.researchQuestion)}\n\n## Research Objectives\n\n${mdList(project.objectives)}\n\n## Hypotheses\n\n**Null hypothesis:** ${md(project.nullHypothesis)}\n\n**Alternative hypothesis:** ${md(project.alternativeHypothesis)}\n\n## Scope and Delimitations\n\n${md(project.scope)}\n\n# Chapter 2 — Review of Related Literature\n\n## Synthesis of Literature\n\n${md(project.literatureSynthesis)}\n\n## Sources supplied by the researcher\n\n${mdList(project.literatureSources)}\n\n> Source entries are researcher-supplied and have not been independently verified by QuantCamp.\n\n## Structured bibliography\n\n${referencesMarkdown}\n\nBibliographic metadata retrieved from Crossref is attributed to Crossref but still requires checking against the publisher or original work. Manually entered records are not verified.\n\n# Chapter 3 — Research Methodology\n\n## Research Design\n\n${md(project.researchDesign)}\n\n## Data and Sample\n\nDataset: **${project.dataset?.name || 'Not recorded'}**  \nRows: ${project.dataset?.rows ?? '—'}  \nColumns: ${project.dataset?.columns ?? '—'}  \nSource: ${project.dataset?.source || 'Unknown'}  \nFingerprint (FNV-1a, non-cryptographic): \`${project.dataset?.fingerprint || '—'}\`\n\n${md(project.dataDescription)}\n\n## Variables and Operational Definitions\n\n${md(project.variables)}\n\n## Statistical Analysis Plan\n\n${md(project.analysisPlan)}\n\n# Chapter 4 — Results and Discussion\n\n## Researcher Discussion\n\n${md(project.resultsDiscussion)}\n\n## Saved QuantCamp Analyses\n\n${analyses || '_No analyses have been attached._'}\n\n# Chapter 5 — Conclusion and Recommendations\n\n## Conclusion\n\n${md(project.conclusion)}\n\n## Recommendations\n\n${md(project.recommendations)}\n\n## Limitations\n\n${md(project.limitations)}\n\n---\n\n## Reproducibility and interpretation notes\n\n- Attached numerical outputs are snapshots of saved QuantCamp analysis results.\n- Dataset checksum is an accidental-change detector, not a cryptographic proof of integrity.\n- A project includes an embedded CSV snapshot only when the dataset is within the local snapshot size limit.\n- Automatic interpretations summarize stored metrics; they are not AI-generated, causal conclusions, or a substitute for researcher review.\n- Literature references and source details are user-entered and have not been verified.\n\n## Stage R · Research Intelligence & Learning Integration\n\n### Confirmed QuantCamp lesson connections\n${(project.stageR?.lessonMappings || []).map(item => `- ${item.courseId} / ${item.lessonId}${item.referenceId ? ` · reference ${item.referenceId}` : ''}${item.note ? ` · ${item.note}` : ''}`).join('\n') || '_No lesson connections saved._'}\n\n### Methodology decision aid\n${project.stageR?.methodologyPlan ? `- Candidate: ${project.stageR.methodologyPlan.primary || 'Not recorded'}\n- Rationale: ${project.stageR.methodologyPlan.rationale || 'Not recorded'}\n- Assumptions: ${(project.stageR.methodologyPlan.assumptions || []).join('; ')}\n- Diagnostics: ${(project.stageR.methodologyPlan.diagnostics || []).join('; ')}` : '_No methodology guidance saved._'}\n\n### Research defense practice\n${(project.stageR?.defenseResponses || []).filter(item => item.answer?.trim()).map(item => `- ${item.questionId}: self-assessment ${item.selfAssessment}; response saved (${item.answer.length} characters).`).join('\n') || '_No defense responses saved._'}\n\n### Project completeness checklist\n${project.stageR?.qualityReport ? `- Completeness score: ${project.stageR.qualityReport.score}% (${project.stageR.qualityReport.completed} complete, ${project.stageR.qualityReport.review} review, ${project.stageR.qualityReport.missing} missing).` : '_No saved checklist report._'}\n\nStage R matching uses lexical overlap with authored lesson text; it is a discovery aid, not a semantic assessment of literature relevance. Methodology guidance is a decision aid, not a statistical-method verdict. The completeness score measures the presence of project components and does not certify validity, originality, or academic readiness.\n`;
}

function latexEscape(value) {
  const replacements = { '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '_': '\\_', '$': '\\$', '&': '\\&', '#': '\\#', '%': '\\%', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}' };
  return String(value || '').replace(/[\\{}_$&#%^~]/g, char => replacements[char]).replace(/\r?\n/g, '\\par\n');
}
function latexSection(title, value) { return `\\section{${latexEscape(title)}}\n${latexEscape(value || 'Not supplied.') }\n`; }

export function buildThesisLatex(project) {
  if (!project) throw new Error('Research project not found.');
  const analyses = (project.analyses || []).map((item, index) => `\\subsection{Analysis ${index + 1}: ${latexEscape(item.method)}}\n\\textbf{Saved summary:} ${latexEscape(item.summary)}\\par\n\\textbf{Dataset match:} ${latexEscape(item.verification || 'unverified')}\\par\n\\begin{itemize}\n${interpretResearchAnalysis(item).map(line => `\\item ${latexEscape(line)}`).join('\n')}\n\\end{itemize}`).join('\n');
  const bibliography = buildBibliography(project, project.citationStyle || 'APA7');
  const bibliographyLatex = bibliography.length ? bibliography.map(item => `\\item ${latexEscape(item.citation)}`).join('\n') : '\\item No structured references have been added.';
  const template = project.documentTemplate || 'APA7_STUDENT';
  const documentClass = template === 'IEEE_CONFERENCE' ? '\\documentclass[10pt,twocolumn]{article}' : '\\documentclass[12pt]{article}';
  const margin = template === 'IEEE_CONFERENCE' ? '0.75in' : '1in';
  const spacing = template === 'APA7_STUDENT' ? '\\doublespacing' : template === 'HARVARD_DISSERTATION' ? '\\onehalfspacing' : '';
  const stageRLinks = (project.stageR?.lessonMappings || []).map(item => `\\item ${latexEscape(`${item.courseId} / ${item.lessonId}${item.referenceId ? ` · reference ${item.referenceId}` : ''}${item.note ? ` · ${item.note}` : ''}`)}`).join('\n') || '\\item No lesson connections saved.';
  const stageRMethod = project.stageR?.methodologyPlan
    ? latexSection('Methodology Decision Aid', `${project.stageR.methodologyPlan.primary || ''}. ${project.stageR.methodologyPlan.rationale || ''} Assumptions: ${(project.stageR.methodologyPlan.assumptions || []).join('; ')}. Diagnostics: ${(project.stageR.methodologyPlan.diagnostics || []).join('; ')}.`)
    : latexSection('Methodology Decision Aid', 'No methodology guidance saved.');
  const stageRDefense = (project.stageR?.defenseResponses || []).filter(item => item.answer?.trim()).map(item => `${item.questionId}: ${item.selfAssessment} self-assessment; response saved (${item.answer.length} characters).`).join('\n') || 'No defense responses saved.';
  const stageRQuality = project.stageR?.qualityReport
    ? `Completeness score ${project.stageR.qualityReport.score} percent; ${project.stageR.qualityReport.completed} complete; ${project.stageR.qualityReport.review} review; ${project.stageR.qualityReport.missing} missing. This is a completeness indicator, not a quality certification.`
    : 'No saved checklist report.';

  return `${documentClass}
\\usepackage[margin=${margin}]{geometry}
\\usepackage[T1]{fontenc}
\\usepackage{hyperref}
\\usepackage{enumitem}
\\usepackage{setspace}
${spacing}

\\title{${latexEscape(project.title)}}
\\author{Researcher}
\\date{\\today}
\\begin{document}
\\maketitle
${latexSection('Abstract', project.abstract)}
\\section{Chapter 1: Introduction}
${latexSection('Background of the Study', project.background)}
${latexSection('Statement of the Problem', project.problemStatement)}
${latexSection('Research Question', project.researchQuestion)}
${latexSection('Research Objectives', project.objectives)}
${latexSection('Null Hypothesis', project.nullHypothesis)}
${latexSection('Alternative Hypothesis', project.alternativeHypothesis)}
${latexSection('Scope and Delimitations', project.scope)}
\\section{Chapter 2: Review of Related Literature}
${latexSection('Synthesis of Literature', project.literatureSynthesis)}
${latexSection('Researcher-Supplied Sources', project.literatureSources)}
\\section*{Structured Bibliography (${latexEscape(project.citationStyle || 'APA7')})}
\\begin{enumerate}
${bibliographyLatex}
\\end{enumerate}
\\section{Chapter 3: Research Methodology}
${latexSection('Research Design', project.researchDesign)}
${latexSection('Data Description', `${project.dataset?.name || 'Not recorded'}; ${project.dataset?.rows ?? '—'} rows; ${project.dataset?.columns ?? '—'} columns; fingerprint ${project.dataset?.fingerprint || '—'}. ${project.dataDescription || ''}`)}
${latexSection('Variables and Operational Definitions', project.variables)}
${latexSection('Statistical Analysis Plan', project.analysisPlan)}
\\section{Chapter 4: Results and Discussion}
${latexSection('Researcher Discussion', project.resultsDiscussion)}
${analyses || 'No analyses attached.'}
\\section{Chapter 5: Conclusion and Recommendations}
${latexSection('Conclusion', project.conclusion)}
${latexSection('Recommendations', project.recommendations)}
${latexSection('Limitations', project.limitations)}
\\section*{Reproducibility Note}
Automatic interpretations summarize saved statistics and require researcher review. Crossref metadata records preserve retrieval provenance but do not establish source quality, relevance, peer-review status, or bibliographic accuracy; manually entered records are unverified. The dataset fingerprint is non-cryptographic.
\\section{Stage R: Research Intelligence and Learning Integration}
\\subsection{Confirmed Lesson Connections}
\\begin{itemize}
${stageRLinks}
\\end{itemize}
${stageRMethod}
${latexSection('Research Defense Practice', stageRDefense)}
${latexSection('Project Completeness Checklist', stageRQuality)}
\\end{document}
`;
}

export function buildResearchProjectManifest(project) {
  if (!project) throw new Error('Research project not found.');
  return {
    application: 'QuantCamp', stage: 'P · Research Project & Thesis Studio', latestStage: 'Stage R · Research Intelligence & Learning Integration', schemaVersion: 1,
    exportedAt: nowIso(), project: structuredClone(project),
    interpretationMethod: 'Deterministic templates based on saved result fields; not AI-generated or causally interpretive.',
    checksumMethod: 'FNV-1a 32-bit, intended only to detect accidental dataset changes; not cryptographic.',
    literatureVerification: 'Crossref-sourced references record metadata retrieval provenance; source quality, peer-review status, relevance, and bibliographic accuracy still require human verification. Manually entered references are unverified.',
    citationStyle: project.citationStyle || 'APA7',
    documentTemplate: project.documentTemplate || 'APA7_STUDENT',
    bibliography: buildBibliography(project, project.citationStyle || 'APA7')
  };
}

export function validateResearchProject(project) {
  if (!project || typeof project !== 'object' || Array.isArray(project)) return false;
  if (typeof project.id !== 'string' || typeof project.title !== 'string' || !project.title.trim() || project.title.length > FIELD_LIMITS.title || typeof project.researchQuestion !== 'string' || !project.researchQuestion.trim() || project.researchQuestion.length > FIELD_LIMITS.researchQuestion) return false;
  if (!['Draft', 'In progress', 'Ready for review'].includes(project.status || 'Draft')) return false;
  if (!project.dataset || typeof project.dataset.id !== 'string' || typeof project.dataset.fingerprint !== 'string') return false;
  if (!Array.isArray(project.analyses) || project.analyses.length > RESEARCH_PROJECT_LIMITS.maxAnalysesPerProject || !project.analyses.every(item => item && typeof item.id === 'string' && typeof item.method === 'string' && item.result && typeof item.result === 'object')) return false;
  if (project.citationStyle !== undefined && !CITATION_STYLES.includes(project.citationStyle)) return false;
  if (project.documentTemplate !== undefined && !DOCUMENT_TEMPLATES.includes(project.documentTemplate)) return false;
  if (project.references !== undefined && (!Array.isArray(project.references) || project.references.length > 50 || !project.references.every(item => item && typeof item.id === 'string' && typeof item.title === 'string' && item.title.trim() && Array.isArray(item.authors)))) return false;
  try { return JSON.stringify(project).length <= RESEARCH_PROJECT_LIMITS.maxProjectChars; } catch { return false; }
}
