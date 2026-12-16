import test from 'node:test';
import assert from 'node:assert/strict';
import { datasets, getDataset } from '../src/data/datasets.js';
import {
  parseSyntheticMarketDataset, portfolioAnalytics, monteCarloGBM, optionPayoffCurve,
  calculateRiskMetrics, bondAnalytics, solveBondYield, simulateStochasticProcess,
  movingAverageBacktest, financeLineChart, yieldCurveAnalytics
} from '../src/core/finance-simulations.js';

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

globalThis.localStorage = new MemoryStorage({
  'quantcamp.phase1.v1': JSON.stringify({ gamification: { totalXP: 480, achievements: ['first-lesson'] }, completedLessons: ['course-one:lesson-one'] })
});
const { financeLabPage, portfolioResultMarkup, monteCarloResultMarkup, optionsResultMarkup, riskResultMarkup, bondResultMarkup, yieldCurveResultMarkup, optionGreeksResultMarkup, stochasticResultMarkup, backtestResultMarkup } = await import('../src/pages/finance-lab.js');
const { store } = await import('../src/core/store.js');

test('synthetic market parser extracts three aligned 252-observation price series', () => {
  const data = getDataset('market-prices');
  const parsed = parseSyntheticMarketDataset(data.csv);
  assert.equal(parsed.observations, 252);
  assert.deepEqual(parsed.columns, ['asset_a', 'asset_b', 'asset_c']);
  assert.equal(parsed.series.length, 3);
  assert.ok(parsed.series.every(series => series.length === 252 && series.every(value => value > 0)));
  assert.throws(() => parseSyntheticMarketDataset(data.csv, ['missing']), /missing/);
});

test('portfolio simulator calculates weighted return, volatility, Sharpe, and drawdown', () => {
  const market = parseSyntheticMarketDataset(getDataset('market-prices').csv);
  const result = portfolioAnalytics(market.series, [0.4, 0.35, 0.25], 0.03);
  assert.equal(result.observations, 251);
  assert.equal(result.weights.reduce((sum, weight) => sum + weight, 0), 1);
  assert.equal(result.wealth.length, 252);
  assert.ok(Number.isFinite(result.annualizedReturn));
  assert.ok(result.annualizedVolatility >= 0);
  assert.ok(result.maxDrawdown <= 0);
  assert.throws(() => portfolioAnalytics(market.series, [0.5, 0.3, 0.3]), /add to 100%/);
  assert.throws(() => portfolioAnalytics(market.series, [1, 0]), /one finite portfolio weight/);
});

test('Monte Carlo GBM is reproducible for a seed and summarizes terminal distribution', () => {
  const inputs = { initialValue: 1000, annualDrift: 0.07, annualVolatility: 0.2, years: 2, paths: 500, stepsPerYear: 252, seed: 91 };
  const first = monteCarloGBM(inputs);
  const second = monteCarloGBM(inputs);
  assert.deepEqual(first.terminalValues, second.terminalValues);
  assert.equal(first.terminalValues.length, 500);
  assert.ok(first.percentile5 <= first.median && first.median <= first.percentile95);
  assert.equal(first.samplePaths.length, 12);
  assert.ok(first.probabilityBelowInitial >= 0 && first.probabilityBelowInitial <= 1);
  assert.throws(() => monteCarloGBM({ ...inputs, paths: 10000, stepsPerYear: 2000, years: 10 }), /too large/);
  assert.throws(() => monteCarloGBM({ ...inputs, annualVolatility: -0.1 }), /volatility/);
  assert.throws(() => monteCarloGBM({ ...inputs, paths: 0.5 }), /at least one/);
  assert.throws(() => monteCarloGBM({ ...inputs, stepsPerYear: 0.5 }), /at least one/);
});

test('option payoff curves calculate long calls, puts, spreads, and reject invalid spread order', () => {
  const call = optionPayoffCurve({ strategy: 'long-call', strike1: 100, premium1: 8, minPrice: 50, maxPrice: 150 });
  const callAt120 = call.samples.find(point => Math.abs(point.price - 120) < 1e-8);
  assert.equal(callAt120.profit, 12);
  assert.ok(call.breakEvens.some(value => Math.abs(value - 108) < 0.1));
  const put = optionPayoffCurve({ strategy: 'long-put', strike1: 100, premium1: 8, minPrice: 50, maxPrice: 150 });
  assert.equal(put.samples[0].profit, 42);
  const spread = optionPayoffCurve({ strategy: 'bull-call-spread', strike1: 100, strike2: 110, premium1: 8, premium2: 3, minPrice: 50, maxPrice: 150 });
  assert.ok(Math.abs(spread.bestInRange - 5) < 1e-8);
  assert.throws(() => optionPayoffCurve({ strategy: 'bull-call-spread', strike1: 110, strike2: 100 }), /short-call strike/);
});

test('historical and parametric VaR and Expected Shortfall respond to confidence levels', () => {
  const returns = Array.from({ length: 252 }, (_, index) => 0.0003 + Math.sin(index * 1.7) * 0.012 - (index % 37 === 0 ? 0.035 : 0));
  const result95 = calculateRiskMetrics(returns, 0.95);
  const result99 = calculateRiskMetrics(returns, 0.99);
  assert.equal(result95.observations, 252);
  assert.ok(result99.historicalVaR >= result95.historicalVaR);
  assert.ok(result99.parametricVaR >= result95.parametricVaR);
  assert.ok(result95.historicalExpectedShortfall >= result95.historicalVaR);
  assert.ok(result95.maxDrawdown <= 0);
  assert.throws(() => calculateRiskMetrics([0.01, -0.02], 0.95), /at least 10/);
  assert.throws(() => calculateRiskMetrics(returns, 0.975), /95% or 99%/);
});

test('fixed-income analytics reproduce par pricing and duration-convexity sensitivity', () => {
  const par = bondAnalytics({ face: 1000, couponRate: 0.05, yieldRate: 0.05, years: 5, frequency: 2, yieldShock: 0.01 });
  assert.ok(Math.abs(par.price - 1000) < 1e-8);
  assert.ok(par.macaulayDuration > 0 && par.modifiedDuration > 0 && par.convexity > 0);
  assert.ok(par.shockedPrice < par.price);
  assert.ok(Math.abs(par.approximateShockedPrice - par.shockedPrice) < 0.5);
  const ytm = solveBondYield({ targetPrice: par.price, face: 1000, couponRate: 0.05, years: 5, frequency: 2 });
  assert.ok(Math.abs(ytm - 0.05) < 1e-8);
  assert.throws(() => bondAnalytics({ frequency: 3 }), /supported coupon frequency/);
  assert.throws(() => bondAnalytics({ yieldRate: -2 }), /valid yield/);
  assert.throws(() => bondAnalytics({ years: 0.1, frequency: 2 }), /whole number of coupon periods/);
  assert.throws(() => solveBondYield({ targetPrice: 1000, years: 0.1, frequency: 2 }), /whole number of coupon periods/);
  assert.throws(() => solveBondYield({ targetPrice: 1e50 }), /outside the supported yield-solver bracket/);
});

test('stochastic process simulator provides deterministic GBM, Brownian, and OU sample paths', () => {
  const gbm = simulateStochasticProcess({ process: 'gbm', seed: 44, pathCount: 5, steps: 80 });
  const same = simulateStochasticProcess({ process: 'gbm', seed: 44, pathCount: 5, steps: 80 });
  assert.deepEqual(gbm.paths, same.paths);
  assert.ok(gbm.paths.every(path => path.length === 81 && path.every(value => value > 0)));
  const brownian = simulateStochasticProcess({ process: 'brownian', initialValue: 0, volatility: 0.2, pathCount: 3, steps: 20 });
  assert.equal(brownian.paths.length, 3);
  const ou = simulateStochasticProcess({ process: 'ou', initialValue: 180, meanLevel: 100, meanReversion: 10, volatility: 0.05, pathCount: 5, steps: 250, seed: 2 });
  assert.ok(ou.meanTerminal < 180);
  assert.throws(() => simulateStochasticProcess({ process: 'unknown' }), /Choose GBM/);
  assert.throws(() => simulateStochasticProcess({ pathCount: 1000 }), /supported simulation range/);
});

test('moving-average backtest applies signals to next-period returns and charges turnover costs', () => {
  const prices = Array.from({ length: 140 }, (_, index) => 100 + index * 0.5);
  const result = movingAverageBacktest(prices, { shortWindow: 5, longWindow: 15, transactionCostBps: 5 });
  assert.equal(result.observations, prices.length - 15);
  assert.ok(result.totalReturn > 0);
  assert.equal(result.benchmarkCurve.length, result.equityCurve.length);
  assert.equal(result.trades, 1);
  assert.ok(result.totalCosts > 0);
  assert.ok(result.winRate >= 0 && result.winRate <= 1);
  assert.throws(() => movingAverageBacktest(prices, { shortWindow: 20, longWindow: 10 }), /short window/);
  assert.throws(() => movingAverageBacktest([1, 2, 3]), /at least 30/);
});

test('finance chart output is accessible and remains finite', () => {
  const chart = financeLineChart([{ label: 'Test', values: [1, 2, 1.5, 3] }], 'Sample chart');
  assert.match(chart, /role="img"/);
  assert.match(chart, /aria-label="Sample chart"/);
  const priceChart = financeLineChart([{ label: 'P&L', xValues: [50, 100, 150], values: [-10, 5, 20] }], 'Option payoff', { zeroLine: true, xPrefix: '$' });
  assert.match(priceChart, />\$50</);
  assert.match(priceChart, />\$150</);
  assert.doesNotMatch(chart, /NaN|Infinity/);
  assert.match(financeLineChart([], 'Empty'), /Run the simulation/);
});

test('all seven Stage M result renderers and laboratory sections are wired', async () => {
  const market = parseSyntheticMarketDataset(getDataset('market-prices').csv);
  const portfolio = portfolioAnalytics(market.series, [0.4, 0.35, 0.25]);
  const mc = monteCarloGBM({ paths: 100, stepsPerYear: 20 });
  const options = optionPayoffCurve({});
  const risk = calculateRiskMetrics(market.series[0].slice(1).map((p, i) => p / market.series[0][i] - 1));
  const bond = bondAnalytics({});
  const curve = yieldCurveAnalytics([1, 2, 3, 5, 10], [0.042, 0.043, 0.044, 0.045, 0.047]);
  const stochastic = simulateStochasticProcess({ steps: 20 });
  const backtest = movingAverageBacktest(market.series[0]);
  const greeks = (await import('../src/core/math-workspace.js')).blackScholesPrice({ spot: 100, strike: 100, rate: 0.05, volatility: 0.2, time: 1 });
  for (const markup of [portfolioResultMarkup(portfolio), monteCarloResultMarkup(mc), optionsResultMarkup(options), optionGreeksResultMarkup(greeks), riskResultMarkup(risk), bondResultMarkup(bond), yieldCurveResultMarkup(curve), stochasticResultMarkup(stochastic), backtestResultMarkup(backtest)]) {
    assert.match(markup, /finance-metrics-grid|finance-chart-wrap/);
    assert.doesNotMatch(markup, /NaN|Infinity/);
  }
  const page = financeLabPage({ financeLabHistory: [] });
  for (const section of ['portfolio-lab', 'monte-carlo-lab', 'options-lab', 'risk-lab', 'fixed-income-lab', 'stochastic-lab', 'backtest-lab']) assert.match(page, new RegExp(section));
  assert.match(page, /Synthetic-data notice/);
  assert.match(page, /data-action="finance-run-backtest"/);
  assert.match(page, /data-action="finance-run-greeks"/);
  const shell = (await import('../src/components/layout.js')).renderShell(page, 'financelab');
  assert.match(shell, /href="#\/financelab"/);
  assert.match(shell, /Simulation laboratory/);
});

test('Stage M history migrates safely, persists bounded summaries, and clears on progress reset', () => {
  assert.equal(store.get().financeLabHistory.length, 0);
  assert.equal(store.get().gamification.totalXP, 480);
  assert.deepEqual(store.get().completedLessons, ['course-one:lesson-one']);
  assert.equal(store.recordFinanceLabRun({ kind: 'portfolio', label: 'Portfolio', summary: '40 / 35 / 25', result: '7.5% return' }), true);
  assert.equal(store.get().financeLabHistory.length, 1);
  for (let index = 0; index < 45; index++) store.recordFinanceLabRun({ kind: 'run', label: `Run ${index}`, result: `${index}` });
  assert.equal(store.get().financeLabHistory.length, 40);
  store.clearFinanceLabHistory();
  assert.equal(store.get().financeLabHistory.length, 0);
  store.recordFinanceLabRun({ kind: 'test', result: 'kept' });
  store.resetProgress();
  assert.equal(store.get().financeLabHistory.length, 0);
  assert.equal(store.get().gamification.totalXP, 0);
});


test('yield-curve explorer calculates zero discount factors and interval forward rates', () => {
  const result = yieldCurveAnalytics([1, 2, 3, 5, 10], [0.04, 0.042, 0.043, 0.045, 0.047]);
  assert.equal(result.curve.length, 5);
  assert.ok(result.curve.every(point => point.discountFactor > 0 && point.discountFactor < 1));
  assert.ok(Math.abs(result.curve[0].forwardRate - 0.04) < 1e-12);
  assert.ok(result.curve.every(point => Number.isFinite(point.forwardRate)));
  assert.throws(() => yieldCurveAnalytics([1, 101], [0.04, 0.05]), /no more than 100 years/);
  assert.ok(result.slope > 0);
  const syntheticPrices = parseSyntheticMarketDataset(getDataset('market-prices').csv).series[0];
  const riskNote = calculateRiskMetrics(syntheticPrices.slice(1).map((price, index) => price / syntheticPrices[index] - 1)).note;
  assert.match(riskNote, /signed loss thresholds/);
  assert.throws(() => yieldCurveAnalytics([1, 1], [0.04, 0.05]), /unique/);
  assert.throws(() => yieldCurveAnalytics([1], [0.04]), /between 2 and 20/);
});


test('Black–Scholes Greeks provide finite delta, gamma, theta, vega, and rho with correct sign conventions', async () => {
  const { blackScholesPrice } = await import('../src/core/math-workspace.js');
  const inputs = { spot: 100, strike: 100, rate: 0.05, volatility: 0.2, time: 1, dividend: 0.01 };
  const call = blackScholesPrice({ ...inputs, option: 'call' });
  const put = blackScholesPrice({ ...inputs, option: 'put' });
  for (const name of ['delta', 'gamma', 'theta', 'vega', 'rho']) assert.ok(Number.isFinite(call[name]) && Number.isFinite(put[name]));
  assert.ok(call.delta > 0 && put.delta < 0);
  assert.ok(call.gamma > 0 && put.gamma > 0);
  assert.ok(call.vega > 0 && put.vega > 0);
  assert.ok(call.theta < 0 && put.theta < 0);
  assert.ok(call.rho > 0 && put.rho < 0);
});
