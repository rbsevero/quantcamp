import test from 'node:test';
import assert from 'node:assert/strict';
import { courseCatalog, getCourse } from '../src/data/curriculum.js';
import {
  RESEARCH_INTELLIGENCE_LIMITS, METHODOLOGY_GOALS, buildLessonIndex,
  matchTextToLessons, mapReferenceToLessons, mapProjectToLessons, getLessonSource,
  recommendResearchMethodology, buildDefenseQuestions, assessResearchProjectQuality,
  migrateProjectResearchIntelligence, addResearchLessonMapping,
  removeResearchLessonMapping, updateProjectResearchIntelligence
} from '../src/core/research-intelligence.js';
import { createResearchProjectRecord, buildThesisMarkdown, buildThesisLatex, buildResearchProjectManifest, validateResearchProject } from '../src/core/research-projects.js';

class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

function sampleDataset() {
  return { id: 'stage-r-dataset', name: 'GARCH Research Sample', source: 'uploaded', fileName: 'returns.csv', columns: ['date', 'returns', 'volatility', 'market', 'group'], rows: Array.from({ length: 80 }, (_, i) => [`2020-${String(Math.floor(i / 28) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`, String((i % 9 - 4) / 100), String(.12 + (i % 11) / 100), String(i * 1.7), i % 2 ? 'A' : 'B']) };
}
function sampleProject() {
  const project = createResearchProjectRecord({
    title: 'Volatility Forecasting and Returns',
    researchQuestion: 'Can GARCH models forecast financial return volatility?',
    objectives: 'Compare volatility forecasting models\nEvaluate one-step-ahead predictive accuracy',
    problemStatement: 'Volatility changes over time and affects risk estimates.',
    researchDesign: 'Quantitative observational time-series design.',
    dataDescription: 'Daily returns for a defined financial instrument sample, with a chronological evaluation period.',
    variables: 'Outcome: returns. Predictor: lagged volatility. Group: market regime.',
    analysisPlan: 'Estimate and compare time-series volatility forecasts using chronological holdout RMSE.',
    literatureSynthesis: 'Prior research studies volatility clustering and conditional heteroscedasticity.'
  }, sampleDataset());
  project.references = [{ id: 'ref-garch', title: 'GARCH volatility forecasting and financial time series', year: 2024, notes: 'Conditional variance models and volatility clustering', authors: [], sourceChecked: false }];
  project.analyses = [{
    id: 'analysis-garch', method: 'GARCH forecast comparison', summary: 'Holdout RMSE 0.014; p-value 0.03', at: '2026-12-15T00:00:00.000Z',
    datasetId: project.dataset.id, datasetFingerprint: project.dataset.fingerprint, verification: 'verified',
    result: { method: 'GARCH forecast comparison', pValue: .03, test: { rmse: .014, mae: .011 }, warning: 'Illustrative holdout only.' }
  }];
  return project;
}

let storeSequence = 0;
async function freshStore(seed = {}) {
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  return (await import(`../src/core/store.js?stage-r-${++storeSequence}`)).store;
}

test('Stage R lesson index covers the published curriculum with valid course/lesson identifiers', () => {
  const index = buildLessonIndex(courseCatalog);
  const expected = courseCatalog.reduce((sum, course) => sum + course.lessons.length, 0);
  assert.equal(index.length, expected);
  assert.ok(index.length >= 350);
  assert.ok(index.every(item => getCourse(item.courseId)?.lessons.some(lesson => lesson.id === item.lessonId)));
});

test('Stage R topic mapper finds authored GARCH and volatility forecasting lessons', () => {
  const results = mapReferenceToLessons({ title: 'GARCH volatility forecasting and financial time series', notes: 'Conditional variance models' }, { limit: 5 });
  assert.ok(results.length > 0);
  assert.ok(results.some(item => item.lessonId === 'garch-models-volatility-forecasting'));
  assert.ok(results.every(item => item.score >= 8 && item.matchedTerms.length >= 2));
});

test('Stage R project concept mapping uses saved question, objectives, variables, and literature', () => {
  const results = mapProjectToLessons(sampleProject(), { limit: 8 });
  assert.ok(results.length > 0);
  assert.ok(results.some(item => /volatility|time.series/i.test(`${item.lessonTitle} ${item.summary}`)));
  assert.ok(results.every(item => item.courseId && item.lessonId));
});

test('Stage R matching returns no fabricated matches for empty or generic-only queries', () => {
  assert.deepEqual(matchTextToLessons('and the is for it'), []);
  assert.deepEqual(mapReferenceToLessons(null), []);
  assert.deepEqual(mapProjectToLessons(null), []);
});

test('Stage R matching output is bounded and contains only known lesson sources', () => {
  const results = matchTextToLessons('GARCH volatility clustering conditional variance time series forecasting risk', { limit: 100 });
  assert.ok(results.length <= 20);
  for (const item of results) assert.ok(getLessonSource(item.courseId, item.lessonId));
});

test('Stage R lesson source returns authored section text and formula fields for concept explanations', () => {
  const course = courseCatalog.find(item => item.lessons.some(lesson => lesson.id === 'garch-models-volatility-forecasting'));
  const source = getLessonSource(course.id, 'garch-models-volatility-forecasting');
  assert.ok(source);
  assert.ok(source.sections.length > 0);
  assert.ok(source.sections.some(section => section.heading || section.body.length || section.formula));
  assert.equal(source.courseTitle, course.title);
});

test('Stage R methodology advisor offers bounded goal choices and an OLS decision pathway', () => {
  assert.ok(METHODOLOGY_GOALS.length >= 7);
  const project = sampleProject();
  const result = recommendResearchMethodology({ goal: 'explain-continuous', outcome: 'returns', predictor: 'volatility' }, project);
  assert.match(result.primary, /OLS/);
  assert.ok(result.assumptions.length >= 3);
  assert.ok(result.diagnostics.length >= 3);
  assert.ok(result.relatedLessons.some(item => item.lessonId === 'regression-ols-assumptions-diagnostics'));
});

test('Stage R methodology advisor warns when important variable roles are not selected', () => {
  const result = recommendResearchMethodology({ goal: 'explain-continuous' }, sampleProject());
  assert.ok(result.warnings.some(item => /response and predictor/i.test(item)));
  assert.deepEqual(result.selectedVariables, { outcome: '', predictor: '', grouping: '' });
});

test('Stage R Welch comparison guidance distinguishes independent and paired designs', () => {
  const result = recommendResearchMethodology({ goal: 'compare-two', outcome: 'returns', grouping: 'group' }, sampleProject());
  assert.match(result.primary, /Welch/);
  assert.ok(result.assumptions.some(item => /independent/i.test(item)));
  assert.ok(result.alternatives.some(item => /Paired/i.test(item)));
});

test('Stage R ANOVA and categorical association guidance names key assumptions and sparse-cell checks', () => {
  const anova = recommendResearchMethodology({ goal: 'compare-many', outcome: 'returns', grouping: 'group' }, sampleProject());
  const chi = recommendResearchMethodology({ goal: 'categorical-association', outcome: 'group', grouping: 'market' }, sampleProject());
  assert.match(anova.primary, /ANOVA/);
  assert.ok(anova.diagnostics.some(item => /post-hoc/i.test(item)));
  assert.match(chi.primary, /chi-square/i);
  assert.ok(chi.diagnostics.some(item => /expected cell/i.test(item)));
});

test('Stage R forecasting guidance requires chronological evaluation and links to actual time-series lessons', () => {
  const result = recommendResearchMethodology({ goal: 'forecast-series', outcome: 'returns' }, sampleProject());
  assert.match(result.primary, /AR\(1\)/);
  assert.ok(result.assumptions.some(item => /future observations|future information/i.test(item))); 
  assert.ok(result.relatedLessons.some(item => item.lessonId === 'acf-arima'));
});

test('Stage R small datasets receive a caution without an arbitrary automatic rejection', () => {
  const project = sampleProject();
  project.dataset.rows = 12;
  const result = recommendResearchMethodology({ goal: 'explain-continuous', outcome: 'returns', predictor: 'volatility' }, project);
  assert.ok(result.warnings.some(item => /fewer than 30 rows/i.test(item)));
  assert.ok(result.primary);
});

test('Stage R defense simulator produces questions from the saved project fields', () => {
  const questions = buildDefenseQuestions(sampleProject());
  assert.ok(questions.length >= 7);
  assert.ok(questions.some(item => item.id === 'rq-rationale' && /GARCH models/.test(item.question)));
  assert.ok(questions.some(item => item.id === 'data-quality' && /80 rows/.test(item.question)));
  assert.ok(questions.some(item => item.id === 'method-justification'));
});

test('Stage R defense simulator includes actual saved analysis metrics and dataset-match status', () => {
  const questions = buildDefenseQuestions(sampleProject());
  const resultQuestion = questions.find(item => item.id.startsWith('results-'));
  assert.ok(resultQuestion);
  assert.match(resultQuestion.question, /p-value 0\.0300/);
  assert.match(resultQuestion.question, /holdout RMSE 0\.0140/);
  assert.match(resultQuestion.basis, /verified/);
});

test('Stage R defense simulator omits result-specific questions when no analysis exists', () => {
  const project = sampleProject(); project.analyses = [];
  assert.equal(buildDefenseQuestions(project).some(item => item.id.startsWith('results-')), false);
});

test('Stage R quality assessment scores documented components and identifies specific gaps', () => {
  const project = sampleProject();
  const report = assessResearchProjectQuality(project);
  assert.equal(report.total, report.checks.length);
  assert.ok(report.score >= 0 && report.score <= 100);
  assert.ok(report.checks.some(item => item.id === 'source-verification' && item.status === 'missing'));
  assert.ok(report.checks.some(item => item.id === 'limitations' && item.status === 'missing'));
  assert.match(report.interpretation, /does not grade scientific validity/i);
});

test('Stage R quality score increases when actual project sections and verified sources are completed', () => {
  const project = sampleProject();
  const before = assessResearchProjectQuality(project);
  project.references[0].sourceChecked = true;
  project.background = 'A relevant background.';
  project.limitations = 'The sample and observational design limit external validity.';
  project.conclusion = 'The result addresses the study question.';
  project.recommendations = 'Future studies can extend the sample.';
  project.resultsDiscussion = 'The result is interpreted cautiously.';
  const after = assessResearchProjectQuality(project);
  assert.ok(after.score > before.score);
  assert.equal(after.checks.find(item => item.id === 'source-verification').status, 'complete');
});

test('Stage R completeness score is not represented as a scientific-quality certification', () => {
  const report = assessResearchProjectQuality(sampleProject());
  assert.match(report.interpretation, /presence of project components/i);
  assert.doesNotMatch(report.interpretation, /research is valid|thesis is ready/i);
});

test('Stage R legacy project migration adds bounded defaults without changing prior research content', () => {
  const legacy = sampleProject();
  delete legacy.stageR;
  const migrated = migrateProjectResearchIntelligence(legacy);
  assert.deepEqual(migrated.stageR.lessonMappings, []);
  assert.deepEqual(migrated.stageR.defenseResponses, []);
  assert.equal(migrated.title, legacy.title);
  assert.equal(migrated.analyses[0].id, legacy.analyses[0].id);
  assert.equal(validateResearchProject(migrated), true);
});

test('Stage R migration filters invalid lesson links and bounds saved defense answers', () => {
  const project = sampleProject();
  project.stageR = {
    lessonMappings: [{ courseId: 'not-a-course', lessonId: 'not-a-lesson' }, { courseId: 'time-series-analysis', lessonId: 'acf-arima', note: 'Valid connection' }],
    defenseResponses: Array.from({ length: 30 }, (_, i) => ({ questionId: `q-${i}`, answer: 'x'.repeat(4000), selfAssessment: 'bad' }))
  };
  const migrated = migrateProjectResearchIntelligence(project);
  assert.equal(migrated.stageR.lessonMappings.length, 1);
  assert.equal(migrated.stageR.defenseResponses.length, RESEARCH_INTELLIGENCE_LIMITS.maxDefenseResponses);
  assert.equal(migrated.stageR.defenseResponses[0].answer.length, RESEARCH_INTELLIGENCE_LIMITS.maxAnswerChars);
  assert.equal(migrated.stageR.defenseResponses[0].selfAssessment, 'partial');
});

test('Stage R confirmed lesson links validate course, lesson, reference, duplicate, and bounded count', () => {
  const project = sampleProject();
  const mapped = addResearchLessonMapping(project, { referenceId: 'ref-garch', courseId: 'time-series-analysis', lessonId: 'acf-arima', note: 'Supports time-series background' });
  assert.equal(mapped.stageR.lessonMappings.length, 1);
  assert.equal(mapped.stageR.lessonMappings[0].referenceId, 'ref-garch');
  assert.throws(() => addResearchLessonMapping(mapped, { referenceId: 'ref-garch', courseId: 'time-series-analysis', lessonId: 'acf-arima' }), /already exists/);
  assert.throws(() => addResearchLessonMapping(project, { courseId: 'unknown', lessonId: 'unknown' }), /valid QuantCamp/);
  assert.throws(() => addResearchLessonMapping(project, { referenceId: 'gone', courseId: 'time-series-analysis', lessonId: 'acf-arima' }), /no longer/);
});

test('Stage R lesson mapping removal rejects invalid indices and preserves remaining links', () => {
  const project = sampleProject();
  const one = addResearchLessonMapping(project, { courseId: 'time-series-analysis', lessonId: 'acf-arima' });
  const two = addResearchLessonMapping(one, { courseId: 'time-series-analysis', lessonId: 'stationarity-returns' });
  const removed = removeResearchLessonMapping(two, 0);
  assert.equal(removed.stageR.lessonMappings.length, 1);
  assert.equal(removed.stageR.lessonMappings[0].lessonId, 'stationarity-returns');
  assert.throws(() => removeResearchLessonMapping(removed, 4), /not found/);
});

test('Stage R project intelligence updates validate methodology and report shape', () => {
  const project = sampleProject();
  const plan = recommendResearchMethodology({ goal: 'forecast-series', outcome: 'returns' }, project);
  const report = assessResearchProjectQuality(project);
  const updated = updateProjectResearchIntelligence(project, { methodologyPlan: plan, qualityReport: report });
  assert.equal(updated.stageR.methodologyPlan.primary, plan.primary);
  assert.equal(updated.stageR.qualityReport.score, report.score);
  assert.throws(() => updateProjectResearchIntelligence(project, { methodologyPlan: { goal: 'invalid' } }), /valid methodology/);
  assert.throws(() => updateProjectResearchIntelligence(project, { qualityReport: { checks: 'bad' } }), /invalid/);
});

test('Stage R defense response storage sanitizes, bounds, and validates assessments', () => {
  const project = sampleProject();
  const updated = updateProjectResearchIntelligence(project, { defenseResponses: [{ questionId: 'rq-rationale', answer: '  My answer\u0000 with the rationale.  ', selfAssessment: 'strong' }] });
  assert.equal(updated.stageR.defenseResponses[0].answer, 'My answer  with the rationale.');
  assert.equal(updated.stageR.defenseResponses[0].selfAssessment, 'strong');
  assert.throws(() => updateProjectResearchIntelligence(project, { defenseResponses: Array(25).fill({ questionId: 'x' }) }), /invalid/);
});

test('Stage R exports methodology, confirmed lesson links, defense status, and quality summary', () => {
  let project = sampleProject();
  project = addResearchLessonMapping(project, { courseId: 'time-series-analysis', lessonId: 'acf-arima' });
  project = updateProjectResearchIntelligence(project, {
    methodologyPlan: recommendResearchMethodology({ goal: 'forecast-series', outcome: 'returns' }, project),
    defenseResponses: [{ questionId: 'rq-rationale', answer: 'It matters because volatility affects risk forecasts.', selfAssessment: 'strong' }],
    qualityReport: assessResearchProjectQuality(project)
  });
  const markdown = buildThesisMarkdown(project);
  const latex = buildThesisLatex(project);
  const manifest = buildResearchProjectManifest(project);
  assert.match(markdown, /Stage R · Research Intelligence/);
  assert.match(markdown, /acf-arima/);
  assert.match(markdown, /Forecasting baseline comparison/);
  assert.match(latex, /Stage R: Research Intelligence/);
  assert.match(latex, /acf-arima/);
  assert.match(manifest.latestStage, /Stage R/);
  assert.equal(manifest.stage, 'P · Research Project & Thesis Studio');
  assert.equal(manifest.project.stageR.defenseResponses.length, 1);
});

test('Stage R project record remains within existing project validator and persistence-size bounds', () => {
  let project = sampleProject();
  project = addResearchLessonMapping(project, { courseId: 'time-series-analysis', lessonId: 'acf-arima' });
  project = updateProjectResearchIntelligence(project, { qualityReport: assessResearchProjectQuality(project) });
  assert.equal(validateResearchProject(project), true);
});

test('Stage R store migrates Stage Q research projects additively and preserves XP and analyses', async () => {
  const project = sampleProject(); delete project.stageR;
  const seed = { researchProjects: [project], gamification: { totalXP: 4321, achievements: ['first-lesson'] }, researchStudioHistory: [{ id: 'old-analysis', method: 'OLS', summary: 'Prior run' }] };
  const store = await freshStore(seed);
  const state = store.get();
  assert.equal(state.researchProjects[0].stageR.lessonMappings.length, 0);
  assert.equal(state.researchProjects[0].analyses[0].id, 'analysis-garch');
  assert.equal(state.gamification.totalXP, 4321);
  assert.deepEqual(state.gamification.achievements, ['first-lesson']);
  assert.equal(state.researchStudioHistory[0].id, 'old-analysis');
});

test('Stage R store persists confirmed lesson mapping, methodology, defense response, and quality report', async () => {
  const store = await freshStore();
  const project = sampleProject();
  assert.equal(store.createResearchProject(project).success, true);
  assert.equal(store.addResearchProjectLessonMapping(project.id, { courseId: 'time-series-analysis', lessonId: 'acf-arima' }).success, true);
  const freshProject = store.get().researchProjects[0];
  const method = recommendResearchMethodology({ goal: 'forecast-series', outcome: 'returns' }, freshProject);
  assert.equal(store.updateResearchProjectIntelligence(project.id, { methodologyPlan: method }).success, true);
  const qa = assessResearchProjectQuality(store.get().researchProjects[0]);
  assert.equal(store.updateResearchProjectIntelligence(project.id, { defenseResponses: [{ questionId: 'rq-rationale', answer: 'My defense answer', selfAssessment: 'strong' }], qualityReport: qa }).success, true);
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.researchProjects[0].stageR.lessonMappings.length, 1);
  assert.equal(saved.researchProjects[0].stageR.methodologyPlan.primary, method.primary);
  assert.equal(saved.researchProjects[0].stageR.defenseResponses[0].answer, 'My defense answer');
  assert.equal(saved.researchProjects[0].stageR.qualityReport.score, qa.score);
});

test('Stage R store rejects duplicate mappings and invalid project updates without discarding existing records', async () => {
  const store = await freshStore();
  const project = sampleProject(); store.createResearchProject(project);
  assert.equal(store.addResearchProjectLessonMapping(project.id, { courseId: 'time-series-analysis', lessonId: 'acf-arima' }).success, true);
  const duplicate = store.addResearchProjectLessonMapping(project.id, { courseId: 'time-series-analysis', lessonId: 'acf-arima' });
  assert.equal(duplicate.success, false);
  assert.equal(store.get().researchProjects[0].stageR.lessonMappings.length, 1);
  assert.equal(store.updateResearchProjectIntelligence(project.id, { methodologyPlan: { goal: 'bad' } }).success, false);
  assert.equal(store.get().researchProjects[0].title, project.title);
});


test('Stage R overview and project pages render from saved project state', async () => {
  const previousStorage = globalThis.localStorage;
  globalThis.localStorage = new MemoryStorage();
  const { researchIntelligencePage } = await import('../src/pages/research-intelligence.js');
  const overview = researchIntelligencePage({ researchProjects: [] });
  assert.match(overview, /Research intelligence & learning integration/);
  assert.match(overview, /No research projects yet/);
  const project = sampleProject();
  const page = researchIntelligencePage({ researchProjects: [project], completedLessons: [] }, project.id);
  assert.match(page, /Connect research to what you learn/);
  assert.match(page, /Research defense simulator/);
  assert.match(page, /Methodology decision aid/);
  assert.match(page, /Research quality assessment/);
  if (previousStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = previousStorage;
});

test('Stage R lesson mapping page respects sequential unlocks and escapes saved project text', async () => {
  const previousStorage = globalThis.localStorage;
  globalThis.localStorage = new MemoryStorage();
  const { researchIntelligencePage } = await import('../src/pages/research-intelligence.js');
  const project = sampleProject();
  project.title = '<img src=x onerror=alert(1)>';
  project.researchQuestion = 'Can GARCH be used safely? <script>alert(1)</script>';
  const course = courseCatalog.find(item => item.lessons.length >= 2);
  const lockedLesson = course.lessons[1];
  project.stageR = addResearchLessonMapping(project, { courseId: course.id, lessonId: lockedLesson.id }).stageR;
  const page = researchIntelligencePage({ researchProjects: [project], completedLessons: [] }, project.id);
  assert.match(page, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(page, /<script>alert\(1\)<\/script>/);
  const savedLink = page.match(/<article class="ri-saved-link">([\s\S]*?)<\/article>/)?.[1] || '';
  assert.match(savedLink, /Locked · view course/);
  assert.match(savedLink, new RegExp(`href="#/course/${course.id}"`));
  assert.doesNotMatch(savedLink, new RegExp(`href="#/lesson/${course.id}/${lockedLesson.id}"`));
  if (previousStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = previousStorage;
});
