import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runOLSWithDiagnostics, forwardAICSelection, runRandomForestRegression,
  runGradientBoostingRegression, runExponentialSmoothing, oneWayANOVA,
  chiSquareIndependence, buildStageOReport
} from '../src/core/research-advanced.js';
import { buildResearchReport } from '../src/core/research-studio.js';

class TestStorage { constructor() { this.items = new Map(); } getItem(key) { return this.items.get(key) ?? null; } setItem(key, value) { this.items.set(key, String(value)); } removeItem(key) { this.items.delete(key); } }
globalThis.localStorage ||= new TestStorage();

function makeEconometricDataset(n = 180) {
  const rows = Array.from({ length: n }, (_, i) => {
    const x = i / 20;
    const z = Math.sin(i * 1.7) * 1.5 + Math.cos(i * 0.41) * 0.3;
    const noise = Math.sin(i * 1.31) * (0.08 + x * 0.035) + Math.cos(i * 0.37) * 0.02;
    const y = 2.5 + 1.8 * x - 0.35 * z + noise;
    return [String(x), String(z), String(y), i % 3 === 0 ? 'A' : i % 3 === 1 ? 'B' : 'C', i % 2 ? 'North' : 'South'];
  });
  return { id: 'stage-o-econometric', name: 'Stage O synthetic test', columns: ['x', 'z', 'y', 'group', 'region'], rows };
}
function makeNonlinearDataset(n = 240) {
  const rows = Array.from({ length: n }, (_, i) => {
    const x = Math.sin(i * 0.17), z = Math.cos(i * 0.13);
    const y = 2 * x * x - 1.5 * z + Math.sin(i * 1.1) * 0.05;
    return [String(x), String(z), String(y)];
  });
  return { id: 'stage-o-nonlinear', name: 'Nonlinear sample', columns: ['x', 'z', 'y'], rows };
}

test('Stage O OLS recovers coefficients and reports HC1 inference and training diagnostics', () => {
  const result = runOLSWithDiagnostics(makeEconometricDataset(), { target: 'y', predictors: ['x', 'z'] });
  assert.equal(result.method, 'OLS with HC1 diagnostics');
  assert.ok(Math.abs(result.coefficients.x - 1.8) < 0.03);
  assert.ok(Math.abs(result.coefficients.z + 0.35) < 0.3);
  assert.equal(result.trainCount + result.testCount, result.observations);
  assert.ok(result.coefficientInference.every(row => Number.isFinite(row.standardError) && Number.isFinite(row.pValue) && row.lower95 < row.upper95));
  assert.ok(Math.abs(result.coefficientInference[1].standardError - result.coefficientInference[1].classicStandardError) > 1e-5, 'HC1 SE should respond to heteroskedastic residuals.');
  assert.ok(result.diagnostics.vif.every(row => row.value > 1));
  assert.ok(Number.isFinite(result.diagnostics.durbinWatson));
  assert.ok(Number.isFinite(result.diagnostics.breuschPagan.pValue));
  assert.ok(Number.isFinite(result.diagnostics.jarqueBera.pValue));
  assert.ok(Number.isFinite(result.fit.aic) && Number.isFinite(result.fit.bic));
});

test('Stage O OLS rejects redundant predictors, too few rows, and invalid split shares', () => {
  const dataset = makeEconometricDataset(35);
  assert.throws(() => runOLSWithDiagnostics(dataset, { target: 'y', predictors: ['x', 'x'] }), /selected only once/);
  assert.throws(() => runOLSWithDiagnostics(dataset, { target: 'y', predictors: ['x'], testRatio: 0.5 }), /between 10% and 40%/);
  const singular = { columns: ['x', 'twox', 'y'], rows: Array.from({ length: 40 }, (_, i) => [String(i), String(2 * i), String(i + Math.sin(i))]) };
  assert.throws(() => runOLSWithDiagnostics(singular, { target: 'y', predictors: ['x', 'twox'] }), /singular or highly collinear/);
});

test('forward AIC selection retains a strong signal and reports a separate chronological holdout', () => {
  const dataset = makeEconometricDataset(180);
  const result = forwardAICSelection(dataset, { target: 'y', candidates: ['x', 'z'] });
  assert.ok(result.selected.includes('x'));
  assert.ok(result.trace.length >= 1);
  assert.equal(result.trainCount + result.testCount, result.observations);
  assert.ok(Number.isFinite(result.holdout.rmse));
  assert.match(result.note, /not used to choose predictors/);
});

test('forward AIC validates candidate count and avoids selecting any variable when AIC cannot improve', () => {
  const dataset = { columns: ['constant', 'y'], rows: Array.from({ length: 80 }, (_, i) => ['7', String(Math.cos(i * 1.17))]) };
  const result = forwardAICSelection(dataset, { target: 'y', candidates: ['constant'] });
  assert.deepEqual(result.selected, []);
  assert.equal(result.interceptOnly, true);
  assert.throws(() => forwardAICSelection(dataset, { target: 'y', candidates: [] }), /between one and ten/);
  assert.throws(() => forwardAICSelection(dataset, { target: 'y', candidates: ['noise'], maxPredictors: 2 }), /no greater than candidate count/);
});

test('random forest is reproducible for a seed and captures a nonlinear relationship', () => {
  const dataset = makeNonlinearDataset();
  const options = { target: 'y', predictors: ['x', 'z'], trees: 25, seed: 2026 };
  const first = runRandomForestRegression(dataset, options), second = runRandomForestRegression(dataset, options);
  assert.deepEqual(first.test, second.test);
  assert.equal(first.seed, 2026);
  assert.ok(first.test.r2 > 0.85);
  assert.equal(first.featureImportance.length, 2);
  assert.ok(first.featureImportance.every(item => item.share >= 0 && item.share <= 1));
});

test('random forest validates tree count, maximum depth, and row limit', () => {
  const dataset = makeNonlinearDataset(80);
  assert.throws(() => runRandomForestRegression(dataset, { target: 'y', predictors: ['x'], trees: 2 }), /between ten and one hundred/);
  assert.throws(() => runRandomForestRegression(dataset, { target: 'y', predictors: ['x'], maxDepth: 10 }), /between two and seven/);
  assert.throws(() => runRandomForestRegression(makeNonlinearDataset(2001), { target: 'y', predictors: ['x'], trees: 10 }), /limited to 2,000/);
});

test('gradient boosting produces finite chronological holdout diagnostics and validates learning settings', () => {
  const dataset = makeNonlinearDataset();
  const result = runGradientBoostingRegression(dataset, { target: 'y', predictors: ['x', 'z'], estimators: 30, learningRate: 0.08, maxDepth: 2 });
  assert.ok(Number.isFinite(result.test.rmse));
  assert.ok(result.test.r2 > 0.8);
  assert.equal(result.trainCount + result.testCount, result.observations);
  assert.throws(() => runGradientBoostingRegression(dataset, { target: 'y', predictors: ['x'], learningRate: 0.8 }), /between 0.01 and 0.30/);
  assert.throws(() => runGradientBoostingRegression(dataset, { target: 'y', predictors: ['x'], estimators: 4 }), /between ten and one hundred/);
});

test('simple and Holt exponential smoothing evaluate holdout forecasts and project a requested horizon', () => {
  const values = Array.from({ length: 100 }, (_, i) => 15 + 0.45 * i + Math.sin(i * 0.8) * 0.6);
  const dataset = { columns: ['time', 'value'], rows: values.map((value, index) => [String(index), String(value)]) };
  const ses = runExponentialSmoothing(dataset, { series: 'value', method: 'ses', alpha: 0.3, horizon: 4 });
  const holt = runExponentialSmoothing(dataset, { series: 'value', method: 'holt', alpha: 0.5, beta: 0.2, horizon: 4 });
  assert.equal(ses.futureForecasts.length, 4);
  assert.equal(holt.futureForecasts.length, 4);
  assert.ok(holt.test.rmse < ses.test.rmse);
  assert.ok(holt.futureForecasts[3] > holt.futureForecasts[0]);
  assert.throws(() => runExponentialSmoothing(dataset, { series: 'value', alpha: 0 }), /Alpha/);
  assert.throws(() => runExponentialSmoothing({ columns: ['value'], rows: values.map((value, index) => [index === 10 ? '' : String(value)]) }, { series: 'value' }), /equally spaced, complete/);
});

test('one-way ANOVA matches the two-group reference and reports effect size', () => {
  const dataset = { columns: ['group', 'value'], rows: [['A', '1'], ['A', '2'], ['A', '3'], ['B', '4'], ['B', '5'], ['B', '6']] };
  const result = oneWayANOVA(dataset, { valueColumn: 'value', groupColumn: 'group' });
  assert.equal(result.fStatistic, 13.5);
  assert.ok(Math.abs(result.pValue - 0.0213116411287568) < 1e-10);
  assert.equal(result.groups.length, 2);
  assert.ok(result.etaSquared > 0.7);
});

test('one-way ANOVA rejects insufficient groups and zero within-group variance', () => {
  assert.throws(() => oneWayANOVA({ columns: ['g', 'v'], rows: [['A', '1'], ['A', '2'], ['A', '3']] }, { valueColumn: 'v', groupColumn: 'g' }), /between two and twenty groups/);
  assert.throws(() => oneWayANOVA({ columns: ['g', 'v'], rows: [['A', '1'], ['A', '1'], ['B', '2'], ['B', '2']] }, { valueColumn: 'v', groupColumn: 'g' }), /positive within-group variation/);
});

test('chi-square independence matches a 2x2 reference and reports sparse expected cells', () => {
  const rows = [...Array(10).fill(0).map(() => ['X', 'M']), ...Array(20).fill(0).map(() => ['X', 'N']), ...Array(20).fill(0).map(() => ['Y', 'M']), ...Array(10).fill(0).map(() => ['Y', 'N'])];
  const result = chiSquareIndependence({ columns: ['region', 'outcome'], rows }, { rowColumn: 'region', columnColumn: 'outcome' });
  assert.ok(Math.abs(result.statistic - 6.666666666666667) < 1e-12);
  assert.ok(Math.abs(result.pValue - 0.009823274507) < 1e-10);
  assert.equal(result.df, 1);
  assert.ok(result.cramersV > 0);
  const sparse = chiSquareIndependence({ columns: ['a', 'b'], rows: [['A', 'X'], ['A', 'X'], ['A', 'Y'], ['B', 'X'], ['B', 'Y'], ['B', 'Y']] }, { rowColumn: 'a', columnColumn: 'b' });
  assert.ok(sparse.warning);
});

test('chi-square rejects same variables and tables with fewer than two non-empty levels', () => {
  assert.throws(() => chiSquareIndependence({ columns: ['a', 'b'], rows: [['X', '1'], ['Y', '2']] }, { rowColumn: 'a', columnColumn: 'a' }), /two different categorical/);
  assert.throws(() => chiSquareIndependence({ columns: ['a', 'b'], rows: [['X', '1'], ['X', '2']] }, { rowColumn: 'a', columnColumn: 'b' }), /two to twenty levels/);
});

test('Stage O research report identifies advanced methods and their limitations', () => {
  const dataset = { name: 'Research data', fileName: 'research.csv', source: 'uploaded', columns: ['x', 'y'], rows: [['1', '2'], ['2', '4'], ['3', '6']], cleaningLog: [] };
  const base = buildResearchReport(dataset, []);
  const advanced = buildStageOReport(base, [{ method: 'OLS with HC1 diagnostics', summary: 'HC1 fit' }, { method: 'One-way ANOVA', summary: 'group means' }]);
  assert.equal(advanced.stage, 'O · Advanced Econometrics & Machine Learning Laboratory');
  assert.equal(advanced.stageO.analysisCount, 2);
  assert.match(advanced.stageO.limitations.join(' '), /cross-validation/);
  assert.match(advanced.stageO.methods.regression, /HC1/);
});

test('Research Studio page exposes all Stage O advanced controls and the app navigation remains integrated', async () => {
  const { researchStudioPage, advancedAnalysisMarkup } = await import('../src/pages/research-studio.js');
  const pageRows = Array.from({ length: 60 }, (_, i) => [String(i), String(Math.sin(i)), String(2 * i + Math.sin(i)), i % 3 ? 'A' : 'B', i % 2 ? 'North' : 'South']);
  const page = researchStudioPage({ researchStudioHistory: [], researchStudioDataset: { id: 'page-demo', name: 'Page demo', fileName: 'demo.csv', source: 'uploaded', columns: ['x', 'z', 'y', 'group', 'region'], rows: pageRows, originalRows: pageRows, cleaningLog: [] } });
  for (const marker of ['research-o-diagnostic-target', 'research-o-selection-candidates', 'research-o-forest-trees', 'research-o-boost-stages', 'research-o-smooth-method', 'research-o-anova-value', 'research-o-chi-row']) assert.match(page, new RegExp(marker));
  assert.match(page, /Robust regression & diagnostics/);
  assert.match(page, /Forward selection by AIC/);
  assert.match(page, /gradient boosting/i);
  assert.match(page, /One-way ANOVA/);
  assert.match(page, /Chi-square independence test/);
  assert.match(advancedAnalysisMarkup({ method: 'One-way ANOVA', groups: [], observations: 0, fStatistic: 1, pValue: 0.5, etaSquared: 0, dfWithin: 1, note: 'Note.' }), /One-way ANOVA/);
  const { renderShell } = await import('../src/components/layout.js');
  const shell = renderShell(page, 'researchstudio');
  assert.match(shell, /href="#\/researchstudio"/);
  const marketPage = researchStudioPage({ researchStudioHistory: [], researchStudioSourceId: 'market-prices' });
  assert.match(marketPage, /id="research-ttest-value"/);
  assert.doesNotMatch(marketPage, /id="research-o-anova-group"/);
});

test('Stage O uses bounded existing research history rather than a new persistent storage key', async () => {
  const { store } = await import('../src/core/store.js');
  const state = store.get();
  const beforeXP = state.gamification.totalXP;
  assert.equal(store.saveResearchStudioRun({ datasetId: 'stage-o', datasetName: 'Stage O', method: 'One-way ANOVA', summary: 'Stage O statistical inference' }), true);
  assert.ok(store.get().researchStudioHistory.some(item => item.method === 'One-way ANOVA'));
  assert.equal(store.get().gamification.totalXP, beforeXP);
  assert.ok(localStorage.getItem('quantcamp.phase1.v1'));
  assert.notEqual(localStorage.getItem('quantcamp.phase1.v1'), null);
});
