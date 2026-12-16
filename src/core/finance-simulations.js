/**
 * Stage M: deterministic, dependency-free quantitative finance simulations.
 * All bundled market observations are synthetic teaching data, not live prices.
 */

const TRADING_DAYS = 252;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = (value, name) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`${name} must be a finite number.`);
  return parsed;
};
const positive = (value, name) => {
  const parsed = finite(value, name);
  if (parsed <= 0) throw new Error(`${name} must be greater than zero.`);
  return parsed;
};
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const sampleStd = values => {
  if (values.length < 2) return 0;
  const average = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1));
};
const quantile = (values, probability) => {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
};

function validatePriceSeries(priceSeries, minObservations = 3) {
  if (!Array.isArray(priceSeries) || !priceSeries.length) throw new Error('Provide at least one price series.');
  const length = priceSeries[0]?.length;
  if (!Number.isInteger(length) || length < minObservations) throw new Error(`At least ${minObservations} price observations are required.`);
  if (priceSeries.some(series => !Array.isArray(series) || series.length !== length || series.some(value => !Number.isFinite(Number(value)) || Number(value) <= 0))) {
    throw new Error('Price series must have equal lengths and contain only positive finite prices.');
  }
  return length;
}

export function parseSyntheticMarketDataset(csv, columns = ['asset_a', 'asset_b', 'asset_c']) {
  const lines = String(csv || '').trim().split(/\r?\n/);
  if (lines.length < 4) throw new Error('The synthetic market dataset is incomplete.');
  const headers = lines[0].split(',');
  const indexes = columns.map(column => headers.indexOf(column));
  if (indexes.some(index => index < 0)) throw new Error('One or more selected asset series are missing from the dataset.');
  const rows = lines.slice(1).map(line => line.split(','));
  const series = indexes.map(index => rows.map(row => Number(row[index])));
  validatePriceSeries(series, 3);
  return { columns: [...columns], series, observations: series[0].length, source: 'QuantCamp synthetic market dataset' };
}

export function portfolioAnalytics(priceSeries, weights, riskFreeRate = 0.03, periods = TRADING_DAYS) {
  const observations = validatePriceSeries(priceSeries, 3);
  if (!Array.isArray(weights) || weights.length !== priceSeries.length || weights.some(value => !Number.isFinite(Number(value)))) {
    throw new Error('Provide one finite portfolio weight for each asset.');
  }
  const cleanWeights = weights.map(Number);
  const weightTotal = cleanWeights.reduce((sum, weight) => sum + weight, 0);
  if (cleanWeights.some(weight => weight < 0) || Math.abs(weightTotal - 1) > 0.001) {
    throw new Error('Long-only portfolio weights must be non-negative and add to 100%.');
  }
  const rf = finite(riskFreeRate, 'Risk-free rate');
  const annualization = finite(periods, 'Annualization factor');
  if (annualization <= 0 || annualization > 1000) throw new Error('Annualization factor must be between 1 and 1,000.');
  const assetReturns = priceSeries.map(prices => prices.slice(1).map((price, index) => price / prices[index] - 1));
  const portfolioReturns = Array.from({ length: observations - 1 }, (_, index) =>
    assetReturns.reduce((sum, returns, assetIndex) => sum + returns[index] * cleanWeights[assetIndex], 0));
  const dailyMean = mean(portfolioReturns);
  const dailyVolatility = sampleStd(portfolioReturns);
  const annualizedReturn = dailyMean * annualization;
  const annualizedVolatility = dailyVolatility * Math.sqrt(annualization);
  const sharpeRatio = annualizedVolatility > 0 ? (annualizedReturn - rf) / annualizedVolatility : null;
  const wealth = [1];
  portfolioReturns.forEach(value => wealth.push(wealth.at(-1) * (1 + value)));
  let peak = wealth[0];
  const drawdowns = wealth.map(value => {
    peak = Math.max(peak, value);
    return value / peak - 1;
  });
  const assetStats = assetReturns.map((returns, index) => ({
    weight: cleanWeights[index], annualizedReturn: mean(returns) * annualization,
    annualizedVolatility: sampleStd(returns) * Math.sqrt(annualization)
  }));
  return {
    observations: observations - 1, weights: cleanWeights, assetStats, dailyReturns: portfolioReturns,
    wealth, drawdowns, annualizedReturn, annualizedVolatility, sharpeRatio,
    maxDrawdown: Math.min(...drawdowns), finalWealth: wealth.at(-1), riskFreeRate: rf,
    period: 'daily', annualization
  };
}

function seededRandom(seed) {
  let state = (Math.trunc(Number(seed)) >>> 0) || 1;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}
function normalGenerator(random) {
  let spare = null;
  return () => {
    if (spare !== null) { const value = spare; spare = null; return value; }
    let u = 0; let v = 0;
    while (u <= Number.EPSILON) u = random();
    v = random();
    const magnitude = Math.sqrt(-2 * Math.log(u));
    spare = magnitude * Math.sin(2 * Math.PI * v);
    return magnitude * Math.cos(2 * Math.PI * v);
  };
}

export function monteCarloGBM({ initialValue = 10000, annualDrift = 0.08, annualVolatility = 0.2, years = 1, paths = 1000, stepsPerYear = 252, seed = 2026 } = {}) {
  const initial = positive(initialValue, 'Initial value');
  const drift = finite(annualDrift, 'Annual drift');
  const volatility = finite(annualVolatility, 'Annual volatility');
  const horizon = positive(years, 'Horizon');
  const pathCount = Math.trunc(positive(paths, 'Path count'));
  const steps = Math.trunc(positive(stepsPerYear, 'Steps per year'));
  if (pathCount < 1 || steps < 1) throw new Error('Path count and steps per year must each be at least one.');
  const randomSeed = Math.trunc(finite(seed, 'Random seed'));
  if (volatility < 0 || volatility > 5) throw new Error('Annual volatility must be between 0% and 500%.');
  if (Math.abs(drift) > 2) throw new Error('Annual drift must be between -200% and 200%.');
  if (horizon > 50 || pathCount > 10000 || steps > 2000 || pathCount * Math.ceil(horizon * steps) > 2_000_000) {
    throw new Error('Simulation is too large. Reduce paths, steps, or horizon (maximum 2 million simulated steps).');
  }
  const totalSteps = Math.max(1, Math.round(horizon * steps));
  const dt = horizon / totalSteps;
  const random = normalGenerator(seededRandom(randomSeed));
  const terminalValues = [];
  const samplePaths = [];
  const driftTerm = (drift - 0.5 * volatility * volatility) * dt;
  const diffusion = volatility * Math.sqrt(dt);
  for (let pathIndex = 0; pathIndex < pathCount; pathIndex++) {
    let value = initial;
    const track = pathIndex < 12 ? [initial] : null;
    for (let step = 0; step < totalSteps; step++) {
      value *= Math.exp(driftTerm + diffusion * random());
      if (!Number.isFinite(value) || value > 1e100) throw new Error('Simulation exceeded the supported numerical range.');
      if (track) track.push(value);
    }
    terminalValues.push(value);
    if (track) samplePaths.push(track);
  }
  const belowInitial = terminalValues.filter(value => value < initial).length / terminalValues.length;
  return {
    initialValue: initial, paths: pathCount, steps: totalSteps, years: horizon, seed: randomSeed,
    terminalValues, samplePaths, mean: mean(terminalValues), median: quantile(terminalValues, 0.5),
    percentile5: quantile(terminalValues, 0.05), percentile95: quantile(terminalValues, 0.95),
    probabilityBelowInitial: belowInitial, expectedReturn: mean(terminalValues) / initial - 1,
    source: 'Geometric Brownian motion simulation; assumed constant drift and volatility'
  };
}

export function optionPayoffCurve({ strategy = 'long-call', spot = 100, strike1 = 100, strike2 = 110, premium1 = 8, premium2 = 3, minPrice = 50, maxPrice = 150, points = 101 } = {}) {
  const S0 = positive(spot, 'Initial underlying price');
  const K1 = positive(strike1, 'Strike price');
  const K2 = positive(strike2, 'Second strike price');
  const P1 = finite(premium1, 'First option premium');
  const P2 = finite(premium2, 'Second option premium');
  const lower = positive(minPrice, 'Chart minimum');
  const upper = positive(maxPrice, 'Chart maximum');
  const count = Math.trunc(positive(points, 'Chart points'));
  if (P1 < 0 || P2 < 0 || lower >= upper || count < 21 || count > 401) throw new Error('Use non-negative premiums, an increasing price range, and 21–401 chart points.');
  const supported = new Set(['long-call', 'long-put', 'covered-call', 'protective-put', 'bull-call-spread']);
  if (!supported.has(strategy)) throw new Error('Select a supported option strategy.');
  if (strategy === 'bull-call-spread' && K2 <= K1) throw new Error('A bull call spread requires the short-call strike to exceed the long-call strike.');
  const profitAt = terminal => {
    if (strategy === 'long-call') return Math.max(terminal - K1, 0) - P1;
    if (strategy === 'long-put') return Math.max(K1 - terminal, 0) - P1;
    if (strategy === 'covered-call') return terminal - S0 + P1 - Math.max(terminal - K1, 0);
    if (strategy === 'protective-put') return terminal - S0 - P1 + Math.max(K1 - terminal, 0);
    return Math.max(terminal - K1, 0) - Math.max(terminal - K2, 0) - P1 + P2;
  };
  const samples = Array.from({ length: count }, (_, index) => {
    const price = lower + (upper - lower) * index / (count - 1);
    return { price, profit: profitAt(price) };
  });
  const breakEvens = [];
  for (let index = 1; index < samples.length; index++) {
    const before = samples[index - 1]; const current = samples[index];
    if (before.profit === 0) breakEvens.push(before.price);
    else if (before.profit * current.profit < 0) {
      const proportion = -before.profit / (current.profit - before.profit);
      breakEvens.push(before.price + proportion * (current.price - before.price));
    }
  }
  if (samples.at(-1).profit === 0) breakEvens.push(samples.at(-1).price);
  return {
    strategy, samples, breakEvens: [...new Set(breakEvens.map(value => Number(value.toFixed(4))))],
    bestInRange: Math.max(...samples.map(point => point.profit)),
    worstInRange: Math.min(...samples.map(point => point.profit)),
    spot: S0, strike1: K1, strike2: K2, premium1: P1, premium2: P2,
    note: strategy === 'covered-call' || strategy === 'protective-put'
      ? 'P&L includes the initial underlying purchase and the option premium.'
      : 'P&L is per one option contract unit; contract multipliers are not applied.'
  };
}

export function calculateRiskMetrics(returns, confidence = 0.95, periods = TRADING_DAYS) {
  const clean = Array.isArray(returns) ? returns.map(Number) : [];
  if (clean.length < 10 || clean.some(value => !Number.isFinite(value) || value <= -1)) throw new Error('Provide at least 10 finite simple returns greater than -100%.');
  const level = finite(confidence, 'Confidence level');
  if (![0.95, 0.99].some(value => Math.abs(value - level) < 1e-8)) throw new Error('Choose a 95% or 99% confidence level.');
  const annualization = positive(periods, 'Annualization factor');
  const alpha = 1 - level;
  const tailQuantile = quantile(clean, alpha);
  const tail = clean.filter(value => value <= tailQuantile);
  const dailyMean = mean(clean);
  const dailyStd = sampleStd(clean);
  const z = level === 0.99 ? 2.326347874 : 1.644853627;
  const phi = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  const wealth = [1]; clean.forEach(value => wealth.push(wealth.at(-1) * (1 + value)));
  let peak = wealth[0];
  const drawdowns = wealth.map(value => { peak = Math.max(peak, value); return value / peak - 1; });
  return {
    observations: clean.length, confidence: level, historicalVaR: -tailQuantile,
    historicalExpectedShortfall: -mean(tail), parametricVaR: -(dailyMean - z * dailyStd),
    parametricExpectedShortfall: -(dailyMean - dailyStd * phi / alpha),
    dailyMean, dailyVolatility: dailyStd, annualizedVolatility: dailyStd * Math.sqrt(annualization),
    maxDrawdown: Math.min(...drawdowns), wealth, drawdowns,
    note: 'Historical estimates use the empirical lower tail. Parametric estimates assume normally distributed daily returns. VaR and Expected Shortfall are signed loss thresholds: a negative value means the selected return quantile is a gain rather than a loss. These are historical teaching estimates, not forecasts.'
  };
}

function bondPriceAtYield({ face, couponRate, years, frequency, yieldRate }) {
  const periods = Math.round(years * frequency);
  const periodicRate = yieldRate / frequency;
  if (periodicRate <= -1) throw new Error('Yield is too negative for the selected compounding frequency.');
  const coupon = face * couponRate / frequency;
  let price = 0;
  for (let period = 1; period <= periods; period++) {
    const cashflow = coupon + (period === periods ? face : 0);
    price += cashflow / (1 + periodicRate) ** period;
  }
  return price;
}

export function bondAnalytics({ face = 1000, couponRate = 0.05, yieldRate = 0.06, years = 5, frequency = 2, yieldShock = 0.01 } = {}) {
  const principal = positive(face, 'Face value');
  const coupon = finite(couponRate, 'Coupon rate');
  const y = finite(yieldRate, 'Yield');
  const maturity = positive(years, 'Maturity');
  const compounding = Math.trunc(positive(frequency, 'Coupon frequency'));
  const shock = finite(yieldShock, 'Yield shock');
  if (coupon < 0 || coupon > 2 || maturity > 100 || ![1, 2, 4, 12].includes(compounding) || Math.abs(maturity * compounding - Math.round(maturity * compounding)) > 1e-8 || y <= -1 || y / compounding <= -1) {
    throw new Error('Use a coupon rate from 0% to 200%, maturity up to 100 years with a whole number of coupon periods, a supported coupon frequency (1, 2, 4, or 12), and a valid yield.');
  }
  const periods = Math.round(maturity * compounding);
  const periodicYield = y / compounding;
  const couponPayment = principal * coupon / compounding;
  let price = 0; let weightedTime = 0; let convexityNumerator = 0;
  for (let period = 1; period <= periods; period++) {
    const cashflow = couponPayment + (period === periods ? principal : 0);
    const discount = (1 + periodicYield) ** period;
    const presentValue = cashflow / discount;
    price += presentValue;
    weightedTime += (period / compounding) * presentValue;
    convexityNumerator += period * (period + 1) * cashflow / ((compounding ** 2) * (1 + periodicYield) ** (period + 2));
  }
  const macaulayDuration = weightedTime / price;
  const modifiedDuration = macaulayDuration / (1 + periodicYield);
  const convexity = convexityNumerator / price;
  const shockedYield = y + shock;
  const shockedPrice = bondPriceAtYield({ face: principal, couponRate: coupon, years: maturity, frequency: compounding, yieldRate: shockedYield });
  const approximatePercentChange = -modifiedDuration * shock + 0.5 * convexity * shock * shock;
  const approximateShockedPrice = price * (1 + approximatePercentChange);
  return {
    face: principal, couponRate: coupon, yieldRate: y, years: maturity, frequency: compounding,
    couponPayment, periods, price, macaulayDuration, modifiedDuration, convexity,
    premiumDiscount: price > principal + 1e-8 ? 'premium' : price < principal - 1e-8 ? 'discount' : 'par',
    shockedYield, shockedPrice, approximateShockedPrice,
    exactPercentChange: shockedPrice / price - 1,
    approximatePercentChange,
    note: 'Duration and convexity are local price-sensitivity approximations. Cash flows are level fixed coupons with principal repaid at maturity; taxes, credit risk, embedded options, and settlement conventions are excluded.'
  };
}

export function yieldCurveAnalytics(tenors, spotRates) {
  if (!Array.isArray(tenors) || !Array.isArray(spotRates) || tenors.length !== spotRates.length || tenors.length < 2 || tenors.length > 20) {
    throw new Error('Provide between 2 and 20 matching tenor and spot-rate observations.');
  }
  const points = tenors.map((tenor, index) => ({
    tenor: positive(tenor, `Tenor ${index + 1}`),
    spotRate: finite(spotRates[index], `Spot rate ${index + 1}`)
  })).sort((a, b) => a.tenor - b.tenor);
  if (points.some((point, index) => point.tenor > 100 || point.spotRate <= -1 || point.spotRate > 2 || (index > 0 && point.tenor === points[index - 1].tenor))) {
    throw new Error('Tenors must be unique and no more than 100 years; continuously compounded spot rates must be greater than -100% and no more than 200%.');
  }
  const curve = points.map((point, index) => {
    const discountFactor = Math.exp(-point.spotRate * point.tenor);
    const previous = points[index - 1];
    const previousDiscount = previous ? Math.exp(-previous.spotRate * previous.tenor) : 1;
    // From time zero, the first interval forward equals the first continuously compounded zero rate.
    const forwardRate = Math.log(previousDiscount / discountFactor) / (point.tenor - (previous?.tenor || 0));
    return { ...point, discountFactor, forwardRate };
  });
  const first = curve[0]; const last = curve.at(-1);
  return {
    curve,
    slope: last.spotRate - first.spotRate,
    sourceConvention: 'Continuously compounded zero rates; interval forwards are continuously compounded.'
  };
}

export function solveBondYield({ targetPrice, face = 1000, couponRate = 0.05, years = 5, frequency = 2 } = {}) {
  const target = positive(targetPrice, 'Target bond price');
  const principal = positive(face, 'Face value');
  const coupon = finite(couponRate, 'Coupon rate');
  const maturity = positive(years, 'Maturity');
  const compounding = Math.trunc(positive(frequency, 'Coupon frequency'));
  if (coupon < 0 || coupon > 2 || maturity > 100 || ![1, 2, 4, 12].includes(compounding) || Math.abs(maturity * compounding - Math.round(maturity * compounding)) > 1e-8) throw new Error('Invalid bond assumptions; use a coupon rate no greater than 200% and a maturity with a whole number of coupon periods.');
  let low = -0.95 * compounding; let high = 5;
  const lowPrice = bondPriceAtYield({ face: principal, couponRate: coupon, years: maturity, frequency: compounding, yieldRate: low });
  const highPrice = bondPriceAtYield({ face: principal, couponRate: coupon, years: maturity, frequency: compounding, yieldRate: high });
  if (target > lowPrice || target < highPrice) throw new Error('The target price is outside the supported yield-solver bracket.');
  for (let iteration = 0; iteration < 180; iteration++) {
    const middle = (low + high) / 2;
    const price = bondPriceAtYield({ face: principal, couponRate: coupon, years: maturity, frequency: compounding, yieldRate: middle });
    if (price > target) low = middle; else high = middle;
  }
  return (low + high) / 2;
}

export function simulateStochasticProcess({ process = 'gbm', initialValue = 100, drift = 0.08, volatility = 0.2, years = 1, steps = 252, pathCount = 12, seed = 2026, meanLevel = 100, meanReversion = 1.5 } = {}) {
  const initial = finite(initialValue, 'Initial value');
  const mu = finite(drift, 'Drift');
  const sigma = finite(volatility, 'Volatility');
  const horizon = positive(years, 'Horizon');
  const nSteps = Math.trunc(positive(steps, 'Steps'));
  const nPaths = Math.trunc(positive(pathCount, 'Path count'));
  const randomSeed = Math.trunc(finite(seed, 'Random seed'));
  const level = finite(meanLevel, 'Mean level');
  const speed = finite(meanReversion, 'Mean reversion speed');
  if (!['gbm', 'brownian', 'ou'].includes(process)) throw new Error('Choose GBM, Brownian motion, or an Ornstein–Uhlenbeck process.');
  if (sigma < 0 || sigma > 5 || Math.abs(mu) > 2 || horizon > 50 || nSteps < 10 || nSteps > 2000 || nPaths < 1 || nPaths > 40 || nSteps * nPaths > 50000 || speed < 0 || speed > 100) {
    throw new Error('The requested process parameters exceed the supported simulation range.');
  }
  if (process === 'gbm' && initial <= 0) throw new Error('GBM initial value must be positive.');
  const random = normalGenerator(seededRandom(randomSeed));
  const dt = horizon / nSteps;
  const paths = [];
  for (let path = 0; path < nPaths; path++) {
    let value = initial;
    const samples = [value];
    for (let step = 0; step < nSteps; step++) {
      const shock = random();
      if (process === 'gbm') value *= Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * shock);
      else if (process === 'brownian') value += mu * dt + sigma * Math.sqrt(dt) * shock;
      else if (speed === 0) value += mu * dt + sigma * Math.sqrt(dt) * shock;
      else {
        const decay = Math.exp(-speed * dt);
        const diffusionScale = sigma * Math.sqrt((1 - Math.exp(-2 * speed * dt)) / (2 * speed));
        value = level + (value - level) * decay + diffusionScale * shock;
      }
      if (!Number.isFinite(value) || Math.abs(value) > 1e100) throw new Error('The simulated path exceeded the supported numerical range.');
      samples.push(value);
    }
    paths.push(samples);
  }
  const terminalValues = paths.map(path => path.at(-1));
  return { process, paths, terminalValues, meanTerminal: mean(terminalValues), medianTerminal: quantile(terminalValues, 0.5), years: horizon, steps: nSteps, seed: randomSeed };
}

export function movingAverageBacktest(prices, { shortWindow = 20, longWindow = 60, transactionCostBps = 5, periods = TRADING_DAYS } = {}) {
  const clean = Array.isArray(prices) ? prices.map(Number) : [];
  if (clean.length < 30 || clean.some(value => !Number.isFinite(value) || value <= 0)) throw new Error('Provide at least 30 positive finite prices.');
  const short = Math.trunc(positive(shortWindow, 'Short moving-average window'));
  const long = Math.trunc(positive(longWindow, 'Long moving-average window'));
  const cost = finite(transactionCostBps, 'Transaction cost');
  const annualization = positive(periods, 'Annualization factor');
  if (short < 2 || long <= short || long >= clean.length - 1 || cost < 0 || cost > 500) {
    throw new Error('Use 2 ≤ short window < long window < observations minus one, and transaction costs between 0 and 500 bps.');
  }
  let position = 0; let equity = 1; let benchmark = 1; let trades = 0; let totalCosts = 0;
  const strategyReturns = []; const equityCurve = [1]; const benchmarkCurve = [1];
  for (let index = long - 1; index < clean.length - 1; index++) {
    const shortAverage = mean(clean.slice(index - short + 1, index + 1));
    const longAverage = mean(clean.slice(index - long + 1, index + 1));
    const nextPosition = shortAverage > longAverage ? 1 : 0;
    const turnover = Math.abs(nextPosition - position);
    if (turnover > 0) trades++;
    const transactionCost = turnover * cost / 10000;
    const marketReturn = clean[index + 1] / clean[index] - 1;
    const strategyReturn = nextPosition * marketReturn - transactionCost;
    strategyReturns.push(strategyReturn);
    totalCosts += transactionCost;
    equity *= 1 + strategyReturn;
    benchmark *= 1 + marketReturn;
    equityCurve.push(equity);
    benchmarkCurve.push(benchmark);
    position = nextPosition;
  }
  const dailyMean = mean(strategyReturns); const dailyVol = sampleStd(strategyReturns);
  const annualizedReturn = dailyMean * annualization;
  const annualizedVolatility = dailyVol * Math.sqrt(annualization);
  let peak = 1;
  const drawdowns = equityCurve.map(value => { peak = Math.max(peak, value); return value / peak - 1; });
  const winRate = strategyReturns.filter(value => value > 0).length / strategyReturns.length;
  return {
    observations: strategyReturns.length, shortWindow: short, longWindow: long, transactionCostBps: cost,
    trades, totalCosts, strategyReturns, equityCurve, benchmarkCurve,
    totalReturn: equity - 1, benchmarkReturn: benchmark - 1,
    annualizedReturn, annualizedVolatility,
    sharpeRatio: annualizedVolatility > 0 ? annualizedReturn / annualizedVolatility : null,
    maxDrawdown: Math.min(...drawdowns), winRate,
    note: 'Long-only moving-average crossover. Signals use information through the current close and are applied to the next close-to-close return. One-way turnover costs are charged on position changes. Annualized return is the arithmetic mean daily strategy return × annualization factor. No short selling, slippage model, or out-of-sample optimization is included.'
  };
}

export function financeLineChart(series, title, { width = 720, height = 220, zeroLine = false, xPrefix = '', xSuffix = '' } = {}) {
  const cleanSeries = (Array.isArray(series) ? series : []).filter(item => Array.isArray(item.values) && item.values.length > 1);
  const values = cleanSeries.flatMap(item => item.values.filter(Number.isFinite));
  if (!values.length) return `<div class="finance-chart-empty">Run the simulation to display its chart.</div>`;
  let min = Math.min(...values); let max = Math.max(...values);
  if (zeroLine) { min = Math.min(min, 0); max = Math.max(max, 0); }
  if (max === min) { max += 1; min -= 1; }
  const pad = { left: 46, right: 14, top: 20, bottom: 28 };
  const plotWidth = width - pad.left - pad.right; const plotHeight = height - pad.top - pad.bottom;
  const maxLength = Math.max(...cleanSeries.map(item => item.values.length));
  const chartXValues = cleanSeries[0].xValues;
  const numericX = Array.isArray(chartXValues) && chartXValues.length === cleanSeries[0].values.length && chartXValues.every(Number.isFinite);
  const xMin = numericX ? Math.min(...chartXValues) : 0;
  const xMax = numericX ? Math.max(...chartXValues) : Math.max(1, maxLength - 1);
  const x = index => pad.left + ((numericX ? chartXValues[index] : index) - xMin) / Math.max(Number.EPSILON, xMax - xMin) * plotWidth;
  const y = value => pad.top + (max - value) / (max - min) * plotHeight;
  const grid = Array.from({ length: 5 }, (_, index) => {
    const value = max - index * (max - min) / 4;
    return `<g><line x1="${pad.left}" y1="${y(value)}" x2="${width - pad.right}" y2="${y(value)}" class="finance-grid-line"/><text x="${pad.left - 7}" y="${y(value) + 3}" text-anchor="end" class="finance-axis-label">${value.toFixed(Math.abs(value) < 2 ? 2 : 0)}</text></g>`;
  }).join('');
  const zero = zeroLine && min < 0 && max > 0 ? `<line x1="${pad.left}" y1="${y(0)}" x2="${width - pad.right}" y2="${y(0)}" class="finance-zero-line"/>` : '';
  const lines = cleanSeries.map((item, index) => {
    const points = item.values.map((value, pointIndex) => {
      const localX = Array.isArray(item.xValues) && item.xValues.length === item.values.length && item.xValues.every(Number.isFinite)
        ? pad.left + (item.xValues[pointIndex] - xMin) / Math.max(Number.EPSILON, xMax - xMin) * plotWidth
        : x(pointIndex);
      return `${localX},${y(value)}`;
    }).join(' ');
    return `<polyline points="${points}" class="finance-series finance-series-${index % 4}"/>`;
  }).join('');
  const legend = cleanSeries.map((item, index) => `<span><i class="finance-legend-dot finance-series-${index % 4}"></i>${String(item.label || `Series ${index + 1}`).replace(/[&<>"']/g, '')}</span>`).join('');
  const formatX = value => `${xPrefix}${Number(Number(value).toFixed(2)).toLocaleString()}${xSuffix}`;
  const leftLabel = numericX ? formatX(xMin) : 'Start';
  const rightLabel = numericX ? formatX(xMax) : 'End';
  return `<div class="finance-chart-wrap"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${String(title).replace(/[&<>"']/g, '')}" class="finance-chart">${grid}${zero}${lines}<text x="${pad.left}" y="${height - 7}" class="finance-axis-label">${leftLabel}</text><text x="${width - pad.right}" y="${height - 7}" text-anchor="end" class="finance-axis-label">${rightLabel}</text></svg><div class="finance-chart-legend">${legend}</div></div>`;
}
