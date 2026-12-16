# Stage M — Quantitative Finance Simulation Laboratory

## Summary

Stage M adds an integrated Simulation Laboratory to the existing QuantCamp application. It extends the current vanilla-JavaScript architecture and reuses the existing deterministic synthetic market-price dataset and Black–Scholes pricing foundation. No runtime dependencies or external market-data services are added.

The page is available at `#/financelab` and from the existing application sidebar as **Simulation laboratory**.

## Included experiments

### 1. Portfolio simulator

The simulator reads the three synthetic adjusted-price series in `src/data/datasets.js` (252 observations per asset). It converts adjacent prices to simple daily returns, applies user-specified long-only weights, and calculates the weighted portfolio return series.

- Annualized arithmetic return = mean daily portfolio return × 252.
- Annualized volatility = sample standard deviation of daily portfolio returns × √252.
- Sharpe ratio = (annualized arithmetic return − annual risk-free rate) / annualized volatility.
- Maximum drawdown is measured from the cumulative wealth curve.

Weights must be non-negative and sum to 100%. No leverage, short selling, rebalancing, or transaction costs are modeled in this portfolio calculation.

### 2. Monte Carlo GBM

The Monte Carlo simulator models a positive asset/value process using geometric Brownian motion:

`S(t + Δt) = S(t) × exp((μ − σ²/2)Δt + σ√Δt Z)`

where `Z` is standard normal. A seeded xorshift generator and Box–Muller transform make a run reproducible for a given seed and assumptions. The engine reports the terminal-value mean, median, 5th and 95th percentiles, probability below the starting value, and a representative subset of paths.

Path count and steps per year must be positive integers; the path/step product is capped at two million simulated steps. Drift and volatility are constant assumptions; jumps, stochastic volatility, parameter uncertainty, and market frictions are omitted.

### 3. Options payoff strategies and Greeks

The expiry payoff explorer supports long calls, long puts, covered calls, protective puts, and bull call spreads. It reports the best and worst payoff within the chart range and estimates break-even points from the sampled payoff curve. Payoffs are per underlying share/option unit; no contract multiplier is applied.

The Greeks calculator uses the existing European Black–Scholes–Merton implementation with continuous dividend yield. It returns price, delta, gamma, theta, vega, and rho. Theta is annualized. Vega and rho are per 1.00 decimal-unit change, not per percentage point. Greeks are local model sensitivities, not a full revaluation under large shocks.

### 4. Risk management

The risk tool accepts daily simple returns from one of the synthetic assets or an equal-weight portfolio. It calculates historical VaR and Expected Shortfall, normal-parametric VaR and Expected Shortfall, annualized volatility, and maximum drawdown at 95% or 99% confidence.

Historical VaR is the negative empirical lower-tail quantile. Historical Expected Shortfall is the negative average return at or below that quantile. Parametric tail metrics assume normally distributed daily returns. These are signed loss thresholds; a negative value means the selected return quantile is a gain rather than a loss. The estimates describe this synthetic sample and are not forecasts.

### 5. Fixed income and yield curves

The coupon-bond calculator assumes fixed level coupons and principal repayment at maturity. Coupon frequencies are annual, semiannual, quarterly, or monthly. Maturity multiplied by coupon frequency must be a whole number of coupon periods; stub coupon conventions are not modeled. It calculates price, Macaulay duration, modified duration, convexity, and an exact repricing under a parallel yield shock. It also compares exact repricing with the duration-plus-convexity approximation:

`ΔP/P ≈ −D_modified × Δy + 0.5 × Convexity × (Δy)²`

The yield-curve explorer accepts continuously compounded zero rates at 1-, 2-, 3-, 5-, and 10-year nodes. It derives discount factors `DF(t) = exp(−z(t)t)` and interval continuously compounded forward rates `f(t₁,t₂) = ln(DF(t₁)/DF(t₂))/(t₂−t₁)`. The initial 0-to-first-tenor forward rate equals the first zero rate. Tenors are capped at 100 years. It does not bootstrap zero rates from coupon-bond market quotes.

### 6. Stochastic processes

The process simulator supports:

- Geometric Brownian motion (GBM).
- Brownian motion with drift.
- Ornstein–Uhlenbeck (OU) mean reversion.

The OU process uses its exact Gaussian one-step transition, avoiding instability from a simple Euler update at larger mean-reversion speeds. Sample paths are seeded for reproducibility and bounded to 40 paths and 50,000 total steps.

### 7. Moving-average backtest

The backtest compares a long-only moving-average crossover strategy with buy-and-hold on one synthetic asset series. The signal is calculated using information through the current close and applied to the following close-to-close return, avoiding look-ahead use of that next return. A one-way transaction cost in basis points is charged when the position changes.

The engine reports total return, annualized arithmetic return (mean daily return × 252), annualized volatility, Sharpe ratio (zero risk-free assumption), maximum drawdown, trades, and win rate. It does not model short sales, slippage, borrow fees, capacity, corporate actions, or out-of-sample parameter selection.

## Persistence

A bounded `financeLabHistory` array is added to the existing `quantcamp.phase1.v1` state. The store initializes the array when older saved state lacks it, limits history to the latest 40 completed simulation summaries, and clears it when the learner explicitly resets progress. Simulation history is not fed into lesson mastery, adaptive practice, or exam grades.

The existing storage key and all prior learner fields are preserved.

## Testing

`tests/stage-m.test.js` covers input validation and numerical behavior for all experiment engines, seeded reproducibility, portfolio constraints, Black–Scholes Greek signs, bond pricing and yield solving, OU process stability, backtest signal timing, accessible chart output, page wiring, and storage migration/history bounds.

## Known limitations

- Market-price data is bundled synthetic teaching data, not live or historical exchange data.
- The platform does not yet import user-supplied price files into these simulation tools.
- The portfolio simulator is long-only and has no transaction-cost/rebalance schedule.
- Monte Carlo assumes constant GBM parameters.
- Option Greeks use European Black–Scholes–Merton assumptions; payoff diagrams show expiry P&L.
- Risk measures are calculated from sample returns; normal-parametric metrics depend on the normality assumption.
- Bond cash flows are level fixed coupons; credit risk, taxes, settlement, day-count, embedded options, and curve bootstrapping are not modeled.
- The backtest is an illustrative single-asset rule, not an optimized or validated investment strategy.
- Browser automation was not available in the implementation environment; automated tests, syntax checks, validators, and the local HTTP smoke test are used for QA. This does not establish full browser-level compatibility.

All tools are educational model experiments. They do not provide investment advice or personalized investment recommendations.
