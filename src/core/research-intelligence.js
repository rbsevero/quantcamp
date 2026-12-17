// Stage R: connect research projects to QuantCamp lessons, methodology guidance,
// defense preparation, and a transparent project-completeness checklist.
// Recommendations are deterministic and educational; they do not certify research quality.

import { courseCatalog, getCourse } from '../data/curriculum.js';

export const RESEARCH_INTELLIGENCE_LIMITS = Object.freeze({
  maxLessonMappings: 30,
  maxDefenseResponses: 24,
  maxAnswerChars: 2400,
  maxMethodNotes: 1200
});

const STOPWORDS = new Set((`about above after again against all also among an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just more most my no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours research study studies methodology method methods analysis based using use used result results finding findings project question objective objectives academic paper papers article articles journal journals evidence approach approaches`.split(/\s+/)));

function text(value, max = 5000) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ').trim().slice(0, max);
}
function tokens(value) {
  return [...new Set(text(value, 15000).toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [])]
    .map(token => token !== 'series' && token.endsWith('ies') && token.length > 5 ? `${token.slice(0, -3)}y` : token.length > 4 && token.endsWith('s') && !token.endsWith('ss') && token !== 'series' ? token.slice(0, -1) : token)
    .filter(token => !STOPWORDS.has(token));
}
function lessonDocument(course, lesson) {
  const sections = (lesson.sections || []).map(section => [section.heading, ...(section.body || []), section.formula, section.note].filter(Boolean).join(' ')).join(' ');
  return [course.title, course.description, course.pathId, lesson.title, lesson.chapter, lesson.summary, sections].join(' ');
}

export function buildLessonIndex(courses = courseCatalog) {
  return (Array.isArray(courses) ? courses : []).flatMap(course => (course.lessons || []).map(lesson => ({
    courseId: course.id,
    courseTitle: course.title,
    pathId: course.pathId,
    courseStatus: course.status,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    chapter: lesson.chapter || '',
    summary: lesson.summary || '',
    minutes: Number(lesson.minutes) || 0,
    objectives: Array.isArray(course.outcomes) ? course.outcomes : [],
    sections: Array.isArray(lesson.sections) ? lesson.sections : [],
    searchTokens: tokens(lessonDocument(course, lesson))
  })));
}

const DEFAULT_LESSON_INDEX = buildLessonIndex();

function scoreDocument(queryTokens, documentTokens) {
  if (!queryTokens.length || !documentTokens.length) return { score: 0, matchedTerms: [] };
  const set = new Set(documentTokens);
  const matchedTerms = queryTokens.filter(token => set.has(token));
  const queryCoverage = matchedTerms.length / queryTokens.length;
  const documentCoverage = matchedTerms.length / Math.max(1, Math.min(documentTokens.length, 80));
  const score = Math.round((queryCoverage * 82 + documentCoverage * 18) * 10) / 10;
  return { score, matchedTerms };
}

export function matchTextToLessons(query, options = {}) {
  const index = options.index || DEFAULT_LESSON_INDEX;
  const queryTokens = tokens(query);
  if (!queryTokens.length) return [];
  const minMatches = options.minMatches ?? (queryTokens.length <= 2 ? 1 : 2);
  const threshold = options.threshold ?? 5;
  return index.map(item => {
    const scored = scoreDocument(queryTokens, item.searchTokens);
    return { ...item, score: scored.score, matchedTerms: scored.matchedTerms };
  }).filter(item => item.matchedTerms.length >= minMatches && item.score >= threshold)
    .sort((a, b) => b.score - a.score || a.courseTitle.localeCompare(b.courseTitle) || a.lessonTitle.localeCompare(b.lessonTitle))
    .slice(0, Math.max(1, Math.min(20, Number(options.limit) || 8)))
    .map(({ searchTokens, ...item }) => item);
}

export function mapReferenceToLessons(reference, options = {}) {
  if (!reference || typeof reference !== 'object') return [];
  const query = [reference.title, reference.notes, reference.journal, reference.type].filter(Boolean).join(' ');
  return matchTextToLessons(query, { ...options, limit: options.limit || 5, minMatches: 2, threshold: options.threshold ?? 8 });
}

export function mapProjectToLessons(project, options = {}) {
  if (!project || typeof project !== 'object') return [];
  const referenceTitles = (project.references || []).map(reference => reference.title).join(' ');
  const query = [project.title, project.researchQuestion, project.objectives, project.variables, project.analysisPlan, project.literatureSynthesis, referenceTitles].filter(Boolean).join(' ');
  return matchTextToLessons(query, { ...options, limit: options.limit || 10, minMatches: 2, threshold: options.threshold ?? 8 });
}

export function getLessonSource(courseId, lessonId, courses = courseCatalog) {
  const course = (Array.isArray(courses) ? courses : []).find(item => item.id === courseId);
  const lesson = course?.lessons?.find(item => item.id === lessonId);
  if (!course || !lesson) return null;
  return {
    courseId, courseTitle: course.title, pathId: course.pathId,
    lessonId, lessonTitle: lesson.title, chapter: lesson.chapter || '',
    summary: lesson.summary || '', objectives: course.outcomes || [],
    sections: (lesson.sections || []).map(section => ({
      heading: text(section.heading, 180),
      body: (section.body || []).slice(0, 4).map(item => text(item, 1300)),
      formula: text(section.formula, 500),
      note: text(section.note, 500)
    }))
  };
}

export const METHODOLOGY_GOALS = Object.freeze([
  { id: 'explain-continuous', label: 'Explain an association with a continuous outcome' },
  { id: 'predict-continuous', label: 'Predict a continuous outcome' },
  { id: 'compare-two', label: 'Compare two independent group means' },
  { id: 'compare-many', label: 'Compare three or more independent group means' },
  { id: 'categorical-association', label: 'Test association between categorical variables' },
  { id: 'forecast-series', label: 'Forecast a single time series' },
  { id: 'explain-time-series', label: 'Explain a time-series outcome using predictors' }
]);

const METHOD_LIBRARY = {
  'explain-continuous': {
    primary: 'Multiple linear regression (OLS)',
    rationale: 'OLS estimates the conditional linear association between a continuous response and selected predictors. Interpret coefficients conditionally on the model specification.',
    assumptions: ['Linear conditional mean specification or an explicitly justified approximation.', 'No perfect multicollinearity.', 'Appropriate treatment of dependence, heteroscedasticity, and influential observations.', 'A defensible sampling/design argument for the intended interpretation.'],
    diagnostics: ['Residual-versus-fitted and residual-versus-predictor plots.', 'VIF for multicollinearity screening.', 'Breusch–Pagan or a suitable heteroscedasticity check.', 'Influence and leverage diagnostics.', 'Use HC standard errors only as an inference adjustment; they do not repair omitted-variable bias or dependence.'],
    alternatives: ['Robust standard errors for heteroscedasticity-robust inference.', 'Transformations or nonlinear terms where substantively justified.', 'A design-specific model if observations are clustered, repeated, or otherwise dependent.'],
    lessons: [['regression-ols-assumptions-diagnostics', 'Regression foundations and diagnostics'], ['hypothesis-testing-size-power-multiple-testing', 'Hypothesis tests, power, and multiple comparisons'], ['statistical-inference-estimation-confidence', 'Estimation and confidence intervals']]
  },
  'predict-continuous': {
    primary: 'Chronological holdout comparison of regression and machine-learning models',
    rationale: 'For prediction, compare simple baselines with flexible models using data not used for fitting. If observations are time-ordered, preserve chronology and prevent future information from entering features.',
    assumptions: ['Predictors are available at the time the prediction would be made.', 'Train/test separation reflects the intended deployment setting.', 'Preprocessing is fitted on training data only.', 'The test period is sufficiently representative for the stated use.'],
    diagnostics: ['Compare RMSE and MAE against a simple baseline.', 'Inspect residuals and error stability across time or relevant subgroups.', 'Check feature leakage and missing-data handling.', 'Compare OLS, k-NN, random forest, or gradient boosting only when sample size supports them.'],
    alternatives: ['Regularized regression for high-dimensional or correlated predictors.', 'A time-series forecasting model for univariate sequential targets.', 'Nested or rolling-origin validation for model selection when a larger sample is available.'],
    lessons: [['regression-ols-assumptions-diagnostics', 'Regression foundations and diagnostics'], ['financial-data-analysis-from-source-to-defensible-signals', 'Financial data analysis'], ['machine-learning-trading-leakage-and-validation', 'Machine learning validation']]
  },
  'compare-two': {
    primary: 'Welch two-sample t-test',
    rationale: 'Welch’s test compares two independent population means without imposing equal population variances. The independence and sampling assumptions still matter.',
    assumptions: ['Two independent groups or a design that justifies independent observations.', 'A quantitative outcome.', 'Sampling distribution of the mean difference is adequately approximated; inspect extreme skew and small samples.'],
    diagnostics: ['Report group sizes, means, standard deviations, mean difference, confidence interval, and p-value.', 'Inspect distributions and influential observations.', 'Use a paired procedure instead if measurements are matched or repeated.'],
    alternatives: ['Paired t-test for matched observations.', 'A suitable permutation or rank-based procedure for a different estimand or severe distributional concerns.'],
    lessons: [['hypothesis-testing-size-power-multiple-testing', 'Hypothesis tests and power'], ['pvalues-intervals', 'P-values, intervals, and effect sizes']]
  },
  'compare-many': {
    primary: 'One-way ANOVA',
    rationale: 'One-way ANOVA tests the omnibus null that all group means are equal. Rejection indicates at least one mean differs; it does not identify the pair or pairs.',
    assumptions: ['Independent observations.', 'Quantitative outcome.', 'Within-group residual behavior sufficiently compatible with the F approximation.', 'Equal variances for the conventional pooled-variance test; consider alternatives when this is implausible.'],
    diagnostics: ['Show group sample sizes and spread.', 'Inspect residuals and variance differences.', 'Report an effect size such as eta-squared with the F statistic and p-value.', 'Plan multiplicity-aware post-hoc comparisons if the omnibus test is rejected.'],
    alternatives: ['Welch ANOVA when variances differ.', 'A design-appropriate repeated-measures or mixed model for dependent measurements.'],
    lessons: [['hypothesis-testing-size-power-multiple-testing', 'Hypothesis tests and power'], ['pvalues-intervals', 'P-values, intervals, and effect sizes']]
  },
  'categorical-association': {
    primary: 'Pearson chi-square test of independence',
    rationale: 'The test evaluates whether two categorical variables are independent in the sampled population, subject to the sampling design and large-sample approximation.',
    assumptions: ['Counts represent independent observational units.', 'Categories are mutually exclusive for each variable.', 'Expected cell counts are adequate for the chi-square approximation.'],
    diagnostics: ['Display observed and expected contingency counts.', 'Flag sparse expected cells and consider exact or simulation-based inference.', 'Report degrees of freedom, statistic, p-value, and Cramér’s V.'],
    alternatives: ['Fisher’s exact test for suitable small contingency tables.', 'A regression model when adjustment for covariates is needed.'],
    lessons: [['hypothesis-testing', 'Hypothesis Testing'], ['probability-distributions', 'Probability Distributions']]
  },
  'forecast-series': {
    primary: 'Forecasting baseline comparison (AR(1), simple exponential smoothing, or Holt)',
    rationale: 'A forecast should be assessed on observations later than those used to fit it. Compare against a simple naive baseline and choose a model that matches trend and dependence patterns.',
    assumptions: ['Observations are equally spaced or timing is handled explicitly.', 'The forecast origin and horizon match the use case.', 'No future observations are used in feature construction or parameter fitting.', 'The evaluation period is not treated as an independent random sample when time dependence matters.'],
    diagnostics: ['Plot the series and inspect trend, seasonality, and missing timestamps.', 'Use rolling-origin or expanding-window evaluation where feasible.', 'Report MAE/RMSE by forecast horizon.', 'Inspect residual autocorrelation.'],
    alternatives: ['ARIMA or seasonal models for richer autocorrelation/seasonality.', 'GARCH-family models when conditional variance dynamics are the target.'],
    lessons: [['time-series-analysis-dynamic-models-and-forecasting', 'Dynamic models and forecasting'], ['stationarity-returns', 'Stationarity and Returns'], ['acf-arima', 'Autocorrelation and ARIMA']]
  },
  'explain-time-series': {
    primary: 'Time-aware regression with dependence diagnostics',
    rationale: 'A regression with time-indexed observations may estimate associations, but serial correlation and structural change can invalidate naive standard errors and random-split validation.',
    assumptions: ['Timing and information availability are defined.', 'Trend, seasonality, and stationarity are considered.', 'Autocorrelation and potential structural breaks are addressed.', 'Predictors are not constructed from future information.'],
    diagnostics: ['Plot the series and inspect ACF/residual ACF.', 'Check stationarity where required by the chosen model.', 'Use chronological holdout or rolling-origin evaluation.', 'Use dependence-robust inference appropriate to the design.'],
    alternatives: ['ARIMAX or other dynamic regression for explanatory variables and serial dependence.', 'A simpler forecasting baseline if the aim is prediction rather than explanation.'],
    lessons: [['time-series-analysis-dynamic-models-and-forecasting', 'Dynamic models and forecasting'], ['stationarity-returns', 'Stationarity and Returns'], ['volatility-validation', 'Volatility Model Validation']]
  }
};

export function recommendResearchMethodology(input = {}, project = null) {
  const goal = METHODOLOGY_GOALS.some(item => item.id === input.goal) ? input.goal : 'explain-continuous';
  const base = METHOD_LIBRARY[goal];
  const columns = Array.isArray(project?.dataset?.columnNames) ? project.dataset.columnNames : [];
  const outcome = columns.includes(input.outcome) ? input.outcome : '';
  const predictor = columns.includes(input.predictor) ? input.predictor : '';
  const grouping = columns.includes(input.grouping) ? input.grouping : '';
  const warnings = [];
  if (!project?.dataset?.fingerprint) warnings.push('No dataset fingerprint is available. Confirm the data source, structure, and sampling before selecting an estimator.');
  if (Number(project?.dataset?.rows || 0) < 30) warnings.push('The saved dataset has fewer than 30 rows. Small-sample inference and flexible machine-learning models require particular caution; this is not a universal sample-size rule.');
  if (goal === 'compare-two' && !grouping) warnings.push('Select a grouping variable and verify that it defines exactly two independent groups before running a two-sample test.');
  if (goal === 'compare-many' && !grouping) warnings.push('Select a grouping variable and verify the number of independent groups before running ANOVA.');
  if (goal === 'categorical-association' && !grouping) warnings.push('Select categorical variables and inspect expected cell counts before interpreting a chi-square result.');
  if (goal.startsWith('compare') && !outcome) warnings.push('Select a quantitative outcome column before applying a group-mean comparison.');
  if (goal === 'explain-continuous' && (!outcome || !predictor)) warnings.push('Select the response and predictor columns; confirm their units, measurement process, and temporal alignment.');
  if (goal === 'forecast-series' && !outcome) warnings.push('Select the time-series value column and verify the timestamp frequency and gaps.');
  const relatedLessons = base.lessons.map(([lessonId, title]) => {
    const course = courseCatalog.find(item => item.lessons?.some(lesson => lesson.id === lessonId));
    return course ? { courseId: course.id, courseTitle: course.title, lessonId, lessonTitle: course.lessons.find(lesson => lesson.id === lessonId)?.title || title } : null;
  }).filter(Boolean);
  return {
    goal, goalLabel: METHODOLOGY_GOALS.find(item => item.id === goal).label,
    primary: base.primary, rationale: base.rationale, assumptions: [...base.assumptions],
    diagnostics: [...base.diagnostics], alternatives: [...base.alternatives], relatedLessons,
    selectedVariables: { outcome, predictor, grouping }, warnings,
    sampleRows: Number(project?.dataset?.rows) || 0,
    generatedAt: new Date().toISOString(),
    disclaimer: 'This is a decision aid, not an automatic method-selection verdict. Confirm estimand, design, measurement, independence, sampling, and discipline-specific requirements with a qualified researcher or supervisor.'
  };
}

export function buildDefenseQuestions(project) {
  if (!project) return [];
  const questions = [
    { id: 'rq-rationale', area: 'Research motivation', question: `Why is the question “${text(project.researchQuestion, 260) || 'your stated research question'}” important, and what specific contribution does your study aim to make?`, basis: 'Saved research question and project title', prompts: ['Define the problem precisely.', 'Distinguish practical motivation from a claimed research contribution.', 'Avoid claiming novelty without a literature-based justification.'] },
    { id: 'design-choice', area: 'Research design', question: `Why is your stated research design appropriate for answering the research question? Your saved design is: “${text(project.researchDesign, 340) || 'not yet specified'}”`, basis: 'Chapter 3 research design field', prompts: ['Identify the estimand or target relationship.', 'Explain why the design supports the intended interpretation.', 'State what the design cannot establish.'] },
    { id: 'data-quality', area: 'Data and sampling', question: `Your project records “${text(project.dataset?.name, 160) || 'an unnamed dataset'}” with ${Number(project.dataset?.rows) || 0} rows and ${Number(project.dataset?.columns) || 0} columns. What is the unit of observation, how were observations selected, and what data-quality risks remain?`, basis: 'Saved dataset snapshot metadata', prompts: ['State source and period.', 'Explain exclusions, missingness, duplicates, and measurement.', 'Consider selection and survivorship bias where relevant.'] },
    { id: 'variables', area: 'Measurement', question: `How are the variables in your study operationally defined, and why do those measurements correspond to the concepts in your research question?`, basis: project.variables ? 'Saved variable definitions' : 'Variable definitions are not yet supplied', prompts: ['Identify outcome and predictors.', 'Give units, transformations, and frequency.', 'Explain possible measurement error.'] },
    { id: 'method-justification', area: 'Methodology', question: `Why is the selected analysis method appropriate, and which assumptions would most seriously affect your conclusions if they were violated? Saved analysis plan: “${text(project.analysisPlan, 360) || 'not yet specified'}”`, basis: 'Saved analysis plan and methodology advisor', prompts: ['Explain the estimand and model structure.', 'Name key assumptions and diagnostics.', 'Discuss plausible alternatives.'] },
    { id: 'limitations', area: 'Critical evaluation', question: `Which limitation most threatens the interpretation or generalizability of your findings, and what additional data or design change would address it?`, basis: project.limitations ? 'Saved limitations section' : 'Limitations section not yet supplied', prompts: ['Prioritize rather than list everything.', 'Distinguish internal validity, measurement, and external validity.', 'Avoid claiming that a limitation is fully solved when it is not.'] }
  ];
  const latestAnalysis = [...(project.analyses || [])].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0))[0];
  if (latestAnalysis) {
    const result = latestAnalysis.result || {};
    const metrics = [];
    if (Number.isFinite(Number(result.pValue))) metrics.push(`p-value ${Number(result.pValue).toPrecision(3)}`);
    if (Number.isFinite(Number(result.fStatistic))) metrics.push(`F statistic ${Number(result.fStatistic).toPrecision(3)}`);
    const holdout = result.test || result.holdout;
    if (holdout && Number.isFinite(Number(holdout.rmse))) metrics.push(`holdout RMSE ${Number(holdout.rmse).toPrecision(3)}`);
    if (Number.isFinite(Number(result.cramersV))) metrics.push(`Cramér’s V ${Number(result.cramersV).toPrecision(3)}`);
    questions.push({
      id: `results-${text(latestAnalysis.id, 80).replace(/[^a-zA-Z0-9_-]/g, '-')}`,
      area: 'Interpretation of findings',
      question: `Your latest attached analysis is “${text(latestAnalysis.method, 100)}” (${text(latestAnalysis.summary, 180)}). The saved output reports ${metrics.join(', ') || 'numerical output without a recognized headline metric'}. What does this result support, what does it not support, and how does it answer the research question?`,
      basis: `Saved analysis dated ${latestAnalysis.at || 'unknown date'} · dataset match: ${latestAnalysis.verification || 'unverified'}`,
      prompts: ['Interpret magnitude as well as statistical significance.', 'State uncertainty and relevant assumptions.', 'Do not infer causation from an observational association or equate prediction with explanation.']
    });
  }
  const refCount = project.references?.length || 0;
  questions.push({ id: 'literature-synthesis', area: 'Literature and contribution', question: `You currently have ${refCount} structured references and the following literature synthesis: “${text(project.literatureSynthesis, 300) || 'not yet supplied'}”. How does your study relate to prior findings, and what evidence supports the gap you identify?`, basis: 'Saved literature synthesis and bibliography count', prompts: ['Compare findings rather than listing papers.', 'Cite the original studies accurately.', 'Treat a research gap as a reasoned synthesis, not simply an absence of a search result.'] });
  return questions.slice(0, 10);
}

export function assessResearchProjectQuality(project) {
  if (!project) throw new Error('Research project not found.');
  const references = Array.isArray(project.references) ? project.references : [];
  const analyses = Array.isArray(project.analyses) ? project.analyses : [];
  const verifiedAnalyses = analyses.filter(item => item.verification === 'verified');
  const checks = [];
  const add = (id, label, complete, detail, action = '') => checks.push({ id, label, status: complete === true ? 'complete' : complete === 'review' ? 'review' : 'missing', detail, action });
  add('research-question', 'Research question is stated', Boolean(project.researchQuestion?.trim()), project.researchQuestion?.trim() ? 'A research question is saved.' : 'A clear, answerable question is needed.', 'Clarify the population, variables, relationship, and period.');
  add('objectives', 'Research objectives are documented', Boolean(project.objectives?.trim()), project.objectives?.trim() ? 'Objectives are saved.' : 'No objectives are recorded.', 'Write measurable objectives aligned with the question.');
  add('problem', 'Problem statement is documented', Boolean(project.problemStatement?.trim()), project.problemStatement?.trim() ? 'A problem statement is saved.' : 'The problem statement is empty.', 'Explain the specific issue the study addresses.');
  add('literature', 'Literature synthesis is present', Boolean(project.literatureSynthesis?.trim()), project.literatureSynthesis?.trim() ? 'A literature synthesis is saved.' : 'No synthesis is recorded.', 'Compare evidence and explain how it motivates the research question.');
  add('references', 'Structured references are attached', references.length > 0, `${references.length} structured reference(s) are saved.`, 'Add sources that directly support the framework and research gap.');
  add('source-verification', 'Source records have been checked', references.length > 0 && references.every(item => item.sourceChecked === true), references.length ? `${references.filter(item => item.sourceChecked).length} of ${references.length} references are marked checked by the learner.` : 'There are no structured references to check.', 'Open each original source or publisher record and verify its details.');
  add('design', 'Research design is explained', Boolean(project.researchDesign?.trim()), project.researchDesign?.trim() ? 'A design description is saved.' : 'Research design is not documented.', 'Explain why the design supports the intended estimand.');
  add('data', 'Data source and sample are described', Boolean(project.dataDescription?.trim()), project.dataDescription?.trim() ? 'A data and sample description is saved.' : 'Data source, period, frequency, or sampling details may be missing.', 'Document provenance, unit of observation, sample selection, exclusions, and frequency.');
  add('variables', 'Variables are operationally defined', Boolean(project.variables?.trim()), project.variables?.trim() ? 'Variable definitions are saved.' : 'Variable definitions are empty.', 'State outcome, predictors, units, transformations, and expected direction.');
  add('analysis-plan', 'Analysis plan is documented', Boolean(project.analysisPlan?.trim()), project.analysisPlan?.trim() ? 'A statistical analysis plan is saved.' : 'The analysis plan is missing.', 'Specify model, estimand, inference, validation, diagnostics, and decision thresholds.');
  add('methodology-advisor', 'Methodology decision aid has been reviewed', Boolean(project.stageR?.methodologyPlan?.primary), project.stageR?.methodologyPlan?.primary ? `Saved method guidance: ${project.stageR.methodologyPlan.primary}.` : 'No methodology-advisor output is saved.', 'Review the methodology advisor and confirm the method against the study design.');
  add('dataset', 'Dataset snapshot and fingerprint are available', Boolean(project.dataset?.fingerprint), project.dataset?.fingerprint ? `${project.dataset.rows} rows and ${project.dataset.columns} columns are recorded; ${project.dataset.hasFullSnapshot ? 'a CSV snapshot is embedded' : 'the source file must be retained separately'}.` : 'Dataset metadata is incomplete.', 'Refresh the project dataset from Research Studio and retain the source file.');
  add('analyses', 'At least one analysis is attached', analyses.length > 0, `${analyses.length} analysis result(s) are attached.`, 'Run and attach the planned analysis from Research Studio.');
  add('analysis-match', 'Attached analyses match the current dataset', analyses.length > 0 && verifiedAnalyses.length === analyses.length, analyses.length ? `${verifiedAnalyses.length} of ${analyses.length} attached analysis record(s) have a matching fingerprint.` : 'There are no attached analyses to verify.', 'Rerun stale or unverified analyses before relying on them.');
  add('results', 'Results discussion is drafted', Boolean(project.resultsDiscussion?.trim()), project.resultsDiscussion?.trim() ? 'A results discussion is saved.' : 'No researcher-written discussion is saved.', 'Interpret estimates, uncertainty, assumptions, effect size, and relevance to the question.');
  add('conclusion', 'Conclusion and recommendations are present', Boolean(project.conclusion?.trim() && project.recommendations?.trim()), project.conclusion?.trim() && project.recommendations?.trim() ? 'Conclusion and recommendations are saved.' : 'Conclusion or recommendations are incomplete.', 'Answer the research question only to the extent supported by the evidence.');
  add('limitations', 'Limitations are explicitly discussed', Boolean(project.limitations?.trim()), project.limitations?.trim() ? 'Limitations are documented.' : 'No limitations are recorded.', 'Discuss measurement, sampling, identification, model, and generalizability constraints.');
  add('hypotheses', 'Hypotheses are internally paired or appropriately omitted', Boolean(project.nullHypothesis?.trim() && project.alternativeHypothesis?.trim()) || (!project.nullHypothesis?.trim() && !project.alternativeHypothesis?.trim()), project.nullHypothesis?.trim() && project.alternativeHypothesis?.trim() ? 'Both null and alternative hypotheses are present.' : project.nullHypothesis?.trim() || project.alternativeHypothesis?.trim() ? 'Only one hypothesis statement is supplied.' : 'No formal hypothesis pair supplied; this may be appropriate for some research questions.', 'If formal hypothesis testing is part of the design, state both hypotheses and the decision rule.');
  add('lesson-links', 'Research concepts are linked to curriculum lessons', (project.stageR?.lessonMappings || []).length > 0, `${(project.stageR?.lessonMappings || []).length} learner-confirmed lesson connection(s) are saved.`, 'Map relevant references and research concepts to QuantCamp lessons.');
  const weight = checks.reduce((sum, check) => sum + (check.status === 'complete' ? 1 : check.status === 'review' ? 0.5 : 0), 0);
  const score = Math.round(weight / checks.length * 100);
  return {
    score, completed: checks.filter(item => item.status === 'complete').length,
    review: checks.filter(item => item.status === 'review').length,
    missing: checks.filter(item => item.status === 'missing').length,
    total: checks.length, checks, generatedAt: new Date().toISOString(),
    interpretation: 'This score measures the presence of project components and data links only. It does not grade scientific validity, originality, source quality, statistical correctness, or thesis readiness.'
  };
}

export function migrateProjectResearchIntelligence(project) {
  const source = project?.stageR && typeof project.stageR === 'object' && !Array.isArray(project.stageR) ? project.stageR : {};
  const lessonMappings = Array.isArray(source.lessonMappings) ? source.lessonMappings.slice(0, RESEARCH_INTELLIGENCE_LIMITS.maxLessonMappings).filter(item => {
    const course = getCourse(item?.courseId);
    return Boolean(course?.lessons?.some(lesson => lesson.id === item.lessonId));
  }).map(item => ({
    referenceId: typeof item.referenceId === 'string' ? item.referenceId.slice(0, 100) : null,
    courseId: item.courseId, lessonId: item.lessonId,
    note: text(item.note, 240), createdAt: text(item.createdAt, 40) || new Date().toISOString()
  })) : [];
  const defenseResponses = Array.isArray(source.defenseResponses) ? source.defenseResponses.slice(-RESEARCH_INTELLIGENCE_LIMITS.maxDefenseResponses).filter(item => item && typeof item.questionId === 'string').map(item => ({
    questionId: text(item.questionId, 120), answer: text(item.answer, RESEARCH_INTELLIGENCE_LIMITS.maxAnswerChars),
    selfAssessment: ['strong', 'partial', 'revisit'].includes(item.selfAssessment) ? item.selfAssessment : 'partial',
    updatedAt: text(item.updatedAt, 40) || new Date().toISOString()
  })) : [];
  const methodologyPlan = source.methodologyPlan && typeof source.methodologyPlan === 'object' ? source.methodologyPlan : null;
  const qualityReport = source.qualityReport && typeof source.qualityReport === 'object' ? source.qualityReport : null;
  return { ...project, stageR: { lessonMappings, methodologyPlan, defenseResponses, qualityReport } };
}

export function addResearchLessonMapping(project, mapping) {
  if (!project || typeof project !== 'object') throw new Error('Research project not found.');
  const course = getCourse(mapping?.courseId);
  const lesson = course?.lessons?.find(item => item.id === mapping?.lessonId);
  if (!lesson) throw new Error('Choose a valid QuantCamp course lesson.');
  const current = migrateProjectResearchIntelligence(project);
  const referenceId = mapping?.referenceId && project.references?.some(item => item.id === mapping.referenceId) ? mapping.referenceId : null;
  if (mapping?.referenceId && !referenceId) throw new Error('The selected literature reference is no longer in this project.');
  if (current.stageR.lessonMappings.some(item => item.courseId === course.id && item.lessonId === lesson.id && item.referenceId === referenceId)) throw new Error('This research-to-lesson connection already exists.');
  if (current.stageR.lessonMappings.length >= RESEARCH_INTELLIGENCE_LIMITS.maxLessonMappings) throw new Error(`A project can have up to ${RESEARCH_INTELLIGENCE_LIMITS.maxLessonMappings} lesson connections.`);
  current.stageR.lessonMappings.push({ referenceId, courseId: course.id, lessonId: lesson.id, note: text(mapping?.note, 240), createdAt: new Date().toISOString() });
  current.updatedAt = new Date().toISOString();
  return current;
}

export function removeResearchLessonMapping(project, index) {
  const current = migrateProjectResearchIntelligence(project);
  const position = Number(index);
  if (!Number.isInteger(position) || position < 0 || position >= current.stageR.lessonMappings.length) throw new Error('Lesson connection not found.');
  current.stageR.lessonMappings.splice(position, 1);
  current.updatedAt = new Date().toISOString();
  return current;
}

export function updateProjectResearchIntelligence(project, patch = {}) {
  const current = migrateProjectResearchIntelligence(project);
  const stageR = { ...current.stageR };
  if (Object.hasOwn(patch, 'methodologyPlan')) {
    if (patch.methodologyPlan !== null && (!patch.methodologyPlan || typeof patch.methodologyPlan !== 'object' || !METHOD_LIBRARY[patch.methodologyPlan.goal])) throw new Error('Choose a valid methodology recommendation.');
    stageR.methodologyPlan = patch.methodologyPlan ? structuredClone(patch.methodologyPlan) : null;
  }
  if (Object.hasOwn(patch, 'qualityReport')) {
    const report = patch.qualityReport;
    if (report !== null && (!report || typeof report !== 'object' || !Array.isArray(report.checks) || report.checks.length > 30)) throw new Error('The research quality report is invalid.');
    stageR.qualityReport = report ? structuredClone(report) : null;
  }
  if (Object.hasOwn(patch, 'defenseResponses')) {
    if (!Array.isArray(patch.defenseResponses) || patch.defenseResponses.length > RESEARCH_INTELLIGENCE_LIMITS.maxDefenseResponses) throw new Error('The defense response list is invalid.');
    stageR.defenseResponses = patch.defenseResponses.map(item => ({
      questionId: text(item.questionId, 120), answer: text(item.answer, RESEARCH_INTELLIGENCE_LIMITS.maxAnswerChars),
      selfAssessment: ['strong', 'partial', 'revisit'].includes(item.selfAssessment) ? item.selfAssessment : 'partial',
      updatedAt: text(item.updatedAt, 40) || new Date().toISOString()
    }));
  }
  const updated = { ...current, stageR, updatedAt: new Date().toISOString() };
  return updated;
}
