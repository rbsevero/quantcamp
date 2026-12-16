import { renderPageHeader } from '../components/layout.js';
import { esc } from '../core/utils.js';
import { formatMathNumber, evaluateExpression, sampleFunction, sampleNormalDensity, createPlotSvg } from '../core/math-workspace.js';

function historyMarkup(history = []) {
  const rows = [...history].slice(-6).reverse();
  return rows.length ? rows.map(item => `<div class="math-history-row"><span><strong>${esc(item.label || item.kind || 'Calculation')}</strong><small>${esc(item.expression || item.summary || '')}</small></span><b>${esc(item.result || '')}</b></div>`).join('') : '<p class="muted-copy math-empty-history">Your recent calculations will appear here.</p>';
}

export function mathWorkspacePage(state = {}) {
  const history = historyMarkup(state.mathWorkspaceHistory || []);
  const sampleFormula = evaluateExpression('sqrt(25) + 3^2 / 2');
  const initialFunctionPlot = createPlotSvg(sampleFunction('sin(x) * exp(-0.08*x)', { min: -10, max: 10 }), { title: 'Damped sine function' });
  const initialNormalPlot = createPlotSvg(sampleNormalDensity({ mean: 0, standardDeviation: 1 }), { title: 'Standard normal density' });
  return `${renderPageHeader('QUANTITATIVE COMPUTING','Interactive Math Workspace','Explore equations, graph functions, inspect probability distributions, calculate financial models, and work with matrices—all in one place.', '<a class="button button-secondary" href="#/playground">Open Python playground ↗</a>')}
  <section class="math-lab-banner panel"><div><span class="eyebrow">A COMPUTATIONAL NOTEBOOK FOR QUANT LEARNING</span><h2>From notation to numerical intuition.</h2><p>Each tool is designed to help you test an idea, inspect how a model behaves, and connect the mathematics to quantitative finance.</p></div><div class="math-lab-stats"><span><b>8</b><small>INTERACTIVE TOOLS</small></span><span><b>0</b><small>EXTERNAL API KEYS</small></span></div></section>
  <div class="math-workspace-grid">
    <section class="panel math-tool-card math-equation-card"><div class="math-tool-heading"><span class="math-tool-icon">𝑓</span><div><div class="eyebrow">00 · EQUATION EDITOR</div><h2>Write and render LaTeX</h2><p>Enter a mathematical expression and preview its typeset form.</p></div></div>
      <label class="field-label" for="math-equation-source">LaTeX source</label><textarea id="math-equation-source" rows="3" spellcheck="false">\\frac{1}{\\sigma\\sqrt{2\\pi}}\\exp\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)</textarea>
      <div class="math-tool-actions"><button class="button button-primary" data-action="math-render-equation">Render equation</button><small class="muted-note">Safe subset of LaTeX math commands · 1,000 characters max</small></div>
      <div class="math-equation-preview" id="math-equation-preview" data-math-render>\\[\\frac{1}{\\sigma\\sqrt{2\\pi}}\\exp\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)\\]</div><small class="math-render-status" id="math-equation-status" data-math-status>LaTeX rendering loads when available.</small>
    </section>
    <section class="panel math-tool-card math-calculator-card"><div class="math-tool-heading"><span class="math-tool-icon">∑</span><div><div class="eyebrow">01 · NUMERIC ENGINE</div><h2>Expression calculator</h2><p>Evaluate a bounded mathematical expression without running JavaScript.</p></div></div>
      <label class="field-label" for="math-expression">Expression</label><div class="math-expression-input"><input id="math-expression" value="${esc('sqrt(25) + 3^2 / 2')}" maxlength="180" spellcheck="false"><button class="button button-primary" data-action="math-evaluate">Evaluate</button></div>
      <div class="math-expression-examples"><button data-action="math-example" data-expression="(1+0.08/4)^(4*3)">Compound factor</button><button data-action="math-example" data-expression="ln(105/100)">Log return</button><button data-action="math-example" data-expression="sqrt(0.04*252)">Annualized volatility</button></div>
      <div class="math-result-panel" id="math-calculator-result" aria-live="polite"><span>RESULT</span><strong>${formatMathNumber(sampleFormula)}</strong><small>Try +, −, *, /, ^, parentheses, pi, e, and functions such as sqrt(), ln(), exp(), sin(), min(), and max().</small></div>
    </section>

    <section class="panel math-tool-card"><div class="math-tool-heading"><span class="math-tool-icon">′</span><div><div class="eyebrow">02 · CALCULUS EXPLORER</div><h2>Numerical derivative lab</h2><p>Estimate first and second derivatives with central finite differences.</p></div></div>
      <label class="field-label">Function f(x)<input id="math-derivative-expression" value="x^3 - 2*x" maxlength="180" spellcheck="false"></label>
      <div class="math-input-row"><label class="field-label">Evaluation point (x₀)<input id="math-derivative-at" type="number" value="2" step="any"></label><label class="field-label">Step size (h)<input id="math-derivative-step" type="number" value="0.001" min="0.000001" max="1" step="any"></label></div>
      <button class="button button-primary" data-action="math-derive-numerically">Estimate derivatives</button><div class="math-result-panel compact" id="math-derivative-result" aria-live="polite"><span>NUMERICAL DERIVATIVES</span><strong>f′(2) ≈ 10</strong><small>For f(x) = x³ − 2x, f″(2) ≈ 12.</small></div>
      <div class="math-formula-display" data-math-render>\\[f'(x_0)\\approx\\frac{f(x_0+h)-f(x_0-h)}{2h}\\]</div><small class="math-render-status" data-math-status>LaTeX rendering loads when available.</small>
    </section>
    <section class="panel math-tool-card"><div class="math-tool-heading"><span class="math-tool-icon">⌁</span><div><div class="eyebrow">03 · FUNCTION EXPLORER</div><h2>Graph a function</h2><p>Plot y = f(x) over a range you choose. Discontinuities are left as gaps.</p></div></div>
      <label class="field-label" for="math-plot-expression">Function y =</label><input id="math-plot-expression" value="sin(x) * exp(-0.08*x)" maxlength="180" spellcheck="false">
      <div class="math-input-row"><label class="field-label">x minimum<input id="math-plot-min" type="number" value="-10" step="any"></label><label class="field-label">x maximum<input id="math-plot-max" type="number" value="10" step="any"></label></div>
      <div class="math-tool-actions"><button class="button button-primary" data-action="math-plot-function">Plot function</button><span class="muted-note">121 sample points · SVG output</span></div>
      <div class="math-plot-container" id="math-function-plot" aria-live="polite">${initialFunctionPlot}</div>
    </section>

    <section class="panel math-tool-card"><div class="math-tool-heading"><span class="math-tool-icon">∫</span><div><div class="eyebrow">04 · PROBABILITY LAB</div><h2>Normal distribution explorer</h2><p>Change μ and σ to see how location and dispersion affect the density curve.</p></div></div>
      <div class="math-input-row"><label class="field-label">Mean (μ)<input id="math-normal-mean" type="number" value="0" step="any"></label><label class="field-label">Standard deviation (σ)<input id="math-normal-sd" type="number" value="1" min="0.001" step="any"></label></div>
      <div class="math-tool-actions"><button class="button button-primary" data-action="math-plot-normal">Update distribution</button><span class="muted-note">Normal probability density</span></div>
      <div class="math-plot-container" id="math-normal-plot" aria-live="polite">${initialNormalPlot}</div>
      <div class="math-formula-display" data-math-render>\\[f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\exp\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)\\]</div><small class="math-render-status" data-math-status>LaTeX rendering loads when available.</small>
    </section>

    <section class="panel math-tool-card"><div class="math-tool-heading"><span class="math-tool-icon">↗</span><div><div class="eyebrow">05 · INTEREST ACCUMULATION</div><h2>Compound growth calculator</h2><p>Compare periodic compounding under a fixed annual nominal rate.</p></div></div>
      <div class="math-input-row"><label class="field-label">Present value<input id="compound-pv" type="number" value="10000" min="0" step="any"></label><label class="field-label">Annual rate (%)<input id="compound-rate" type="number" value="6" step="any"></label></div>
      <div class="math-input-row"><label class="field-label">Years<input id="compound-years" type="number" value="5" min="0" step="any"></label><label class="field-label">Compounds / year<input id="compound-frequency" type="number" value="12" min="1" step="1"></label></div>
      <button class="button button-primary" data-action="math-compound-growth">Calculate future value</button>
      <div class="math-result-panel compact" id="math-compound-result" aria-live="polite"><span>FUTURE VALUE</span><strong>—</strong><small>Enter assumptions and calculate.</small></div>
      <div class="math-formula-display" data-math-render>\\[FV=PV\\left(1+\\frac{j}{m}\\right)^{mT}\\]</div><small class="math-render-status" data-math-status>LaTeX rendering loads when available.</small>
    </section>
    <section class="panel math-tool-card math-finance-card"><div class="math-tool-heading"><span class="math-tool-icon">◇</span><div><div class="eyebrow">06 · FINANCIAL MODEL</div><h2>Black–Scholes option pricing</h2><p>European option price under the Black–Scholes–Merton assumptions, with continuous dividend yield.</p></div></div>
      <div class="math-input-row"><label class="field-label">Spot price (S)<input id="bs-spot" type="number" value="100" min="0.01" step="any"></label><label class="field-label">Strike (K)<input id="bs-strike" type="number" value="100" min="0.01" step="any"></label></div>
      <div class="math-input-row"><label class="field-label">Risk-free rate (r, %)<input id="bs-rate" type="number" value="5" step="any"></label><label class="field-label">Volatility (σ, %)<input id="bs-volatility" type="number" value="20" min="0.01" step="any"></label></div>
      <div class="math-input-row"><label class="field-label">Time to maturity (years)<input id="bs-time" type="number" value="1" min="0.001" step="any"></label><label class="field-label">Dividend yield (q, %)<input id="bs-dividend" type="number" value="0" step="any"></label></div>
      <div class="math-tool-actions"><label class="field-label math-inline-select">Option type<select id="bs-option"><option value="call">Call</option><option value="put">Put</option></select></label><button class="button button-primary" data-action="math-black-scholes">Calculate price</button></div>
      <div class="math-result-panel compact" id="math-black-scholes-result" aria-live="polite"><span>OPTION VALUE</span><strong>—</strong><small>Enter model assumptions and calculate.</small></div>
      <div class="math-formula-display" data-math-render>\\[C=S e^{-qT}N(d_1)-K e^{-rT}N(d_2)\\]<span>\\[P=K e^{-rT}N(-d_2)-S e^{-qT}N(-d_1)\\]</span></div><small class="math-render-status" data-math-status>LaTeX rendering loads when available.</small>
    </section>

    <section class="panel math-tool-card"><div class="math-tool-heading"><span class="math-tool-icon">▦</span><div><div class="eyebrow">07 · LINEAR ALGEBRA</div><h2>2 × 2 matrix explorer</h2><p>Inspect the determinant and inverse. A singular matrix has no inverse.</p></div></div>
      <div class="matrix-entry" aria-label="Enter four values for a two by two matrix"><input id="matrix-a" type="number" value="2" step="any" aria-label="Row 1 column 1"><input id="matrix-b" type="number" value="1" step="any" aria-label="Row 1 column 2"><input id="matrix-c" type="number" value="5" step="any" aria-label="Row 2 column 1"><input id="matrix-d" type="number" value="3" step="any" aria-label="Row 2 column 2"></div>
      <button class="button button-primary" data-action="math-matrix-analyze">Analyze matrix</button><div class="math-matrix-result" id="math-matrix-result" aria-live="polite"><span>DETERMINANT</span><strong>1</strong><small>Inverse exists because the determinant is non-zero.</small></div>
      <div class="math-formula-display" data-math-render>\\[A^{-1}=\\frac{1}{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}\\]</div><small class="math-render-status" data-math-status>LaTeX rendering loads when available.</small>
    </section>
  </div>

  <section class="panel math-history-panel"><div class="panel-heading"><div><div class="eyebrow">YOUR COMPUTATION TRAIL</div><h2>Recent calculations</h2><p>Saved locally on this device. These entries are a working history, not graded assessment evidence.</p></div><button class="button button-ghost button-small" data-action="math-history-clear">Clear history</button></div><div class="math-history-list" id="math-history-list">${history}</div></section>
  <section class="math-reference-note"><span>ⓘ</span><p><strong>Model limitations:</strong> the expression calculator supports a small, explicit mathematical grammar; graph plots use numerical samples; the normal curve is a probability density; and Black–Scholes assumes European exercise and its standard continuous-time model assumptions. These tools support exploration, not financial advice or production trading decisions.</p></section>`;
}

export { historyMarkup };
