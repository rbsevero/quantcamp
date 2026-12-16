import { renderPageHeader } from '../components/layout.js';
import { esc } from '../core/utils.js';
import { financeLineChart } from '../core/finance-simulations.js';

const money = value => Number(value).toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const percent = value => `${(Number(value) * 100).toFixed(2)}%`;
const metric = (label, value, note = '') => `<article class="finance-metric"><span>${esc(label)}</span><strong>${esc(value)}</strong>${note ? `<small>${esc(note)}</small>` : ''}</article>`;
const toolHeading = (number, icon, title, description) => `<div class="finance-tool-heading"><span class="finance-tool-icon">${icon}</span><div><div class="eyebrow">LAB ${number}</div><h2>${title}</h2><p>${description}</p></div></div>`;
const numberField = (id, label, value, { min, max, step = 'any', suffix = '' } = {}) => `<label class="field-label" for="${id}">${label}${suffix ? ` <small>(${suffix})</small>` : ''}<input id="${id}" type="number" value="${value}" ${min !== undefined ? `min="${min}"` : ''} ${max !== undefined ? `max="${max}"` : ''} step="${step}"></label>`;

export function financeLabHistoryMarkup(history = []) {
  if (!Array.isArray(history) || !history.length) return '<p class="finance-empty">Your completed simulation summaries will appear here. Runs are stored locally and do not change course mastery or assessment grades.</p>';
  return `<div class="finance-history-list">${history.slice().reverse().map(item => `<div class="finance-history-row"><span><strong>${esc(item.label || item.kind || 'Simulation')}</strong><small>${esc(item.summary || '')} · ${esc(item.at ? new Date(item.at).toLocaleString() : '')}</small></span><b>${esc(item.result || '')}</b></div>`).join('')}</div>`;
}

export function portfolioResultMarkup(result) {
  const stats = [
    metric('Expected annual return', percent(result.annualizedReturn)),
    metric('Annualized volatility', percent(result.annualizedVolatility)),
    metric('Sharpe ratio', result.sharpeRatio === null ? '—' : result.sharpeRatio.toFixed(2), 'Using the selected risk-free rate'),
    metric('Historical max drawdown', percent(result.maxDrawdown)),
    metric('Growth of $1', `$${result.finalWealth.toFixed(3)}`, `${result.observations} daily return observations`)
  ].join('');
  const weights = result.weights.map((weight, index) => `<div class="finance-weight-row"><span>Asset ${String.fromCharCode(65 + index)}</span><strong>${percent(weight)}</strong><div class="finance-weight-track"><i style="width:${weight * 100}%"></i></div><small>Annual return ${percent(result.assetStats[index].annualizedReturn)} · volatility ${percent(result.assetStats[index].annualizedVolatility)}</small></div>`).join('');
  return `<div class="finance-metrics-grid">${stats}</div><h3>Allocation and individual asset estimates</h3><div class="finance-weights">${weights}</div>${financeLineChart([{ label: 'Portfolio wealth', values: result.wealth }], 'Portfolio cumulative wealth')}<p class="finance-method-note">Annualized arithmetic return and sample volatility use 252 trading days. The sample price data is synthetic and is provided for learning and reproducibility, not as an investable forecast.</p>`;
}

export function monteCarloResultMarkup(result) {
  const cards = [
    metric('Mean terminal value', money(result.mean)), metric('Median terminal value', money(result.median)),
    metric('5th percentile', money(result.percentile5), 'Illustrative lower-tail outcome'), metric('95th percentile', money(result.percentile95)),
    metric('Probability below start', percent(result.probabilityBelowInitial)), metric('Mean simulated return', percent(result.expectedReturn))
  ].join('');
  const paths = result.samplePaths.slice(0, 8).map((values, index) => ({ label: `Sample path ${index + 1}`, values }));
  return `<div class="finance-metrics-grid">${cards}</div>${financeLineChart(paths, 'Representative Monte Carlo paths')}<p class="finance-method-note">${result.paths.toLocaleString()} paths · ${result.steps.toLocaleString()} steps per path · Seed ${result.seed}. ${esc(result.source)}. Percentiles describe this model's simulated outcomes, not confidence intervals for actual future wealth.</p>`;
}

export function optionsResultMarkup(result) {
  const cards = [
    metric('Best P&L in chart range', money(result.bestInRange)),
    metric('Worst P&L in chart range', money(result.worstInRange)),
    metric('Break-even price(s)', result.breakEvens.length ? result.breakEvens.map(value => `$${value.toFixed(2)}`).join(', ') : 'Not in range')
  ].join('');
  return `<div class="finance-metrics-grid">${cards}</div>${financeLineChart([{ label: 'Strategy P&L', xValues: result.samples.map(point => point.price), values: result.samples.map(point => point.profit) }], 'Option strategy expiry payoff', { zeroLine: true, xPrefix: '$' })}<p class="finance-method-note">Horizontal axis: underlying price at expiration. ${esc(result.note)} Values are calculated at expiration and shown over the selected underlying-price range. Best/worst values are range-limited, not necessarily theoretical maximum profit or loss.</p>`;
}

export function optionGreeksResultMarkup(result) {
  const cards = [
    metric('Black–Scholes value', money(result.price)),
    metric('Delta', result.delta.toFixed(4), 'Value change per 1-unit spot move'),
    metric('Gamma', result.gamma.toFixed(6), 'Change in delta per 1-unit spot move'),
    metric('Theta', result.theta.toFixed(4), 'Value change per year of calendar time'),
    metric('Vega', result.vega.toFixed(4), 'Per 1.00 change in decimal volatility'),
    metric('Rho', result.rho.toFixed(4), 'Per 1.00 change in decimal interest rate')
  ].join('');
  return `<div class="finance-metrics-grid">${cards}</div><p class="finance-method-note">European ${result.option} under Black–Scholes–Merton with continuous dividend yield. Theta is annualized, vega and rho are per unit change (not per percentage point), and values are per underlying share. Greeks are local sensitivities and should not be extrapolated across large market moves.</p>`;
}

export function riskResultMarkup(result) {
  const cards = [
    metric(`Historical VaR (${Math.round(result.confidence * 100)}%)`, percent(result.historicalVaR)),
    metric(`Historical Expected Shortfall (${Math.round(result.confidence * 100)}%)`, percent(result.historicalExpectedShortfall)),
    metric('Normal parametric VaR', percent(result.parametricVaR)),
    metric('Normal parametric ES', percent(result.parametricExpectedShortfall)),
    metric('Annualized volatility', percent(result.annualizedVolatility)),
    metric('Maximum drawdown', percent(result.maxDrawdown))
  ].join('');
  return `<div class="finance-metrics-grid">${cards}</div>${financeLineChart([{ label: 'Wealth index', values: result.wealth }], 'Historical wealth index')}<p class="finance-method-note">${esc(result.note)}</p>`;
}

export function bondResultMarkup(result) {
  const cards = [
    metric('Clean model price', money(result.price), result.premiumDiscount.toUpperCase()),
    metric('Macaulay duration', `${result.macaulayDuration.toFixed(3)} years`),
    metric('Modified duration', result.modifiedDuration.toFixed(3)),
    metric('Convexity', result.convexity.toFixed(3)),
    metric('Exact shocked price', money(result.shockedPrice), `Yield ${(result.shockedYield * 100).toFixed(2)}%`),
    metric('Duration + convexity estimate', money(result.approximateShockedPrice), `Exact price difference ${money(result.shockedPrice - result.price)}`)
  ].join('');
  return `<div class="finance-metrics-grid">${cards}</div><div class="finance-comparison-table"><div><span>Exact percentage price change</span><strong>${percent(result.exactPercentChange)}</strong></div><div><span>Duration + convexity approximation</span><strong>${percent(result.approximatePercentChange)}</strong></div></div><p class="finance-method-note">${esc(result.note)}</p>`;
}

export function yieldCurveResultMarkup(result) {
  const first = result.curve[0]; const last = result.curve.at(-1);
  const cards = [
    metric(`${first.tenor}Y spot rate`, percent(first.spotRate)),
    metric(`${last.tenor}Y spot rate`, percent(last.spotRate)),
    metric('Curve slope', `${(result.slope * 100).toFixed(2)} pp`, 'Last tenor minus first tenor'),
    metric('Longest-tenor discount factor', result.curve.at(-1).discountFactor.toFixed(4))
  ].join('');
  const chart = financeLineChart([
    { label: 'Spot zero rate', xValues: result.curve.map(point => point.tenor), values: result.curve.map(point => point.spotRate * 100) },
    { label: 'Interval forward rate', xValues: result.curve.map(point => point.tenor), values: result.curve.map(point => point.forwardRate * 100) }
  ], 'Spot and interval forward yield curve', { xSuffix: 'Y' });
  const rows = result.curve.map(point => `<tr><td>${point.tenor.toFixed(2)}Y</td><td>${(point.spotRate * 100).toFixed(3)}%</td><td>${point.discountFactor.toFixed(5)}</td><td>${(point.forwardRate * 100).toFixed(3)}%</td></tr>`).join('');
  return `<div class="finance-metrics-grid">${cards}</div>${chart}<div class="finance-comparison-table"><div><span>Tenor</span><strong>Spot / discount / forward</strong></div>${rows ? `<div class="finance-curve-table-wrap"><table class="finance-curve-table"><thead><tr><th>Tenor</th><th>Spot</th><th>DF</th><th>Interval forward</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}</div><p class="finance-method-note">${esc(result.sourceConvention)} Forwards are implied between the supplied zero-curve nodes; no bootstrapping from coupon-bond quotes is performed.</p>`;
}

export function stochasticResultMarkup(result) {
  const cards = [
    metric('Mean terminal value', result.meanTerminal.toFixed(3)),
    metric('Median terminal value', result.medianTerminal.toFixed(3)),
    metric('Paths / steps', `${result.paths.length} / ${result.steps}`)
  ].join('');
  return `<div class="finance-metrics-grid">${cards}</div>${financeLineChart(result.paths.map((values, index) => ({ label: `Path ${index + 1}`, values })), `${result.process.toUpperCase()} process sample paths`)}<p class="finance-method-note">Seed ${result.seed}. Each path is simulated from the stated assumptions. For the Ornstein–Uhlenbeck process, the long-run level and mean-reversion speed are user-specified.</p>`;
}

export function backtestResultMarkup(result) {
  const cards = [
    metric('Strategy total return', percent(result.totalReturn)),
    metric('Buy-and-hold total return', percent(result.benchmarkReturn)),
    metric('Annualized volatility', percent(result.annualizedVolatility)),
    metric('Sharpe ratio (rf = 0)', result.sharpeRatio === null ? '—' : result.sharpeRatio.toFixed(2)),
    metric('Maximum drawdown', percent(result.maxDrawdown)),
    metric('Trades / win rate', `${result.trades} / ${percent(result.winRate)}`)
  ].join('');
  return `<div class="finance-metrics-grid">${cards}</div>${financeLineChart([{ label: 'Moving-average strategy', values: result.equityCurve }, { label: 'Buy and hold', values: result.benchmarkCurve }], 'Strategy and benchmark equity curves')}<p class="finance-method-note">${esc(result.note)} ${result.observations} evaluated daily returns · Estimated turnover cost ${result.totalCosts.toFixed(4)} in return units.</p>`;
}

export function financeLabPage(state = {}) {
  const history = state.financeLabHistory || [];
  const sourceNote = 'Uses the bundled 252-observation synthetic market dataset. It is not connected to live quotes.';
  return `${renderPageHeader('STAGE M · QUANTITATIVE FINANCE', 'Simulation laboratory', 'Experiment with portfolios, stochastic models, option payoffs, market risk, fixed income, and trading rules. Change assumptions and inspect how the outputs respond.', '<span class="page-header-pill">7 interactive labs</span>')}
  <section class="finance-lab-banner"><div><div class="eyebrow">APPLIED QUANTITATIVE FINANCE</div><h2>Move from formulas to experiments.</h2><p>Each tool is deterministic where practical and documents its assumptions. Results are educational model outputs—not financial advice or investment recommendations.</p></div><div class="finance-lab-banner-stat"><strong>7</strong><span>simulation tools</span></div></section>
  <div class="finance-lab-notice"><span>ⓘ</span><p><strong>Synthetic-data notice.</strong> ${sourceNote} Simulated paths are model scenarios, not predictions. No external price feed is used.</p></div>
  <div class="finance-lab-grid">
    <section class="panel finance-lab-card" id="portfolio-lab">${toolHeading('01', '◫', 'Portfolio simulator', 'Estimate historical portfolio return, volatility, Sharpe ratio, and drawdown from three synthetic asset series.')}
      <div class="finance-form-grid">${numberField('portfolio-weight-a', 'Asset A allocation', 40, { min: 0, max: 100, step: 1, suffix: '%' })}${numberField('portfolio-weight-b', 'Asset B allocation', 35, { min: 0, max: 100, step: 1, suffix: '%' })}${numberField('portfolio-weight-c', 'Asset C allocation', 25, { min: 0, max: 100, step: 1, suffix: '%' })}${numberField('portfolio-risk-free', 'Annual risk-free rate', 3, { min: -20, max: 50, step: 0.1, suffix: '%' })}</div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-portfolio">Run portfolio analysis</button><span class="muted-note">Weights must total 100%.</span></div><div class="finance-output" id="finance-portfolio-output"><p class="finance-empty">Set an allocation and run the analysis.</p></div>
    </section>
    <section class="panel finance-lab-card" id="monte-carlo-lab">${toolHeading('02', '⌁', 'Monte Carlo simulator', 'Simulate terminal values under geometric Brownian motion with constant drift and volatility.')}
      <div class="finance-form-grid">${numberField('mc-initial', 'Initial value', 10000, { min: 0.01 })}${numberField('mc-drift', 'Annual drift', 8, { min: -200, max: 200, step: 0.1, suffix: '%' })}${numberField('mc-volatility', 'Annual volatility', 20, { min: 0, max: 500, step: 0.1, suffix: '%' })}${numberField('mc-years', 'Horizon', 1, { min: 0.01, max: 50, step: 0.25, suffix: 'years' })}${numberField('mc-paths', 'Simulation paths', 1000, { min: 100, max: 10000, step: 100 })}${numberField('mc-steps', 'Steps per year', 252, { min: 12, max: 2000, step: 12 })}<label class="field-label" for="mc-seed">Random seed<input id="mc-seed" type="number" value="2026" step="1"></label></div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-monte-carlo">Run Monte Carlo</button><span class="muted-note">Seeded for reproducibility.</span></div><div class="finance-output" id="finance-monte-carlo-output"><p class="finance-empty">Choose assumptions and run a simulation.</p></div>
    </section>
    <section class="panel finance-lab-card" id="options-lab">${toolHeading('03', '◇', 'Options laboratory', 'Compare common option strategies at expiration and explore how their payoff changes with the underlying price.')}
      <div class="finance-form-grid"><label class="field-label" for="options-strategy">Strategy<select id="options-strategy"><option value="long-call">Long call</option><option value="long-put">Long put</option><option value="covered-call">Covered call</option><option value="protective-put">Protective put</option><option value="bull-call-spread">Bull call spread</option></select></label>${numberField('options-spot', 'Initial underlying price', 100, { min: 0.01 })}${numberField('options-strike-1', 'Strike 1', 100, { min: 0.01 })}${numberField('options-strike-2', 'Strike 2', 110, { min: 0.01 })}${numberField('options-premium-1', 'Premium 1', 8, { min: 0 })}${numberField('options-premium-2', 'Premium 2', 3, { min: 0 })}${numberField('options-min', 'Chart price minimum', 50, { min: 0.01 })}${numberField('options-max', 'Chart price maximum', 150, { min: 0.02 })}</div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-options">Plot expiry payoff</button></div><div class="finance-output" id="finance-options-output"><p class="finance-empty">Select a strategy and plot its payoff.</p></div>
      <div class="finance-subtool-divider"></div><h3>Black–Scholes Greeks</h3><p class="finance-subtool-description">Uses the underlying price and first strike above, plus the volatility, risk-free rate, dividend yield, and time inputs below.</p><div class="finance-form-grid">${numberField('greeks-volatility', 'Annual volatility', 20, { min: 0.01, max: 500, step: 0.1, suffix: '%' })}${numberField('greeks-rate', 'Risk-free rate', 5, { min: -500, max: 500, step: 0.1, suffix: '%' })}${numberField('greeks-dividend', 'Continuous dividend yield', 0, { min: -500, max: 500, step: 0.1, suffix: '%' })}${numberField('greeks-time', 'Time to expiry', 1, { min: 0.001, max: 100, step: 0.1, suffix: 'years' })}<label class="field-label" for="greeks-option">Option type<select id="greeks-option"><option value="call">European call</option><option value="put">European put</option></select></label></div><div class="finance-tool-actions"><button class="button button-secondary" data-action="finance-run-greeks">Calculate price and Greeks</button></div><div class="finance-output" id="finance-greeks-output"><p class="finance-empty">Calculate delta, gamma, theta, vega, and rho.</p></div>
    </section>
    <section class="panel finance-lab-card" id="risk-lab">${toolHeading('04', '⌗', 'Risk management lab', 'Compare historical and normal-parametric VaR and Expected Shortfall using daily synthetic returns.')}
      <div class="finance-form-grid"><label class="field-label" for="risk-asset">Return series<select id="risk-asset"><option value="asset_a">Asset A</option><option value="asset_b">Asset B</option><option value="asset_c">Asset C</option><option value="equal">Equal-weight portfolio</option></select></label><label class="field-label" for="risk-confidence">Confidence level<select id="risk-confidence"><option value="0.95">95%</option><option value="0.99">99%</option></select></label></div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-risk">Calculate tail risk</button></div><div class="finance-output" id="finance-risk-output"><p class="finance-empty">Choose a return series and confidence level.</p></div>
    </section>
    <section class="panel finance-lab-card" id="fixed-income-lab">${toolHeading('05', '▤', 'Fixed-income laboratory', 'Price a level-coupon bond and explore duration/convexity sensitivity to a parallel yield shift.')}
      <div class="finance-form-grid">${numberField('bond-face', 'Face value', 1000, { min: 0.01 })}${numberField('bond-coupon', 'Annual coupon rate', 5, { min: 0, max: 200, step: 0.1, suffix: '%' })}${numberField('bond-yield-stage-m', 'Annual yield', 6, { min: -90, max: 100, step: 0.1, suffix: '%' })}${numberField('bond-years-stage-m', 'Maturity', 5, { min: 0.1, max: 100, step: 0.5, suffix: 'years' })}<label class="field-label" for="bond-frequency-stage-m">Coupon frequency<select id="bond-frequency-stage-m"><option value="1">Annual</option><option value="2" selected>Semiannual</option><option value="4">Quarterly</option><option value="12">Monthly</option></select></label>${numberField('bond-shock-stage-m', 'Parallel yield shift', 1, { min: -50, max: 50, step: 0.1, suffix: 'percentage points' })}</div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-bond">Price bond and calculate sensitivities</button><span class="muted-note">Maturity × coupon frequency must be a whole number of coupon periods.</span></div><div class="finance-output" id="finance-bond-output"><p class="finance-empty">Enter bond assumptions and calculate.</p></div>
      <div class="finance-subtool-divider"></div><h3>Yield-curve explorer</h3><p class="finance-subtool-description">Enter continuously compounded zero rates at five standard tenors. QuantCamp calculates the implied interval forward rate between each pair of supplied nodes.</p><div class="finance-form-grid finance-curve-inputs">${numberField('curve-1y', '1-year spot', 4.2, { min: -99, max: 200, step: 0.01, suffix: '%' })}${numberField('curve-2y', '2-year spot', 4.3, { min: -99, max: 200, step: 0.01, suffix: '%' })}${numberField('curve-3y', '3-year spot', 4.4, { min: -99, max: 200, step: 0.01, suffix: '%' })}${numberField('curve-5y', '5-year spot', 4.5, { min: -99, max: 200, step: 0.01, suffix: '%' })}${numberField('curve-10y', '10-year spot', 4.7, { min: -99, max: 200, step: 0.01, suffix: '%' })}</div><div class="finance-tool-actions"><button class="button button-secondary" data-action="finance-run-yield-curve">Build spot and forward curves</button></div><div class="finance-output" id="finance-yield-curve-output"><p class="finance-empty">Update the zero rates and build the curve.</p></div>
    </section>
    <section class="panel finance-lab-card" id="stochastic-lab">${toolHeading('06', '∿', 'Stochastic process simulator', 'Generate sample paths for geometric Brownian motion, Brownian motion with drift, or an Ornstein–Uhlenbeck process. Drift applies to GBM/Brownian motion; OU uses its long-run level and reversion speed.')}
      <div class="finance-form-grid"><label class="field-label" for="process-type">Process<select id="process-type"><option value="gbm">Geometric Brownian motion</option><option value="brownian">Brownian motion with drift</option><option value="ou">Ornstein–Uhlenbeck</option></select></label>${numberField('process-initial', 'Initial value', 100)}${numberField('process-drift', 'Drift', 8, { min: -200, max: 200, step: 0.1, suffix: '%' })}${numberField('process-volatility', 'Volatility', 20, { min: 0, max: 500, step: 0.1, suffix: '%' })}${numberField('process-years', 'Horizon', 1, { min: 0.01, max: 50, step: 0.25, suffix: 'years' })}${numberField('process-steps', 'Steps', 252, { min: 10, max: 2000, step: 1 })}${numberField('process-paths', 'Sample paths', 12, { min: 1, max: 40, step: 1 })}${numberField('process-level', 'OU long-run level', 100)}${numberField('process-speed', 'OU mean-reversion speed', 1.5, { min: 0, max: 100, step: 0.1 })}<label class="field-label" for="process-seed">Random seed<input id="process-seed" type="number" value="2026"></label></div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-process">Simulate process paths</button></div><div class="finance-output" id="finance-process-output"><p class="finance-empty">Choose a process and run the simulation.</p></div>
    </section>
    <section class="panel finance-lab-card" id="backtest-lab">${toolHeading('07', '↗', 'Strategy backtesting', 'Test a long-only moving-average crossover against buy-and-hold using synthetic daily prices and explicit turnover costs.')}
      <div class="finance-form-grid"><label class="field-label" for="backtest-asset">Synthetic price series<select id="backtest-asset"><option value="asset_a">Asset A</option><option value="asset_b">Asset B</option><option value="asset_c">Asset C</option></select></label>${numberField('backtest-short', 'Short window', 20, { min: 2, max: 200, step: 1 })}${numberField('backtest-long', 'Long window', 60, { min: 3, max: 240, step: 1 })}${numberField('backtest-cost', 'Transaction cost', 5, { min: 0, max: 500, step: 0.5, suffix: 'bps per position change' })}</div>
      <div class="finance-tool-actions"><button class="button button-primary" data-action="finance-run-backtest">Run backtest</button><span class="muted-note">No look-ahead signal timing.</span></div><div class="finance-output" id="finance-backtest-output"><p class="finance-empty">Choose parameters and run the backtest.</p></div>
    </section>
  </div>
  <section class="panel finance-history-panel"><div class="panel-heading"><div><div class="eyebrow">LOCAL SIMULATION HISTORY</div><h2>Recent experiments</h2><p>Saved assumptions and headline results. This history is separate from learning mastery and grades.</p></div><button class="button button-ghost" data-action="finance-clear-history">Clear history</button></div><div id="finance-history-list">${financeLabHistoryMarkup(history)}</div></section>
  <div class="finance-disclaimer"><strong>Model limitations.</strong> These tools omit many real-market frictions and assumptions. Historical results are sample-specific; GBM and other stochastic processes depend on chosen parameters; option payoffs are at expiry; bond analytics assume fixed contractual cash flows; the backtest is a simple illustrative rule. Validate data, assumptions, and code independently before using any model outside this learning environment.</div>`;
}
