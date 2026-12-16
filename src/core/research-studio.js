// Dependency-free research utilities for QuantCamp Stage N.
// Input limits are intentionally conservative because datasets are persisted in localStorage.
export const RESEARCH_LIMITS = Object.freeze({ maxFileBytes: 300_000, maxRows: 5_000, maxColumns: 30, maxCellChars: 2_000 });

function assert(condition, message) { if (!condition) throw new Error(message); }
function isBlank(value) { return value == null || String(value).trim() === ''; }
function cleanHeader(value, index) { const header = String(value ?? '').trim().replace(/^\uFEFF/, '') || `column_${index + 1}`; return header.slice(0, 80); }
function detectDelimiter(text) {
  const first = String(text).split(/\r?\n/, 1)[0] || '';
  const candidates = [',', '\t', ';'];
  return candidates.map(delimiter => ({ delimiter, count: (first.match(new RegExp(delimiter === '\t' ? '\\t' : delimiter === ',' ? ',' : ';', 'g')) || []).length }))
    .sort((a, b) => b.count - a.count)[0].delimiter;
}

export function parseCSV(text, delimiter = null) {
  assert(typeof text === 'string', 'CSV content must be text.');
  assert(text.length <= RESEARCH_LIMITS.maxFileBytes, `CSV files must be ${RESEARCH_LIMITS.maxFileBytes.toLocaleString()} characters or fewer.`);
  const source = text.replace(/^\uFEFF/, '');
  const sep = delimiter || detectDelimiter(source);
  assert([',', '\t', ';'].includes(sep), 'Only comma, tab, and semicolon delimiters are supported.');
  const records = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field.length === 0) quoted = true;
    else if (char === sep) { row.push(field); field = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(value => value !== '')) records.push(row);
      row = [];
    } else field += char;
  }
  assert(!quoted, 'CSV contains an unclosed quoted field.');
  row.push(field);
  if (row.some(value => value !== '')) records.push(row);
  assert(records.length >= 2, 'The file must contain a header and at least one data row.');
  assert(records.length - 1 <= RESEARCH_LIMITS.maxRows, `Datasets are limited to ${RESEARCH_LIMITS.maxRows.toLocaleString()} data rows.`);
  const width = Math.max(...records.map(record => record.length));
  assert(width <= RESEARCH_LIMITS.maxColumns, `Datasets are limited to ${RESEARCH_LIMITS.maxColumns} columns.`);
  const used = new Map();
  const columns = Array.from({ length: width }, (_, index) => {
    const base = cleanHeader(records[0][index], index);
    const count = (used.get(base) || 0) + 1; used.set(base, count);
    return count === 1 ? base : `${base}_${count}`;
  });
  const rows = records.slice(1).map(record => columns.map((_, index) => String(record[index] ?? '').slice(0, RESEARCH_LIMITS.maxCellChars)));
  return { columns, rows };
}

export function datasetFromCsv(text, name = 'Imported CSV', fileName = 'import.csv') {
  const parsed = parseCSV(text);
  return { id: `upload-${Date.now()}`, name: String(name).slice(0, 100), fileName: String(fileName).slice(0, 120), source: 'uploaded', columns: parsed.columns, rows: parsed.rows, originalRows: parsed.rows.map(row => [...row]), cleaningLog: [], importedAt: new Date().toISOString() };
}

async function unzipXlsxEntry(bytes, entry) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const offset = entry.localOffset;
  assert(view.getUint32(offset, true) === 0x04034b50, `Invalid XLSX ZIP entry: ${entry.name}`);
  const nameLength = view.getUint16(offset + 26, true), extraLength = view.getUint16(offset + 28, true);
  const start = offset + 30 + nameLength + extraLength;
  const compressed = bytes.slice(start, start + entry.compressedSize);
  assert(entry.uncompressedSize <= 5_000_000, 'The XLSX workbook contains an oversized XML component.');
  if (entry.method === 0) return new TextDecoder().decode(compressed);
  assert(entry.method === 8 && typeof DecompressionStream === 'function', 'This browser cannot decompress this XLSX workbook. Try exporting the sheet as CSV.');
  let stream;
  try { stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw')); }
  catch { throw new Error('This browser does not support XLSX decompression. Export the workbook as CSV instead.'); }
  const result = await new Response(stream).arrayBuffer();
  assert(result.byteLength <= 5_000_000, 'The XLSX workbook contains an oversized XML component.');
  return new TextDecoder().decode(result);
}

function zipEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = Math.max(0, bytes.byteLength - 65_557); i <= bytes.byteLength - 22; i++) if (view.getUint32(i, true) === 0x06054b50) eocd = i;
  assert(eocd >= 0, 'The XLSX file is not a valid ZIP workbook.');
  const count = view.getUint16(eocd + 10, true), directoryOffset = view.getUint32(eocd + 16, true);
  assert(count <= 1_000, 'The XLSX workbook contains too many ZIP entries.');
  const entries = new Map(); let cursor = directoryOffset;
  for (let i = 0; i < count; i++) {
    assert(view.getUint32(cursor, true) === 0x02014b50, 'The XLSX central directory is invalid.');
    const method = view.getUint16(cursor + 10, true), compressedSize = view.getUint32(cursor + 20, true), uncompressedSize = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true), extraLength = view.getUint16(cursor + 30, true), commentLength = view.getUint16(cursor + 32, true), localOffset = view.getUint32(cursor + 42, true);
    const name = new TextDecoder().decode(bytes.slice(cursor + 46, cursor + 46 + nameLength));
    entries.set(name, { name, method, compressedSize, uncompressedSize, localOffset });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function xmlDocument(text, label) {
  assert(typeof DOMParser === 'function', 'XLSX import requires a browser with XML parsing support.');
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  assert(!doc.querySelector('parsererror'), `The XLSX ${label} XML is malformed.`);
  return doc;
}

function columnIndex(cellRef) {
  const letters = String(cellRef).match(/^[A-Z]+/i)?.[0] || 'A';
  return letters.toUpperCase().split('').reduce((value, char) => value * 26 + char.charCodeAt(0) - 64, 0) - 1;
}

export async function parseXLSX(arrayBuffer) {
  assert(arrayBuffer instanceof ArrayBuffer && arrayBuffer.byteLength <= RESEARCH_LIMITS.maxFileBytes, `XLSX files must be ${RESEARCH_LIMITS.maxFileBytes.toLocaleString()} bytes or fewer.`);
  const bytes = new Uint8Array(arrayBuffer);
  const entries = zipEntries(bytes);
  const getXml = async path => { const entry = entries.get(path); assert(entry, `The XLSX workbook is missing ${path}.`); return xmlDocument(await unzipXlsxEntry(bytes, entry), path); };
  const workbook = await getXml('xl/workbook.xml');
  const sheet = workbook.getElementsByTagName('sheet')[0];
  assert(sheet, 'The XLSX workbook does not contain a worksheet.');
  const relId = sheet.getAttribute('r:id') || sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
  let sheetPath = 'xl/worksheets/sheet1.xml';
  const relEntry = entries.get('xl/_rels/workbook.xml.rels');
  if (relEntry && relId) {
    const rels = await getXml('xl/_rels/workbook.xml.rels');
    const rel = [...rels.getElementsByTagName('Relationship')].find(item => item.getAttribute('Id') === relId);
    if (rel) { const target = rel.getAttribute('Target').replace(/^\//, ''); sheetPath = target.startsWith('xl/') ? target : `xl/${target.replace(/^\.\.\//, '')}`; }
  }
  let shared = [];
  if (entries.has('xl/sharedStrings.xml')) {
    const doc = await getXml('xl/sharedStrings.xml');
    shared = [...doc.getElementsByTagName('si')].map(item => [...item.getElementsByTagName('t')].map(node => node.textContent || '').join(''));
  }
  const worksheet = await getXml(sheetPath);
  const matrix = [];
  for (const rowNode of worksheet.getElementsByTagName('row')) {
    const row = [];
    for (const cell of rowNode.getElementsByTagName('c')) {
      const index = columnIndex(cell.getAttribute('r'));
      const type = cell.getAttribute('t');
      const valueNode = cell.getElementsByTagName('v')[0];
      let value = valueNode?.textContent ?? '';
      if (type === 's') value = shared[Number(value)] ?? '';
      else if (type === 'inlineStr') value = [...cell.getElementsByTagName('t')].map(node => node.textContent || '').join('');
      else if (type === 'b') value = value === '1' ? 'TRUE' : 'FALSE';
      row[index] = String(value).slice(0, RESEARCH_LIMITS.maxCellChars);
    }
    matrix.push(row);
  }
  assert(matrix.length >= 2, 'The first worksheet must contain a header and at least one data row.');
  assert(matrix.length - 1 <= RESEARCH_LIMITS.maxRows, `Datasets are limited to ${RESEARCH_LIMITS.maxRows.toLocaleString()} data rows.`);
  const width = Math.max(...matrix.map(row => row.length));
  assert(width <= RESEARCH_LIMITS.maxColumns, `Datasets are limited to ${RESEARCH_LIMITS.maxColumns} columns.`);
  const headers = Array.from({ length: width }, (_, index) => matrix[0]?.[index] ?? '');
  const csv = [headers, ...matrix.slice(1).map(row => Array.from({ length: width }, (_, index) => row[index] ?? ''))]
    .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
  return parseCSV(csv, ',');
}

export async function parseResearchFile(file) {
  assert(file && typeof file.name === 'string', 'Choose a CSV or XLSX file.');
  assert(file.size <= RESEARCH_LIMITS.maxFileBytes, `Files must be ${RESEARCH_LIMITS.maxFileBytes.toLocaleString()} bytes or fewer.`);
  const ext = file.name.toLowerCase().split('.').pop();
  let parsed;
  if (ext === 'csv' || ext === 'tsv' || ext === 'txt') parsed = parseCSV(await file.text(), ext === 'tsv' ? '\t' : null);
  else if (ext === 'xlsx') parsed = await parseXLSX(await file.arrayBuffer());
  else throw new Error('Supported formats are CSV, TSV, and modern Excel (.xlsx). Legacy .xls files are not supported; export them as .xlsx or CSV.');
  return { id: `upload-${Date.now()}`, name: file.name.replace(/\.[^.]+$/, '').slice(0, 100), fileName: file.name.slice(0, 120), source: 'uploaded', columns: parsed.columns, rows: parsed.rows, originalRows: parsed.rows.map(row => [...row]), cleaningLog: [], importedAt: new Date().toISOString() };
}

export function numericColumns(dataset) {
  return dataset.columns.filter(column => {
    const values = dataset.rows.map(row => row[dataset.columns.indexOf(column)]).filter(value => !isBlank(value));
    return values.length >= 3 && values.every(value => Number.isFinite(Number(value)));
  });
}

export function profileDataset(dataset) {
  const { columns, rows } = dataset;
  assert(Array.isArray(columns) && columns.length > 0 && Array.isArray(rows), 'A valid tabular dataset is required.');
  const fields = columns.map((column, index) => {
    const raw = rows.map(row => row[index] ?? '');
    const values = raw.filter(value => !isBlank(value));
    const numeric = values.length >= 2 && values.every(value => Number.isFinite(Number(value)));
    if (!numeric) return { name: column, type: values.length ? 'categorical / text' : 'empty', count: values.length, missing: rows.length - values.length, unique: new Set(values.map(String)).size };
    const nums = values.map(Number).sort((a, b) => a - b), n = nums.length;
    const mean = nums.reduce((sum, value) => sum + value, 0) / n;
    const variance = n > 1 ? nums.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1) : 0;
    return { name: column, type: 'numeric', count: n, missing: rows.length - n, unique: new Set(nums).size, mean, sd: Math.sqrt(variance), min: nums[0], q1: quantile(nums, .25), median: quantile(nums, .5), q3: quantile(nums, .75), max: nums[n - 1] };
  });
  const completeRows = rows.filter(row => columns.every((_, index) => !isBlank(row[index]))).length;
  const duplicateRows = rows.length - new Set(rows.map(row => JSON.stringify(row))).size;
  return { rowCount: rows.length, columnCount: columns.length, completeRows, duplicateRows, missingCells: fields.reduce((sum, item) => sum + item.missing, 0), fields, numericColumns: fields.filter(field => field.type === 'numeric').map(field => field.name) };
}

export function cleanDataset(dataset, { missing = 'drop', duplicates = 'remove' } = {}) {
  assert(['drop', 'mean', 'median', 'keep'].includes(missing), 'Choose drop, mean, median, or keep for missing values.');
  assert(['remove', 'keep'].includes(duplicates), 'Choose remove or keep for duplicate rows.');
  const before = dataset.rows.length;
  let rows = dataset.rows.map(row => [...row]);
  const imputed = {};
  for (let col = 0; col < dataset.columns.length; col++) {
    const present = rows.map(row => row[col]).filter(value => !isBlank(value));
    const isNumeric = present.length >= 1 && present.every(value => Number.isFinite(Number(value)));
    if (missing === 'mean' || missing === 'median') {
      if (!isNumeric) continue;
      const values = present.map(Number).sort((a, b) => a - b);
      const fill = missing === 'mean' ? values.reduce((sum, value) => sum + value, 0) / values.length : quantile(values, .5);
      let count = 0;
      rows = rows.map(row => { if (isBlank(row[col])) { row[col] = String(fill); count++; } return row; });
      if (count) imputed[dataset.columns[col]] = { method: missing, value: fill, count };
    }
  }
  if (missing === 'drop') rows = rows.filter(row => dataset.columns.every((_, index) => !isBlank(row[index])));
  if (duplicates === 'remove') { const seen = new Set(); rows = rows.filter(row => { const key = JSON.stringify(row); if (seen.has(key)) return false; seen.add(key); return true; }); }
  assert(rows.length > 0, 'Cleaning removed every row. Choose a less restrictive missing-value strategy.');
  const summary = { rowsBefore: before, rowsAfter: rows.length, rowsRemoved: before - rows.length, missingStrategy: missing, duplicateStrategy: duplicates, imputed };
  return { ...dataset, rows, cleaningLog: [...(dataset.cleaningLog || []), { at: new Date().toISOString(), ...summary }], lastCleaning: summary };
}

export function correlationMatrix(dataset, columns = numericColumns(dataset)) {
  return columns.map((name, i) => ({ name, values: columns.map((_, j) => {
    const left = dataset.columns.indexOf(columns[i]), right = dataset.columns.indexOf(columns[j]);
    const pairs = dataset.rows.filter(row => !isBlank(row[left]) && !isBlank(row[right])).map(row => [Number(row[left]), Number(row[right])]).filter(pair => Number.isFinite(pair[0]) && Number.isFinite(pair[1]));
    return pearson(pairs.map(pair => pair[0]), pairs.map(pair => pair[1]));
  }) }));
}

function pearson(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 3 || a.slice(0, n).some(value => !Number.isFinite(value)) || b.slice(0, n).some(value => !Number.isFinite(value))) return NaN;
  const ma = a.slice(0, n).reduce((sum, value) => sum + value, 0) / n, mb = b.slice(0, n).reduce((sum, value) => sum + value, 0) / n;
  const cov = a.slice(0, n).reduce((sum, value, index) => sum + (value - ma) * (b[index] - mb), 0);
  const va = a.slice(0, n).reduce((sum, value) => sum + (value - ma) ** 2, 0), vb = b.slice(0, n).reduce((sum, value) => sum + (value - mb) ** 2, 0);
  return va && vb ? cov / Math.sqrt(va * vb) : NaN;
}

export function quantile(values, p) {
  assert(Array.isArray(values) && values.length > 0 && p >= 0 && p <= 1, 'A non-empty sample and a probability between zero and one are required.');
  const sorted = [...values].map(Number).sort((a, b) => a - b);
  const position = (sorted.length - 1) * p, low = Math.floor(position), high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}

function solveLinear(matrix, vector) {
  const n = vector.length, a = matrix.map((row, index) => [...row, vector[index]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    if (Math.abs(a[pivot][col]) < 1e-10) throw new Error('The predictors are singular or highly collinear. Remove redundant predictors.');
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const scale = a[col][col];
    for (let j = col; j <= n; j++) a[col][j] /= scale;
    for (let row = 0; row < n; row++) if (row !== col) { const factor = a[row][col]; for (let j = col; j <= n; j++) a[row][j] -= factor * a[col][j]; }
  }
  return a.map(row => row[n]);
}

function fitOLS(rows, yIndex, xIndexes) {
  const y = rows.map(row => Number(row[yIndex])), x = xIndexes.map(index => rows.map(row => Number(row[index])));
  const means = x.map(values => values.reduce((sum, value) => sum + value, 0) / values.length);
  const scales = x.map(values => { const mean = values.reduce((sum, value) => sum + value, 0) / values.length; return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, values.length - 1)) || 1; });
  const design = rows.map((_, r) => [1, ...x.map((values, j) => (values[r] - means[j]) / scales[j])]);
  const p = design[0].length;
  assert(rows.length > p + 1, 'The training sample must contain more rows than model coefficients.');
  const xtx = Array.from({ length: p }, () => Array(p).fill(0)), xty = Array(p).fill(0);
  for (let i = 0; i < rows.length; i++) for (let j = 0; j < p; j++) { xty[j] += design[i][j] * y[i]; for (let k = 0; k < p; k++) xtx[j][k] += design[i][j] * design[i][k]; }
  const standardized = solveLinear(xtx, xty);
  const coefficients = standardized.slice(1).map((value, index) => value / scales[index]);
  const intercept = standardized[0] - coefficients.reduce((sum, value, index) => sum + value * means[index], 0);
  return { intercept, coefficients };
}


export function runKNNRegression(dataset, { target, predictors, neighbors = 5, testRatio = .2 } = {}) {
  assert(Array.isArray(predictors) && predictors.length > 0 && predictors.length <= 10, 'Choose between one and ten numeric predictors.');
  assert(!predictors.includes(target), 'The target cannot also be a predictor.');
  assert(Number.isInteger(neighbors) && neighbors >= 1 && neighbors <= 15, 'Choose between one and fifteen nearest neighbors.');
  assert(testRatio >= .1 && testRatio <= .4, 'The test share must be between 10% and 40%.');
  const yIndex = dataset.columns.indexOf(target), xIndexes = predictors.map(column => dataset.columns.indexOf(column));
  assert(yIndex >= 0 && xIndexes.every(index => index >= 0), 'Choose columns that exist in the active dataset.');
  const rows = dataset.rows.filter(row => [yIndex, ...xIndexes].every(index => !isBlank(row[index]) && Number.isFinite(Number(row[index]))));
  assert(rows.length >= 15, 'At least fifteen complete observations are required for k-nearest-neighbors regression.');
  const split = Math.floor(rows.length * (1 - testRatio)), train = rows.slice(0, split), test = rows.slice(split);
  assert(train.length >= neighbors && test.length >= 3, 'The selected split leaves too few observations for the chosen neighbor count or test set.');
  const means = xIndexes.map(index => train.reduce((sum, row) => sum + Number(row[index]), 0) / train.length);
  const scales = xIndexes.map((index, j) => Math.sqrt(train.reduce((sum, row) => sum + (Number(row[index]) - means[j]) ** 2, 0) / Math.max(1, train.length - 1)) || 1);
  const scaled = row => xIndexes.map((index, j) => (Number(row[index]) - means[j]) / scales[j]);
  const trainScaled = train.map(row => ({ x: scaled(row), y: Number(row[yIndex]) }));
  const predictions = test.map(row => {
    const point = scaled(row);
    const nearest = trainScaled.map(item => ({ distance: item.x.reduce((sum, value, j) => sum + (value - point[j]) ** 2, 0), y: item.y })).sort((a, b) => a.distance - b.distance).slice(0, neighbors);
    return nearest.reduce((sum, item) => sum + item.y, 0) / nearest.length;
  });
  const actual = test.map(row => Number(row[yIndex]));
  return { method: 'K-nearest-neighbors regression', target, predictors, neighbors, observations: rows.length, trainCount: train.length, testCount: test.length, split: 'Chronological: earliest rows train, latest rows test', test: regressionMetrics(actual, predictions), predictions: test.slice(0, 50).map((row, index) => ({ actual: Number(row[yIndex]), predicted: predictions[index], index: split + index })), note: 'Predictors are standardized using training data only. Predictions are the unweighted mean target of the k nearest training observations. No tuning or cross-validation is performed automatically.' };
}

function regressionMetrics(actual, predicted) {
  const errors = actual.map((value, index) => value - predicted[index]);
  const mean = actual.reduce((sum, value) => sum + value, 0) / actual.length;
  const sse = errors.reduce((sum, value) => sum + value ** 2, 0), sst = actual.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  return { n: actual.length, rmse: Math.sqrt(sse / actual.length), mae: errors.reduce((sum, value) => sum + Math.abs(value), 0) / actual.length, r2: sst > 0 ? 1 - sse / sst : null, bias: errors.reduce((sum, value) => sum + value, 0) / actual.length };
}

export function runOLS(dataset, { target, predictors, testRatio = .2 } = {}) {
  assert(Array.isArray(predictors) && predictors.length > 0 && predictors.length <= 10, 'Choose between one and ten numeric predictors.');
  assert(!predictors.includes(target), 'The target cannot also be a predictor.');
  assert(testRatio >= .1 && testRatio <= .4, 'The test share must be between 10% and 40%.');
  const yIndex = dataset.columns.indexOf(target), xIndexes = predictors.map(column => dataset.columns.indexOf(column));
  assert(yIndex >= 0 && xIndexes.every(index => index >= 0), 'Choose columns that exist in the active dataset.');
  const rows = dataset.rows.filter(row => [yIndex, ...xIndexes].every(index => !isBlank(row[index]) && Number.isFinite(Number(row[index]))));
  assert(rows.length >= 12, 'At least twelve complete observations are required for regression.');
  const split = Math.floor(rows.length * (1 - testRatio));
  assert(split > predictors.length + 2 && rows.length - split >= 3, 'The selected split leaves too few observations for model training or testing.');
  const train = rows.slice(0, split), test = rows.slice(split), fit = fitOLS(train, yIndex, xIndexes);
  const predict = row => fit.intercept + xIndexes.reduce((sum, index, j) => sum + fit.coefficients[j] * Number(row[index]), 0);
  const trainMetrics = regressionMetrics(train.map(row => Number(row[yIndex])), train.map(predict));
  const testMetrics = regressionMetrics(test.map(row => Number(row[yIndex])), test.map(predict));
  return { method: 'Ordinary least squares', target, predictors, observations: rows.length, trainCount: train.length, testCount: test.length, split: 'Chronological: earliest rows train, latest rows test', intercept: fit.intercept, coefficients: Object.fromEntries(predictors.map((name, index) => [name, fit.coefficients[index]])), train: trainMetrics, test: testMetrics, testPredictions: test.slice(0, 50).map((row, index) => ({ actual: Number(row[yIndex]), predicted: predict(row), index: split + index })), note: 'Predictors are standardized on the training sample for fitting and then converted back to original units. No p-values or causal interpretation are reported.' };
}

export function runAR1(dataset, { series, testRatio = .2 } = {}) {
  const index = dataset.columns.indexOf(series);
  assert(index >= 0, 'Choose a numeric time-series column.');
  const values = dataset.rows.map(row => isBlank(row[index]) ? NaN : Number(row[index]));
  assert(values.length >= 20, 'At least twenty time-series observations are required.');
  assert(values.every(Number.isFinite), 'The selected time series contains missing or non-numeric values. Clean or impute the series before fitting AR(1).');
  assert(testRatio >= .1 && testRatio <= .4, 'The test share must be between 10% and 40%.');
  const split = Math.floor(values.length * (1 - testRatio));
  const train = values.slice(0, split), pairs = train.slice(1).map((value, i) => [train[i], value]);
  const fitRows = pairs.map(([x, y]) => [y, x]);
  const fit = fitOLS(fitRows, 0, [1]);
  const alpha = fit.intercept, phi = fit.coefficients[0];
  const testActual = values.slice(split), predictions = testActual.map((_, i) => alpha + phi * values[split + i - 1]);
  const metrics = regressionMetrics(testActual, predictions);
  const halfLife = Math.abs(phi) > 0 && Math.abs(phi) < 1 ? Math.log(.5) / Math.log(Math.abs(phi)) : null;
  return { method: 'AR(1) one-step-ahead baseline', series, observations: values.length, trainCount: train.length, testCount: testActual.length, alpha, phi, halfLife, test: metrics, predictions: testActual.slice(0, 50).map((actual, i) => ({ actual, predicted: predictions[i] })), note: 'Chronological split; each test prediction uses the immediately preceding observed value. This is an AR(1) benchmark, not a complete stationarity or forecasting study.' };
}

function logGamma(z) {
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
  if (z < .5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1; let x = .9999999999998099; coefficients.forEach((c, i) => { x += c / (z + i + 1); });
  const t = z + coefficients.length - .5;
  return .5 * Math.log(2 * Math.PI) + (z + .5) * Math.log(t) - t + Math.log(x);
}
function betaFraction(a, b, x) {
  const max = 200, epsilon = 3e-12, tiny = 1e-30, qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < tiny) d = tiny; d = 1 / d; let h = d;
  for (let m = 1; m <= max; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d;
    const delta = d * c; h *= delta; if (Math.abs(delta - 1) < epsilon) break;
  }
  return h;
}
function regularizedBeta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log1p(-x));
  return x < (a + 1) / (a + b + 2) ? front * betaFraction(a, b, x) / a : 1 - front * betaFraction(b, a, 1 - x) / b;
}

export function welchTTest(dataset, { valueColumn, groupColumn, groupA, groupB } = {}) {
  const yi = dataset.columns.indexOf(valueColumn), gi = dataset.columns.indexOf(groupColumn);
  assert(yi >= 0 && gi >= 0 && yi !== gi, 'Choose separate numeric and grouping columns.');
  const a = [], b = [];
  for (const row of dataset.rows) {
    if (isBlank(row[yi]) || isBlank(row[gi])) continue;
    const value = Number(row[yi]);
    if (!Number.isFinite(value)) continue;
    if (String(row[gi]) === String(groupA)) a.push(value);
    if (String(row[gi]) === String(groupB)) b.push(value);
  }
  assert(String(groupA) !== String(groupB), 'Choose two different groups.');
  assert(a.length >= 2 && b.length >= 2, 'Each selected group needs at least two numeric observations.');
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values => values.reduce((sum, value) => sum + (value - mean(values)) ** 2, 0) / (values.length - 1);
  const ma = mean(a), mb = mean(b), va = variance(a), vb = variance(b);
  const se2 = va / a.length + vb / b.length;
  assert(se2 > 0, 'The selected groups have no within-group variation.');
  const t = (ma - mb) / Math.sqrt(se2);
  const df = se2 ** 2 / ((va / a.length) ** 2 / (a.length - 1) + (vb / b.length) ** 2 / (b.length - 1));
  const p = regularizedBeta(df / (df + t * t), df / 2, .5);
  return { method: 'Welch two-sample t-test (two-sided)', valueColumn, groupColumn, groupA: String(groupA), groupB: String(groupB), nA: a.length, nB: b.length, meanA: ma, meanB: mb, difference: ma - mb, t, degreesFreedom: df, pValue: Math.max(0, Math.min(1, p)), note: 'Tests equality of population means without assuming equal variances. Statistical significance does not establish causation or practical importance.' };
}

export function datasetToCSV(dataset) {
  const quote = value => { const text = String(value ?? ''); return /[",\r\n\t;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; };
  return [dataset.columns, ...dataset.rows].map(row => row.map(quote).join(',')).join('\r\n');
}

export function buildResearchReport(dataset, analyses = []) {
  const profile = profileDataset(dataset);
  return { application: 'QuantCamp', stage: 'N · Data Science & Quantitative Research Studio', generatedAt: new Date().toISOString(), dataset: { name: dataset.name, fileName: dataset.fileName, source: dataset.source, rows: profile.rowCount, columns: profile.columnCount, columnNames: dataset.columns, cleaningLog: dataset.cleaningLog || [] }, profile, analyses, methodology: { missingValues: 'Handled only when the learner applies a cleaning strategy; no silent imputation.', regression: 'OLS with a chronological train/test split; coefficients are reported in original predictor units.', timeSeries: 'AR(1) one-step-ahead benchmark on a chronological holdout.', hypothesisTest: 'Welch two-sided two-sample t-test.', caveats: 'Analyses are descriptive and educational. They do not imply causality, guarantee forecast quality, or constitute investment advice.' } };
}
