import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { datasets } from '../src/data/datasets.js';
import {
  RESEARCH_LIMITS, parseCSV, parseXLSX, parseResearchFile, profileDataset,
  numericColumns, cleanDataset, correlationMatrix, runOLS, runKNNRegression, runAR1,
  welchTTest, datasetToCSV, buildResearchReport
} from '../src/core/research-studio.js';

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

globalThis.localStorage = new MemoryStorage({
  'quantcamp.phase1.v1': JSON.stringify({ gamification: { totalXP: 920, achievements: ['first-lesson', 'streak-7'] }, completedLessons: ['probability:lesson-1'], examAttempts: [{ score: 8, total: 10 }] })
});

function makeStoredZip(files, { deflate = false } = {}) {
  const encoder = new TextEncoder(), local = [], central = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const filename = encoder.encode(name), raw = encoder.encode(content), data = deflate ? new Uint8Array(deflateRawSync(raw)) : raw; const method = deflate ? 8 : 0;
    const header = new Uint8Array(30 + filename.length + data.length), view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true); view.setUint16(4, 20, true); view.setUint16(6, 0, true); view.setUint16(8, method, true);
    view.setUint32(18, data.length, true); view.setUint32(22, raw.length, true); view.setUint16(26, filename.length, true); view.setUint16(28, 0, true);
    header.set(filename, 30); header.set(data, 30 + filename.length); local.push(header);
    const centralHeader = new Uint8Array(46 + filename.length), cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0, true); cv.setUint16(10, method, true);
    cv.setUint32(20, data.length, true); cv.setUint32(24, raw.length, true); cv.setUint16(28, filename.length, true); cv.setUint32(42, offset, true);
    centralHeader.set(filename, 46); central.push(centralHeader); offset += header.length;
  }
  const centralSize = central.reduce((sum, item) => sum + item.length, 0);
  const end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, central.length, true); ev.setUint16(10, central.length, true); ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  const all = [...local, ...central, end]; const total = all.reduce((sum, item) => sum + item.length, 0), output = new Uint8Array(total);
  let cursor = 0; for (const item of all) { output.set(item, cursor); cursor += item.length; }
  return output.buffer;
}

class MiniNode {
  constructor(tag, attrs = {}, text = '') { this.tagName = tag; this.attrs = attrs; this.children = []; this.text = text; }
  getAttribute(name) { return this.attrs[name] ?? null; }
  getAttributeNS(_namespace, name) { return this.attrs[`r:${name}`] ?? null; }
  get textContent() { return this.text + this.children.map(child => child.textContent).join(''); }
  getElementsByTagName(tag) { const found = []; const walk = node => { for (const child of node.children) { if (child.tagName === tag) found.push(child); walk(child); } }; walk(this); return found; }
}
class MiniDOMParser {
  parseFromString(xml) {
    const root = new MiniNode('#document'), stack = [root];
    const tokens = xml.match(/<[^>]+>|[^<]+/g) || [];
    for (const token of tokens) {
      if (token.startsWith('<?') || token.startsWith('<!')) continue;
      if (token.startsWith('</')) { if (stack.length > 1) stack.pop(); continue; }
      if (token.startsWith('<')) {
        const match = token.match(/^<([\w:.-]+)([\s\S]*?)\/?>(?:)$/); if (!match) continue;
        const attrs = {}; for (const attr of match[2].matchAll(/([\w:.-]+)="([^"]*)"/g)) attrs[attr[1]] = attr[2];
        const node = new MiniNode(match[1], attrs); stack.at(-1).children.push(node);
        if (!token.endsWith('/>')) stack.push(node);
      } else stack.at(-1).text += token.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    }
    root.querySelector = selector => selector === 'parsererror' ? null : null;
    root.getElementsByTagName = MiniNode.prototype.getElementsByTagName;
    return root;
  }
}

const smallXlsx = makeStoredZip({
  'xl/workbook.xml': '<workbook><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/sharedStrings.xml': '<sst><si><t>group</t></si><si><t>value</t></si><si><t>A</t></si><si><t>B</t></si></sst>',
  'xl/worksheets/sheet1.xml': '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>12</v></c></row><row r="3"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>18</v></c></row></sheetData></worksheet>'
}, { deflate: true });

test('CSV parser handles quoted delimiters, escaped quotes, multiline cells, BOM, and duplicate headers', () => {
  const parsed = parseCSV('\uFEFFname,value,value\r\n"Alpha, Inc.",1,2\r\n"She said ""yes""",3,4\r\n"Line one\nLine two",5,6');
  assert.deepEqual(parsed.columns, ['name', 'value', 'value_2']);
  assert.equal(parsed.rows[0][0], 'Alpha, Inc.');
  assert.equal(parsed.rows[1][0], 'She said "yes"');
  assert.equal(parsed.rows[2][0], 'Line one\nLine two');
  assert.equal(parsed.rows[2][2], '6');
});

test('CSV parser detects tab and semicolon delimiters and rejects malformed or oversized input', () => {
  assert.deepEqual(parseCSV('x\ty\n1\t2').rows, [['1', '2']]);
  assert.deepEqual(parseCSV('x;y\n1;2').rows, [['1', '2']]);
  assert.throws(() => parseCSV('x,y\n"bad,1'), /unclosed quoted/);
  assert.throws(() => parseCSV('x,y'), /header and at least one/);
  assert.throws(() => parseCSV('x\n' + '1'.repeat(RESEARCH_LIMITS.maxFileBytes + 1)), /characters or fewer/);
});

test('XLSX parser reads the first worksheet, shared strings, and numeric cells from an OOXML ZIP', async () => {
  const previous = globalThis.DOMParser; globalThis.DOMParser = MiniDOMParser;
  try {
    const parsed = await parseXLSX(smallXlsx);
    assert.deepEqual(parsed.columns, ['group', 'value']);
    assert.deepEqual(parsed.rows, [['A', '12'], ['B', '18']]);
  } finally { if (previous) globalThis.DOMParser = previous; else delete globalThis.DOMParser; }
});

test('file importer accepts CSV and gives a clear message for legacy Excel formats', async () => {
  const file = { name: 'sample.csv', size: 11, text: async () => 'x,y\n1,2\n3,4' };
  const imported = await parseResearchFile(file);
  assert.equal(imported.source, 'uploaded'); assert.equal(imported.rows.length, 2); assert.equal(imported.originalRows.length, 2);
  await assert.rejects(() => parseResearchFile({ name: 'old.xls', size: 10 }), /modern Excel|Legacy/);
});

test('dataset profile reports numeric summaries, missing cells, duplicate rows, and type labels', () => {
  const dataset = { columns: ['amount', 'group', 'empty'], rows: [['1', 'A', ''], ['2', 'A', ''], ['3', 'B', ''], ['3', 'B', '']] };
  const result = profileDataset(dataset);
  assert.equal(result.rowCount, 4); assert.equal(result.columnCount, 3);
  assert.equal(result.missingCells, 4); assert.equal(result.duplicateRows, 1); assert.equal(result.completeRows, 0);
  const amount = result.fields[0];
  assert.equal(amount.mean, 2.25); assert.equal(amount.min, 1); assert.equal(amount.max, 3);
  assert.equal(result.fields[1].type, 'categorical / text'); assert.equal(result.fields[2].type, 'empty');
  assert.deepEqual(numericColumns(dataset), ['amount']);
});

test('cleaner drops incomplete and duplicate rows with a transparent log', () => {
  const source = { name: 'test', columns: ['x', 'label'], rows: [['1', 'a'], ['1', 'a'], ['', 'b'], ['3', 'c']], originalRows: [['1', 'a'], ['1', 'a'], ['', 'b'], ['3', 'c']] };
  const result = cleanDataset(source, { missing: 'drop', duplicates: 'remove' });
  assert.deepEqual(result.rows, [['1', 'a'], ['3', 'c']]);
  assert.equal(result.lastCleaning.rowsRemoved, 2);
  assert.equal(source.rows.length, 4, 'cleaning does not mutate the source object');
});

test('cleaner imputes numeric mean or median and can preserve duplicates', () => {
  const source = { columns: ['x', 'category'], rows: [['1', 'a'], ['', 'a'], ['9', 'b'], ['', 'c']] };
  const mean = cleanDataset(source, { missing: 'mean', duplicates: 'keep' });
  assert.equal(mean.rows[1][0], '5'); assert.equal(mean.rows[3][0], '5');
  assert.equal(mean.lastCleaning.imputed.x.count, 2);
  const median = cleanDataset(source, { missing: 'median', duplicates: 'keep' });
  assert.equal(median.rows[1][0], '5');
  const kept = cleanDataset(source, { missing: 'keep', duplicates: 'keep' });
  assert.equal(kept.rows.length, 4); assert.equal(kept.rows[1][0], '');
  assert.throws(() => cleanDataset(source, { missing: 'invalid' }), /missing values/);
});

test('cleaner refuses to produce an empty table', () => {
  assert.throws(() => cleanDataset({ columns: ['a'], rows: [[''], ['']] }, { missing: 'drop' }), /removed every row/);
});

test('whitespace-only cells are treated as missing rather than numeric zero', () => {
  const dataset = { columns: ['x', 'y'], rows: [['1', '2'], ['   ', '4'], ['3', '6'], ['4', '8']] };
  const profile = profileDataset(dataset);
  assert.equal(profile.fields[0].type, 'numeric');
  assert.equal(profile.fields[0].count, 3);
  assert.equal(profile.fields[0].missing, 1);
  const cleaned = cleanDataset(dataset, { missing: 'mean', duplicates: 'keep' });
  assert.equal(cleaned.rows[1][0], '2.6666666666666665');
  const regression = runOLS({ columns: ['x', 'y'], rows: Array.from({ length: 20 }, (_, i) => [i === 2 ? '   ' : String(i + 1), String(2 * (i + 1))]) }, { target: 'y', predictors: ['x'] });
  assert.equal(regression.observations, 19);
});

test('correlation matrix uses pairwise complete observations and handles constants', () => {
  const dataset = { columns: ['x', 'y', 'constant'], rows: [['1', '2', '1'], ['2', '4', '1'], ['', '6', '1'], ['4', '8', '1']] };
  const matrix = correlationMatrix(dataset, ['x', 'y', 'constant']);
  assert.ok(Math.abs(matrix[0].values[1] - 1) < 1e-12);
  assert.ok(Number.isNaN(matrix[0].values[2]));
});

test('OLS recovers a known linear relationship and evaluates a chronological holdout', () => {
  const rows = Array.from({ length: 100 }, (_, i) => [String(i + 1), String(7 + 2.5 * (i + 1))]);
  const result = runOLS({ columns: ['x', 'y'], rows }, { target: 'y', predictors: ['x'], testRatio: .2 });
  assert.equal(result.trainCount, 80); assert.equal(result.testCount, 20);
  assert.ok(Math.abs(result.intercept - 7) < 1e-8); assert.ok(Math.abs(result.coefficients.x - 2.5) < 1e-8);
  assert.ok(result.test.rmse < 1e-8); assert.ok(result.test.r2 > .999999);
  assert.match(result.split, /earliest rows train/);
});

test('OLS rejects too few observations, duplicate predictors, invalid splits, and target leakage', () => {
  const rows = Array.from({ length: 30 }, (_, i) => [String(i), String(i * 2), String(i * 2)]);
  const dataset = { columns: ['x', 'y', 'x_copy'], rows };
  assert.throws(() => runOLS(dataset, { target: 'y', predictors: [] }), /between one and ten/);
  assert.throws(() => runOLS(dataset, { target: 'y', predictors: ['y'] }), /cannot also be a predictor/);
  assert.throws(() => runOLS(dataset, { target: 'y', predictors: ['x', 'x_copy'] }), /singular or highly collinear/);
  assert.throws(() => runOLS(dataset, { target: 'missing', predictors: ['x'] }), /columns that exist/);
  assert.throws(() => runOLS(dataset, { target: 'y', predictors: ['x'], testRatio: .5 }), /between 10% and 40%/);
});

test('OLS uses complete rows for model variables and rejects inadequate data', () => {
  const rows = Array.from({ length: 20 }, (_, i) => [String(i), i === 2 ? '' : String(i * 3)]);
  const result = runOLS({ columns: ['x', 'y'], rows }, { target: 'y', predictors: ['x'] });
  assert.equal(result.observations, 19);
  assert.throws(() => runOLS({ columns: ['x', 'y'], rows: [['1', '2'], ['2', '4'], ['3', '6']] }, { target: 'y', predictors: ['x'] }), /twelve complete/);
});

test('k-nearest-neighbors regression uses training-only scaling and chronological holdout metrics', () => {
  const rows = Array.from({ length: 80 }, (_, i) => [String(i), String(i % 7), String(2 * i + (i % 7) * 3)]);
  const result = runKNNRegression({ columns: ['x', 'z', 'target'], rows }, { target: 'target', predictors: ['x', 'z'], neighbors: 5 });
  assert.equal(result.trainCount, 64); assert.equal(result.testCount, 16); assert.equal(result.neighbors, 5);
  assert.ok(Number.isFinite(result.test.rmse)); assert.ok(Number.isFinite(result.test.mae));
  assert.match(result.note, /training data only/);
});

test('k-NN rejects invalid neighbor counts, splits, and singularly sparse data', () => {
  const rows = Array.from({ length: 30 }, (_, i) => [String(i), String(i * 2)]);
  const dataset = { columns: ['x', 'y'], rows };
  assert.throws(() => runKNNRegression(dataset, { target: 'y', predictors: ['x'], neighbors: 0 }), /between one and fifteen/);
  assert.throws(() => runKNNRegression(dataset, { target: 'y', predictors: ['x'], testRatio: .5 }), /between 10% and 40%/);
  assert.throws(() => runKNNRegression({ columns: ['x', 'y'], rows: rows.slice(0, 10) }, { target: 'y', predictors: ['x'] }), /At least fifteen/);
});

test('AR(1) model fits a predictable series and reports an out-of-sample baseline', () => {
  const values = [10]; for (let i = 1; i < 120; i++) values.push(10 + .8 * (values[i - 1] - 10) + Math.sin(i * .8) * .3 + Math.cos(i * .37) * .15);
  const result = runAR1({ columns: ['value'], rows: values.map(value => [String(value)]) }, { series: 'value', testRatio: .2 });
  assert.ok(Math.abs(result.alpha - 2) < .3); assert.ok(Math.abs(result.phi - .8) < .05);
  assert.equal(result.trainCount, 96); assert.equal(result.testCount, 24);
  assert.ok(Number.isFinite(result.test.rmse)); assert.ok(result.halfLife > 0);
});

test('AR(1) rejects missing values and invalid splits instead of compressing the time axis', () => {
  const dataset = { columns: ['value'], rows: Array.from({ length: 30 }, (_, i) => [i === 8 ? '' : String(i)]) };
  assert.throws(() => runAR1(dataset, { series: 'value' }), /contains missing or non-numeric/);
  assert.throws(() => runAR1({ columns: ['value'], rows: Array.from({ length: 30 }, (_, i) => [String(i)]) }, { series: 'value', testRatio: .5 }), /between 10% and 40%/);
});

test('Welch two-sample test matches a small-sample reference and reports sample sizes', () => {
  const dataset = { columns: ['group', 'value'], rows: [['A', '1'], ['A', '2'], ['A', '3'], ['B', '4'], ['B', '5'], ['B', '6']] };
  const result = welchTTest(dataset, { valueColumn: 'value', groupColumn: 'group', groupA: 'A', groupB: 'B' });
  assert.equal(result.nA, 3); assert.equal(result.nB, 3); assert.equal(result.degreesFreedom, 4);
  assert.ok(Math.abs(result.t + 3.67423461417) < 1e-8);
  assert.ok(Math.abs(result.pValue - .02131164113) < 1e-8);
});

test('Welch test rejects insufficient groups, same groups, and zero within-group variance', () => {
  const dataset = { columns: ['g', 'v'], rows: [['A', '1'], ['A', '1'], ['B', '1'], ['B', '1']] };
  assert.throws(() => welchTTest(dataset, { valueColumn: 'v', groupColumn: 'g', groupA: 'A', groupB: 'A' }), /different groups/);
  assert.throws(() => welchTTest(dataset, { valueColumn: 'v', groupColumn: 'g', groupA: 'A', groupB: 'B' }), /no within-group variation/);
  assert.throws(() => welchTTest({ columns: ['g', 'v'], rows: [['A', '1'], ['B', '2']] }, { valueColumn: 'v', groupColumn: 'g', groupA: 'A', groupB: 'B' }), /at least two/);
});

test('Welch test excludes whitespace-only outcomes and missing group labels', () => {
  const dataset = { columns: ['g', 'v'], rows: [['A', '1'], ['A', '2'], ['A', '3'], ['A', '   '], [' ', '100'], ['B', '4'], ['B', '5'], ['B', '6']] };
  const result = welchTTest(dataset, { valueColumn: 'v', groupColumn: 'g', groupA: 'A', groupB: 'B' });
  assert.equal(result.nA, 3);
  assert.equal(result.nB, 3);
});

test('CSV export round-trips values containing commas, quotes, and line breaks', () => {
  const dataset = { columns: ['name', 'value'], rows: [['Alpha, Inc.', '4'], ['A "quote"', '6'], ['two\nlines', '9']] };
  const csv = datasetToCSV(dataset), parsed = parseCSV(csv);
  assert.deepEqual(parsed.columns, dataset.columns); assert.deepEqual(parsed.rows, dataset.rows);
});

test('research report captures dataset scope, cleaning, analyses, and method caveats', () => {
  const dataset = { name: 'Demo', fileName: 'demo.csv', source: 'uploaded', columns: ['x', 'y'], rows: [['1', '2'], ['2', '4'], ['3', '6']], cleaningLog: [{ rowsBefore: 4, rowsAfter: 3, missingStrategy: 'drop' }] };
  const report = buildResearchReport(dataset, [{ method: 'OLS', summary: 'holdout result' }]);
  assert.equal(report.stage, 'N · Data Science & Quantitative Research Studio');
  assert.equal(report.dataset.rows, 3); assert.equal(report.dataset.source, 'uploaded');
  assert.equal(report.analyses[0].method, 'OLS'); assert.match(report.methodology.caveats, /causality/);
});

test('Research Studio page renders upload, cleaning, EDA, regression, AR(1), inference, and exports', async () => {
  const { researchStudioPage } = await import('../src/pages/research-studio.js');
  const page = researchStudioPage({ researchStudioHistory: [], researchStudioSourceId: 'market-prices' });
  for (const marker of ['research-studio-file', 'research-studio-sample', 'research-studio-clean', 'research-ols-target', 'research-knn-target', 'research-knn-k', 'research-ar1-series', 'research-ttest-value', 'research-studio-export-report']) assert.match(page, new RegExp(marker));
  assert.match(page, /Synthetic Multi-Asset Daily Prices/);
  assert.match(page, /serial dependence/);
  const { renderShell } = await import('../src/components/layout.js');
  const shell = renderShell(page, 'researchstudio');
  assert.match(shell, /href="#\/researchstudio"/); assert.match(shell, /Research Studio/);
});

test('Stage N store migration preserves existing learner data and initializes bounded research state', async () => {
  const { store } = await import('../src/core/store.js');
  assert.equal(store.get().gamification.totalXP, 920);
  assert.deepEqual(store.get().gamification.achievements, ['first-lesson', 'streak-7']);
  assert.deepEqual(store.get().completedLessons, ['probability:lesson-1']);
  assert.equal(store.get().researchStudioDataset, null);
  assert.deepEqual(store.get().researchStudioHistory, []);
  const dataset = { id: 'uploaded', name: 'Tiny', fileName: 'tiny.csv', source: 'uploaded', columns: ['x'], rows: [['1'], ['2']], originalRows: [['1'], ['2']], cleaningLog: [] };
  assert.equal(store.setResearchStudioDataset(dataset), true);
  assert.equal(store.get().researchStudioDataset.rows.length, 2);
  assert.equal(store.saveResearchStudioRun({ method: 'OLS', summary: 'Tiny fit' }), true);
  for (let i = 0; i < 30; i++) store.saveResearchStudioRun({ method: 'run', summary: `run ${i}` });
  assert.equal(store.get().researchStudioHistory.length, 25);
  assert.equal(store.restoreResearchStudioDataset(), true);
  assert.deepEqual(store.get().researchStudioDataset.rows, [['1'], ['2']]);
  assert.equal(store.setResearchStudioDataset({ columns: ['x'], rows: [['1', '2']], originalRows: [] }), false);
  const oversized = { columns: Array.from({ length: 30 }, (_, i) => `c${i}`), rows: Array.from({ length: 5000 }, () => Array(30).fill('x'.repeat(100))), originalRows: [] };
  assert.equal(store.setResearchStudioDataset(oversized), false, 'the serialized-size limit also applies to stored datasets');
});

test('Stage N reset clears its research workspace but preserves application storage key', async () => {
  const { store } = await import('../src/core/store.js');
  store.setResearchStudioDataset({ id: 'demo', name: 'Demo', fileName: 'demo.csv', source: 'uploaded', columns: ['x'], rows: [['1']], originalRows: [['1']], cleaningLog: [] });
  store.saveResearchStudioRun({ method: 'OLS', summary: 'result' });
  store.resetProgress();
  assert.equal(store.get().researchStudioDataset, null);
  assert.deepEqual(store.get().researchStudioHistory, []);
  assert.ok(localStorage.getItem('quantcamp.phase1.v1'));
});
