// Stage O: dependency-free advanced econometrics and machine-learning methods.
// All predictive tools use chronological holdouts; diagnostics use training observations only.

const assert = (condition, message) => { if (!condition) throw new Error(message); };
const blank = value => value == null || String(value).trim() === '';
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const sumSquares = values => values.reduce((sum, value) => sum + value * value, 0);

function dataRows(dataset, target, predictors = []) {
  assert(dataset && Array.isArray(dataset.columns) && Array.isArray(dataset.rows), 'Choose an active dataset first.');
  const yIndex = dataset.columns.indexOf(target), xIndexes = predictors.map(name => dataset.columns.indexOf(name));
  assert(yIndex >= 0 && xIndexes.every(index => index >= 0), 'Choose columns that exist in the active dataset.');
  assert(!predictors.includes(target), 'The target cannot also be a predictor.');
  return dataset.rows.filter(row => [yIndex, ...xIndexes].every(index => !blank(row[index]) && Number.isFinite(Number(row[index]))))
    .map(row => ({ y: Number(row[yIndex]), x: xIndexes.map(index => Number(row[index])) }));
}
function metrics(actual, predicted) {
  const errors = actual.map((value, index) => value - predicted[index]);
  const avg = mean(actual), sse = sumSquares(errors), sst = actual.reduce((s, value) => s + (value - avg) ** 2, 0);
  return { n: actual.length, rmse: Math.sqrt(sse / actual.length), mae: errors.reduce((s, e) => s + Math.abs(e), 0) / actual.length, r2: sst > 0 ? 1 - sse / sst : null, bias: mean(errors) };
}
function zeros(rows, cols) { return Array.from({ length: rows }, () => Array(cols).fill(0)); }
function dot(a, b) { return a.reduce((s, value, index) => s + value * b[index], 0); }
function transpose(matrix) { return matrix[0].map((_, col) => matrix.map(row => row[col])); }
function multiply(a, b) {
  const bt = transpose(b);
  return a.map(row => bt.map(col => dot(row, col)));
}
function inverse(matrix) {
  const n = matrix.length, a = matrix.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    assert(Math.abs(a[pivot][col]) > 1e-11, 'The model matrix is singular or highly collinear. Remove redundant predictors.');
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const scale = a[col][col]; for (let j = 0; j < 2 * n; j++) a[col][j] /= scale;
    for (let row = 0; row < n; row++) if (row !== col) { const factor = a[row][col]; for (let j = 0; j < 2 * n; j++) a[row][j] -= factor * a[col][j]; }
  }
  return a.map(row => row.slice(n));
}
function solve(matrix, vector) { return multiply(inverse(matrix), vector.map(value => [value])).map(row => row[0]); }
function designFor(records) {
  const k = records[0].x.length;
  const means = Array.from({ length: k }, (_, j) => mean(records.map(record => record.x[j])));
  const scales = Array.from({ length: k }, (_, j) => {
    const variance = records.reduce((s, record) => s + (record.x[j] - means[j]) ** 2, 0) / Math.max(1, records.length - 1);
    return Math.sqrt(variance) || 1;
  });
  return { design: records.map(record => [1, ...record.x.map((value, j) => (value - means[j]) / scales[j])]), means, scales };
}
function rSquared(actual, predicted) {
  const avg = mean(actual), sse = sumSquares(actual.map((value, i) => value - predicted[i])), sst = sumSquares(actual.map(value => value - avg));
  return sst > 0 ? 1 - sse / sst : null;
}

// Lanczos log-gamma and regularized special functions for t/F/chi-square tails.
function logGamma(z) {
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  const shifted = z - 1; let x = 0.9999999999998099;
  coefficients.forEach((coefficient, index) => { x += coefficient / (shifted + index + 1); });
  const t = shifted + coefficients.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}
function betaFraction(a, b, x) {
  const maxIterations = 220, epsilon = 3e-14, tiny = 1e-300;
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < tiny) d = tiny; d = 1 / d;
  let h = d;
  for (let m = 1; m <= maxIterations; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d;
    const delta = d * c; h *= delta; if (Math.abs(delta - 1) < epsilon) break;
  }
  return h;
}
function regularizedBeta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log1p(-x));
  return x < (a + 1) / (a + b + 2) ? bt * betaFraction(a, b, x) / a : 1 - bt * betaFraction(b, a, 1 - x) / b;
}
function regularizedGammaQ(a, x) {
  if (x <= 0) return 1;
  const gln = logGamma(a), epsilon = 3e-14, tiny = 1e-300;
  if (x < a + 1) {
    let ap = a, sum = 1 / a, delta = sum;
    for (let n = 1; n <= 300; n++) { ap++; delta *= x / ap; sum += delta; if (Math.abs(delta) < Math.abs(sum) * epsilon) break; }
    const p = sum * Math.exp(-x + a * Math.log(x) - gln); return clamp(1 - p, 0, 1);
  }
  let b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
  for (let i = 1; i <= 300; i++) {
    const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < tiny) d = tiny; c = b + an / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d;
    const delta = d * c; h *= delta; if (Math.abs(delta - 1) < epsilon) break;
  }
  return clamp(Math.exp(-x + a * Math.log(x) - gln) * h, 0, 1);
}
function studentTwoSidedP(t, df) { const x = df / (df + t * t); return regularizedBeta(x, df / 2, 0.5); }
function studentTCritical95(df) {
  let low = 0, high = 20;
  for (let i = 0; i < 70; i++) { const mid = (low + high) / 2; if (studentTwoSidedP(mid, df) > 0.05) low = mid; else high = mid; }
  return (low + high) / 2;
}
function chiSquareP(statistic, df) { return regularizedGammaQ(df / 2, statistic / 2); }
function fTestP(statistic, df1, df2) { if (statistic <= 0) return 1; const x = df2 / (df2 + df1 * statistic); return regularizedBeta(x, df2 / 2, df1 / 2); }

function fitStandardized(records) {
  const n = records.length, p = records[0].x.length + 1;
  assert(n > p + 2, 'The training data must contain at least three more observations than the number of coefficients.');
  const { design, means, scales } = designFor(records), xt = transpose(design), xtx = multiply(xt, design), inv = inverse(xtx);
  const y = records.map(record => record.y), xty = xt.map(column => dot(column, y)), beta = solve(xtx, xty);
  const fitted = design.map(row => dot(row, beta)), residuals = y.map((value, index) => value - fitted[index]);
  const sse = sumSquares(residuals), df = n - p, sigma2 = sse / df;
  const classicCov = inv.map(row => row.map(value => value * sigma2));
  const meat = zeros(p, p);
  for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) for (let k = 0; k < p; k++) meat[j][k] += residuals[i] ** 2 * design[i][j] * design[i][k];
  const sandwich = multiply(multiply(inv, meat), inv), correction = n / df;
  const hc1Cov = sandwich.map(row => row.map(value => value * correction));
  const coef = beta.slice(1).map((value, index) => value / scales[index]);
  const intercept = beta[0] - coef.reduce((sum, value, index) => sum + value * means[index], 0);
  const classicSE = classicCov.map((row, index) => Math.sqrt(Math.max(0, row[index])));
  const robustSE = hc1Cov.map((row, index) => Math.sqrt(Math.max(0, row[index])));
  const interceptTransform = [1, ...means.map((value, index) => -value / scales[index])];
  const transformedVariance = covariance => dot(interceptTransform, multiply(covariance, interceptTransform.map(value => [value])).map(row => row[0]));
  const robustInterceptSE = Math.sqrt(Math.max(0, transformedVariance(hc1Cov)));
  const classicInterceptSE = Math.sqrt(Math.max(0, transformedVariance(classicCov)));
  const critical = studentTCritical95(df);
  const interceptT = intercept / (robustInterceptSE || Infinity);
  const coefficientRows = [{ name: 'Intercept', estimate: intercept, standardError: robustInterceptSE, classicStandardError: classicInterceptSE, t: interceptT, pValue: studentTwoSidedP(interceptT, df), lower95: intercept - critical * robustInterceptSE, upper95: intercept + critical * robustInterceptSE }];
  coef.forEach((estimate, index) => {
    const se = robustSE[index + 1] / scales[index], classic = classicSE[index + 1] / scales[index], t = estimate / (se || Infinity);
    coefficientRows.push({ name: `x${index + 1}`, estimate, standardError: se, classicStandardError: classic, t, pValue: studentTwoSidedP(t, df), lower95: estimate - critical * se, upper95: estimate + critical * se });
  });
  const avg = mean(y), total = sumSquares(y.map(value => value - avg)), r2 = total > 0 ? 1 - sse / total : null;
  return { n, p, means, scales, design, inv, beta, fitted, residuals, sse, df, sigma2, intercept, coefficients: coef, coefficientRows, r2, adjustedR2: r2 == null ? null : 1 - (1 - r2) * (n - 1) / df, aic: n * Math.log(Math.max(sse / n, 1e-300)) + 2 * p, bic: n * Math.log(Math.max(sse / n, 1e-300)) + Math.log(n) * p };
}

function calculateVIF(records) {
  const k = records[0].x.length;
  return records[0].x.map((_, targetIndex) => {
    if (k === 1) return 1;
    const y = records.map(record => record.x[targetIndex]);
    const auxiliary = records.map(record => ({ y: record.x[targetIndex], x: record.x.filter((_, index) => index !== targetIndex) }));
    try {
      const { design } = designFor(auxiliary), beta = solve(multiply(transpose(design), design), transpose(design).map(column => dot(column, y)));
      const fitted = design.map(row => dot(row, beta)), r2 = rSquared(y, fitted);
      return r2 == null || r2 >= 1 - 1e-10 ? Infinity : 1 / (1 - r2);
    } catch { return Infinity; }
  });
}
function diagnostics(fit, records) {
  const residuals = fit.residuals, n = residuals.length, centered = residuals.map(value => value - mean(residuals));
  const denominator = sumSquares(centered), differences = centered.slice(1).map((value, index) => value - centered[index]);
  const durbinWatson = denominator > 0 ? sumSquares(differences) / denominator : null;
  const m2 = centered.reduce((sum, value) => sum + value ** 2, 0) / n;
  const skew = m2 > 0 ? centered.reduce((sum, value) => sum + value ** 3, 0) / n / m2 ** 1.5 : null;
  const kurtosis = m2 > 0 ? centered.reduce((sum, value) => sum + value ** 4, 0) / n / m2 ** 2 : null;
  const jb = skew == null ? null : n / 6 * (skew ** 2 + (kurtosis - 3) ** 2 / 4);
  const squared = records.map((record, index) => ({ y: residuals[index] ** 2, x: record.x }));
  let bp = null;
  try {
    const { design } = designFor(squared), y = squared.map(item => item.y), beta = solve(multiply(transpose(design), design), transpose(design).map(column => dot(column, y)));
    const auxR2 = rSquared(y, design.map(row => dot(row, beta))), lm = Math.max(0, n * (auxR2 || 0)), df = records[0].x.length;
    bp = { statistic: lm, df, pValue: chiSquareP(lm, df), auxiliaryR2: auxR2 };
  } catch { bp = { statistic: null, df: records[0].x.length, pValue: null, auxiliaryR2: null, note: 'The auxiliary variance regression could not be estimated.' }; }
  return {
    vif: calculateVIF(records).map((value, index) => ({ predictorIndex: index, value })),
    durbinWatson,
    breuschPagan: bp,
    jarqueBera: { statistic: jb, pValue: jb == null ? null : Math.exp(-jb / 2), skewness: skew, kurtosis },
    warnings: [durbinWatson != null && (durbinWatson < 1.2 || durbinWatson > 2.8) ? 'Durbin–Watson is far from 2; inspect residual serial correlation.' : null,
      calculateVIF(records).some(value => value > 5) ? 'At least one VIF exceeds 5; inspect potential multicollinearity.' : null,
      bp?.pValue != null && bp.pValue < 0.05 ? 'Breusch–Pagan rejects constant variance at the 5% level; consider HC1 robust inference.' : null,
      jb != null && Math.exp(-jb / 2) < 0.05 ? 'Jarque–Bera rejects normal residuals at the 5% level.' : null].filter(Boolean)
  };
}

export function runOLSWithDiagnostics(dataset, { target, predictors, testRatio = 0.2 } = {}) {
  assert(Array.isArray(predictors) && predictors.length >= 1 && predictors.length <= 10, 'Choose between one and ten numeric predictors.');
  assert(new Set(predictors).size === predictors.length, 'Each predictor may be selected only once.');
  assert(testRatio >= 0.1 && testRatio <= 0.4, 'The test share must be between 10% and 40%.');
  const records = dataRows(dataset, target, predictors);
  assert(records.length >= 18, 'At least eighteen complete observations are required for advanced OLS diagnostics.');
  const split = Math.floor(records.length * (1 - testRatio)), train = records.slice(0, split), test = records.slice(split);
  const fit = fitStandardized(train), predict = record => fit.intercept + dot(fit.coefficients, record.x);
  const actual = test.map(record => record.y), predicted = test.map(predict), trainPredicted = train.map(predict);
  const diag = diagnostics(fit, train);
  return {
    method: 'OLS with HC1 diagnostics', target, predictors, observations: records.length, trainCount: train.length, testCount: test.length,
    split: 'Chronological: earliest rows train, latest rows test', intercept: fit.intercept,
    coefficients: Object.fromEntries(predictors.map((name, index) => [name, fit.coefficients[index]])),
    coefficientInference: fit.coefficientRows.map((row, index) => ({ ...row, name: index === 0 ? 'Intercept' : predictors[index - 1] })),
    train: metrics(train.map(record => record.y), trainPredicted), test: metrics(actual, predicted),
    fit: { r2: fit.r2, adjustedR2: fit.adjustedR2, aic: fit.aic, bic: fit.bic, residualStandardError: Math.sqrt(fit.sigma2), degreesFreedom: fit.df },
    diagnostics: { ...diag, vif: diag.vif.map(item => ({ predictor: predictors[item.predictorIndex], value: item.value })) },
    testPredictions: test.slice(0, 60).map((record, index) => ({ actual: record.y, predicted: predicted[index], index: split + index })),
    note: 'HC1 heteroscedasticity-consistent standard errors and confidence intervals use training data only. Breusch–Pagan and Jarque–Bera are diagnostic screens, not proofs of model validity; Durbin–Watson interpretation depends on row order.'
  };
}

export function forwardAICSelection(dataset, { target, candidates, testRatio = 0.2, maxPredictors = null } = {}) {
  assert(Array.isArray(candidates) && candidates.length >= 1 && candidates.length <= 10, 'Choose between one and ten candidate predictors.');
  assert(new Set(candidates).size === candidates.length && !candidates.includes(target), 'Candidate predictors must be unique and cannot include the target.');
  const maxSteps = maxPredictors == null ? Math.min(5, candidates.length) : maxPredictors;
  assert(Number.isInteger(maxSteps) && maxSteps >= 1 && maxSteps <= Math.min(8, candidates.length), 'Maximum predictors must be between one and eight and no greater than candidate count.');
  const records = dataRows(dataset, target, candidates);
  assert(records.length >= 20, 'At least twenty complete observations are required for forward selection.');
  const split = Math.floor(records.length * (1 - testRatio));
  assert(testRatio >= 0.1 && testRatio <= 0.4 && split > maxPredictors + 4, 'The chronological split leaves too few training observations.');
  const trainRaw = records.slice(0, split), testRaw = records.slice(split);
  const selected = [], remaining = [...candidates], trace = [];
  let currentAIC = Infinity;
  const fitSubset = names => {
    const idx = names.map(name => candidates.indexOf(name));
    return fitStandardized(trainRaw.map(record => ({ y: record.y, x: idx.map(index => record.x[index]) })));
  };
  for (let step = 0; step < maxSteps && remaining.length; step++) {
    let best = null;
    for (const candidate of remaining) {
      try {
        const trial = [...selected, candidate], fit = fitSubset(trial), candidateAIC = fit.aic;
        if (!best || candidateAIC < best.aic) best = { candidate, aic: candidateAIC, fit };
      } catch { /* Singular trial: do not add this candidate. */ }
    }
    if (!best || best.aic >= currentAIC - 1e-8) break;
    selected.push(best.candidate); remaining.splice(remaining.indexOf(best.candidate), 1); currentAIC = best.aic;
    trace.push({ step: step + 1, added: best.candidate, aic: best.aic, selected: [...selected] });
  }
  if (selected.length === 0) {
    const intercept = mean(trainRaw.map(record => record.y));
    const residualSSE = sumSquares(trainRaw.map(record => record.y - intercept)), n = trainRaw.length, p = 1;
    const holdout = metrics(testRaw.map(record => record.y), testRaw.map(() => intercept));
    return { method: 'Forward selection by AIC', target, candidates, selected: [], observations: records.length, trainCount: trainRaw.length, testCount: testRaw.length, aic: n * Math.log(Math.max(residualSSE / n, 1e-300)) + 2 * p, bic: n * Math.log(Math.max(residualSSE / n, 1e-300)) + Math.log(n) * p, holdout, trace: [], interceptOnly: true, note: 'No candidate predictor reduced training-sample AIC, so the selected model contains only an intercept. The final chronological holdout was not used for selection.' };
  }
  const fit = fitSubset(selected), selectedIndexes = selected.map(name => candidates.indexOf(name));
  const predict = record => fit.intercept + dot(fit.coefficients, selectedIndexes.map(index => record.x[index]));
  const holdout = metrics(testRaw.map(record => record.y), testRaw.map(predict));
  return { method: 'Forward selection by AIC', target, candidates, selected, observations: records.length, trainCount: trainRaw.length, testCount: testRaw.length, aic: fit.aic, bic: fit.bic, holdout, trace, note: 'Greedy forward selection minimizes training-sample AIC on the chronological training prefix. The final holdout is not used to choose predictors; this is not cross-validation.' };
}

// CART regression tree helpers shared by random forest and gradient boosting.
function seededRandom(seed) {
  let state = (Number(seed) >>> 0) || 0x9e3779b9;
  return () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 4294967296; };
}
function shuffledSubset(length, count, random) {
  const indexes = Array.from({ length }, (_, index) => index);
  for (let i = indexes.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [indexes[i], indexes[j]] = [indexes[j], indexes[i]]; }
  return indexes.slice(0, count);
}
function buildTree(x, y, { maxDepth = 4, minLeaf = 4, mtry = x[0].length, random = Math.random, maxThresholds = 80 } = {}) {
  const importance = Array(x[0].length).fill(0);
  function make(indices, depth) {
    const values = indices.map(index => y[index]), prediction = mean(values), parentSSE = sumSquares(values.map(value => value - prediction));
    const leaf = { value: prediction };
    if (depth >= maxDepth || indices.length < minLeaf * 2 || parentSSE < 1e-12) return leaf;
    const features = shuffledSubset(x[0].length, Math.min(mtry, x[0].length), random);
    let best = null;
    for (const feature of features) {
      const ordered = indices.map(index => ({ value: x[index][feature], y: y[index], index })).sort((a, b) => a.value - b.value);
      const prefix = Array(ordered.length + 1).fill(0), prefixSq = Array(ordered.length + 1).fill(0);
      for (let i = 0; i < ordered.length; i++) { prefix[i + 1] = prefix[i] + ordered[i].y; prefixSq[i + 1] = prefixSq[i] + ordered[i].y ** 2; }
      let validSplits = [];
      for (let i = minLeaf; i <= ordered.length - minLeaf; i++) if (ordered[i - 1].value < ordered[i].value) validSplits.push(i);
      if (validSplits.length > maxThresholds) validSplits = validSplits.filter((_, index) => index % Math.ceil(validSplits.length / maxThresholds) === 0);
      for (const leftCount of validSplits) {
        const rightCount = ordered.length - leftCount, leftSum = prefix[leftCount], rightSum = prefix[ordered.length] - leftSum;
        const leftSSE = prefixSq[leftCount] - leftSum ** 2 / leftCount;
        const rightSSE = (prefixSq[ordered.length] - prefixSq[leftCount]) - rightSum ** 2 / rightCount;
        const gain = parentSSE - leftSSE - rightSSE;
        if (!best || gain > best.gain) best = { feature, threshold: (ordered[leftCount - 1].value + ordered[leftCount].value) / 2, gain };
      }
    }
    if (!best || best.gain <= 1e-10) return leaf;
    const left = indices.filter(index => x[index][best.feature] <= best.threshold), right = indices.filter(index => x[index][best.feature] > best.threshold);
    if (left.length < minLeaf || right.length < minLeaf) return leaf;
    importance[best.feature] += best.gain;
    return { feature: best.feature, threshold: best.threshold, left: make(left, depth + 1), right: make(right, depth + 1), value: prediction };
  }
  const tree = make(Array.from({ length: x.length }, (_, index) => index), 0);
  return { tree, importance };
}
function predictTree(tree, row) {
  let node = tree;
  while (node.feature != null) node = row[node.feature] <= node.threshold ? node.left : node.right;
  return node.value;
}
function prepareML(dataset, { target, predictors, testRatio }) {
  assert(Array.isArray(predictors) && predictors.length >= 1 && predictors.length <= 8, 'Choose between one and eight numeric predictors.');
  assert(new Set(predictors).size === predictors.length, 'Each predictor may be selected only once.');
  assert(testRatio >= 0.1 && testRatio <= 0.4, 'The test share must be between 10% and 40%.');
  const records = dataRows(dataset, target, predictors);
  assert(records.length >= 24, 'At least twenty-four complete observations are required for tree-based regression.');
  assert(records.length <= 2_000, 'Tree-based models are limited to 2,000 complete observations in this browser workspace.');
  const split = Math.floor(records.length * (1 - testRatio));
  assert(split >= 18 && records.length - split >= 4, 'The selected split leaves too few observations for model training or testing.');
  const train = records.slice(0, split), test = records.slice(split);
  const means = predictors.map((_, j) => mean(train.map(record => record.x[j])));
  const scales = predictors.map((_, j) => Math.sqrt(train.reduce((s, record) => s + (record.x[j] - means[j]) ** 2, 0) / Math.max(1, train.length - 1)) || 1);
  const xTrain = train.map(record => record.x.map((value, j) => (value - means[j]) / scales[j]));
  const xTest = test.map(record => record.x.map((value, j) => (value - means[j]) / scales[j]));
  return { records, train, test, xTrain, xTest, yTrain: train.map(record => record.y), yTest: test.map(record => record.y), means, scales };
}
function importanceRows(predictors, values) {
  const total = values.reduce((sum, value) => sum + value, 0);
  return predictors.map((predictor, index) => ({ predictor, raw: values[index], share: total > 0 ? values[index] / total : 0 })).sort((a, b) => b.raw - a.raw);
}

export function runRandomForestRegression(dataset, { target, predictors, trees = 40, maxDepth = 5, minLeaf = 4, testRatio = 0.2, seed = 42 } = {}) {
  assert(Number.isInteger(trees) && trees >= 10 && trees <= 100, 'Choose between ten and one hundred trees.');
  assert(Number.isInteger(maxDepth) && maxDepth >= 2 && maxDepth <= 7, 'Tree depth must be between two and seven.');
  assert(Number.isInteger(minLeaf) && minLeaf >= 2 && minLeaf <= 20, 'Minimum leaf size must be between two and twenty.');
  const data = prepareML(dataset, { target, predictors, testRatio }), random = seededRandom(seed), mtry = Math.max(1, Math.floor(Math.sqrt(predictors.length)));
  const ensemble = [], importance = Array(predictors.length).fill(0);
  for (let b = 0; b < trees; b++) {
    const bx = [], by = [];
    for (let i = 0; i < data.xTrain.length; i++) { const index = Math.floor(random() * data.xTrain.length); bx.push(data.xTrain[index]); by.push(data.yTrain[index]); }
    const fitted = buildTree(bx, by, { maxDepth, minLeaf, mtry, random }); ensemble.push(fitted.tree);
    fitted.importance.forEach((value, index) => { importance[index] += value; });
  }
  const predict = row => ensemble.reduce((sum, tree) => sum + predictTree(tree, row), 0) / ensemble.length;
  const predicted = data.xTest.map(predict);
  return { method: 'Random forest regression', target, predictors, observations: data.records.length, trainCount: data.train.length, testCount: data.test.length, trees, maxDepth, minLeaf, seed: Number(seed) >>> 0, test: metrics(data.yTest, predicted), featureImportance: importanceRows(predictors, importance), predictions: data.test.slice(0, 60).map((record, index) => ({ actual: record.y, predicted: predicted[index], index: data.train.length + index })), split: 'Chronological holdout; bootstrap samples drawn only from the training prefix', note: 'Bagged CART regression trees use bootstrap samples and a random subset of predictors at each split. Feature importance is summed impurity reduction, not a causal measure. This is an educational baseline without nested cross-validation.' };
}

export function runGradientBoostingRegression(dataset, { target, predictors, estimators = 40, learningRate = 0.08, maxDepth = 2, minLeaf = 4, testRatio = 0.2 } = {}) {
  assert(Number.isInteger(estimators) && estimators >= 10 && estimators <= 100, 'Choose between ten and one hundred boosting stages.');
  assert(Number.isFinite(learningRate) && learningRate >= 0.01 && learningRate <= 0.3, 'Learning rate must be between 0.01 and 0.30.');
  assert(Number.isInteger(maxDepth) && maxDepth >= 1 && maxDepth <= 4, 'Boosting tree depth must be between one and four.');
  assert(Number.isInteger(minLeaf) && minLeaf >= 2 && minLeaf <= 20, 'Minimum leaf size must be between two and twenty.');
  const data = prepareML(dataset, { target, predictors, testRatio });
  let base = mean(data.yTrain), current = Array(data.yTrain.length).fill(base), testPredictions = Array(data.yTest.length).fill(base);
  const trees = [], importance = Array(predictors.length).fill(0);
  const random = seededRandom(2025);
  for (let stage = 0; stage < estimators; stage++) {
    const residuals = data.yTrain.map((value, index) => value - current[index]);
    const fitted = buildTree(data.xTrain, residuals, { maxDepth, minLeaf, mtry: predictors.length, random });
    trees.push(fitted.tree); fitted.importance.forEach((value, index) => { importance[index] += value; });
    current = current.map((value, index) => value + learningRate * predictTree(fitted.tree, data.xTrain[index]));
    testPredictions = testPredictions.map((value, index) => value + learningRate * predictTree(fitted.tree, data.xTest[index]));
  }
  return { method: 'Gradient boosting regression', target, predictors, observations: data.records.length, trainCount: data.train.length, testCount: data.test.length, estimators, learningRate, maxDepth, minLeaf, test: metrics(data.yTest, testPredictions), featureImportance: importanceRows(predictors, importance), predictions: data.test.slice(0, 60).map((record, index) => ({ actual: record.y, predicted: testPredictions[index], index: data.train.length + index })), split: 'Chronological holdout; each shallow tree is fitted to training residuals only', note: 'Squared-error gradient boosting with shallow CART regression trees. No early stopping, automatic tuning, or cross-validation is performed. Importance is split-gain based and does not imply causality.' };
}

export function runExponentialSmoothing(dataset, { series, method = 'holt', alpha = 0.3, beta = 0.1, testRatio = 0.2, horizon = 5 } = {}) {
  assert(['ses', 'holt'].includes(method), 'Choose simple or Holt linear exponential smoothing.');
  assert(Number.isFinite(alpha) && alpha > 0 && alpha <= 1, 'Alpha must be greater than zero and at most one.');
  assert(Number.isFinite(beta) && beta > 0 && beta <= 1, 'Beta must be greater than zero and at most one.');
  assert(Number.isInteger(horizon) && horizon >= 1 && horizon <= 20, 'Forecast horizon must be between one and twenty observations.');
  assert(testRatio >= 0.1 && testRatio <= 0.4, 'The test share must be between 10% and 40%.');
  const index = dataset.columns.indexOf(series); assert(index >= 0, 'Choose a series column from the active dataset.');
  const values = dataset.rows.map(row => row[index]).map(value => blank(value) ? NaN : Number(value));
  assert(values.length >= 24 && values.every(Number.isFinite), 'The series needs at least twenty-four equally spaced, complete numeric observations.');
  const split = Math.floor(values.length * (1 - testRatio));
  assert(split >= 12 && values.length - split >= 4, 'The selected chronological split leaves too few observations.');
  let level = values[0], trend = method === 'holt' ? values[1] - values[0] : 0;
  const predictions = [];
  for (let t = 1; t < split; t++) {
    const forecast = method === 'holt' ? level + trend : level;
    const previousLevel = level;
    level = alpha * values[t] + (1 - alpha) * forecast;
    if (method === 'holt') trend = beta * (level - previousLevel) + (1 - beta) * trend;
  }
  for (let t = split; t < values.length; t++) {
    const forecast = method === 'holt' ? level + trend : level;
    predictions.push(forecast);
    const previousLevel = level;
    level = alpha * values[t] + (1 - alpha) * forecast;
    if (method === 'holt') trend = beta * (level - previousLevel) + (1 - beta) * trend;
  }
  const futureForecasts = Array.from({ length: horizon }, (_, index) => method === 'holt' ? level + (index + 1) * trend : level);
  return { method: method === 'holt' ? 'Holt linear exponential smoothing' : 'Simple exponential smoothing', series, alpha, beta: method === 'holt' ? beta : null, observations: values.length, trainCount: split, testCount: values.length - split, test: metrics(values.slice(split), predictions), predictions: predictions.slice(0, 60).map((predicted, index) => ({ actual: values[split + index], predicted, index: split + index })), futureForecasts, level, trend: method === 'holt' ? trend : null, horizon, split: 'Chronological: earliest observations train, latest observations test', note: 'One-step-ahead holdout forecasts update the smoothing state using each observed holdout value. Forecast intervals and automatic parameter optimization are not included; Holt is additive-trend, non-seasonal smoothing.' };
}

export function oneWayANOVA(dataset, { valueColumn, groupColumn } = {}) {
  const yIndex = dataset.columns.indexOf(valueColumn), groupIndex = dataset.columns.indexOf(groupColumn);
  assert(yIndex >= 0 && groupIndex >= 0 && yIndex !== groupIndex, 'Choose different numeric outcome and grouping columns.');
  const groups = new Map();
  dataset.rows.forEach(row => {
    const label = String(row[groupIndex] ?? '').trim(), raw = row[yIndex];
    if (!label || blank(raw) || !Number.isFinite(Number(raw))) return;
    if (!groups.has(label)) groups.set(label, []); groups.get(label).push(Number(raw));
  });
  const entries = [...groups.entries()].filter(([, values]) => values.length >= 2);
  assert(entries.length >= 2 && entries.length <= 20, 'One-way ANOVA needs between two and twenty groups with at least two observations each.');
  const all = entries.flatMap(([, values]) => values), grand = mean(all), ssBetween = entries.reduce((sum, [, values]) => sum + values.length * (mean(values) - grand) ** 2, 0), ssWithin = entries.reduce((sum, [, values]) => sum + sumSquares(values.map(value => value - mean(values))), 0);
  const dfBetween = entries.length - 1, dfWithin = all.length - entries.length;
  assert(ssWithin > 0 && dfWithin > 0, 'ANOVA requires positive within-group variation.');
  const msBetween = ssBetween / dfBetween, msWithin = ssWithin / dfWithin, statistic = msBetween / msWithin, etaSquared = ssBetween / (ssBetween + ssWithin);
  return { method: 'One-way ANOVA', valueColumn, groupColumn, groups: entries.map(([name, values]) => ({ name, n: values.length, mean: mean(values), sd: Math.sqrt(sumSquares(values.map(value => value - mean(values))) / (values.length - 1)) })), observations: all.length, ssBetween, ssWithin, dfBetween, dfWithin, msBetween, msWithin, fStatistic: statistic, pValue: fTestP(statistic, dfBetween, dfWithin), etaSquared, note: 'Classical one-way ANOVA assumes independent observations, approximately normal within-group errors, and common within-group variance. It identifies whether at least one mean differs, not which pairs differ.' };
}

export function chiSquareIndependence(dataset, { rowColumn, columnColumn } = {}) {
  const rowIndex = dataset.columns.indexOf(rowColumn), columnIndex = dataset.columns.indexOf(columnColumn);
  assert(rowIndex >= 0 && columnIndex >= 0 && rowIndex !== columnIndex, 'Choose two different categorical columns.');
  const rowLevels = [...new Set(dataset.rows.map(row => String(row[rowIndex] ?? '').trim()).filter(Boolean))].slice(0, 30);
  const columnLevels = [...new Set(dataset.rows.map(row => String(row[columnIndex] ?? '').trim()).filter(Boolean))].slice(0, 30);
  assert(rowLevels.length >= 2 && columnLevels.length >= 2 && rowLevels.length <= 20 && columnLevels.length <= 20, 'The test requires two categorical columns with two to twenty levels each.');
  const counts = rowLevels.map(() => columnLevels.map(() => 0)); let observations = 0;
  dataset.rows.forEach(row => { const r = rowLevels.indexOf(String(row[rowIndex] ?? '').trim()), c = columnLevels.indexOf(String(row[columnIndex] ?? '').trim()); if (r >= 0 && c >= 0) { counts[r][c]++; observations++; } });
  const rowTotals = counts.map(row => row.reduce((sum, value) => sum + value, 0)), columnTotals = columnLevels.map((_, j) => counts.reduce((sum, row) => sum + row[j], 0));
  const activeRows = rowLevels.map((_, i) => i).filter(i => rowTotals[i] > 0), activeColumns = columnLevels.map((_, j) => j).filter(j => columnTotals[j] > 0);
  assert(activeRows.length >= 2 && activeColumns.length >= 2, 'At least two non-empty levels are required in each categorical variable.');
  let statistic = 0, minExpected = Infinity, cellsBelowFive = 0;
  for (const i of activeRows) for (const j of activeColumns) { const expected = rowTotals[i] * columnTotals[j] / observations; minExpected = Math.min(minExpected, expected); if (expected < 5) cellsBelowFive++; statistic += (counts[i][j] - expected) ** 2 / expected; }
  const df = (activeRows.length - 1) * (activeColumns.length - 1), pValue = chiSquareP(statistic, df);
  return { method: 'Chi-square test of independence', rowColumn, columnColumn, rowLevels, columnLevels, counts, observations, df, statistic, pValue, minExpected, cellsBelowFive, cramersV: Math.sqrt(statistic / (observations * Math.min(activeRows.length - 1, activeColumns.length - 1))), warning: cellsBelowFive > 0 ? `${cellsBelowFive} expected cell counts are below 5; the chi-square approximation may be unreliable.` : null, note: 'Pearson chi-square test of independence for a contingency table. It assumes independent observations and sufficiently large expected counts; sparse tables may require exact or Monte Carlo methods.' };
}

export function buildStageOReport(baseReport, analyses = []) {
  const stageO = analyses.filter(item => /HC1|Forward selection|Random forest|Gradient boosting|exponential smoothing|ANOVA|Chi-square/i.test(item.method || ''));
  return {
    ...baseReport,
    stage: 'O · Advanced Econometrics & Machine Learning Laboratory',
    generatedAt: new Date().toISOString(),
    stageO: {
      analysisCount: stageO.length,
      analyses: stageO,
      methods: {
        regression: 'OLS coefficient inference uses HC1 heteroscedasticity-consistent covariance estimates; diagnostics are calculated on the chronological training prefix.',
        selection: 'Greedy forward AIC selection is performed on training observations only; holdout observations are reserved for final evaluation.',
        machineLearning: 'Random forest uses bootstrap CART trees; gradient boosting uses squared-error residual trees. Both evaluate on a chronological holdout.',
        forecasting: 'Simple and Holt linear exponential smoothing use one-step-ahead chronological holdout forecasts. No seasonality is modeled.',
        inference: 'One-way ANOVA assumes independent observations, approximate within-group normality, and common variance. Pearson chi-square assumes independent observations and adequate expected cell counts.'
      },
      limitations: [
        'These are educational implementations and do not include cross-validation, nested model tuning, or production-grade numerical libraries.',
        'HC1 standard errors do not correct arbitrary serial dependence or clustering.',
        'Forward AIC is greedy rather than exhaustive and is not a substitute for a pre-specified research design.',
        'Tree feature importance is split-gain based and is not causal or free of predictor-cardinality bias.',
        'Exponential smoothing does not include seasonality, prediction intervals, or automated parameter optimization.',
        'ANOVA and chi-square nominal p-values rely on their stated sampling and distributional assumptions.'
      ]
    }
  };
}
