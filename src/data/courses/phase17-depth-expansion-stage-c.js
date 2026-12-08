// Phase 17 · Stage C: second-lesson sequence for stochastic finance, pricing, and simulation.
const content = [
  {
    "courseId": "geometric-brownian-motion",
    "lessonId": "gbm-calibration-and-lognormal-dynamics",
    "title": "Calibration, Lognormal Dynamics, and Financial Applications",
    "summary": "Connect geometric Brownian motion to lognormal return distributions, parameter estimation, realized volatility, and the limits of constant-parameter diffusion models.",
    "objectives": [
      "Derive the conditional distribution and moments of a geometric Brownian motion process.",
      "Distinguish arithmetic drift from expected log growth and explain volatility drag.",
      "Estimate drift and volatility from discretely observed prices with consistent time units.",
      "Diagnose the assumptions and empirical limitations of constant-parameter GBM."
    ],
    "terms": [
      "geometric Brownian motion",
      "log return",
      "arithmetic drift",
      "log drift",
      "volatility drag",
      "MLE",
      "realized volatility",
      "volatility clustering"
    ],
    "sections": [
      [
        "From stochastic differential equation to solution",
        "Geometric Brownian motion is defined by dSₜ = μSₜdt + σSₜdWₜ, with positive initial price and constant parameters. Its diffusion coefficient scales with the current price, so absolute fluctuations grow with the level while proportional fluctuations remain governed by σ. This multiplicative structure is one reason GBM is used as a baseline model for asset prices.",
        "Applying Itô’s lemma to log Sₜ gives d log Sₜ = (μ − σ²/2)dt + σdWₜ. Integrating produces Sₜ = S₀ exp[(μ − σ²/2)t + σWₜ], which is strictly positive for every finite Brownian realization. The correction −σ²/2 is not an arbitrary adjustment; it follows from the curvature term in Itô’s formula.",
        "The solution separates deterministic growth from random variation. Its distribution is lognormal at a fixed horizon, while log returns are normally distributed under the model. This convenient structure supports closed-form calculations, but it should be treated as a modeling assumption rather than an empirical law that financial prices must obey."
      ],
      [
        "Conditional distribution and moments",
        "Over a horizon Δt, the log return is normally distributed with mean (μ − σ²/2)Δt and variance σ²Δt. Consequently, the price is lognormal conditional on the current price, and its conditional distribution can be simulated directly without a fine time grid when only the terminal value is needed.",
        "The conditional arithmetic expectation is E[Sₜ₊Δ|Sₜ] = Sₜe^(μΔ), whereas the median is Sₜe^((μ−σ²/2)Δ). The distinction matters because the distribution is right-skewed: a relatively small number of high outcomes can pull the arithmetic mean above the median.",
        "The variance of the future price is Sₜ²e^(2μΔ)(e^(σ²Δ)−1). This expression shows that price uncertainty depends on the current price level, horizon, drift, and volatility. Comparing price variances across assets without scaling by price can therefore confuse level effects with differences in proportional risk."
      ],
      [
        "Arithmetic drift, log growth, and volatility drag",
        "The parameter μ controls expected proportional price growth in the SDE, but the expected continuously compounded growth rate is μ−σ²/2. A higher volatility reduces typical compounded growth relative to arithmetic expected return because multiplicative losses and gains do not offset symmetrically.",
        "For example, if μ is 8% and annual volatility is 20%, the model’s expected log-growth rate is 6% per year. This does not mean the expected simple return is 6%; the expected price still grows at rate μ under the continuous-time model. The two quantities answer different questions.",
        "Volatility drag becomes important when comparing strategies with different risk levels or when extrapolating a short sample over long horizons. A strategy with high arithmetic mean but very high variance may compound less reliably than a lower-volatility alternative, even before transaction costs and tail events are considered."
      ],
      [
        "Estimating parameters from discrete prices",
        "Given regularly spaced prices, calculate continuously compounded returns rᵢ = log(Sᵢ/Sᵢ₋₁). Under GBM, these increments are independent normal observations with mean (μ−σ²/2)Δt and variance σ²Δt. The sample mean and variance of log returns therefore provide natural estimators under the model.",
        "If the sampling interval is Δt measured in years, estimate annualized variance by the sample variance divided by Δt. The annualized log-return mean is the sample mean divided by Δt, and the corresponding estimate of μ adds one-half of the annualized variance. Unit consistency is essential when daily, weekly, or monthly observations are mixed.",
        "The normal maximum-likelihood variance uses the average squared deviation with denominator n, whereas the familiar unbiased sample variance uses n−1. The difference is small in large samples but should be explicit in reproducible estimation. Missing observations, corporate actions, and irregular time intervals require additional care beyond a mechanical formula."
      ],
      [
        "Volatility estimation and realized measures",
        "A simple historical volatility estimate annualizes the standard deviation of periodic log returns by the square root of the number of periods per year. This scaling is justified when increments are independent, identically distributed, and have finite variance; it is not a universal identity for every dependent return process.",
        "High-frequency realized variance sums squared intraday returns over a fixed interval. Under suitable assumptions and increasingly fine sampling, this quantity estimates integrated variance. In practice, market microstructure noise, bid–ask bounce, asynchronous prices, and jumps complicate the limit and can make naive very-high-frequency estimates unstable.",
        "A modeler should specify whether volatility refers to conditional forecast volatility, unconditional historical dispersion, or realized variation over a past interval. These measures are related but not interchangeable. Risk forecasts should be evaluated against the future horizon and loss definition they are intended to represent."
      ],
      [
        "Simulation, discretization, and path properties",
        "For a GBM terminal-price simulation, draw a standard normal Z and set Sₜ = S₀ exp[(μ−σ²/2)t + σ√t Z]. This exact transition avoids discretization error for the terminal marginal distribution. For path-dependent payoffs, simulate a sequence of increments and retain the intermediate prices needed by the payoff.",
        "Euler–Maruyama applied directly to the price SDE gives Sₙ₊₁ = Sₙ(1+μΔt+σ√Δt Z). This approximation can produce negative prices for sufficiently large steps or extreme shocks, even though the exact GBM solution remains positive. The log-Euler update avoids that particular positivity problem.",
        "Simulation design should separate time-discretization error from Monte Carlo sampling error. Increasing the number of paths reduces sampling noise at a rate proportional to the inverse square root of path count, while reducing the time step addresses discretization bias for path-dependent quantities. One improvement does not automatically fix the other."
      ],
      [
        "Testing the GBM assumptions against data",
        "GBM assumes constant drift and volatility, independent Gaussian log-return increments, continuous paths, and no jumps. Empirical returns often show volatility clustering, heavy tails, leverage effects, structural breaks, and occasional jumps. These departures can materially affect derivative prices, risk estimates, and long-horizon forecasts.",
        "Diagnostics include return histograms, quantile plots, autocorrelation of returns and squared returns, rolling volatility, and stability checks across subsamples. Weak return autocorrelation does not validate GBM by itself: squared-return dependence and tail behavior may still strongly contradict the independent Gaussian increment assumption.",
        "A model comparison should ask whether added complexity improves out-of-sample decisions after accounting for estimation uncertainty. GARCH, stochastic-volatility, jump-diffusion, and regime-switching models relax different assumptions; none should be selected solely because it fits historical data more closely in sample."
      ],
      [
        "Worked calibration and interpretation",
        "Suppose daily log returns have sample mean 0.0004 and sample standard deviation 0.012, with 252 observations per year. The annualized log-return mean is approximately 10.08%, and annualized volatility is approximately 19.05% using square-root-of-time scaling. The implied arithmetic drift estimate adds half the annualized variance.",
        "The resulting drift estimate is approximately 11.89% because 10.08% + 0.5(0.1905²) is about 11.89%. The difference illustrates why reporting a daily mean multiplied by 252 as the GBM arithmetic drift is inconsistent unless the variance correction is included.",
        "This estimate is noisy: drift uncertainty is typically much larger relative to its magnitude than volatility uncertainty over ordinary samples. Forecasts that treat a historical drift estimate as known can create false precision. Report confidence intervals, sensitivity to sample window, and alternative drift assumptions, especially in risk-neutral pricing where the physical drift is replaced by a risk-free rate under idealized assumptions."
      ]
    ],
    "check": {
      "question": "Under GBM, what is the mean of the continuously compounded return over horizon Δt?",
      "choices": [
        "μΔt",
        "(μ−σ²/2)Δt",
        "σ²Δt",
        "μ−σΔt"
      ],
      "answer": 1,
      "explanation": "Taking logarithms and applying Itô’s lemma introduces the −σ²/2 correction. The log-return mean is therefore (μ−σ²/2)Δt, while its variance is σ²Δt."
    },
    "code": {
      "prompt": "Estimate annualized volatility and the GBM arithmetic drift from a sample of daily log returns.",
      "starterCode": "import math\nreturns = [0.01, -0.005, 0.012, -0.003, 0.006]\nperiods_per_year = 252\nannual_vol = None\nannual_log_mean = None\narithmetic_drift = None",
      "solutionCode": "import math\nreturns = [0.01, -0.005, 0.012, -0.003, 0.006]\nperiods_per_year = 252\nmean_daily = sum(returns) / len(returns)\nvariance_daily = sum((r-mean_daily)**2 for r in returns) / (len(returns)-1)\nannual_vol = math.sqrt(variance_daily * periods_per_year)\nannual_log_mean = mean_daily * periods_per_year\narithmetic_drift = annual_log_mean + 0.5 * annual_vol**2",
      "testCode": "assert abs(annual_vol - 0.1214166381) < 1e-9\nassert abs(annual_log_mean - 1.008) < 1e-12\nassert abs(arithmetic_drift - 1.015371) < 1e-6",
      "hint": "Use the sample variance with n−1, annualize variance by multiplying by 252, then add half the annualized variance to the annualized mean log return."
    }
  },
  {
    "courseId": "stochastic-calculus",
    "lessonId": "ito-integrals-and-sde-solution-methods",
    "title": "Itô Integrals, Stochastic Differential Equations, and Solution Methods",
    "summary": "Develop the Itô integral, quadratic variation, Itô formula, and practical solution methods for stochastic differential equations used in derivatives and risk models.",
    "objectives": [
      "Explain why Brownian quadratic variation changes stochastic integration rules.",
      "Apply Itô’s formula to transformations of diffusion processes.",
      "Distinguish Itô and Stratonovich interpretations and identify their modeling contexts.",
      "Implement and assess Euler–Maruyama and Milstein approximations."
    ],
    "terms": [
      "Itô integral",
      "quadratic variation",
      "Itô isometry",
      "Itô formula",
      "drift correction",
      "Stratonovich integral",
      "Euler–Maruyama",
      "Milstein scheme"
    ],
    "sections": [
      [
        "Why stochastic integration differs",
        "For a differentiable deterministic path, the ordinary chain rule follows from increments whose squared magnitude vanishes sufficiently quickly. Brownian paths are nowhere differentiable and have nonzero quadratic variation, so second-order terms survive in limits of fine partitions. Ignoring them produces incorrect stochastic dynamics.",
        "The Itô integral is defined as a limit of sums using integrand values at the left endpoint of each interval. This adapted construction prevents the integrand from using future information and is consistent with non-anticipating financial strategies. Its expectation is zero under standard square-integrability conditions.",
        "The Itô integral is a martingale with variance determined by the integral of the squared integrand. This property, formalized by the Itô isometry, is central to deriving moments, proving convergence, and understanding why stochastic exposure accumulates through squared sensitivity rather than ordinary path length."
      ],
      [
        "Quadratic variation and Brownian scaling",
        "For Brownian motion, the sum of squared increments over partitions converges in probability to elapsed time as the mesh shrinks. This quadratic variation is often written [W]ₜ=t. The corresponding differential shorthand is (dWₜ)²=dt, while products involving dt of higher order vanish in Itô calculations.",
        "The quadratic variation of a continuous Itô process X with diffusion coefficient σₜ is the integral of σₜ² over time. Its drift does not contribute to quadratic variation because finite-variation increments vanish at the squared-increment scale. This separates accumulated random variation from deterministic movement.",
        "Quadratic variation is pathwise in spirit but is defined through a limiting procedure, not by differentiating Brownian motion. It underlies realized variance estimators and explains why a diffusion can have finite quadratic variation despite infinite total variation on every nontrivial interval."
      ],
      [
        "Itô formula and the second-order correction",
        "For dXₜ=aₜdt+bₜdWₜ and a twice differentiable function f, Itô’s formula gives df(Xₜ) = [f′a + ½f″b²]dt + f′b dWₜ. The second derivative term is the stochastic correction generated by quadratic variation.",
        "For f(x)=log x and a multiplicative diffusion dS=μSdt+σSdW, the derivatives are 1/S and −1/S². Substitution yields d log S=(μ−σ²/2)dt+σdW. This derivation explains the lognormal solution of GBM and the difference between price drift and log drift.",
        "For a portfolio value or derivative price depending on multiple correlated factors, the multidimensional formula includes cross-partial terms weighted by instantaneous covariances. Omitting covariance terms can materially misstate gamma-like effects when underlying risk factors move together."
      ],
      [
        "Itô integrals and the isometry",
        "For a square-integrable adapted process H, the Itô integral has mean zero and variance E[∫H²dt]. The isometry links the second moment of a random integral to an ordinary integral and is a practical tool for checking hedge error and simulation variance.",
        "A simple integrand constant over each time interval gives a sum of exposure multiplied by Brownian increments. Conditional on information at the interval start, the next increment has mean zero and variance equal to the interval length. This is the mathematical basis of many discrete-time approximations.",
        "The zero-mean property does not imply every stochastic integral is independent of its integrand or normally distributed unconditionally. If the integrand is random and adapted, the resulting integral can have a non-Gaussian unconditional distribution even though each Brownian increment is conditionally Gaussian."
      ],
      [
        "Itô versus Stratonovich interpretation",
        "The Stratonovich integral uses a symmetric midpoint convention and obeys the ordinary-looking chain rule. It often appears when stochastic differential equations arise as limits of physical systems driven by rapidly fluctuating smooth noise, while Itô calculus is common in finance because strategies are adapted and conditional expectations are convenient.",
        "For a scalar diffusion, converting a Stratonovich equation to Itô form adds a drift correction involving one-half the diffusion coefficient times its derivative. The exact expression depends on the state dependence of the diffusion term, so the two notations cannot be interchanged without conversion.",
        "A model must state its interpretation before numerical implementation. Using a Stratonovich equation with an Itô solver, or vice versa, changes the implied drift and therefore the distribution of the state. For constant diffusion coefficients the correction vanishes, but that special case should not be generalized."
      ],
      [
        "Solving and simulating SDEs",
        "Closed-form solutions are available for selected linear and multiplicative equations, but many SDEs require numerical methods. Euler–Maruyama replaces drift and diffusion coefficients by their values at the current state and multiplies the diffusion by a simulated Brownian increment.",
        "For step size h, the update is Xₙ₊₁=Xₙ+a(Xₙ)h+b(Xₙ)√h Zₙ. Brownian increments are independent normal draws with variance h. The method is simple and widely used, but its strong and weak convergence orders differ and depend on regularity conditions.",
        "Milstein’s method adds a term involving the derivative of the diffusion coefficient and (ΔW)²−h. For scalar equations this can improve strong convergence order. It is not automatically superior in every multidimensional setting, where iterated stochastic integrals and commutative-noise conditions matter."
      ],
      [
        "Convergence, stability, and numerical diagnostics",
        "Strong convergence measures pathwise approximation error, typically in an expected absolute or squared sense, while weak convergence measures error in expectations of test functions. Pricing a payoff is often a weak-approximation problem, whereas path-dependent hedging or trajectory analysis may require strong accuracy.",
        "A numerical study should refine the time step while holding the random-number design under control. Coupled Brownian paths can make comparisons across step sizes more informative, because independent simulations otherwise mix discretization effects with Monte Carlo noise.",
        "Stability is distinct from convergence order. A method can have a favorable asymptotic order but behave poorly for stiff drift or diffusion terms at practical step sizes. Check positivity, moments, boundary behavior, and the financial invariants expected from the model."
      ],
      [
        "Financial applications and model-risk controls",
        "Itô calculus supports derivative pricing, dynamic hedging, term-structure models, stochastic volatility, and portfolio dynamics. The differential representation clarifies how exposures to state variables create drift and diffusion in a value process, and how a self-financing strategy evolves.",
        "In a replication argument, the diffusion exposure of a derivative is offset by an underlying position, leaving a locally riskless portfolio under idealized continuous trading. The remaining drift restriction leads to a pricing PDE. Transaction costs, jumps, discrete rebalancing, and market incompleteness weaken the exact replication conclusion.",
        "A correct derivation does not guarantee a realistic model. Validate coefficient units, boundary conditions, parameter stability, discretization bias, and sensitivity to distributional assumptions. Numerical output should be accompanied by convergence evidence and clear disclosure of whether the model is used for pricing, forecasting, or risk measurement."
      ]
    ],
    "check": {
      "question": "What term in Itô’s formula accounts for Brownian quadratic variation?",
      "choices": [
        "The first derivative drift term only.",
        "The second derivative term multiplied by one-half the diffusion variance.",
        "A correction proportional to the cube of the time step.",
        "A deterministic term equal to the initial state."
      ],
      "answer": 1,
      "explanation": "The correction is one-half f double-prime times b squared in the drift. It arises because Brownian squared increments accumulate at order dt."
    },
    "code": {
      "prompt": "Apply Itô’s formula to log of a GBM and calculate the corrected log drift.",
      "starterCode": "mu = 0.08\nsigma = 0.20\nlog_drift = None\nvariance_rate = None",
      "solutionCode": "mu = 0.08\nsigma = 0.20\nlog_drift = mu - 0.5*sigma**2\nvariance_rate = sigma**2",
      "testCode": "assert abs(log_drift - 0.06) < 1e-12\nassert abs(variance_rate - 0.04) < 1e-12",
      "hint": "For f(S)=log(S), the Itô correction subtracts one-half sigma squared from the arithmetic drift."
    }
  },
  {
    "courseId": "black-scholes",
    "lessonId": "black-scholes-greeks-and-implied-volatility",
    "title": "Greeks, Implied Volatility, and Model Diagnostics",
    "summary": "Extend Black–Scholes from a closed-form price to practical sensitivity analysis, implied-volatility inversion, volatility-surface interpretation, and model-risk assessment.",
    "objectives": [
      "Derive and interpret delta, gamma, theta, vega, and rho.",
      "Use implied volatility as a quote and solve for it numerically.",
      "Explain volatility smiles, skews, and term structures as evidence about model limitations.",
      "Evaluate hedging and pricing errors caused by discrete rebalancing and non-ideal market conditions."
    ],
    "terms": [
      "delta",
      "gamma",
      "theta",
      "vega",
      "rho",
      "implied volatility",
      "volatility skew",
      "put-call parity"
    ],
    "sections": [
      [
        "From price formula to risk sensitivities",
        "The Black–Scholes formula maps spot, strike, maturity, risk-free rate, dividend yield, and volatility into a European option value under restrictive assumptions. The formula is more useful operationally when paired with derivatives that quantify how the value changes as market inputs move.",
        "A Greek is a partial derivative of option value with respect to a model input, holding other inputs fixed. This local sensitivity is not a complete forecast of profit and loss: large market moves, changing volatility, and interactions among factors require higher-order terms or full repricing.",
        "Greeks provide a common language for comparing positions and aggregating exposures. Their usefulness depends on consistent units, sign conventions, contract multipliers, and the definition of the underlying price and yield inputs. A displayed vega per one volatility point differs by a factor of one hundred from vega per unit volatility."
      ],
      [
        "Delta and gamma",
        "Delta is the first derivative of option value with respect to spot. For a call it lies between zero and one in the standard no-dividend model, while a put delta lies between negative one and zero. Delta is often interpreted as the local number of underlying units needed to offset a small option price change.",
        "Gamma is the second derivative with respect to spot and measures how delta changes as spot moves. Long vanilla options have positive gamma, so their delta tends to increase with spot for calls and become less negative for puts. Gamma is typically concentrated near at-the-money strikes and shorter maturities.",
        "A delta-neutral position is not generally gamma-neutral. After a spot move, the hedge ratio changes, creating rebalancing needs. A second-order approximation uses delta times the spot change plus one-half gamma times squared spot change, but becomes unreliable for large moves or near expiry discontinuities."
      ],
      [
        "Theta, vega, and rho",
        "Theta measures sensitivity to the passage of time, usually reported as the change in option value for one calendar day or one year depending on convention. Long options often have negative theta because remaining optionality decays, but sign and magnitude depend on moneyness, rates, dividends, and position direction.",
        "Vega measures sensitivity to volatility. Long vanilla options have positive vega in the standard model because greater uncertainty increases the value of convex payoffs. Vega is commonly largest for options near the money with substantial time remaining, and it changes as spot and maturity change.",
        "Rho measures sensitivity to the risk-free rate. Its practical importance varies by maturity, product, and rate regime; long-dated options and rate-sensitive instruments can have material rho. For dividend-paying assets, the dividend yield also affects the spot sensitivity and should not be silently omitted."
      ],
      [
        "Put-call parity and consistency checks",
        "For European options on a non-dividend-paying asset, put-call parity is C−P=S−Ke^(−rT). With continuous dividend yield q, the spot term becomes Se^(−qT). This relation follows from constructing equivalent terminal cash flows and is independent of the volatility model.",
        "Parity is a powerful implementation check because it links call and put prices across the same strike and maturity. Violations beyond financing, dividends, bid–ask spreads, and trading frictions may indicate inconsistent inputs, stale quotes, or a coding error in discounting.",
        "Parity is not a claim that every pair of observed market quotes can be traded costlessly at mid prices. Funding, borrow availability, early exercise features, discrete dividends, and market frictions alter practical arbitrage bounds. European and American exercise rights must be distinguished."
      ],
      [
        "Implied volatility as a market quote",
        "Implied volatility is the volatility input that makes a pricing model reproduce an observed option price. It is not directly observed as a physical parameter; it is a model-dependent transformation of a quote. Market participants often quote options in volatility terms because this facilitates comparison across strikes and maturities.",
        "The Black–Scholes price is monotone in volatility for a standard long vanilla option, so a valid price within model bounds generally has a unique implied volatility. Numerical inversion can use bisection for robust bracketing or Newton’s method using vega, with safeguards near low-vega regions.",
        "An implied volatility solver should check no-arbitrage price bounds, convergence tolerance, and the final repricing error. Newton iterations can jump outside feasible volatility ranges when vega is small, so a bracketed method is often safer even if it requires more evaluations."
      ],
      [
        "Volatility smiles, skews, and surfaces",
        "If the constant-volatility lognormal model were an exact description of market prices, implied volatility would be flat across strikes for a fixed maturity. Actual option markets exhibit smiles or skews, with implied volatility varying by strike and often by maturity. These patterns summarize risk-neutral pricing information and market supply-demand conditions.",
        "Equity index options commonly exhibit downside skew, consistent with expensive downside protection and market pricing of crash risk, leverage effects, and changing risk premia. FX markets can display different smile patterns. The shape should be measured from comparable, liquid quotes rather than inferred from a few noisy observations.",
        "A volatility surface is an interpolation and modeling object, not a direct observation at every strike and expiry. Arbitrage-aware construction should respect calendar and butterfly constraints. Smooth interpolation alone does not guarantee absence of static arbitrage or stable extrapolation beyond quoted regions."
      ],
      [
        "Hedging errors and practical limitations",
        "Continuous delta hedging is an idealization. Real hedges occur at discrete times, incur bid–ask and market-impact costs, and may be constrained by liquidity, short-sale rules, and discrete contract sizes. The realized hedge error depends on the path between hedge times, not only on the final spot price.",
        "Gamma and volatility jointly influence discrete hedging error. Large spot moves between rebalances create curvature exposure, while volatility changes affect vega exposure. A hedge that is delta-neutral at the start of a day can become materially exposed after a gap or volatility shock.",
        "The standard model also assumes continuous paths, constant volatility, frictionless trading, and a constant rate. Jumps, stochastic volatility, stochastic rates, and early exercise features call for richer models or conservative valuation adjustments. Model complexity should be justified by the risk being measured and data available for calibration."
      ],
      [
        "Worked sensitivity and risk interpretation",
        "For a call with delta 0.55 and gamma 0.02, a small spot increase of 2 units gives a first-order option-value change of about 1.10 and a second-order correction of 0.04 when the gamma convention uses price units consistently. The local approximation is therefore about 1.14 before other Greeks move.",
        "If vega is 0.12 per one volatility unit, a one-volatility-point increase means a change of 0.01 in decimal volatility and contributes approximately 0.0012 under that convention. Many systems instead report vega per one percentage point, in which case the same displayed number has a different scaling.",
        "A risk report should state the bump size, units, valuation convention, and whether sensitivities are analytic or finite-difference estimates. Reprice under realistic joint scenarios to capture nonlinear interactions. Greeks are local diagnostics, not substitutes for stress testing or a full P&L explain."
      ]
    ],
    "check": {
      "question": "For a standard long European vanilla option, which Greek measures the curvature of option value with respect to the underlying price?",
      "choices": [
        "Delta",
        "Gamma",
        "Theta",
        "Rho"
      ],
      "answer": 1,
      "explanation": "Gamma is the second derivative of option value with respect to spot and measures the change in delta as the underlying moves."
    },
    "code": {
      "prompt": "Calculate a second-order option value change using delta and gamma for a small underlying move.",
      "starterCode": "delta = 0.55\ngamma = 0.02\nspot_change = 2.0\nvalue_change = None",
      "solutionCode": "delta = 0.55\ngamma = 0.02\nspot_change = 2.0\nvalue_change = delta*spot_change + 0.5*gamma*spot_change**2",
      "testCode": "assert abs(value_change - 1.14) < 1e-12",
      "hint": "Use delta times the spot change plus one-half gamma times the squared spot change."
    }
  },
  {
    "courseId": "monte-carlo-finance",
    "lessonId": "variance-reduction-and-monte-carlo-validation",
    "title": "Variance Reduction, Convergence, and Monte Carlo Validation",
    "summary": "Build reliable Monte Carlo estimators using confidence intervals, antithetic variates, control variates, common random numbers, and convergence diagnostics for financial applications.",
    "objectives": [
      "Quantify Monte Carlo standard error and construct confidence intervals.",
      "Implement antithetic and control variate estimators and explain when they help.",
      "Use common random numbers for lower-noise comparisons between model scenarios.",
      "Separate sampling error, discretization bias, and model uncertainty in simulation studies."
    ],
    "terms": [
      "Monte Carlo estimator",
      "standard error",
      "confidence interval",
      "antithetic variates",
      "control variate",
      "common random numbers",
      "quasi-Monte Carlo",
      "convergence diagnostic"
    ],
    "sections": [
      [
        "Sampling error and estimator precision",
        "A Monte Carlo estimator approximates an expectation by averaging simulated outcomes. If independent draws have finite variance, the estimator’s standard error decreases in proportion to one over the square root of the number of paths. Reducing error by a factor of ten therefore requires roughly one hundred times as many independent paths.",
        "The central limit theorem motivates approximate confidence intervals around the estimated expectation when path outcomes satisfy suitable conditions. These intervals quantify simulation sampling uncertainty conditional on the model and implementation; they do not include parameter uncertainty, model misspecification, or discretization bias.",
        "For a discounted payoff X, report the sample mean, sample standard deviation, path count, and standard error s/√N. A point estimate without an uncertainty measure can create false confidence, especially when comparing close strategies or reporting small differences in expected values."
      ],
      [
        "Antithetic variates",
        "Antithetic sampling pairs each random draw Z with its negative −Z. For monotone functions of a single normal shock, the resulting payoffs often have negative covariance, so the average of each pair can have lower variance than using the two draws independently. The benefit is measured, not assumed.",
        "The estimator remains unbiased when each marginal draw has the target distribution and the pair average is used correctly. The variance reduction depends on the covariance between paired outcomes; non-monotone or path-dependent payoffs may show little improvement or even an adverse effect.",
        "A fair comparison holds the total number of model evaluations constant and estimates the variance of the independent and paired estimators across repeated batches. Counting a pair as one path or comparing unequal computational budgets can exaggerate the apparent efficiency gain."
      ],
      [
        "Control variates and known expectations",
        "A control variate uses a correlated random variable with a known expectation to reduce estimator variance. If X is the target payoff and Y is a control, estimate E[X] using the sample average of X minus β times the centered control. The optimal coefficient is Cov(X,Y)/Var(Y).",
        "A natural option-pricing example is to pair a complicated payoff with a simpler payoff on the same simulated underlying whose expectation is known analytically. The simulated control captures much of the same market-path variation, while its known expectation anchors the adjusted estimate.",
        "The control expectation must match the simulated model and discounting convention exactly. Estimating β from the same sample is usually acceptable asymptotically, but independent pilot samples or cross-fitting can avoid subtle finite-sample and data-reuse concerns in sensitive comparisons."
      ],
      [
        "Common random numbers for comparisons",
        "When comparing two strategies or parameter settings, using the same random shocks creates paired outcomes. The estimator of the difference is the average of pathwise differences, whose variance can be much lower when both outcomes respond similarly to the shared shocks.",
        "Independent simulations may make two nearly identical strategies appear different simply because they experienced different random paths. Common random numbers remove much of this irrelevant noise and can make scenario comparisons more statistically efficient.",
        "The technique is most effective when the pathwise outputs are positively correlated under shared randomness. If changes in parameters cause non-monotone or divergent behavior, the covariance may be weak or negative. Always estimate the variance of the paired difference and document the random-number coupling."
      ],
      [
        "Stratification and quasi-Monte Carlo",
        "Stratified sampling divides the input distribution into regions and samples each region deliberately, reducing the chance that a finite sample misses important portions of the input space. For a one-dimensional uniform variable, equal-probability strata are simple; higher-dimensional designs require more careful allocation.",
        "Quasi-Monte Carlo uses low-discrepancy sequences to cover the unit hypercube more evenly than independent random draws. It can be effective for smooth, low-effective-dimensional integrands, but its error analysis differs from ordinary Monte Carlo and randomized scrambling is often used to obtain empirical uncertainty estimates.",
        "Transformations from uniform points to normal or other distributions can introduce numerical issues in the tails. Effective dimension, discontinuous payoffs, barriers, and high-dimensional path construction can reduce the advantage. Compare methods on the actual payoff rather than assuming low-discrepancy points always win."
      ],
      [
        "Convergence studies and error decomposition",
        "A simulation result can contain sampling error, time-discretization bias, numerical approximation error, and model error. Increasing path count primarily reduces sampling error. Decreasing time step may reduce discretization bias but increases computational cost and can introduce more random increments and implementation complexity.",
        "A useful convergence study varies path count and time step separately. For a path-dependent option, one can first increase paths at a fixed fine grid to assess sampling noise, then refine the grid while using coupled Brownian paths to estimate time-discretization effects.",
        "The observed convergence rate should be checked against theory and benchmark cases. A stable-looking estimate may still be biased, and a narrow confidence interval around a biased estimator is misleading. Compare against analytic solutions where available and test limiting cases with known answers."
      ],
      [
        "Reproducibility, random streams, and parallel execution",
        "A fixed seed helps reproduce a simulation in a given software environment, but it does not by itself guarantee reproducibility across libraries, versions, parallel scheduling, or hardware. Robust workflows record generator type, seed strategy, code version, parameter inputs, and path construction details.",
        "Parallel simulations should use independent, well-designed random streams rather than copying the same seed into every worker. Counter-based or splittable generators can provide reproducible substreams. Poor stream management can create hidden dependence and invalidate standard error calculations.",
        "Simulation output should include enough metadata to reconstruct the experiment. Store the model specification, time grid, random generator, path count, variance-reduction method, and diagnostics alongside the estimate. A number without provenance is difficult to audit or safely reuse in research."
      ],
      [
        "Financial use cases and validation discipline",
        "Monte Carlo is used for path-dependent derivatives, portfolio risk, credit exposures, liquidity scenarios, and strategy evaluation. The method is flexible because it estimates expectations under a chosen data-generating model, but flexibility does not remove the need to justify that model.",
        "For expected shortfall or rare-event loss, ordinary Monte Carlo may require enormous path counts because tail estimates depend on few extreme observations. Importance sampling, stratification, conditional Monte Carlo, and stress scenarios can improve tail precision, but each requires careful weighting and diagnostics.",
        "A validation report should separate numerical uncertainty from model uncertainty and economic uncertainty. Include benchmark comparisons, convergence plots or tables, confidence intervals, sensitivity to seeds and assumptions, and independent implementation checks. Simulation precision cannot compensate for incorrect payoff logic or an unrealistic risk model."
      ]
    ],
    "check": {
      "question": "If a Monte Carlo estimator has sample standard deviation s across N independent paths, what is its estimated standard error?",
      "choices": [
        "s/N",
        "s/√N",
        "s²/N",
        "√N/s"
      ],
      "answer": 1,
      "explanation": "The standard error of the sample mean is the sample standard deviation divided by the square root of the independent sample count."
    },
    "code": {
      "prompt": "Estimate a Monte Carlo mean and its standard error from simulated payoff observations.",
      "starterCode": "payoffs = [1.2, 0.8, 1.5, 1.1, 0.9]\nmean_estimate = None\nsample_sd = None\nstandard_error = None",
      "solutionCode": "payoffs = [1.2, 0.8, 1.5, 1.1, 0.9]\nn = len(payoffs)\nmean_estimate = sum(payoffs)/n\nsample_variance = sum((x-mean_estimate)**2 for x in payoffs)/(n-1)\nsample_sd = sample_variance**0.5\nstandard_error = sample_sd/(n**0.5)",
      "testCode": "assert abs(mean_estimate - 1.1) < 1e-12\nassert abs(sample_sd - 0.2738612788) < 1e-9\nassert abs(standard_error - 0.1224744871) < 1e-9",
      "hint": "Compute the unbiased sample standard deviation using n−1 in the variance denominator, then divide by square root of n."
    }
  }
];
const buildLesson = item => ({ minutes: 90, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Advanced stochastic models and quantitative applications · Phase 17 Stage C', title: item.title, minutes: 90, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, ...body]) => ({ heading, body })), knowledgeCheck: { question: item.check.question, choices: item.check.choices, answer: item.check.answer, explanation: item.check.explanation }, codingExercise: item.code }] });
export const phase17DepthExpansionStageC = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
