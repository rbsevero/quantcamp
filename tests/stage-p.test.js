import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RESEARCH_PROJECT_LIMITS, datasetFingerprint, snapshotResearchDataset,
  createResearchProjectRecord, updateResearchProjectRecord, updateProjectDatasetSnapshot,
  attachAnalysisToProject, interpretResearchAnalysis, buildThesisMarkdown,
  buildThesisLatex, buildResearchProjectManifest, validateResearchProject
} from '../src/core/research-projects.js';

function makeDataset(id = 'stage-p-dataset') {
  return {
    id, name: 'Stage P sample', fileName: 'sample.csv', source: 'uploaded',
    columns: ['x', 'y'], rows: [['1', '3'], ['2', '5'], ['3', '7']],
    cleaningLog: [{ missingStrategy: 'drop', duplicateStrategy: 'remove', rowsBefore: 4, rowsAfter: 3 }]
  };
}
function makeProject(dataset = makeDataset()) {
  return createResearchProjectRecord({
    title: 'Returns and Risk', researchQuestion: 'Does volatility explain variation in returns?',
    objectives: 'Estimate the association\nEvaluate holdout performance', abstract: 'An initial research abstract.'
  }, dataset);
}

class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

test('Stage P dataset fingerprint is stable and changes when the underlying data changes', () => {
  const dataset = makeDataset();
  assert.equal(datasetFingerprint(dataset), datasetFingerprint(structuredClone(dataset)));
  const changed = structuredClone(dataset); changed.rows[0][1] = '3.1';
  assert.notEqual(datasetFingerprint(dataset), datasetFingerprint(changed));
  assert.equal(datasetFingerprint(null), null);
});

test('Stage P project creation requires a title and research question and captures a reproducible dataset snapshot', () => {
  const project = makeProject();
  assert.equal(project.title, 'Returns and Risk');
  assert.equal(project.dataset.id, 'stage-p-dataset');
  assert.equal(project.dataset.rows, 3);
  assert.equal(project.dataset.hasFullSnapshot, true);
  assert.match(project.dataset.csvSnapshot, /x,y/);
  assert.equal(project.dataset.fingerprint, datasetFingerprint(makeDataset()));
  assert.equal(validateResearchProject(project), true);
  assert.throws(() => createResearchProjectRecord({ title: 'Untitled' }, makeDataset()), /research question/);
  assert.throws(() => createResearchProjectRecord({ researchQuestion: 'Question?' }, makeDataset()), /project title/);
});

test('Stage P large datasets retain schema and checksum but do not inflate the project snapshot', () => {
  const big = { id: 'large', name: 'Large', columns: ['value'], rows: Array.from({ length: 1_800 }, (_, i) => ['x'.repeat(100) + i]) };
  const snapshot = snapshotResearchDataset(big);
  assert.equal(snapshot.hasFullSnapshot, false);
  assert.equal(snapshot.csvSnapshot, null);
  assert.match(snapshot.snapshotNote, /original source file/);
  assert.ok(snapshot.fingerprint);
});

test('Stage P updates only supported project fields and enforces status choices', () => {
  const project = makeProject();
  const updated = updateResearchProjectRecord(project, { background: 'A background note', status: 'In progress', title: 'Renamed', unexpected: 'ignored' });
  assert.equal(updated.background, 'A background note');
  assert.equal(updated.status, 'In progress');
  assert.equal(updated.title, 'Renamed');
  assert.equal(updated.unexpected, undefined);
  assert.throws(() => updateResearchProjectRecord(project, { status: 'Submitted' }), /valid project status/);
  assert.equal(updateResearchProjectRecord(project, { literatureSynthesis: 'x'.repeat(5_100) }).literatureSynthesis.length, 5_000, 'individual research fields are capped rather than stored unbounded');
});

test('Stage P refreshes the dataset snapshot without discarding existing attached analyses', () => {
  const project = makeProject();
  project.analyses = [{ id: 'saved', method: 'OLS', result: { method: 'OLS' } }];
  const changed = makeDataset(); changed.rows[1][1] = '5.5';
  const refreshed = updateProjectDatasetSnapshot(project, changed);
  assert.notEqual(refreshed.dataset.fingerprint, project.dataset.fingerprint);
  assert.equal(refreshed.analyses.length, 1);
  assert.equal(refreshed.analyses[0].verification, 'unverified', 'old results are no longer labelled as matching a changed dataset');
});

test('Stage P attaches only analyses linked to the same matching dataset and prevents duplicates', () => {
  const dataset = makeDataset();
  const project = makeProject(dataset);
  const analysis = {
    id: 'run-1', datasetId: dataset.id, datasetFingerprint: datasetFingerprint(dataset),
    method: 'Ordinary least squares', summary: 'Holdout RMSE 0.1', at: '2026-12-16T00:00:00.000Z',
    result: { method: 'Ordinary least squares', test: { rmse: 0.1, mae: 0.08, r2: 0.9 } }
  };
  const attached = attachAnalysisToProject(project, analysis);
  assert.equal(attached.analyses.length, 1);
  assert.equal(attached.analyses[0].verification, 'verified');
  assert.throws(() => attachAnalysisToProject(attached, analysis), /already attached/);
  assert.throws(() => attachAnalysisToProject(project, { ...analysis, datasetId: 'other-dataset' }), /different dataset/);
  assert.throws(() => attachAnalysisToProject(project, { ...analysis, datasetFingerprint: 'not-the-same' }), /dataset has changed/);
});

test('Stage P labels legacy results without fingerprints as unverified rather than claiming a match', () => {
  const project = makeProject();
  const legacy = { datasetId: project.dataset.id, method: 'Welch test', summary: 'p=.03', result: { method: 'Welch test', pValue: .03 } };
  const attached = attachAnalysisToProject(project, legacy);
  assert.equal(attached.analyses[0].verification, 'unverified');
});

test('Stage P refuses oversized, unrelated, or result-less analysis attachments', () => {
  const project = makeProject();
  assert.throws(() => attachAnalysisToProject(project, { datasetId: project.dataset.id, method: 'Bad' }), /saved analysis with a result/);
  const huge = { datasetId: project.dataset.id, method: 'Huge', result: { content: 'x'.repeat(RESEARCH_PROJECT_LIMITS.maxAnalysisChars + 1) } };
  assert.throws(() => attachAnalysisToProject(project, huge), /too large to attach/);
});

test('Stage P generated interpretations are grounded in stored p-values and holdout metrics', () => {
  const significant = interpretResearchAnalysis({ result: { method: 'Welch two-sample t-test', pValue: 0.02, groupA: 'A', groupB: 'B', difference: 1.25, nA: 20, nB: 18 } });
  assert.ok(significant.some(line => line.includes('statistically significant')));
  assert.ok(significant.some(line => line.includes('1.2500')));
  const nonSignificant = interpretResearchAnalysis({ result: { method: 'One-way ANOVA', pValue: 0.31, fStatistic: 1.2, etaSquared: 0.04, groups: [] } });
  assert.ok(nonSignificant.some(line => line.includes('does not reach')));
  assert.ok(nonSignificant.some(line => line.includes('at least one group mean')));
  const forecast = interpretResearchAnalysis({ result: { method: 'AR(1)', test: { rmse: 0.2, mae: 0.1, r2: -0.1 } } });
  assert.ok(forecast.some(line => line.includes('holdout R² is -0.1000')));
});

test('Stage P Markdown export contains structured chapters, attached result values, and verification notes', () => {
  const project = makeProject();
  project.analyses.push({ id: 'a', method: 'Welch test', summary: 'Difference A-B', verification: 'verified', at: '2026-12-16', result: { method: 'Welch two-sample t-test', pValue: 0.04, difference: 2, groupA: 'A', groupB: 'B', nA: 12, nB: 13 } });
  const report = buildThesisMarkdown(project);
  assert.match(report, /Chapter 1 — Introduction/);
  assert.match(report, /Chapter 5 — Conclusion and Recommendations/);
  assert.match(report, /Welch test/);
  assert.match(report, /0\.04000/);
  assert.match(report, /not been verified/);
  assert.match(report, /```json/);
});

test('Stage P LaTeX export escapes reserved characters in user content', () => {
  const project = makeProject();
  project.background = 'Returns & risk are 5%_sensitive; {braces} and $symbols$.';
  const tex = buildThesisLatex(project);
  assert.match(tex, /\\documentclass/);
  assert.match(tex, /Returns \\& risk are 5\\%\\_sensitive/);
  assert.match(tex, /\\\{braces\\\}/);
  assert.match(tex, /\\\$symbols\\\$/);
  assert.match(tex, /\\end\{document\}/);
});

test('Stage P reproducibility manifest includes project, attached results, dataset fingerprint, and caveats', () => {
  const project = makeProject();
  project.analyses.push({ id: 'saved', method: 'OLS', result: { method: 'OLS', test: { rmse: 1 } } });
  const manifest = buildResearchProjectManifest(project);
  assert.equal(manifest.stage, 'P · Research Project & Thesis Studio');
  assert.equal(manifest.project.dataset.fingerprint, project.dataset.fingerprint);
  assert.equal(manifest.project.analyses.length, 1);
  assert.match(manifest.checksumMethod, /not cryptographic/);
});

test('Stage P page renders project creation view and editor with chapter sections', async () => {
  const { thesisStudioPage } = await import('../src/pages/thesis-studio.js');
  const state = { researchProjects: [], researchStudioDataset: null, researchStudioSourceId: 'market-prices', researchStudioHistory: [] };
  const createMarkup = thesisStudioPage(state);
  assert.match(createMarkup, /Define your research question/);
  assert.match(createMarkup, /Create research project/);
  const project = makeProject();
  const editorMarkup = thesisStudioPage({ ...state, researchProjects: [project] }, project.id);
  assert.match(editorMarkup, /Chapter 1 · Introduction/);
  assert.match(editorMarkup, /Chapter 5 · Conclusion and Recommendations/);
  assert.match(editorMarkup, /Export LaTeX/);
  assert.match(editorMarkup, /Attach selected analyses/);
});

// Load the real store after installing a legacy-shaped localStorage record.
globalThis.localStorage = new MemoryStorage({
  'quantcamp.phase1.v1': JSON.stringify({
    gamification: { totalXP: 840, achievements: ['first-lesson'] },
    completedLessons: ['probability:lesson-1'],
    researchStudioHistory: [{ datasetId: 'old-ds', method: 'Legacy OLS', summary: 'old result', result: { test: { rmse: 2 } }, at: '2026-01-01T00:00:00.000Z' }]
  })
});
const [{ store }, { thesisStudioPage }] = await Promise.all([import('../src/core/store.js'), import('../src/pages/thesis-studio.js')]);

test('Stage P store migration preserves Stage O learner state and initializes an empty project list', () => {
  const state = store.get();
  assert.equal(state.gamification.totalXP, 840);
  assert.deepEqual(state.completedLessons, ['probability:lesson-1']);
  assert.equal(state.researchProjects.length, 0);
  assert.match(state.researchStudioHistory[0].id, /^legacy-run-/);
});

test('Stage P new Research Studio runs receive identifiers and dataset fingerprints for later attachment', () => {
  const dataset = makeDataset('history-ds');
  store.saveResearchStudioRun({ datasetId: dataset.id, datasetName: dataset.name, datasetFingerprint: datasetFingerprint(dataset), method: 'OLS', summary: 'RMSE 0.2', result: { method: 'OLS', test: { rmse: 0.2 } } });
  const latest = store.get().researchStudioHistory.at(-1);
  assert.match(latest.id, /^run-/);
  assert.equal(latest.datasetFingerprint, datasetFingerprint(dataset));
});

test('Stage P store creates, updates, attaches, refreshes, and deletes projects without changing XP or lesson progress', () => {
  const dataset = makeDataset('store-ds');
  const project = createResearchProjectRecord({ title: 'Store project', researchQuestion: 'Does x predict y?' }, dataset);
  const created = store.createResearchProject(project);
  assert.deepEqual(created, { success: true, projectId: project.id });
  assert.equal(store.updateResearchProject(project.id, { background: 'Saved background', status: 'In progress' }).success, true);
  const run = { id: 'store-run', datasetId: dataset.id, datasetFingerprint: datasetFingerprint(dataset), method: 'OLS', summary: 'RMSE .2', result: { method: 'OLS', test: { rmse: .2 } } };
  assert.equal(store.attachResearchProjectAnalysis(project.id, run).success, true);
  assert.equal(store.get().researchProjects[0].analyses.length, 1);
  const changed = makeDataset('store-ds'); changed.rows[0][1] = '3.25';
  assert.equal(store.refreshResearchProjectDataset(project.id, changed).success, true);
  assert.equal(store.get().researchProjects[0].analyses.length, 1);
  assert.equal(store.get().gamification.totalXP, 840);
  assert.deepEqual(store.get().completedLessons, ['probability:lesson-1']);
  assert.equal(store.deleteResearchProject(project.id), true);
  assert.equal(store.get().researchProjects.length, 0);
});

test('Stage P store enforces the project-count limit without deleting existing work', () => {
  const projects = Array.from({ length: RESEARCH_PROJECT_LIMITS.maxProjects }, (_, index) => createResearchProjectRecord({ title: `Project ${index}`, researchQuestion: `Question ${index}` }, makeDataset(`dataset-${index}`)));
  for (const project of projects) assert.equal(store.createResearchProject(project).success, true);
  const blocked = store.createResearchProject(createResearchProjectRecord({ title: 'Overflow', researchQuestion: 'Question?' }, makeDataset('overflow')));
  assert.equal(blocked.success, false);
  assert.equal(store.get().researchProjects.length, RESEARCH_PROJECT_LIMITS.maxProjects);
  assert.equal(store.get().researchProjects.some(project => project.title === 'Project 0'), true);
});
