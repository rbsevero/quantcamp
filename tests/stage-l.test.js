import test from 'node:test';
import assert from 'node:assert/strict';

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

// The application store is browser-backed. A small storage adapter keeps these
// module-level imports deterministic under Node's built-in test runner.
globalThis.localStorage = new MemoryStorage();
const {
  evaluateExpression, sampleFunction, normalDensity, sampleNormalDensity,
  blackScholesPrice, compoundFutureValue, analyzeMatrix2x2,
  createPlotSvg, formatMathNumber, validateLatexSource, numericalDerivatives
} = await import('../src/core/math-workspace.js');
const { mathWorkspacePage } = await import('../src/pages/math-workspace.js');

test('expression parser evaluates arithmetic, precedence, powers, and unary operators', () => {
  assert.equal(evaluateExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateExpression('(2 + 3) * 4'), 20);
  assert.equal(evaluateExpression('2^3^2'), 512);
  assert.equal(evaluateExpression('-2^2'), -4);
  assert.equal(evaluateExpression('(-2)^2'), 4);
});

test('expression parser supports constants, functions, and graph variable x', () => {
  assert.equal(evaluateExpression('sqrt(25) + ln(e)'), 6);
  assert.ok(Math.abs(evaluateExpression('sin(pi/2)') - 1) < 1e-12);
  assert.equal(evaluateExpression('max(2, 7, 4) + min(1, 3)'), 8);
  assert.equal(evaluateExpression('x^2 + 2*x', { x: 3 }), 15);
});

test('expression parser rejects invalid characters, unknown identifiers, division by zero, and non-finite output', () => {
  assert.throws(() => evaluateExpression('window.alert(1)'), /Unsupported character/);
  assert.throws(() => evaluateExpression('unknown + 2'), /Unknown variable/);
  assert.throws(() => evaluateExpression('1 / (2-2)'), /Division by zero/);
  assert.throws(() => evaluateExpression('sqrt(-1)'), /numerical range/);
  assert.throws(() => evaluateExpression('2^999'), /numerical range/);
  assert.throws(() => evaluateExpression('1'.repeat(181)), /too long/);
});

test('sampled function graph validates range and keeps discontinuities as gaps', () => {
  const plot = sampleFunction('1/x', { min: -2, max: 2, points: 121 });
  assert.equal(plot.samples.length, 121);
  assert.ok(plot.samples.some(point => point.y === null));
  assert.equal(plot.validPoints, 120);
  assert.throws(() => sampleFunction('sin(x)', { min: 2, max: 2 }), /smaller/);
  assert.throws(() => sampleFunction('unknown(x)', { min: -1, max: 1 }), /Not enough valid points/);
});

test('central finite differences estimate first and second derivatives with a bounded step size', () => {
  const result = numericalDerivatives('x^3 - 2*x', 2, 0.001);
  assert.ok(Math.abs(result.value - 4) < 1e-12);
  assert.ok(Math.abs(result.firstDerivative - 10.000001) < 1e-4);
  assert.ok(Math.abs(result.secondDerivative - 12) < 1e-4);
  assert.throws(() => numericalDerivatives('x^2', 1, 0), /step size/);
  assert.throws(() => numericalDerivatives('x^2', 1, 2), /step size/);
});

test('normal density has the expected standard-normal peak and integrates approximately to one', () => {
  assert.ok(Math.abs(normalDensity(0, 0, 1) - 1 / Math.sqrt(2 * Math.PI)) < 1e-12);
  const plot = sampleNormalDensity({ mean: 2, standardDeviation: 3, points: 401 });
  assert.equal(plot.min, -10);
  assert.equal(plot.max, 14);
  const area = plot.samples.slice(1).reduce((sum, point, index) => {
    const previous = plot.samples[index];
    return sum + (point.x - previous.x) * (point.y + previous.y) / 2;
  }, 0);
  assert.ok(Math.abs(area - 1) < 1e-4);
  assert.throws(() => sampleNormalDensity({ mean: 0, standardDeviation: 0 }), /positive/);
});

test('Black–Scholes call and put prices match benchmark and put-call parity', () => {
  const inputs = { spot: 100, strike: 100, rate: 0.05, volatility: 0.2, time: 1, dividend: 0 };
  const call = blackScholesPrice({ ...inputs, option: 'call' });
  const put = blackScholesPrice({ ...inputs, option: 'put' });
  assert.ok(Math.abs(call.price - 10.4506) < 0.002);
  assert.ok(Math.abs(put.price - 5.5735) < 0.002);
  assert.ok(Math.abs((call.price - put.price) - (100 - 100 * Math.exp(-0.05))) < 0.002);
  assert.ok(call.delta > 0 && call.delta < 1);
  assert.ok(call.vega > 0);
  assert.throws(() => blackScholesPrice({ ...inputs, volatility: 0 }), /positive/);
});

test('compound growth calculator handles periodic compounding and rejects invalid assumptions', () => {
  const value = compoundFutureValue({ presentValue: 10000, annualRate: 0.06, years: 5, compoundsPerYear: 12 });
  assert.ok(Math.abs(value - 13488.5) < 0.2);
  assert.equal(compoundFutureValue({ presentValue: 500, annualRate: 0, years: 3, compoundsPerYear: 4 }), 500);
  assert.throws(() => compoundFutureValue({ presentValue: 10, annualRate: -5, years: 1, compoundsPerYear: 1 }), /valid annual rate/);
});

test('2 by 2 matrix explorer returns determinant and inverse or detects singularity', () => {
  const result = analyzeMatrix2x2([2, 1, 5, 3]);
  assert.equal(result.determinant, 1);
  assert.deepEqual(result.inverse, [[3, -1], [-5, 2]]);
  const singular = analyzeMatrix2x2([1, 2, 2, 4]);
  assert.equal(singular.determinant, 0);
  assert.equal(singular.inverse, null);
  assert.equal(singular.singular, true);
  assert.throws(() => analyzeMatrix2x2([1, 2, 3, 'x']), /finite numbers/);
});

test('SVG plot output is accessible and contains finite coordinates', () => {
  const svg = createPlotSvg(sampleFunction('x^2', { min: -2, max: 2, points: 21 }), { title: 'Parabola' });
  assert.match(svg, /<svg/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="Parabola"/);
  assert.match(svg, /<polyline/);
  assert.doesNotMatch(svg, /NaN|Infinity/);
  assert.equal(formatMathNumber(0), '0');
});

test('LaTeX editor accepts common math commands and rejects unsafe commands or malformed braces', () => {
  assert.equal(validateLatexSource('\\frac{a}{b} + \\sqrt{x}').valid, true);
  assert.equal(validateLatexSource('\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}').valid, true);
  assert.match(validateLatexSource('\\href{javascript:alert(1)}{click}').message, /not supported/);
  assert.match(validateLatexSource('<img src=x>').message, /HTML tags/);
  assert.match(validateLatexSource('\\frac{a}{b').message, /unmatched/);
  assert.match(validateLatexSource('x'.repeat(1001)).message, /1,000/);
});

test('math workspace page exposes equation, calculator, plotting, probability, finance, and matrix tools', () => {
  const page = mathWorkspacePage({ mathWorkspaceHistory: [] });
  for (const term of ['Write and render LaTeX', 'Expression calculator', 'Numerical derivative lab', 'Graph a function', 'Normal distribution explorer', 'Compound growth calculator', 'Black–Scholes option pricing', '2 × 2 matrix explorer']) {
    assert.ok(page.includes(term), `missing workspace feature: ${term}`);
  }
  assert.match(page, /data-action="math-render-equation"/);
  assert.match(page, /data-action="math-black-scholes"/);
  assert.match(page, /data-action="math-matrix-analyze"/);
  assert.match(page, /\\\[/);
});

test('existing lesson formula fields are emitted as display math without replacing their authored notation', async () => {
  const { courseCatalog } = await import('../src/data/curriculum.js');
  const { lessonPage } = await import('../src/pages/course.js');
  const course = courseCatalog.find(item => item.id === 'options');
  const lesson = course?.lessons.find(item => item.id === 'option-contracts-payoffs');
  assert.ok(course && lesson);
  const html = lessonPage(course.id, lesson.id);
  assert.match(html, /lesson-formula-math" data-math-render>\\\[/);
  assert.match(html, /Call payoff = max\(S_T/);
  assert.match(html, /\\qquad Put payoff/);
});

test('Math workspace navigation is part of the existing application shell', async () => {
  const { renderShell } = await import('../src/components/layout.js');
  const shell = renderShell('<p>Math tools</p>', 'mathlab');
  assert.match(shell, /href="#\/mathlab"/);
  assert.match(shell, /Math workspace/);
});

test('Stage L store migration initializes math history and preserves existing learner records', async () => {
  const storage = new MemoryStorage({
    'quantcamp.phase1.v1': JSON.stringify({
      completedLessons: ['mathematical-foundations:limits-and-continuity'],
      gamification: { totalXP: 275, achievements: ['first-lesson'], hearts: 4 },
      profile: { name: 'Learner', theme: 'dark' }
    })
  });
  globalThis.localStorage = storage;
  const { store } = await import(`../src/core/store.js?stage-l=${Date.now()}`);
  assert.deepEqual(store.get().mathWorkspaceHistory, []);
  assert.equal(store.get().gamification.totalXP, 275);
  assert.deepEqual(store.get().gamification.achievements, ['first-lesson']);
  assert.deepEqual(store.get().completedLessons, ['mathematical-foundations:limits-and-continuity']);
  assert.equal(store.recordMathWorkspaceCalculation({ kind: 'expression', label: 'Test calculation', expression: '2 + 2', result: '4' }), true);
  assert.equal(store.get().mathWorkspaceHistory.length, 1);
  const saved = JSON.parse(storage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.mathWorkspaceHistory[0].result, '4');
  store.clearMathWorkspaceHistory();
  assert.equal(store.get().mathWorkspaceHistory.length, 0);
  assert.equal(store.get().gamification.totalXP, 275);
});

test('Stage L history is bounded and rejects empty results', async () => {
  const storage = new MemoryStorage();
  globalThis.localStorage = storage;
  const { store } = await import(`../src/core/store.js?stage-l-bound=${Date.now()}`);
  assert.equal(store.recordMathWorkspaceCalculation({ kind: 'expression', result: '' }), false);
  for (let index = 0; index < 45; index++) store.recordMathWorkspaceCalculation({ kind: 'test', result: String(index) });
  assert.equal(store.get().mathWorkspaceHistory.length, 40);
  assert.equal(store.get().mathWorkspaceHistory[0].result, '5');
  assert.equal(store.get().mathWorkspaceHistory.at(-1).result, '44');
});
