// Phase 17 · Stage D: second-lesson sequence for time series, volatility, inference, and causal regression.
// Batches: D1 = time-series-analysis (this file). Remaining items to append to `content`:
// financial-time-series, statistical-inference, regression-analysis (see README handoff).
const content = [
  {
    courseId: 'time-series-analysis',
    lessonId: 'arma-identification-estimation-forecasting',
    title: 'ARMA Model Identification, Estimation, and Forecasting',
    summary: 'Build the full ARMA workflow: weak stationarity, ACF and PACF, AR and MA derivations, identification, likelihood estimation, AIC/BIC selection, residual diagnostics, and rolling-origin forecast evaluation.',
    objectives: [
      'State the conditions for weak stationarity and compute autocovariances and autocorrelations for AR(1), MA(1), and ARMA(1,1) processes.',
      'Derive the AR(1) variance and autocorrelation and the MA(1) autocorrelation cutoff, and verify stationarity and invertibility conditions.',
      'Identify candidate ARMA orders from sample ACF and PACF patterns and explain where that identification fails.',
      'Estimate ARMA parameters by conditional least squares and Gaussian maximum likelihood, and choose among models with AIC and BIC.',
      'Evaluate a fitted model with Ljung–Box residual tests and rolling-origin out-of-sample forecasts against a benchmark.'
    ],
    terms: ['weak stationarity', 'autocovariance', 'autocorrelation function', 'partial autocorrelation', 'AR(p)', 'MA(q)', 'invertibility', 'ARMA(p,q)', 'Yule–Walker equations', 'conditional least squares', 'AIC', 'BIC', 'Ljung–Box test', 'rolling-origin evaluation'],
    sections: [
      ['Weak stationarity and why estimation needs it',
        'A process {Xₜ} is weakly stationary if three conditions hold: E[Xₜ] = μ is constant, Var(Xₜ) = γ(0) is finite and constant, and Cov(Xₜ, Xₜ₊ₕ) = γ(h) depends only on the lag h and not on calendar time t. These are second-moment conditions only; they do not require normality or independence.',
        'Stationarity is what makes a single historical path informative. Averages over time estimate ensemble moments only if the moments do not drift, so a sample mean or sample autocorrelation has a meaning. Without it, a rising price level produces spurious autocorrelation near one and every downstream ARMA statistic becomes uninterpretable.',
        'Prices are typically non-stationary while returns, spreads, and many growth rates are approximately stationary, which is why you difference or transform first. Weak stationarity is a modeling assumption to be checked with plots, unit-root tests, and rolling moments, not a property to assume because the model requires it.'],
      ['Autocovariance, autocorrelation, and the sample ACF',
        'The autocovariance is γ(h) = Cov(Xₜ, Xₜ₊ₕ) and the autocorrelation is ρ(h) = γ(h)/γ(0). Properties: γ(h) = γ(−h), ρ(0) = 1, and |ρ(h)| ≤ 1. The sample version uses r(h) = Σₜ (xₜ − x̄)(xₜ₊ₕ − x̄) / Σₜ (xₜ − x̄)², with the full-sample sum in the denominator.',
        'Worked check: for x = (1, 3, 2, 4), x̄ = 2.5 and deviations are (−1.5, 0.5, −0.5, 1.5). The lag-0 sum is 2.25 + 0.25 + 0.25 + 2.25 = 5. The lag-1 sum is (−1.5)(0.5) + (0.5)(−0.5) + (−0.5)(1.5) = −1.75, so r(1) = −1.75/5 = −0.35.',
        'Under white noise, r(h) is approximately N(0, 1/n), so the 95% band is ±1.96/√n. With n = 400 daily observations the band is ±0.098. Roughly one in twenty lags will breach it by chance, so judge patterns across lags, not single spikes, and remember that bands assume the null of independence.'],
      ['The AR(1) process: derivation and stationarity',
        'Let Xₜ = c + φXₜ₋₁ + εₜ with εₜ white noise of variance σ². Taking expectations in a stationary process gives μ = c + φμ, so μ = c/(1 − φ). Taking variances gives γ(0) = φ²γ(0) + σ², hence γ(0) = σ²/(1 − φ²), which is finite and positive only when |φ| < 1.',
        'Multiplying the demeaned equation by Xₜ₋ₕ − μ and taking expectations gives γ(h) = φγ(h − 1), so ρ(h) = φʰ. Equivalently, recursive substitution yields Xₜ − μ = Σⱼ φʲ εₜ₋ⱼ, an MA(∞) that converges in mean square exactly when |φ| < 1. The root of 1 − φz lies outside the unit circle.',
        'Numerical example with φ = 0.6 and σ² = 1: γ(0) = 1/0.64 = 1.5625, ρ(1) = 0.6, ρ(2) = 0.36, ρ(3) = 0.216. For macro series such as inflation or the term spread, φ is often 0.8 to 0.95, so shocks persist for many periods; the half-life of a shock is ln(0.5)/ln(φ).'],
      ['The MA(q) process: derivation and invertibility',
        'For Xₜ = μ + εₜ + θεₜ₋₁, the variance is γ(0) = σ²(1 + θ²) and the only nonzero autocovariance is γ(1) = θσ², because shocks two or more periods apart share no ε term. So ρ(1) = θ/(1 + θ²) and ρ(h) = 0 for h ≥ 2. For MA(q) the ACF cuts off after lag q.',
        'Since |θ/(1 + θ²)| ≤ 1/2, an MA(1) cannot generate a lag-one autocorrelation above 0.5 in absolute value. Both θ and 1/θ give the same ACF: for θ = 0.5, ρ(1) = 0.5/1.25 = 0.4, and for θ = 2, ρ(1) = 2/5 = 0.4. The two models are observationally equivalent in second moments.',
        'Invertibility selects the representation: with |θ| < 1, εₜ = Σⱼ (−θ)ʲ (Xₜ₋ⱼ − μ), so shocks are recoverable from past observations and forecasts can be built recursively. Software imposes invertibility by default. A finite MA is always stationary, so unlike AR models, the constraint is about identifiability and forecasting, not stationarity.'],
      ['ARMA(p,q), the PACF, and the Yule–Walker equations',
        'An ARMA(p,q) process is Xₜ − μ = Σᵢ φᵢ(Xₜ₋ᵢ − μ) + εₜ + Σⱼ θⱼ εₜ₋ⱼ. It is stationary when all roots of φ(z) = 1 − φ₁z − … − φₚzᵖ lie outside the unit circle and invertible when roots of θ(z) = 1 + θ₁z + … + θ_q z^q do. Mixed models are parsimonious: ARMA(1,1) can mimic a long AR or MA.',
        'For ARMA(1,1), ρ(1) = (1 + φθ)(φ + θ)/(1 + 2φθ + θ²) and ρ(h) = φρ(h − 1) for h ≥ 2. With φ = 0.5 and θ = 0.4: ρ(1) = (1.2)(0.9)/1.56 ≈ 0.692 and ρ(2) ≈ 0.346. The ACF decays geometrically after an irregular first value, which is the signature of a mixed model.',
        'The partial autocorrelation α(h) is the correlation between Xₜ and Xₜ₋ₕ after removing the linear effect of the intermediate lags. It is the last coefficient φₕₕ in the best linear AR(h) fit, computed from the Yule–Walker equations γ(h) = Σⱼ φⱼγ(h − j) by the Durbin–Levinson recursion. For AR(p) it is zero beyond lag p.'],
      ['Identification with ACF and PACF, and its limits',
        'The standard rules: AR(p) has an ACF that tails off and a PACF that cuts off after p; MA(q) has an ACF that cuts off after q and a PACF that tails off; ARMA(p,q) has both tailing off. Example: ACF spikes at lags 1 and 2 only, with a geometrically decaying PACF, suggests MA(2), not AR(2).',
        'The rules are weak in practice. Sample ACF values have standard errors near 1/√n, so cutoffs are blurry; tails off versus cuts off is a visual judgment; and ARMA orders are poorly identified when the AR and MA polynomials nearly share a root, since (1 − 0.5L)Xₜ = (1 − 0.5L)εₜ is just white noise. Parameter redundancy shows up as huge standard errors.',
        'Therefore treat ACF and PACF as generators of a small candidate set, not as a final verdict. Fit several candidates, compare information criteria, check residuals, and test out-of-sample. Identification also presumes stationarity, no structural breaks, and roughly homoskedastic errors, which fail routinely in daily asset returns and in macro data spanning regime changes.'],
      ['Estimation: conditional least squares, maximum likelihood, and AIC/BIC',
        'For an AR(p) the conditional least squares estimator is OLS of Xₜ on its p lags, conditioning on the first p observations. For AR(1), φ̂ = Σ(Xₜ − X̄)(Xₜ₋₁ − X̄)/Σ(Xₜ₋₁ − X̄)², and asymptotically Var(φ̂) ≈ (1 − φ²)/n. With φ = 0.6 and n = 400, the standard error is √(0.64/400) = 0.04.',
        'Under Gaussian innovations the conditional log-likelihood is ℓ = −(n/2) ln(2πσ²) − SSE/(2σ²), maximized at σ̂² = SSE/n. Models with MA terms are nonlinear in θ because εₜ must be reconstructed recursively, so exact maximum likelihood uses the Kalman filter or innovations algorithm with numerical optimization, and starting values matter.',
        'AIC = −2ℓ + 2k and BIC = −2ℓ + k ln n trade fit against parameters. Example: n = 500, AR(1) has σ̂² = 1.00 and AR(2) has σ̂² = 0.99. The fit gain is 500·ln(0.99) ≈ −5.03. AIC changes by −5.03 + 2 = −3.03, favoring AR(2); BIC changes by −5.03 + 6.21 = +1.19, favoring AR(1). BIC is consistent; AIC tends to overfit.'],
      ['Residual diagnostics, rolling-origin forecasting, and financial use',
        'If the model is adequate, standardized residuals should look like white noise. The Ljung–Box statistic is Q = n(n + 2) Σₖ₌₁ʰ r(k)²/(n − k), approximately χ² with h − p − q degrees of freedom. A small p-value means leftover serial dependence. Also inspect squared residuals, because ARMA residuals of returns usually show volatility clustering that the model does not capture.',
        'For AR(1), the h-step forecast is X̂ₜ₊ₕ = μ + φʰ(Xₜ − μ) and its error variance is σ²(1 − φ²ʰ)/(1 − φ²), which rises toward γ(0). With φ = 0.6 and Xₜ − μ = 2, the one-step forecast deviation is 1.2 and the two-step is 0.72. Long-horizon forecasts therefore revert to the unconditional mean.',
        'Rolling-origin evaluation refits the model on data through time t, forecasts t + 1, then advances the origin, avoiding look-ahead. Compare RMSE with a naive benchmark such as the historical mean or the random walk. Daily index returns have tiny autocorrelations, so ARMA seldom beats the mean; persistent series such as inflation or yield spreads are where ARMA earns its place.']
    ],
    check: {
      question: 'For n = 500 observations of a stationary series, the sample ACF has significant spikes at lags 1 and 2 and is within ±1.96/√n beyond lag 2, while the sample PACF decays geometrically over many lags. Which model is the best first candidate, and why?',
      choices: ['AR(2), because two ACF spikes indicate two autoregressive lags', 'MA(2), because the ACF cuts off after lag 2 while the PACF tails off', 'ARMA(1,1), because any decaying PACF indicates a mixed model', 'White noise, because the ACF values are small'],
      answer: 1,
      explanation: 'An MA(q) process has autocovariances that vanish beyond lag q, so its ACF cuts off after q, whereas its PACF decays because an invertible MA is an infinite-order AR. The pattern here is the MA(2) signature. AR(2) would show the reverse: an ACF that tails off and a PACF that cuts off after lag 2. An ARMA(1,1) would show both tailing off, and significant spikes at lags 1 and 2 rule out white noise. Remember that this is a candidate to be confirmed by AIC/BIC and residual tests, not a final conclusion.'
    },
    extra: [
      { question: "An AR(1) process has φ = 0.8 and innovation variance σ² = 1. What are its lag-2 autocorrelation and unconditional variance?", choices: ["ρ(2) = 0.64 and γ(0) = 1/0.36 ≈ 2.78", "ρ(2) = 0.80 and γ(0) = 1.00", "ρ(2) = 0.64 and γ(0) = 1/(1 − 0.8) = 5.00", "ρ(2) = 1.60 and γ(0) ≈ 2.78"], answer: 0, explanation: "Autocorrelations of an AR(1) decay geometrically, ρ(h) = φʰ, so ρ(2) = 0.64. The variance is σ²/(1 − φ²) = 1/0.36 ≈ 2.78. Option 2 ignores the decay and the variance inflation from persistence, option 3 divides by 1 − φ instead of 1 − φ², and option 4 adds lags instead of compounding them, which would also violate |ρ| ≤ 1." },
      { question: "With n = 1,000 observations, moving from an AR(1) to an AR(2) lowers the residual variance estimate from 1.000 to 0.995. The fit gain is 1,000·ln(0.995) ≈ −5.01 and AR(2) has one extra parameter. Which statement is correct?", choices: ["AIC and BIC both choose AR(2)", "AIC and BIC both choose AR(1)", "AIC chooses AR(1) and BIC chooses AR(2)", "AIC chooses AR(2) and BIC chooses AR(1)"], answer: 3, explanation: "The AIC penalty for one extra parameter is 2, so AIC changes by −5.01 + 2 = −3.01 and prefers AR(2). The BIC penalty is ln(1,000) ≈ 6.91, so BIC changes by −5.01 + 6.91 = +1.90 and prefers AR(1). BIC penalizes complexity more heavily as n grows and is consistent for the true order, while AIC is more willing to add lags." }
    ],
    code: {
      prompt: 'Build a small, fully deterministic ARMA workflow in pure Python. The series x is an AR(1) path with true φ = 0.6 generated by a seeded linear congruential generator. Implement sample_acf, durbin_levinson (returning the PACF and the innovation-variance ratios), the AR(1) least-squares estimate, BIC order selection, and the Ljung–Box statistic for the residuals. Store results in acf, pacf, best_p_bic, phi_hat, resid, and q_stat.',
      starterCode: `import math

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def simulate_ar1(n, phi, burn=200, seed=7):
    eps = lcg_normals(n + burn, seed)
    x = [0.0] * (n + burn)
    for t in range(1, n + burn):
        x[t] = phi * x[t - 1] + eps[t]
    return x[burn:]

def sample_acf(x, max_lag):
    # Return [r(0), ..., r(max_lag)] using the full-sample denominator.
    return []

def durbin_levinson(rho, K):
    # Return (pacf for lags 1..K, ratios v_0..v_K) where v_k = prod(1 - phi_jj^2).
    return [], []

def ljung_box(resid, h):
    # Q = n(n+2) * sum r(k)^2 / (n-k), k = 1..h
    return 0.0

x = simulate_ar1(1500, 0.6)
n = len(x)
acf = []
pacf = []
best_p_bic = None
phi_hat = None
resid = []
q_stat = None
# TODO: fill acf, pacf, best_p_bic (search p = 0..4), phi_hat (OLS on demeaned x), resid, q_stat (h = 10)
`,
      solutionCode: `import math

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def simulate_ar1(n, phi, burn=200, seed=7):
    eps = lcg_normals(n + burn, seed)
    x = [0.0] * (n + burn)
    for t in range(1, n + burn):
        x[t] = phi * x[t - 1] + eps[t]
    return x[burn:]

def sample_acf(x, max_lag):
    n = len(x)
    m = sum(x) / n
    d = [v - m for v in x]
    c0 = sum(v * v for v in d)
    return [sum(d[t] * d[t + h] for t in range(n - h)) / c0 for h in range(max_lag + 1)]

def durbin_levinson(rho, K):
    prev, pacf, ratio, v = [], [], [1.0], 1.0
    for k in range(1, K + 1):
        num = rho[k] - sum(prev[j] * rho[k - 1 - j] for j in range(k - 1))
        pkk = num / v
        prev = [prev[j] - pkk * prev[k - 2 - j] for j in range(k - 1)] + [pkk]
        v *= (1 - pkk ** 2)
        pacf.append(pkk)
        ratio.append(v)
    return pacf, ratio

def ljung_box(resid, h):
    r = sample_acf(resid, h)
    n = len(resid)
    return n * (n + 2) * sum(r[k] ** 2 / (n - k) for k in range(1, h + 1))

x = simulate_ar1(1500, 0.6)
n = len(x)
acf = sample_acf(x, 10)
pacf, ratio = durbin_levinson(acf, 10)
mean_x = sum(x) / n
gamma0 = sum((v - mean_x) ** 2 for v in x) / n
bics = []
for p in range(0, 5):
    sigma2 = gamma0 * ratio[p]
    bics.append(n * math.log(sigma2) + (p + 1) * math.log(n))
best_p_bic = bics.index(min(bics))
d = [v - mean_x for v in x]
phi_hat = sum(d[t] * d[t - 1] for t in range(1, n)) / sum(d[t - 1] ** 2 for t in range(1, n))
resid = [d[t] - phi_hat * d[t - 1] for t in range(1, n)]
q_stat = ljung_box(resid, 10)
`,
      testCode: `assert len(acf) == 11 and len(pacf) == 10, 'acf must hold lags 0..10 and pacf lags 1..10: implement sample_acf and durbin_levinson'
assert abs(acf[0] - 1.0) < 1e-12
assert abs(sample_acf([1, 3, 2, 4], 1)[1] - (-1.75 / 5)) < 1e-12
assert abs(pacf[0] - acf[1]) < 1e-12
assert all(abs(p) < 3 / math.sqrt(n) for p in pacf[1:]), pacf
pac_check, ratio_check = durbin_levinson([1.0, 0.6, 0.36, 0.216], 3)
assert abs(pac_check[0] - 0.6) < 1e-12 and abs(pac_check[1]) < 1e-12 and abs(pac_check[2]) < 1e-12
assert abs(ratio_check[1] - 0.64) < 1e-12
assert best_p_bic == 1, best_p_bic
assert abs(phi_hat - 0.6) < 0.06, phi_hat
assert abs(phi_hat - pacf[0]) < 0.01
assert len(resid) == n - 1
assert q_stat < 16.92, q_stat
assert ljung_box(x, 10) > 16.92`,
      hint: 'For the PACF, φ_kk = (ρ_k − Σ_{j<k} φ_{k−1,j} ρ_{k−j}) / v_{k−1}; then update φ_{k,j} = φ_{k−1,j} − φ_kk φ_{k−1,k−j} and v_k = v_{k−1}(1 − φ_kk²). Compute BIC as n·ln(σ²_p) + (p+1)·ln n with σ²_p = γ(0)·v_p.'
    }
  },
  {
    courseId: 'financial-time-series',
    lessonId: 'garch-models-volatility-forecasting',
    title: 'GARCH Models and Financial Volatility Forecasting',
    summary: 'Model volatility clustering with ARCH and GARCH, interpret ω, α, β and persistence, capture leverage with GJR-GARCH and EGARCH, forecast conditional variance, and backtest VaR against realized volatility.',
    objectives: [
      'Explain volatility clustering and distinguish conditional from unconditional variance using ε² autocorrelation.',
      'Derive the ARCH(1) and GARCH(1,1) unconditional variance and the ARMA(1,1) representation of squared shocks.',
      'State positivity and covariance-stationarity constraints and compute persistence, long-run variance, and half-life.',
      'Specify GJR-GARCH and EGARCH models and compute asymmetric variance responses to positive and negative shocks.',
      'Produce multi-step variance forecasts and evaluate VaR with a Kupiec backtest and realized-volatility comparisons.'
    ],
    terms: ['conditional heteroskedasticity', 'volatility clustering', 'ARCH', 'GARCH', 'persistence', 'long-run variance', 'half-life', 'leverage effect', 'GJR-GARCH', 'EGARCH', 'quasi-maximum likelihood', 'realized volatility', 'Value at Risk', 'Kupiec test'],
    sections: [
      ['Volatility clustering and conditional heteroskedasticity',
        'Write a return as rₜ = μ + εₜ with εₜ = σₜzₜ, where zₜ has mean 0 and variance 1 and σₜ² = Var(εₜ | Fₜ₋₁) is the conditional variance. Conditional heteroskedasticity means σₜ² changes with the information set, even while the unconditional variance stays constant.',
        'The empirical signature is that returns are nearly uncorrelated, yet squared or absolute returns are strongly positively autocorrelated: large moves follow large moves of either sign. A Ljung–Box test on εₜ² or Engle’s ARCH-LM test, a regression of εₜ² on its own lags, detects this. Calm and turbulent regimes alternate.',
        'Mixing over a time-varying σₜ also produces fat tails. Even with Gaussian zₜ, the unconditional distribution of εₜ has excess kurtosis. Many risk models that assume constant variance therefore understate tail losses just after a shock. Modeling σₜ² directly is the aim of this lesson, not predicting the sign of returns.'],
      ['ARCH(q): specification and derivation',
        'Engle’s ARCH(q) model sets σₜ² = ω + Σᵢ αᵢεₜ₋ᵢ², so yesterday’s squared shocks drive today’s variance. Positivity requires ω > 0 and αᵢ ≥ 0. Because σₜ² is known at t − 1, the model is a deterministic function of past data, which makes the likelihood easy to write down.',
        'For ARCH(1), take expectations in a stationary process: E[ε²] = ω + αE[ε²], so the unconditional variance is ω/(1 − α), requiring α < 1. With ω = 0.2 and α = 0.5, long-run variance is 0.4. The fourth moment exists only if 3α² < 1, and with Gaussian z the kurtosis is 3(1 − α²)/(1 − 3α²), which equals 9 at α = 0.5.',
        'A weakness appears quickly: realistic volatility persistence needs many lags, so ARCH(q) with large q has many parameters that must be constrained. Typical equity data want q of 10 or more. This motivates feeding lagged variance back into the equation, which is exactly what GARCH does with one extra parameter.'],
      ['GARCH(1,1): derivation and ARMA representation',
        'Bollerslev’s GARCH(1,1) is σₜ² = ω + αεₜ₋₁² + βσₜ₋₁². Substituting repeatedly gives σₜ² = ω/(1 − β) + α Σⱼ βʲ εₜ₋₁₋ⱼ², an ARCH(∞) with geometrically declining weights. So one extra parameter replaces a long ARCH lag structure.',
        'Let vₜ = εₜ² − σₜ², a martingale difference. Then εₜ² = ω + (α + β)εₜ₋₁² + vₜ − βvₜ₋₁, an ARMA(1,1) for squared shocks with autoregressive root α + β. Taking expectations gives the unconditional variance σ̄² = ω/(1 − α − β), valid when α + β < 1. This links GARCH to the ARMA tools of the previous lesson.',
        'Persistence is α + β and the half-life of a variance deviation is ln(0.5)/ln(α + β). With ω = 0.02, α = 0.08, β = 0.90: persistence is 0.98, σ̄² = 0.02/0.02 = 1.0, and the half-life is ln 0.5/ln 0.98 ≈ 34.3 days. Daily equity fits often show persistence between 0.97 and 0.995.'],
      ['Interpreting ω, α, β and the parameter constraints',
        'The parameter α is the reaction coefficient: how strongly today’s squared shock moves tomorrow’s variance. The parameter β is the memory coefficient: how much of yesterday’s variance carries forward. A high α with low β gives spiky volatility; a low α with high β gives smooth, slowly varying volatility. The intercept ω sets the long-run level through σ̄².',
        'Sufficient conditions for σₜ² > 0 are ω > 0, α ≥ 0, β ≥ 0, because every term in the infinite sum above is then nonnegative. Covariance stationarity needs α + β < 1. If α + β = 1 the model is IGARCH: variance forecasts do not revert and the unconditional variance is undefined, although strict stationarity can still hold.',
        'In practice, variance targeting fixes ω = (1 − α − β)s², where s² is the sample variance, leaving only two parameters to estimate and avoiding a poorly identified intercept. A common mistake is reading ω as “the volatility level”: it is only an intercept, and ω alone tells you nothing without α + β. Always report σ̄² and the half-life.'],
      ['Estimation: quasi-maximum likelihood',
        'Under Gaussian zₜ the log-likelihood is ℓ = −½ Σₜ [ln(2π) + ln σₜ² + εₜ²/σₜ²]. Conditional on a starting variance, usually the sample variance, σₜ² is built recursively from the parameters and the data, and ℓ is maximized numerically. Good starting values and bounds enforcing the constraints matter.',
        'Worked step: with ω = 0.02, α = 0.08, β = 0.90, σₜ₋₁² = 1.0 and εₜ₋₁ = −2.0, the new variance is 0.02 + 0.08(4) + 0.90(1.0) = 1.24, so σₜ ≈ 1.114. If εₜ = 1.5, its log-likelihood contribution is −½[1.838 + ln 1.24 + 2.25/1.24] = −½(1.838 + 0.215 + 1.815) ≈ −1.934.',
        'Returns are not Gaussian, but the Gaussian likelihood still gives consistent parameter estimates when the variance equation is correctly specified, which is why it is called quasi-maximum likelihood. Standard errors should be robust (sandwich), and a Student-t likelihood often fits heavy tails better. The likelihood becomes flat when α is small or α + β is near one, so estimates can be unstable.'],
      ['Leverage effects: GJR-GARCH and EGARCH',
        'Equity volatility typically rises more after price drops than after equal price rises, the leverage effect. Symmetric GARCH cannot capture it because ε² erases the sign. GJR-GARCH adds an indicator: σₜ² = ω + (α + γ·1[εₜ₋₁ < 0])εₜ₋₁² + βσₜ₋₁², with γ > 0 indicating leverage and persistence α + γ/2 + β under symmetric z.',
        'Numerical example: ω = 0.02, α = 0.03, γ = 0.10, β = 0.90, σₜ₋₁² = 1. After a shock of −2, σₜ² = 0.02 + 0.13(4) + 0.90 = 1.44; after +2, σₜ² = 0.02 + 0.03(4) + 0.90 = 1.04. The identical-sized negative shock raises variance 0.40 more. Persistence is 0.03 + 0.05 + 0.90 = 0.98.',
        'Nelson’s EGARCH models ln σₜ² = ω + β ln σₜ₋₁² + α(|zₜ₋₁| − √(2/π)) + γzₜ₋₁, where √(2/π) = E|z| for a standard normal. Because the log is modeled, positivity needs no parameter constraints, and γ < 0 captures leverage. The tradeoff is that multi-step variance forecasts are no longer simple closed-form recursions and the log can overstate the impact of extreme shocks.'],
      ['Conditional variance forecasting and realized volatility',
        'For GARCH(1,1), E[εₜ₊ₕ² | Fₜ] = E[σₜ₊ₕ² | Fₜ] for h ≥ 1, so E[σₜ₊ₕ₊₁²] = ω + (α + β)E[σₜ₊ₕ²]. Subtracting σ̄² gives E[σₜ₊ₕ² | Fₜ] = σ̄² + (α + β)ʰ⁻¹(σₜ₊₁² − σ̄²). Forecasts mean-revert to long-run variance at a geometric rate.',
        'Example: σ̄² = 1, α + β = 0.98, σₜ₊₁² = 1.24. At h = 10, the forecast is 1 + 0.98⁹(0.24) ≈ 1.200, and the forecast of cumulative variance over H days is the sum of these terms, not H times the one-day forecast. Scaling by √H overstates risk when current variance is above σ̄² and understates it when below.',
        'Realized volatility, RVₜ = Σᵢ rₜ,ᵢ² from intraday returns, is a much less noisy proxy for daily variance than rₜ². Evaluate forecasts against it with QLIKE, L = RV/σ̂² − ln(RV/σ̂²) − 1, which is robust to proxy noise, rather than squared-return MSE. Beware that microstructure noise biases RV at very high sampling frequencies; 5-minute returns are a common compromise.']
      ,
      ['VaR backtesting and limitations of volatility models',
        'A one-day 99% VaR from a conditional normal model is VaRₜ = −(μ + σₜq₀.₀₁) = 2.326σₜ when μ = 0. An exception occurs when the realized loss exceeds VaR; if the model is correct, exceptions are independent Bernoulli(0.01). Kupiec’s proportion-of-failures statistic is LR = −2 ln[(1 − p)ᵀ⁻ˣpˣ] + 2 ln[(1 − x/T)ᵀ⁻ˣ(x/T)ˣ], approximately χ²(1).',
        'Worked backtest: T = 250 days, p = 0.01, so 2.5 exceptions are expected; suppose x = 7. Then LR = 69.36 − 63.86 ≈ 5.50, above the 5% critical value 3.84, so the model is rejected. A second test of independence (Christoffersen) is needed because clustered exceptions signal that the volatility model reacts too slowly even if the count is right.',
        'Limitations: GARCH models only second-moment dynamics, so tails depend on the assumed distribution of zₜ; parameters drift across regimes and crises; the Gaussian likelihood can mislead in small samples; and backtests have low power with p = 0.01 and one year of data. High-frequency realized-volatility models often forecast better, so GARCH is a baseline, not the final answer.']
    ],
    check: {
      question: 'A GARCH(1,1) is fitted with ω = 0.02, α = 0.08, β = 0.92. Which conclusion is correct?',
      choices: [
        'Variance forecasts revert to ω/(1 − α − β) = 1.0 with a half-life of about 35 days.',
        'The model is invalid because the positivity constraints on α and β are violated.',
        'α + β = 1, so the unconditional variance is undefined and a variance shock persists permanently in forecasts (IGARCH).',
        'Multi-step variance forecasts decline toward ω = 0.02 as the horizon grows.'
      ],
      answer: 2,
      explanation: 'The positivity constraints ω > 0, α ≥ 0, β ≥ 0 hold, so the model is valid. But α + β = 1 means the AR root of squared shocks is one: ω/(1 − α − β) divides by zero and E[σₜ₊ₕ²] = σₜ₊₁² + (h − 1)ω, which never reverts. Option 1 applies the stationary formula incorrectly, option 3 confuses positivity with stationarity, and option 4 mistakes the intercept for the long-run level.'
    },
    extra: [
      { question: "A GARCH(1,1) has ω = 0.02, α = 0.08, β = 0.90 and next-day conditional variance σ²ₜ₊₁ = 1.24. What is the forecast of the day-after-next variance, E[σ²ₜ₊₂ | Fₜ]?", choices: ["1.2400", "1.0000", "1.2152", "1.2352"], answer: 3, explanation: "The recursion is E[σ²ₜ₊₂] = ω + (α + β)σ²ₜ₊₁ = 0.02 + 0.98(1.24) = 1.2352. Keeping 1.24 ignores mean reversion, jumping to 1.0 treats the long-run variance as reached immediately, and 1.2152 forgets the intercept ω. The forecast moves toward the long-run variance of 1.0 by only 2% of the gap per day because persistence is 0.98." },
      { question: "A GJR-GARCH fit for an equity index gives α̂ = 0.05, γ̂ = −0.03, β̂ = 0.90, with γ̂ clearly different from zero. How should it be interpreted?", choices: ["A leverage effect: negative shocks raise next-day variance more than positive shocks", "Reverse asymmetry: a positive shock raises next-day variance more than an equally sized negative shock", "An invalid model, because positivity requires γ ≥ 0", "A symmetric model, because |γ| is small"], answer: 1, explanation: "In GJR-GARCH the squared-shock coefficient is α for positive shocks and α + γ for negative ones. Here that is 0.05 versus 0.02, so positive shocks matter more, the opposite of the usual leverage effect. Positivity requires α ≥ 0 and α + γ ≥ 0, which holds, so the model is valid. A statistically significant γ is an asymmetry whatever its size, and you should check specification and data for the unusual sign." }
    ],
    code: {
      prompt: 'Build a deterministic GARCH(1,1) toolkit in pure Python. The data are simulated from ω = 0.05, α = 0.08, β = 0.88 using a seeded generator. Implement the conditional variance recursion, the Gaussian log-likelihood, a closed-form h-step variance forecast, and the Kupiec LR statistic. Then estimate (α, β) by grid search with variance targeting, forecast 20 days ahead, and backtest a 99% VaR. Store results in s2, ll_true, ll_const, alpha_hat, beta_hat, ll_best, fc, exceptions, and lr_stat.',
      starterCode: `import math

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def simulate_garch(n, omega, alpha, beta, burn=300, seed=11):
    z = lcg_normals(n + burn, seed)
    s2 = omega / (1 - alpha - beta)
    e = math.sqrt(s2) * z[0]
    out = [e]
    for t in range(1, n + burn):
        s2 = omega + alpha * e * e + beta * s2
        e = math.sqrt(s2) * z[t]
        out.append(e)
    return out[burn:]

def garch_variance_path(eps, omega, alpha, beta):
    # sigma2[0] = mean of eps^2; sigma2[t] = omega + alpha*eps[t-1]^2 + beta*sigma2[t-1]
    return []

def gaussian_loglik(eps, s2):
    return 0.0

def forecast_variance(omega, alpha, beta, s2_next, h):
    # E_t[sigma^2_{t+h}] given the one-step-ahead variance s2_next
    return 0.0

def kupiec_lr(T, x, p):
    return 0.0

eps = simulate_garch(2000, 0.05, 0.08, 0.88)
n = len(eps)
v = sum(e * e for e in eps) / n
s2 = []
ll_true = ll_const = ll_best = None
alpha_hat = beta_hat = None
fc = []
exceptions = lr_stat = None
# TODO: use the true (0.05, 0.08, 0.88) for s2 and ll_true; a constant-variance ll_const;
# grid alpha in [0.04,0.06,0.08,0.10,0.12], beta in [0.80,0.84,0.88,0.90] with omega=(1-a-b)*v;
# then forecasts fc for h=1..20, VaR exceptions at 99% (z=2.3263478740), and lr_stat.
`,
      solutionCode: `import math

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def simulate_garch(n, omega, alpha, beta, burn=300, seed=11):
    z = lcg_normals(n + burn, seed)
    s2 = omega / (1 - alpha - beta)
    e = math.sqrt(s2) * z[0]
    out = [e]
    for t in range(1, n + burn):
        s2 = omega + alpha * e * e + beta * s2
        e = math.sqrt(s2) * z[t]
        out.append(e)
    return out[burn:]

def garch_variance_path(eps, omega, alpha, beta):
    path = [sum(e * e for e in eps) / len(eps)]
    for t in range(1, len(eps)):
        path.append(omega + alpha * eps[t - 1] ** 2 + beta * path[t - 1])
    return path

def gaussian_loglik(eps, s2):
    return sum(-0.5 * (math.log(2 * math.pi) + math.log(v) + e * e / v) for e, v in zip(eps, s2))

def forecast_variance(omega, alpha, beta, s2_next, h):
    long_run = omega / (1 - alpha - beta)
    return long_run + (alpha + beta) ** (h - 1) * (s2_next - long_run)

def kupiec_lr(T, x, p):
    def ll(q):
        return (T - x) * math.log(1 - q) + (x * math.log(q) if x > 0 else 0.0)
    return -2 * (ll(p) - ll(x / T))

eps = simulate_garch(2000, 0.05, 0.08, 0.88)
n = len(eps)
v = sum(e * e for e in eps) / n
s2 = garch_variance_path(eps, 0.05, 0.08, 0.88)
ll_true = gaussian_loglik(eps, s2)
ll_const = gaussian_loglik(eps, [v] * n)
grid = {}
for a in [0.04, 0.06, 0.08, 0.10, 0.12]:
    for b in [0.80, 0.84, 0.88, 0.90]:
        if a + b < 1:
            grid[(a, b)] = gaussian_loglik(eps, garch_variance_path(eps, (1 - a - b) * v, a, b))
alpha_hat, beta_hat = max(grid, key=grid.get)
ll_best = grid[(alpha_hat, beta_hat)]
w_hat = (1 - alpha_hat - beta_hat) * v
s2_hat = garch_variance_path(eps, w_hat, alpha_hat, beta_hat)
s2_next = w_hat + alpha_hat * eps[-1] ** 2 + beta_hat * s2_hat[-1]
fc = [forecast_variance(w_hat, alpha_hat, beta_hat, s2_next, h) for h in range(1, 21)]
exceptions = sum(1 for e, sv in zip(eps, s2_hat) if e < -2.3263478740 * math.sqrt(sv))
lr_stat = kupiec_lr(n, exceptions, 0.01)
`,
      testCode: `assert len(s2) == n and all(x > 0 for x in s2), 'garch_variance_path must return one positive variance per observation'
assert abs(s2[0] - v) < 1e-12
assert ll_true > ll_const, (ll_true, ll_const)
assert ll_best > ll_const
assert 0.90 < alpha_hat + beta_hat < 1.0, (alpha_hat, beta_hat)
lr_ = 0.02 / (1 - 0.08 - 0.90)
s_ = 1.24
for h in range(1, 21):
    assert abs(forecast_variance(0.02, 0.08, 0.90, 1.24, h) - s_) < 1e-12
    s_ = 0.02 + 0.98 * s_
assert abs(forecast_variance(0.02, 0.08, 0.90, 1.24, 10) - 1.2001) < 5e-4
lr_hat = (1 - alpha_hat - beta_hat) * v / (1 - alpha_hat - beta_hat)
assert abs(fc[-1] - lr_hat) <= abs(fc[0] - lr_hat) + 1e-12
assert abs(kupiec_lr(250, 7, 0.01) - 5.497) < 0.01
assert abs(kupiec_lr(1000, 10, 0.01)) < 1e-9
assert abs(kupiec_lr(500, 0, 0.01) - (-2 * 500 * math.log(0.99))) < 1e-9
assert 0 <= exceptions < 0.03 * n, exceptions
assert lr_stat < 6.63, lr_stat`,
      hint: 'Initialize the variance path with the sample mean of ε², then recurse with ω + αε²ₜ₋₁ + βσ²ₜ₋₁. The h-step forecast is σ̄² + (α+β)^(h−1)(σ²ₜ₊₁ − σ̄²). In the Kupiec statistic, guard the x = 0 case so that 0·ln 0 is treated as 0.'
    }
  },
  {
    courseId: 'statistical-inference',
    lessonId: 'bootstrap-robust-inference-multiple-testing',
    title: 'Bootstrap Methods, Robust Inference, and Multiple Testing',
    summary: 'Quantify uncertainty without strong distributional assumptions: bootstrap and block bootstrap intervals, likelihood-ratio tests, sandwich, clustered and HAC standard errors, and Bonferroni and Benjamini–Hochberg control for many tests.',
    objectives: [
      'Describe a sampling distribution and compute asymptotic standard errors and confidence intervals for a mean and a Sharpe ratio.',
      'Implement the iid, moving-block bootstrap algorithms and construct percentile and basic confidence intervals.',
      'Derive the OLS sandwich covariance and explain when to use heteroskedasticity-robust, clustered, or Newey–West HAC standard errors.',
      'Compute and interpret a likelihood-ratio statistic and its asymptotic chi-square reference distribution.',
      'Apply Bonferroni and Benjamini–Hochberg procedures to a family of strategy tests and explain what each controls.'
    ],
    terms: ['sampling distribution', 'empirical distribution', 'bootstrap replicate', 'percentile interval', 'basic bootstrap interval', 'moving block bootstrap', 'likelihood-ratio test', 'sandwich estimator', 'cluster-robust covariance', 'Newey–West HAC', 'family-wise error rate', 'Bonferroni correction', 'false discovery rate', 'Benjamini–Hochberg'],
    sections: [
      ['Sampling distributions and asymptotic inference',
        'An estimator θ̂ₙ is a random variable because it depends on the sample, and its sampling distribution describes how θ̂ₙ would vary across hypothetical repeated samples. Standard error is the standard deviation of that distribution. For the sample mean of iid data with variance σ², SE = σ/√n, estimated by s/√n.',
        'Asymptotic inference replaces the unknown finite-sample distribution by a limit: √n(θ̂ₙ − θ) → N(0, V). A 95% interval is θ̂ₙ ± 1.96·SE. For a per-period Sharpe ratio under iid normal returns, Var(SR̂) ≈ (1 + SR²/2)/n; with SR = 0.2 per month and n = 60, SE = √(1.02/60) ≈ 0.130, so the interval is roughly (−0.06, 0.46).',
        'The approximation can fail. Heavy tails slow the central limit theorem, dependence inflates SE, and small samples distort coverage. Most formulas assume iid data, a correctly specified model, or regular estimators. The tools in this lesson relax those assumptions one at a time: resampling for unknown distributions, sandwich estimators for heteroskedasticity, and HAC for dependence.'],
      ['Bootstrap resampling and the empirical distribution',
        'The bootstrap applies the plug-in principle: replace the unknown distribution F by the empirical distribution F̂ₙ, which puts mass 1/n on each observation. A bootstrap sample draws n observations with replacement from the data, and the statistic recomputed on it is a bootstrap replicate θ̂*. The spread of θ̂* around θ̂ mimics the spread of θ̂ around θ.',
        'Algorithm: for b = 1, …, B, draw n indices uniformly with replacement, compute θ̂*ᵦ, then estimate SE by the standard deviation of the B replicates. Typical choices are B = 1,000 for standard errors and 5,000 or more for tail quantiles. Each observation appears in a given resample with probability 1 − (1 − 1/n)ⁿ ≈ 1 − 1/e ≈ 0.632 for large n.',
        'The bootstrap needs no formula for the SE, which makes it attractive for medians, drawdowns, and Sharpe ratios. It fails for extremes such as the sample maximum, for infinite-variance data, and for non-smooth statistics at boundaries. Using iid resampling on dependent data is also invalid, which motivates the block bootstrap below.'],
      ['Percentile and basic bootstrap confidence intervals',
        'The percentile interval uses the empirical quantiles of the replicates directly: [q*₀.₀₂₅, q*₀.₉₇₅]. It is simple, invariant to monotone transformations, and always respects the parameter’s range. Its coverage is good when the sampling distribution of θ̂ is roughly symmetric and unbiased.',
        'The basic (pivotal) interval reflects the quantiles around the estimate: [2θ̂ − q*₀.₉₇₅, 2θ̂ − q*₀.₀₂₅]. It follows from approximating the distribution of θ̂ − θ by that of θ̂* − θ̂. Example: θ̂ = 0.50, q*₀.₀₂₅ = 0.30, q*₀.₉₇₅ = 0.75. Percentile gives [0.30, 0.75]; basic gives [1.00 − 0.75, 1.00 − 0.30] = [0.25, 0.70].',
        'The two differ when the bootstrap distribution is skewed, and in that example the replicates are right-skewed, so the basic interval shifts left. Refinements such as BCa and bootstrap-t correct bias and skewness and have faster-converging coverage. With small samples or heavy-tailed returns, report which interval you used, B, and the seed, because results are random.'],
      ['Block bootstrap for dependent observations',
        'Resampling single observations destroys serial dependence, so the iid bootstrap understates the variability of statistics for autocorrelated series. The moving block bootstrap resamples overlapping blocks of length ℓ: draw ⌈n/ℓ⌉ block start points uniformly from {1, …, n − ℓ + 1}, concatenate the blocks, and truncate to length n. Dependence inside each block is preserved.',
        'Why it matters: for an AR(1) with coefficient φ, Var(X̄) ≈ γ(0)(1 + φ)/((1 − φ)n). With φ = 0.5 the factor is 3, so the true SE of the mean is √3 ≈ 1.73 times the iid value γ(0)/n suggests. An iid bootstrap would reproduce the too-small iid SE; a block bootstrap recovers the dependence-adjusted one.',
        'Block length trades bias against variance: too short loses dependence, too long leaves few distinct blocks. A common rule of thumb is ℓ ∝ n^(1/3), about 10 for n = 1,000. The stationary bootstrap uses random geometric block lengths with mean 1/p to make the resampled series stationary. Neither fixes regime breaks or heteroskedasticity that is unmodeled.'],
      ['Likelihood-ratio testing',
        'To test a restriction on a model, fit it with and without the restriction. The likelihood-ratio statistic is LR = 2(ℓ_unrestricted − ℓ_restricted) ≥ 0. Under regularity conditions and the null (Wilks’ theorem), LR → χ²_q, where q is the number of restrictions. Large LR means the restriction forces a costly loss of fit.',
        'Worked example: ℓ_u = −1230.4, ℓ_r = −1234.9, q = 2 restrictions. LR = 2(4.5) = 9.0. The 5% critical value of χ²₂ is 5.99, and the p-value is exp(−9/2) ≈ 0.011 because the χ²₂ survival function is e^(−x/2). We reject the restriction. The statistic is also the model-selection quantity behind AIC.',
        'Conditions matter. If a restricted parameter lies on the boundary of the parameter space, for example a GARCH coefficient α = 0, the limit is a mixture of chi-squares, not χ²₁. The test also needs correctly specified likelihoods and nested models. In small samples, a parametric bootstrap of the LR statistic gives a more reliable reference distribution than the asymptotic chi-square.'],
      ['Heteroskedasticity-robust (sandwich) covariance estimators',
        'For y = Xβ + ε, β̂ = (X′X)⁻¹X′y, so β̂ − β = (X′X)⁻¹X′ε. If Var(ε | X) = Ω, then Var(β̂ | X) = (X′X)⁻¹X′ΩX(X′X)⁻¹, a bread-meat-bread sandwich. Under homoskedasticity Ω = σ²I and it collapses to σ²(X′X)⁻¹. Heteroskedasticity makes that classical formula biased.',
        'White’s HC0 estimator replaces the unknown meat X′ΩX by Σᵢ eᵢ²xᵢxᵢ′ using OLS residuals eᵢ. HC1 multiplies by n/(n − k); HC3 divides each eᵢ² by (1 − hᵢᵢ)², performing better in small samples. Worked example with no intercept: x = (1, 2, 3), e = (0.5, −1, 0.5). Σx²e² = 6.5 and Σx² = 14, so robust SE = √6.5/14 ≈ 0.182.',
        'The classical SE in the same example is √(s²/Σx²) with s² = Σe²/(n − 1) = 0.75, so √(0.75/14) ≈ 0.231. The robust SE is lower here because the largest residual occurs at x = 2, not at the highest-leverage point x = 3; if the large residuals sat at high-leverage points, the robust SE would exceed the classical one. Robust SEs fix inference, not the estimate: they do not repair misspecification or endogeneity, and with tiny samples they can be unreliable.'],
      ['Clustered and HAC standard errors',
        'Errors are often correlated within groups, such as stocks within an industry or observations of one firm over time. Cluster-robust covariance replaces the meat by Σ_g X_g′e_g e_g′X_g, summing over clusters g, allowing arbitrary correlation within a cluster and independence across clusters. Validity relies on the number of clusters being large, usually at least 30 to 50.',
        'For serial correlation in a time series, Newey–West HAC estimates the long-run variance Ω̂ = Γ̂₀ + Σₗ₌₁ᴸ wₗ(Γ̂ₗ + Γ̂ₗ′) with Bartlett weights wₗ = 1 − l/(L + 1), which keep the estimate positive semi-definite. A common lag rule is L = ⌊4(n/100)^(2/9)⌋, which gives 6 for n = 1,000. Overlapping multi-day return regressions always need HAC.',
        'Match the correction to the dependence structure. Serial correlation: HAC. Group correlation: cluster by the grouping variable. Both a cross-section and a time dimension: two-way clustering or Driscoll–Kraay. Do not cluster at too fine a level, since that ignores correlation, and do not use HAC with a very short sample and long lag. Always report which correction you applied.'],
      ['Multiple testing, false discovery, and limitations',
        'Testing m strategies at the 5% level yields about 0.05m false positives even if none works. The family-wise error rate FWER = P(V ≥ 1), V being the number of false rejections. Bonferroni rejects hypothesis i if pᵢ ≤ α/m, which controls FWER under any dependence but is conservative, so it loses power as m grows.',
        'The false discovery rate FDR = E[V/max(R, 1)] allows some false discoveries among R rejections. Benjamini–Hochberg: sort p₍₁₎ ≤ … ≤ p₍ₘ₎, find the largest k with p₍ₖ₎ ≤ (k/m)q, and reject the k smallest. Example, m = 10, q = 0.05, p = (0.001, 0.008, 0.012, 0.019, 0.034, 0.045, 0.13, 0.28, 0.54, 0.90): thresholds are 0.005, 0.010, 0.015, 0.020, 0.025, …; BH rejects 4, while Bonferroni (threshold 0.005) rejects 1.',
        'BH assumes independent or positively dependent tests; the Benjamini–Yekutieli variant handles arbitrary dependence. Neither controls the false discovery proportion in any single sample, only on average. In finance, searching many signals and reporting the best is data snooping: the number of trials must be counted, out-of-sample or hold-out data kept clean, and Sharpe ratios deflated for the search.']
    ],
    check: {
      question: 'A strategy’s daily returns behave like an AR(1) series with φ = 0.5. A researcher estimates the standard error of the mean return with an iid bootstrap. Which statement is correct?',
      choices: [
        'The iid bootstrap SE is approximately correct because the sample mean is a linear statistic.',
        'The iid bootstrap SE is too small by a factor of about √3; a block bootstrap or Newey–West SE should be used instead.',
        'The iid bootstrap SE is too large, because autocorrelation reduces the variability of averages.',
        'The iid bootstrap SE equals the Newey–West SE because both are consistent for any dependence structure.'
      ],
      answer: 1,
      explanation: 'For an AR(1), the long-run variance is γ(0)(1 + φ)/(1 − φ) = 3γ(0) at φ = 0.5, so Var(X̄) ≈ 3γ(0)/n. The iid bootstrap resamples observations independently and reproduces γ(0)/n, understating SE by √3 ≈ 1.73. Linearity of the mean does not help because dependence enters through the covariance of the summands. Positive autocorrelation increases, not decreases, the variance of averages. The iid bootstrap is not consistent under dependence, unlike HAC or the block bootstrap.'
    },
    extra: [
      { question: "Five hypotheses give p-values 0.004, 0.011, 0.020, 0.30 and 0.60. At level 0.05, how many does each procedure reject?", choices: ["Benjamini–Hochberg rejects 3 and Bonferroni rejects 1", "Benjamini–Hochberg rejects 1 and Bonferroni rejects 3", "Both reject 3", "Benjamini–Hochberg rejects 2 and Bonferroni rejects 1"], answer: 0, explanation: "BH compares p₍ₖ₎ with (k/5)(0.05) = 0.01, 0.02, 0.03, …: 0.004, 0.011 and 0.020 pass at ranks 1 to 3, and 0.30 fails at rank 4, so three are rejected. Bonferroni uses 0.05/5 = 0.01 and keeps only 0.004. BH controls the false discovery rate, a weaker criterion than family-wise error control, so it rejects at least as many hypotheses as Bonferroni." },
      { question: "Monthly returns on 200 funds are regressed on a fund-flow variable. Residuals are correlated within each fund across months, but roughly independent across funds. Which inference approach fits best?", choices: ["Classical OLS standard errors, since 200 funds is a large sample", "HC0 heteroskedasticity-robust standard errors, which also remove within-fund correlation", "Standard errors clustered by fund, or a bootstrap that resamples whole funds", "An iid bootstrap that resamples individual fund-month observations"], answer: 2, explanation: "Dependence within funds but independence across funds is exactly the cluster-robust setting. HC0 corrects only for unequal variances, not correlation, and classical errors assume neither problem. The iid bootstrap breaks the within-fund dependence and understates uncertainty, just as in the block-bootstrap example. Resampling whole funds preserves the dependence structure." }
    ],
    code: {
      prompt: 'Implement a resampling and multiple-testing toolkit in pure Python. Simulate an AR(1) series (φ = 0.5, n = 800). Compute iid-bootstrap and moving-block-bootstrap standard errors of the mean (B = 1,000), a Newey–West standard error, and percentile and basic intervals; implement quantiles with linear interpolation. Then implement the Bonferroni and Benjamini–Hochberg procedures and the HC0 and classical standard errors for a regression through the origin. Store results in se_iid, se_boot_iid, se_block, se_nw, ci_perc, and ci_basic.',
      starterCode: `import math, random

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def simulate_ar1(n, phi, burn=200, seed=21):
    eps = lcg_normals(n + burn, seed)
    x = [0.0] * (n + burn)
    for t in range(1, n + burn):
        x[t] = phi * x[t - 1] + eps[t]
    return x[burn:]

def sd(v):
    return 0.0

def quantile(sorted_vals, p):
    # linear interpolation: position p*(len-1)
    return 0.0

def iid_bootstrap_means(x, B, seed=1):
    return []

def block_bootstrap_means(x, ell, B, seed=2):
    # moving blocks: ceil(n/ell) random starts in [0, n-ell], concatenate, truncate to n
    return []

def percentile_ci(reps, alpha=0.05):
    return (0.0, 0.0)

def basic_ci(theta_hat, reps, alpha=0.05):
    return (0.0, 0.0)

def newey_west_lrv(x, L):
    # gamma0 + 2*sum (1 - l/(L+1)) * gamma_l, gamma_l = (1/n) sum d_t d_{t+l}
    return 0.0

def bonferroni_reject(pvals, alpha):
    return []

def bh_reject(pvals, q):
    return []

def hc0_se_origin(x, e):
    return 0.0

def classical_se_origin(x, e):
    return 0.0

x = simulate_ar1(800, 0.5)
n = len(x)
xbar = sum(x) / n
se_iid = se_boot_iid = se_block = se_nw = None
ci_perc = ci_basic = None
# TODO: se_iid = sd(x)/sqrt(n); se_boot_iid from iid replicates; se_block with ell = 20;
# se_nw = sqrt(newey_west_lrv(x, 10)/n); ci_perc and ci_basic from the block replicates.
`,
      solutionCode: `import math, random

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def simulate_ar1(n, phi, burn=200, seed=21):
    eps = lcg_normals(n + burn, seed)
    x = [0.0] * (n + burn)
    for t in range(1, n + burn):
        x[t] = phi * x[t - 1] + eps[t]
    return x[burn:]

def sd(v):
    m = sum(v) / len(v)
    return math.sqrt(sum((a - m) ** 2 for a in v) / (len(v) - 1))

def quantile(sorted_vals, p):
    pos = p * (len(sorted_vals) - 1)
    lo = int(math.floor(pos))
    hi = min(lo + 1, len(sorted_vals) - 1)
    w = pos - lo
    return sorted_vals[lo] * (1 - w) + sorted_vals[hi] * w

def iid_bootstrap_means(x, B, seed=1):
    rng, n = random.Random(seed), len(x)
    return [sum(x[rng.randrange(n)] for _ in range(n)) / n for _ in range(B)]

def block_bootstrap_means(x, ell, B, seed=2):
    rng, n = random.Random(seed), len(x)
    k = -(-n // ell)
    out = []
    for _ in range(B):
        sample = []
        for _ in range(k):
            s = rng.randrange(n - ell + 1)
            sample.extend(x[s:s + ell])
        sample = sample[:n]
        out.append(sum(sample) / n)
    return out

def percentile_ci(reps, alpha=0.05):
    s = sorted(reps)
    return (quantile(s, alpha / 2), quantile(s, 1 - alpha / 2))

def basic_ci(theta_hat, reps, alpha=0.05):
    lo, hi = percentile_ci(reps, alpha)
    return (2 * theta_hat - hi, 2 * theta_hat - lo)

def newey_west_lrv(x, L):
    n = len(x)
    m = sum(x) / n
    d = [v - m for v in x]
    def gamma(h):
        return sum(d[t] * d[t + h] for t in range(n - h)) / n
    return gamma(0) + 2 * sum((1 - l / (L + 1)) * gamma(l) for l in range(1, L + 1))

def bonferroni_reject(pvals, alpha):
    m = len(pvals)
    return [p <= alpha / m for p in pvals]

def bh_reject(pvals, q):
    m = len(pvals)
    order = sorted(range(m), key=lambda i: pvals[i])
    kmax = 0
    for rank, i in enumerate(order, 1):
        if pvals[i] * m <= rank * q:
            kmax = rank
    out = [False] * m
    for rank, i in enumerate(order, 1):
        if rank <= kmax:
            out[i] = True
    return out

def hc0_se_origin(x, e):
    return math.sqrt(sum(a * a * b * b for a, b in zip(x, e))) / sum(a * a for a in x)

def classical_se_origin(x, e):
    s2 = sum(b * b for b in e) / (len(e) - 1)
    return math.sqrt(s2 / sum(a * a for a in x))

x = simulate_ar1(800, 0.5)
n = len(x)
xbar = sum(x) / n
se_iid = sd(x) / math.sqrt(n)
se_boot_iid = sd(iid_bootstrap_means(x, 1000))
reps_block = block_bootstrap_means(x, 20, 1000)
se_block = sd(reps_block)
se_nw = math.sqrt(newey_west_lrv(x, 10) / n)
ci_perc = percentile_ci(reps_block)
ci_basic = basic_ci(xbar, reps_block)
`,
      testCode: `assert abs(quantile([1, 2, 3, 4], 0.5) - 2.5) < 1e-12, 'quantile should interpolate linearly at position p*(len-1): the median of [1, 2, 3, 4] is 2.5'
reps = list(range(1, 101))
assert all(abs(a - b) < 1e-9 for a, b in zip(percentile_ci(reps), (3.475, 97.525)))
assert all(abs(a - b) < 1e-9 for a, b in zip(basic_ci(50.0, reps), (2.475, 96.525)))
pv = [0.001, 0.008, 0.012, 0.019, 0.034, 0.045, 0.13, 0.28, 0.54, 0.90]
assert sum(bonferroni_reject(pv, 0.05)) == 1
assert bh_reject(pv, 0.05) == [True] * 4 + [False] * 6
shuffled = [pv[i] for i in (4, 0, 9, 2, 7, 1, 5, 3, 8, 6)]
assert sum(bh_reject(shuffled, 0.05)) == 4 and bh_reject(shuffled, 0.05)[1] is True
assert abs(hc0_se_origin([1, 2, 3], [0.5, -1, 0.5]) - math.sqrt(6.5) / 14) < 1e-12
assert abs(classical_se_origin([1, 2, 3], [0.5, -1, 0.5]) - math.sqrt(0.75 / 14)) < 1e-12
assert abs(se_boot_iid / se_iid - 1) < 0.10, (se_boot_iid, se_iid)
assert se_block > 1.4 * se_boot_iid, (se_block, se_boot_iid)
assert abs(se_nw / se_block - 1) < 0.25, (se_nw, se_block)
assert ci_perc[0] < xbar < ci_perc[1] and ci_basic[0] < xbar < ci_basic[1]
assert 0.5 * (ci_perc[1] - ci_perc[0]) / 1.96 > 0.8 * se_block`,
      hint: 'A moving block bootstrap draws ⌈n/ℓ⌉ start indices from 0 … n−ℓ, extends the sample with x[s:s+ℓ], then truncates to n. The basic interval reflects the percentile endpoints around θ̂: (2θ̂ − q_hi, 2θ̂ − q_lo). For BH, find the largest rank k with p₍ₖ₎·m ≤ k·q, then reject every hypothesis with rank ≤ k, mapping back to the original order.'
    }
  },
  {
    courseId: 'regression-analysis',
    lessonId: 'endogeneity-instrumental-variables-causal-inference',
    title: 'Endogeneity, Instrumental Variables, and Causal Inference',
    summary: 'Diagnose why OLS fails to recover causal effects, derive omitted-variable bias, identify effects with instrumental variables and 2SLS, test instrument strength, and use fixed effects, first differences, and difference-in-differences with panel data.',
    objectives: [
      'Define exogeneity and endogeneity and derive the omitted-variable bias formula plim β̂₁ = β₁ + β₂δ₁.',
      'Quantify attenuation bias from measurement error and explain why simultaneity makes OLS inconsistent.',
      'State the instrument relevance and exclusion conditions, and derive the IV and 2SLS estimators.',
      'Interpret first-stage and second-stage regressions, and diagnose weak instruments with the first-stage F-statistic.',
      'Estimate effects with fixed effects, first differences, and difference-in-differences, stating the identifying assumptions.'
    ],
    terms: ['endogeneity', 'exogeneity', 'omitted-variable bias', 'attenuation bias', 'simultaneity', 'instrumental variable', 'exclusion restriction', 'two-stage least squares', 'first-stage F-statistic', 'weak instrument', 'fixed effects', 'first difference', 'difference-in-differences', 'parallel trends'],
    sections: [
      ['Exogeneity, endogeneity, and what OLS actually estimates',
        'In y = β₀ + β₁x + ε, the regressor is exogenous if E[ε | x] = 0, which implies Cov(x, ε) = 0. The weaker condition Cov(x, ε) = 0 suffices for consistency. Endogeneity means Cov(x, ε) ≠ 0: the error contains something that moves with x, so the regression line mixes the causal effect with that confounding.',
        'Taking probability limits, β̂₁ = Cov(x, y)/Var(x) → β₁ + Cov(x, ε)/Var(x). The second term is the asymptotic bias, and it does not shrink as n grows. With Cov(x, ε) = 0.2 and Var(x) = 1, OLS converges to β₁ + 0.2 no matter how much data you collect. More data produces a more precise wrong answer.',
        'Endogeneity has four standard sources: omitted variables, measurement error, simultaneity, and selection. A model that predicts well can still be endogenous, because prediction needs only a stable association while causal inference needs a counterfactual: what y would have been had x been changed exogenously. The remainder of the lesson is about creating or locating that exogenous variation.'],
      ['Omitted-variable bias: derivation',
        'Suppose the true model is y = β₀ + β₁x + β₂z + u with E[u | x, z] = 0, but z is omitted. The short regression of y on x has error ε = β₂z + u. Then Cov(x, y)/Var(x) = β₁ + β₂Cov(x, z)/Var(x), so plim β̂₁ = β₁ + β₂δ₁, where δ₁ is the slope from the auxiliary regression z = δ₀ + δ₁x + v.',
        'The bias is the product of two terms: the effect of the omitted variable on y, β₂, and its association with the included variable, δ₁. The bias is positive if both have the same sign and negative otherwise, and it vanishes only if β₂ = 0 or δ₁ = 0. Example: β₁ = 0.10, β₂ = 0.8, δ₁ = 0.5 gives plim β̂₁ = 0.10 + 0.40 = 0.50, a fivefold overstatement.',
        'In finance, firm characteristics such as leverage, size, and liquidity are correlated with each other and with risk exposures, so cross-sectional return regressions that omit a priced risk factor attribute its premium to the included characteristic. Adding controls helps only if they are correct and measured well, and controlling for a variable affected by the treatment can create new bias. Direction can be reasoned about, but magnitude rarely can.'],
      ['Measurement error and simultaneity',
        'Under classical measurement error, the observed regressor is x = x* + w with w independent of x* and ε. The OLS slope converges to λβ₁, where λ = Var(x*)/(Var(x*) + Var(w)) < 1. This attenuation bias shrinks estimates toward zero. With Var(x*) = 1 and Var(w) = 0.25, λ = 0.8, so a true β₁ = 1 appears as 0.8. Noise in y, in contrast, only inflates the standard errors.',
        'Finance example: betas estimated from time-series regressions are noisy proxies for true betas, so second-pass cross-sectional regressions of returns on estimated betas understate the risk premium; portfolio grouping and the Shanken correction address the errors-in-variables problem. Accounting proxies for quantities like investment opportunities share the same issue.',
        'Simultaneity arises when x and y determine each other. For demand q = −ap + u and supply q = bp + v, equilibrium price is p = (u − v)/(a + b), so Cov(p, u) = Var(u)/(a + b) ≠ 0 if u and v are independent. A regression of q on p estimates a blend of the supply and demand slopes. Order flow and returns, and volatility and trading volume, share this structure.']
      ,
      ['Instrumental variable identification',
        'An instrument z for the endogenous regressor x must satisfy relevance, Cov(z, x) ≠ 0, and exogeneity, Cov(z, ε) = 0. The exogeneity requirement includes the exclusion restriction: z affects y only through x. Relevance is testable from data; exogeneity and exclusion are untestable assumptions that need an economic or institutional argument.',
        'Derivation: Cov(z, y) = β₁Cov(z, x) + Cov(z, ε) = β₁Cov(z, x), so β₁ = Cov(z, y)/Cov(z, x). The sample analog is the IV estimator β̂_IV = Σ(zᵢ − z̄)(yᵢ − ȳ)/Σ(zᵢ − z̄)(xᵢ − x̄). If Cov(z, y) = 0.15 and Cov(z, x) = 0.30, then β̂_IV = 0.5. For a binary instrument this reduces to the Wald ratio (ȳ₁ − ȳ₀)/(x̄₁ − x̄₀).',
        'With heterogeneous effects, IV estimates a local average treatment effect: the effect for units whose x responds to the instrument, not for everyone. Examples include random assignment of cases to judges, regulatory discontinuities, and weather shocks. Lagged values of x are weak or invalid instruments when errors are serially correlated, because the lag then correlates with the current error.'],
      ['Two-stage least squares',
        'In the first stage regress the endogenous regressor on the instruments and exogenous controls: x = π₀ + π₁z + w. The fitted values x̂ contain only the part of x driven by z. In the second stage regress y on x̂. In matrix form, with the projection P_Z = Z(Z′Z)⁻¹Z′, β̂_2SLS = (X′P_ZX)⁻¹X′P_Zy, which works with any number of instruments at least equal to the number of endogenous regressors.',
        'Check on the just-identified case, where Z and X are square: β̂ = (X′Z(Z′Z)⁻¹Z′X)⁻¹X′Z(Z′Z)⁻¹Z′y = (Z′X)⁻¹(Z′Z)(X′Z)⁻¹X′Z(Z′Z)⁻¹Z′y = (Z′X)⁻¹Z′y, the IV estimator. The first-stage slope is Cov(z, x)/Var(z) and the reduced-form slope of y on z is Cov(z, y)/Var(z), so β̂ is their ratio: with Var(z) = 0.5 these are 0.60 and 0.30, giving 0.5.',
        'Computing 2SLS by hand in two OLS runs gives the right coefficients but the wrong standard errors, because the second-stage residuals use x̂ instead of x. The correct variance uses residuals ε̂ = y − Xβ̂ with the actual regressors: σ̂² = Σε̂²/(n − k). When there are more instruments than endogenous variables, the Sargan or Hansen J test checks whether the extra restrictions are consistent with each other.'],
      ['Instrument strength, weak instruments, and diagnostics',
        'The variance of the IV estimator is approximately σ²/(n Var(x) ρ²_zx), where ρ_zx is the instrument-regressor correlation. If ρ = 0.3, the variance is 1/0.09 ≈ 11.1 times that of OLS with an exogenous regressor and the standard error is about 3.3 times larger. IV buys consistency at the cost of precision, so a strong instrument is essential.',
        'With a single instrument the first-stage F-statistic equals the squared t-statistic on π₁, so t = 4 gives F = 16. The Staiger–Stock rule of thumb is F > 10, and heteroskedasticity-robust effective F-statistics are preferred. When the instrument is weak, 2SLS is biased toward OLS, its sampling distribution is far from normal, and t-tests over-reject, so a result that resembles OLS is not evidence that endogeneity is absent.',
        'Useful tools: report the first stage and reduced form together; run the Durbin–Wu–Hausman test or the control-function test, adding the first-stage residual to the outcome equation, to see whether OLS and IV differ; use Anderson–Rubin confidence sets that remain valid with weak instruments; and test overidentifying restrictions when you have extra instruments. A valid instrument cannot be proved by statistics, only argued for.']
      ,
      ['Fixed effects and first differences',
        'With panel data, y_it = βx_it + αᵢ + ε_it, where αᵢ is a unit-specific time-invariant confounder that may correlate with x_it. Fixed-effects estimation subtracts unit means, ÿ_it = y_it − ȳᵢ and ẍ_it = x_it − x̄ᵢ, and runs OLS on the demeaned data, β̂_FE = Σẍÿ/Σẍ². The unit effect αᵢ cancels, so only within-unit variation identifies β.',
        'Worked example: unit 1 has x = (1, 3), y = (4, 8); unit 2 has x = (5, 7), y = (2, 6). Within each unit ẍ = (−1, 1) and ÿ = (−2, 2), so β̂_FE = (2 + 2 + 2 + 2)/(1 + 1 + 1 + 1) = 2. Pooled OLS, using x̄ = 4 and ȳ = 5, has covariance (3 − 3 − 3 + 3) = 0 and slope 0. Across units high x goes with low y, but within each unit the effect is 2.',
        'First differences, Δy_it = βΔx_it + Δε_it, also remove αᵢ; with T = 2 it equals fixed effects. FE is more efficient when ε is serially uncorrelated, FD when ε is a random walk. Limits: time-varying confounders remain, effects of time-invariant variables cannot be estimated, measurement error attenuation can worsen because within-unit variation is small, and standard errors should be clustered by unit.'],
      ['Difference-in-differences, parallel trends, and applications',
        'Difference-in-differences compares the change in outcomes for a treated group with the change for a control group: τ̂ = (ȳ_T,post − ȳ_T,pre) − (ȳ_C,post − ȳ_C,pre). It is estimated by y_it = α + β·Treat_i + γ·Post_t + τ·(Treat_i × Post_t) + ε_it. Example: treated lending goes 5.0 → 6.5 and control 4.0 → 4.5, so τ̂ = 1.5 − 0.5 = 1.0.',
        'The identifying assumption is parallel trends: absent treatment, the treated group’s outcome would have moved like the control’s. It cannot be tested directly, but event-study plots of pre-treatment coefficients and placebo tests on earlier dates provide evidence. Threats include anticipation, spillovers to controls, concurrent shocks, and composition changes. Cluster standard errors by the unit at which treatment varies.',
        'Financial applications include regulation changes such as bank capital rules, short-sale bans, index inclusion, and disclosure mandates. With staggered treatment timing, the two-way fixed-effects regression can place negative weights on some comparisons and is unreliable under heterogeneous effects; use estimators designed for staggered adoption. No method here is automatic: every causal claim rests on assumptions that you must state, defend, and stress-test.']
    ],
    check: {
      question: 'An analyst instruments an endogenous regressor with one candidate instrument. The first-stage F-statistic is 2.4, and the 2SLS estimate is close to the OLS estimate. Which interpretation is best?',
      choices: [
        'The instrument is strong, and the similarity confirms that OLS is not affected by endogeneity.',
        'The instrument is weak: 2SLS is biased toward OLS, so the similarity is uninformative and standard IV inference is unreliable.',
        'The exclusion restriction must be violated, because a low F-statistic measures invalidity of the instrument.',
        'A low F-statistic only widens confidence intervals; the 2SLS point estimate remains unbiased.'
      ],
      answer: 1,
      explanation: 'The first-stage F-statistic tests relevance, not exogeneity, and F = 2.4 is far below the usual threshold of 10. With a weak instrument, the 2SLS estimator inherits much of the OLS bias and has a non-normal sampling distribution, so closeness to OLS is exactly what you would expect even if endogeneity is severe. A strong instrument would make that comparison meaningful, which rules out option 1. Option 3 confuses relevance with exclusion, and option 4 is wrong because weak instruments cause bias as well as imprecision.'
    },
    extra: [
      { question: "The true model is y = β₁x + 0.5z + u, but z is omitted. An auxiliary regression of z on x has slope 0.6. What does OLS of y on x converge to?", choices: ["β₁ + 0.5", "β₁ + 0.6", "β₁ − 0.3", "β₁ + 0.3"], answer: 3, explanation: "The omitted-variable bias is β₂δ₁ = 0.5 × 0.6 = 0.3, so plim β̂₁ = β₁ + 0.3. Using only the effect of z (0.5) or only the correlation (0.6) forgets that both must be multiplied, and the sign is positive because both components are positive. Bias vanishes only if z does not affect y or is uncorrelated with x." },
      { question: "Bank lending in State A, which adopts a new rule, rises from 10 to 13 between periods; in State B, which does not, it rises from 8 to 9. What is the difference-in-differences estimate and its key assumption?", choices: ["2, assuming parallel trends: without the rule A’s lending would have risen by 1, like B’s", "3, assuming nothing, since A is the treated state", "4, assuming that A and B had identical lending levels before the rule", "1, assuming that State B’s lending was unaffected by the rule"], answer: 0, explanation: "The estimate is (13 − 10) − (9 − 8) = 3 − 1 = 2. The raw change of 3 for State A includes the common trend, which the control state shows to be about 1. The identifying assumption is parallel trends, not equal levels, and the estimate is valid only if A’s counterfactual change would have matched B’s. Event-study plots of pre-rule periods help assess that assumption." }
    ],
    code: {
      prompt: 'Build an endogeneity toolkit in pure Python with no external libraries. Implement OLS slope, the IV (Wald/covariance) estimator, a simple 2SLS with the correct standard error computed from residuals with the actual regressor, the first-stage F-statistic, a fixed-effects (within) slope, and the difference-in-differences estimate. Simulate n = 2,000 observations where x = 0.5z + u + 0.5w and y = x + 0.8u + 0.6e, so the true effect is 1 but u confounds x. Store results in beta_ols, beta_iv, beta_2sls, se_2sls, f_stat, f_weak, beta_fe, beta_pooled, and tau_did.',
      starterCode: `import math

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def mean(v):
    return sum(v) / len(v)

def cov(a, b):
    return 0.0  # sample covariance with n-1 denominator

def ols_slope(x, y):
    return 0.0

def iv_slope(z, x, y):
    return 0.0

def two_sls(z, x, y):
    # return (beta, se): stage 1 fitted values, stage 2 slope, SE from residuals y - alpha - beta*x
    return (0.0, 0.0)

def first_stage_f(z, x):
    # single-instrument F = r2/(1-r2) * (n-2)
    return 0.0

def fe_slope(units, x, y):
    # demean x and y within unit, then slope through the origin
    return 0.0

def did(t_pre, t_post, c_pre, c_post):
    return 0.0

n = 2000
z = lcg_normals(n, 101)
u = lcg_normals(n, 202)
w = lcg_normals(n, 303)
e = lcg_normals(n, 404)
x = [0.5 * a + b + 0.5 * c for a, b, c in zip(z, u, w)]
y = [xi + 0.8 * b + 0.6 * ee for xi, b, ee in zip(x, u, e)]
beta_ols = beta_iv = beta_2sls = se_2sls = f_stat = f_weak = None
beta_fe = beta_pooled = tau_did = None
# TODO: fill the result variables. For f_weak use zw = [0.03*a + b for a, b in zip(z, lcg_normals(n, 505))].
# Panel check: units [1,1,2,2], x [1,3,5,7], y [4,8,2,6]. DiD: treated 5.0 -> 6.5, control 4.0 -> 4.5.
`,
      solutionCode: `import math

def lcg_normals(n, seed=12345):
    state, out = seed, []
    for _ in range(n):
        s = 0.0
        for _ in range(12):
            state = (1103515245 * state + 12345) % 2147483648
            s += state / 2147483648
        out.append(s - 6.0)
    return out

def mean(v):
    return sum(v) / len(v)

def cov(a, b):
    ma, mb = mean(a), mean(b)
    return sum((p - ma) * (q - mb) for p, q in zip(a, b)) / (len(a) - 1)

def ols_slope(x, y):
    return cov(x, y) / cov(x, x)

def iv_slope(z, x, y):
    return cov(z, y) / cov(z, x)

def two_sls(z, x, y):
    b1 = cov(z, x) / cov(z, z)
    a1 = mean(x) - b1 * mean(z)
    xhat = [a1 + b1 * zi for zi in z]
    beta = ols_slope(xhat, y)
    alpha = mean(y) - beta * mean(x)
    resid = [yi - alpha - beta * xi for xi, yi in zip(x, y)]
    s2 = sum(r * r for r in resid) / (len(y) - 2)
    mh = mean(xhat)
    sxx_hat = sum((v - mh) ** 2 for v in xhat)
    return beta, math.sqrt(s2 / sxx_hat)

def first_stage_f(z, x):
    r2 = cov(z, x) ** 2 / (cov(z, z) * cov(x, x))
    return r2 / (1 - r2) * (len(x) - 2)

def fe_slope(units, x, y):
    groups = {}
    for g, xi, yi in zip(units, x, y):
        groups.setdefault(g, []).append((xi, yi))
    num = den = 0.0
    for pts in groups.values():
        mx = mean([p for p, _ in pts])
        my = mean([q for _, q in pts])
        num += sum((p - mx) * (q - my) for p, q in pts)
        den += sum((p - mx) ** 2 for p, _ in pts)
    return num / den

def did(t_pre, t_post, c_pre, c_post):
    return (t_post - t_pre) - (c_post - c_pre)

n = 2000
z = lcg_normals(n, 101)
u = lcg_normals(n, 202)
w = lcg_normals(n, 303)
e = lcg_normals(n, 404)
x = [0.5 * a + b + 0.5 * c for a, b, c in zip(z, u, w)]
y = [xi + 0.8 * b + 0.6 * ee for xi, b, ee in zip(x, u, e)]
beta_ols = ols_slope(x, y)
beta_iv = iv_slope(z, x, y)
beta_2sls, se_2sls = two_sls(z, x, y)
f_stat = first_stage_f(z, x)
zw = [0.03 * a + b for a, b in zip(z, lcg_normals(n, 505))]
f_weak = first_stage_f(zw, x)
units, px, py = [1, 1, 2, 2], [1, 3, 5, 7], [4, 8, 2, 6]
beta_fe = fe_slope(units, px, py)
beta_pooled = ols_slope(px, py)
tau_did = did(5.0, 6.5, 4.0, 4.5)
`,
      testCode: `assert abs(ols_slope([1, 2, 3, 4], [2, 4, 5, 9]) - 2.2) < 1e-12, 'ols_slope should return Cov(x, y)/Var(x), which is 2.2 for this data (implement cov first)'
assert abs(iv_slope([0, 0, 1, 1], [1, 2, 3, 4], [2, 3, 7, 8]) - 2.5) < 1e-12
assert abs(beta_fe - 2.0) < 1e-12 and abs(beta_pooled) < 1e-12
assert abs(tau_did - 1.0) < 1e-12
assert beta_ols > 1.3, beta_ols
assert abs(beta_iv - 1.0) < 0.15, beta_iv
assert abs(beta_2sls - beta_iv) < 1e-9
assert 0.01 < se_2sls < 0.15, se_2sls
assert abs(beta_iv - 1.0) < 3.5 * se_2sls
assert f_stat > 100, f_stat
assert f_weak < 10, f_weak
assert abs(first_stage_f([1, 2, 3, 4, 5], [2, 1, 4, 3, 6]) - 6.25) < 1e-9`,
      hint: 'The covariance ratio gives IV: Cov(z,y)/Cov(z,x). For 2SLS, regress x on z, form fitted values, regress y on the fitted values for the slope, but compute residuals as y − α − β·x with the actual x. For fixed effects, subtract each unit’s mean from x and y before computing Σẍÿ/Σẍ².'
    }
  }
];
const buildLesson = item => ({ minutes: 90, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Time series, volatility, and econometric inference · Phase 17 Stage D', title: item.title, minutes: 90, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, ...body]) => ({ heading, body })), knowledgeCheck: { prompt: item.check.question, choices: item.check.choices, answer: item.check.answer, explanation: item.check.explanation }, additionalChecks: item.extra.map(c => ({ prompt: c.question, choices: c.choices, answer: c.answer, explanation: c.explanation })), codingExercise: item.code }] });
export const phase17DepthExpansionStageD = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
