/**
 * QuantCamp mathematical workspace primitives.
 * This parser intentionally supports a bounded mathematical grammar; it never
 * evaluates learner input as JavaScript and does not use eval/Function.
 */

const FUNCTIONS = Object.freeze({
  abs: Math.abs,
  acos: Math.acos,
  asin: Math.asin,
  atan: Math.atan,
  ceil: Math.ceil,
  cos: Math.cos,
  exp: Math.exp,
  floor: Math.floor,
  ln: Math.log,
  log: Math.log10,
  max: Math.max,
  min: Math.min,
  round: Math.round,
  sin: Math.sin,
  sqrt: Math.sqrt,
  tan: Math.tan,
  pow: Math.pow
});

const CONSTANTS = Object.freeze({ pi: Math.PI, e: Math.E, tau: Math.PI * 2 });
const MAX_EXPRESSION_LENGTH = 180;
const MAX_TOKENS = 100;
const MAX_ABS_RESULT = 1e100;

const SAFE_TEX_COMMANDS = new Set([
  'frac','sqrt','mathrm','text','mathbb','mathbf','operatorname','ln','log','exp','sin','cos','tan',
  'sum','int','prod','lim','infty','alpha','beta','gamma','delta','sigma','mu','theta','pi','partial',
  'nabla','cdot','times','leq','geq','neq','approx','rightarrow','leftarrow','begin','end','matrix',
  'bmatrix','pmatrix','aligned','cases','overline','hat','bar','mathcal','left','right','displaystyle',
  'tfrac','dfrac','pm','mp','in','notin','infty','ell','rho','lambda','phi','psi','omega','epsilon',
  'varepsilon','varphi','kappa','tau','zeta','eta','xi','Delta','Gamma','Lambda','Omega','Phi','Psi','Sigma','Theta'
]);

export function validateLatexSource(source) {
  const value = String(source ?? '').trim();
  if (!value) return { valid: false, message: 'Enter an equation to preview.' };
  if (value.length > 1000) return { valid: false, message: 'Equation source is limited to 1,000 characters.' };
  if (/[<>]/.test(value)) return { valid: false, message: 'HTML tags and angle brackets are not accepted in the equation editor.' };
  const commands = [...value.replace(/\\\\/g, '').matchAll(/\\([A-Za-z]+)/g)].map(match => match[1]);
  const unsupported = commands.find(command => !SAFE_TEX_COMMANDS.has(command));
  if (unsupported) return { valid: false, message: `The command \\${unsupported} is not supported in this safe equation editor.` };
  let depth = 0;
  for (const character of value) {
    if (character === '{') depth++;
    if (character === '}') depth--;
    if (depth < 0) return { valid: false, message: 'The equation has an unmatched closing brace.' };
  }
  if (depth !== 0) return { valid: false, message: 'The equation has unmatched braces.' };
  return { valid: true, source: value };
}

function tokenize(source) {
  const input = String(source ?? '').trim();
  if (!input) throw new Error('Enter a mathematical expression.');
  if (input.length > MAX_EXPRESSION_LENGTH) throw new Error(`Expression is too long (maximum ${MAX_EXPRESSION_LENGTH} characters).`);
  const tokens = [];
  let index = 0;
  while (index < input.length) {
    const rest = input.slice(index);
    const whitespace = rest.match(/^\s+/);
    if (whitespace) { index += whitespace[0].length; continue; }
    const number = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
      tokens.push({ type: 'number', value: Number(number[0]) });
      index += number[0].length;
    } else {
      const identifier = rest.match(/^[A-Za-z][A-Za-z0-9]*/);
      if (identifier) {
        tokens.push({ type: 'identifier', value: identifier[0].toLowerCase() });
        index += identifier[0].length;
      } else if ('+-*/^(),'.includes(input[index])) {
        tokens.push({ type: input[index], value: input[index] });
        index++;
      } else {
        throw new Error(`Unsupported character “${input[index]}”. Use numbers, x, operators, parentheses, and supported functions.`);
      }
    }
    if (tokens.length > MAX_TOKENS) throw new Error(`Expression contains too many parts (maximum ${MAX_TOKENS}).`);
  }
  tokens.push({ type: 'eof', value: '' });
  return tokens;
}

class ExpressionParser {
  constructor(tokens, variables) { this.tokens = tokens; this.index = 0; this.variables = variables; }
  peek() { return this.tokens[this.index]; }
  take(type) {
    const token = this.peek();
    if (token.type !== type) throw new Error(`Expected “${type}” but found “${token.value || 'end of expression'}”.`);
    this.index++;
    return token;
  }
  parse() {
    const value = this.expression(0);
    this.take('eof');
    return value;
  }
  expression(minBindingPower) {
    let left = this.prefix();
    while (true) {
      const token = this.peek();
      let leftPower; let rightPower;
      if (token.type === '+' || token.type === '-') [leftPower, rightPower] = [10, 11];
      else if (token.type === '*' || token.type === '/') [leftPower, rightPower] = [20, 21];
      else if (token.type === '^') [leftPower, rightPower] = [30, 30];
      else break;
      if (leftPower < minBindingPower) break;
      this.index++;
      const right = this.expression(rightPower);
      if (token.type === '+') left += right;
      if (token.type === '-') left -= right;
      if (token.type === '*') left *= right;
      if (token.type === '/') {
        if (right === 0) throw new Error('Division by zero is undefined.');
        left /= right;
      }
      if (token.type === '^') left **= right;
      left = this.assertFinite(left);
    }
    return left;
  }
  prefix() {
    const token = this.peek();
    if (token.type === '+') { this.index++; return this.expression(25); }
    if (token.type === '-') { this.index++; return this.assertFinite(-this.expression(25)); }
    if (token.type === 'number') { this.index++; return token.value; }
    if (token.type === '(') {
      this.index++;
      const value = this.expression(0);
      this.take(')');
      return value;
    }
    if (token.type === 'identifier') {
      this.index++;
      const name = token.value;
      if (this.peek().type === '(') {
        if (!Object.hasOwn(FUNCTIONS, name)) throw new Error(`Unknown function “${name}”.`);
        this.index++;
        const args = [];
        if (this.peek().type !== ')') {
          do {
            args.push(this.expression(0));
            if (this.peek().type !== ',') break;
            this.index++;
          } while (true);
        }
        this.take(')');
        const arity = FUNCTIONS[name].length;
        if ((name === 'min' || name === 'max') ? args.length < 1 : args.length !== arity) {
          throw new Error(`${name}() expects ${name === 'min' || name === 'max' ? 'at least one' : arity} argument${arity === 1 ? '' : 's'}.`);
        }
        return this.assertFinite(FUNCTIONS[name](...args));
      }
      if (Object.hasOwn(this.variables, name)) return this.assertFinite(Number(this.variables[name]));
      if (Object.hasOwn(CONSTANTS, name)) return CONSTANTS[name];
      throw new Error(`Unknown variable or constant “${name}”. Use x, pi, or e.`);
    }
    throw new Error(`Unexpected token “${token.value || 'end of expression'}”.`);
  }
  assertFinite(value) {
    if (!Number.isFinite(value) || Math.abs(value) > MAX_ABS_RESULT) throw new Error('This expression produced a value outside the supported numerical range.');
    return value;
  }
}

export function evaluateExpression(expression, variables = {}) {
  const cleanVariables = {};
  for (const [key, value] of Object.entries(variables || {})) {
    if (!/^[a-z][a-z0-9]*$/i.test(key) || !Number.isFinite(Number(value))) throw new Error('Expression variables must have valid names and finite numeric values.');
    cleanVariables[key.toLowerCase()] = Number(value);
  }
  return new ExpressionParser(tokenize(expression), cleanVariables).parse();
}

export function sampleFunction(expression, { min = -10, max = 10, points = 121 } = {}) {
  const lower = Number(min); const upper = Number(max);
  if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower >= upper) throw new Error('The x-axis minimum must be smaller than its maximum.');
  const count = Math.max(21, Math.min(401, Math.round(Number(points) || 121)));
  const samples = [];
  for (let index = 0; index < count; index++) {
    const x = lower + (upper - lower) * index / (count - 1);
    try {
      const y = evaluateExpression(expression, { x });
      if (Number.isFinite(y) && Math.abs(y) < 1e8) samples.push({ x, y });
      else samples.push({ x, y: null });
    } catch { samples.push({ x, y: null }); }
  }
  const finite = samples.filter(point => point.y !== null);
  if (finite.length < Math.max(5, count * 0.08)) throw new Error('Not enough valid points to plot this function over the selected range.');
  return { samples, min: lower, max: upper, yMin: Math.min(...finite.map(point => point.y)), yMax: Math.max(...finite.map(point => point.y)), validPoints: finite.length };
}


export function numericalDerivatives(expression, at, step = 0.001) {
  const x0 = Number(at); const h = Number(step);
  if (!Number.isFinite(x0) || !Number.isFinite(h) || h <= 0 || h > 1) throw new Error('Enter a finite evaluation point and a step size between 0 and 1.');
  const center = evaluateExpression(expression, { x: x0 });
  const plus = evaluateExpression(expression, { x: x0 + h });
  const minus = evaluateExpression(expression, { x: x0 - h });
  const first = (plus - minus) / (2 * h);
  const second = (plus - 2 * center + minus) / (h * h);
  if (![first, second].every(Number.isFinite)) throw new Error('The numerical derivative is outside the supported range. Try a different step size or evaluation point.');
  return { at: x0, step: h, value: center, firstDerivative: first, secondDerivative: second, method: 'central finite differences' };
}

export function normalDensity(x, mean = 0, standardDeviation = 1) {
  const mu = Number(mean); const sigma = Number(standardDeviation); const value = Number(x);
  if (![mu, sigma, value].every(Number.isFinite) || sigma <= 0) throw new Error('Normal distribution requires a finite mean and a positive standard deviation.');
  const z = (value - mu) / sigma;
  const density = Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
  if (!Number.isFinite(density)) throw new Error('Normal density is outside the supported numerical range.');
  return density;
}

export function sampleNormalDensity({ mean = 0, standardDeviation = 1, points = 121 } = {}) {
  const mu = Number(mean); const sigma = Number(standardDeviation);
  if (!Number.isFinite(mu) || !Number.isFinite(sigma) || sigma <= 0) throw new Error('Enter a finite mean and a positive standard deviation.');
  const count = Math.max(21, Math.min(401, Math.round(Number(points) || 121)));
  const min = mu - 4 * sigma; const max = mu + 4 * sigma;
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) throw new Error('The selected normal distribution is outside the supported numerical range.');
  const samples = Array.from({ length: count }, (_, index) => {
    const x = min + (max - min) * index / (count - 1);
    return { x, y: normalDensity(x, mu, sigma) };
  });
  return { samples, min, max, yMin: 0, yMax: 1 / (sigma * Math.sqrt(2 * Math.PI)), validPoints: count };
}

function normalCdf(value) {
  // Abramowitz–Stegun 7.1.26 approximation; absolute error is below about 7.5e-8.
  const x = Number(value);
  const sign = x < 0 ? -1 : 1;
  const z = Math.abs(x) / Math.sqrt(2);
  const t = 1 / (1 + 0.3275911 * z);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return 0.5 * (1 + sign * erf);
}

export function blackScholesPrice({ spot, strike, rate, volatility, time, dividend = 0, option = 'call' } = {}) {
  const S = Number(spot); const K = Number(strike); const r = Number(rate); const sigma = Number(volatility); const T = Number(time); const q = Number(dividend);
  if (![S, K, r, sigma, T, q].every(Number.isFinite) || S <= 0 || K <= 0 || sigma <= 0 || T <= 0) {
    throw new Error('Black–Scholes requires positive spot, strike, volatility, and time, plus finite rates.');
  }
  if (S > 1e12 || K > 1e12 || sigma > 5 || T > 100 || Math.abs(r) > 5 || Math.abs(q) > 5) throw new Error('Inputs exceed the supported model range. Check price units, percentages, volatility, and time horizon.');
  const rootT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / (sigma * rootT);
  const d2 = d1 - sigma * rootT;
  const discountSpot = S * Math.exp(-q * T);
  const discountStrike = K * Math.exp(-r * T);
  const kind = option === 'put' ? 'put' : 'call';
  const price = kind === 'call'
    ? discountSpot * normalCdf(d1) - discountStrike * normalCdf(d2)
    : discountStrike * normalCdf(-d2) - discountSpot * normalCdf(-d1);
  if (![price, d1, d2].every(Number.isFinite) || Math.abs(price) > MAX_ABS_RESULT) throw new Error('Black–Scholes result is outside the supported numerical range.');
  const density = Math.exp(-0.5 * d1 * d1) / Math.sqrt(2 * Math.PI);
  const spotDelta = kind === 'call' ? Math.exp(-q * T) * normalCdf(d1) : Math.exp(-q * T) * (normalCdf(d1) - 1);
  const gamma = Math.exp(-q * T) * density / (S * sigma * rootT);
  const vega = discountSpot * rootT * density;
  const thetaDiffusion = -(discountSpot * density * sigma) / (2 * rootT);
  const theta = kind === 'call'
    ? thetaDiffusion - r * discountStrike * normalCdf(d2) + q * discountSpot * normalCdf(d1)
    : thetaDiffusion + r * discountStrike * normalCdf(-d2) - q * discountSpot * normalCdf(-d1);
  const rho = kind === 'call'
    ? K * T * Math.exp(-r * T) * normalCdf(d2)
    : -K * T * Math.exp(-r * T) * normalCdf(-d2);
  return {
    option: kind, price: Math.max(0, price), d1, d2,
    delta: spotDelta, gamma, theta, vega, rho,
    presentValueSpot: discountSpot, presentValueStrike: discountStrike
  };
}

export function compoundFutureValue({ presentValue, annualRate, years, compoundsPerYear = 1 } = {}) {
  const pv = Number(presentValue); const rate = Number(annualRate); const time = Number(years); const frequency = Number(compoundsPerYear);
  if (![pv, rate, time, frequency].every(Number.isFinite) || pv < 0 || time < 0 || frequency <= 0 || 1 + rate / frequency <= 0) {
    throw new Error('Enter non-negative present value and time, a valid annual rate, and a positive compounding frequency.');
  }
  const value = pv * (1 + rate / frequency) ** (frequency * time);
  if (!Number.isFinite(value) || value > MAX_ABS_RESULT) throw new Error('Future value is outside the supported numerical range.');
  return value;
}

export function analyzeMatrix2x2(values) {
  const [a, b, c, d] = values.map(Number);
  if (values.length !== 4 || ![a, b, c, d].every(Number.isFinite)) throw new Error('Enter four finite numbers for the 2 × 2 matrix.');
  const determinant = a * d - b * c;
  if (!Number.isFinite(determinant)) throw new Error('The matrix determinant is outside the supported numerical range.');
  const inverse = Math.abs(determinant) < 1e-12 ? null : [[d / determinant, -b / determinant], [-c / determinant, a / determinant]];
  return { matrix: [[a, b], [c, d]], determinant, inverse, singular: inverse === null };
}

export function createPlotSvg(plot, { title = 'Function plot', width = 720, height = 300 } = {}) {
  if (!plot?.samples?.length) throw new Error('There are no plot samples to display.');
  const pad = { left: 48, right: 18, top: 18, bottom: 34 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  let yMin = Number(plot.yMin); let yMax = Number(plot.yMax);
  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) throw new Error('The plotted values are not finite.');
  if (Math.abs(yMax - yMin) < 1e-10) { yMin -= 1; yMax += 1; }
  const padding = (yMax - yMin) * 0.08;
  yMin -= padding; yMax += padding;
  const sx = x => pad.left + (x - plot.min) / (plot.max - plot.min) * innerWidth;
  const sy = y => pad.top + (yMax - y) / (yMax - yMin) * innerHeight;
  const segments = [];
  let current = [];
  for (const point of plot.samples) {
    if (point.y === null || !Number.isFinite(point.y)) {
      if (current.length) segments.push(current);
      current = [];
    } else current.push(`${sx(point.x).toFixed(2)},${sy(point.y).toFixed(2)}`);
  }
  if (current.length) segments.push(current);
  const path = segments.map(segment => `<polyline points="${segment.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const zeroY = 0 >= yMin && 0 <= yMax ? sy(0) : null;
  const zeroX = 0 >= plot.min && 0 <= plot.max ? sx(0) : null;
  const xLabels = [plot.min, (plot.min + plot.max) / 2, plot.max].map(value => `<text x="${sx(value).toFixed(2)}" y="${height - 10}" text-anchor="middle">${value.toFixed(2)}</text>`).join('');
  const yLabels = [yMin, (yMin + yMax) / 2, yMax].map(value => `<text x="${pad.left - 8}" y="${(sy(value) + 3).toFixed(2)}" text-anchor="end">${Number(value.toPrecision(3))}</text>`).join('');
  return `<svg class="math-plot-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title.replace(/[&<>"']/g, '')}"><title>${title.replace(/[&<>"']/g, '')}</title><g class="math-plot-grid"><line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${height - pad.bottom}"/><line x1="${pad.left}" y1="${height - pad.bottom}" x2="${width - pad.right}" y2="${height - pad.bottom}"/>${zeroY !== null ? `<line class="math-plot-axis" x1="${pad.left}" y1="${zeroY}" x2="${width - pad.right}" y2="${zeroY}"/>` : ''}${zeroX !== null ? `<line class="math-plot-axis" x1="${zeroX}" y1="${pad.top}" x2="${zeroX}" y2="${height - pad.bottom}"/>` : ''}${xLabels}${yLabels}</g>${path}</svg>`;
}

export function formatMathNumber(value, digits = 6) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  if (number === 0) return '0';
  return Number(number.toPrecision(digits)).toLocaleString('en-US', { maximumSignificantDigits: digits });
}
