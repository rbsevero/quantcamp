import { renderPageHeader } from '../components/layout.js';
const refs=[
{group:'Probability',name:'Expected value',formula:'E[X] = Σ xᵢ pᵢ',detail:'For a discrete random variable, multiply each possible value by its probability and sum. Requires probabilities that sum to one and a finite expectation.'},
{group:'Probability',name:'Variance',formula:'Var(X) = E[(X − E[X])²]',detail:'The expected squared deviation from the mean. Equivalent to E[X²] − E[X]² when moments exist.'},
{group:'Statistics',name:'Sample variance',formula:'s² = Σ(xᵢ − x̄)² / (n − 1)',detail:'The Bessel-corrected estimator of population variance for independent, identically distributed observations with finite variance.'},
{group:'Financial Mathematics',name:'Present value',formula:'PV = Σ CFₜ / (1 + r)ᵗ',detail:'Discount future cash flows using a rate consistent with currency, timing, compounding, and risk assumptions.'},
{group:'Portfolio Theory',name:'Portfolio variance',formula:'σ²ₚ = wᵀΣw',detail:'w is the vector of portfolio weights and Σ is the covariance matrix of asset returns. Weights and return frequency must align.'},
{group:'Options',name:'Black–Scholes call',formula:'C = S₀N(d₁) − Ke⁻ʳᵀN(d₂)',detail:'European call on a non-dividend-paying asset under constant volatility and rate, lognormal dynamics, frictionless markets, and continuous trading.'},
{group:'Risk',name:'Parametric VaR',formula:'VaRα = −(μₚ + σₚ z₁₋α) × V',detail:'A normal-return approximation. Sign conventions vary; here VaR is reported as a positive loss threshold for portfolio value V.'},
{group:'Time Series',name:'Log return',formula:'rₜ = ln(Pₜ / Pₜ₋₁)',detail:'Continuously compounded return. Log returns add over time, but simple returns are generally used to aggregate portfolio value changes.'}
];
export function libraryPage(){return `${renderPageHeader('QUANT REFERENCE','Reference library','A searchable quick-reference collection of core formulas, assumptions, and interpretations.')}
<div class="panel" style="padding:18px"><input class="search-input" id="reference-search" placeholder="Search formulas, topics, assumptions…"><div class="reference-list" id="reference-list">${refs.map((r,i)=>`<article class="reference-item" data-search="${(r.group+' '+r.name+' '+r.formula+' '+r.detail).toLowerCase()}"><div class="eyebrow">${r.group.toUpperCase()}</div><h3>${r.name}</h3><div class="formula-block">${r.formula}</div><p>${r.detail}</p><button class="button button-ghost" data-action="reference-copy" data-index="${i}">Copy formula</button></article>`).join('')}</div></div>`}
export {refs};
