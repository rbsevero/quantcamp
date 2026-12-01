// Phase 16 · Stage 1F: quantitative finance foundations and asset pricing.
// Additive deep-dive modules; all existing course and lesson IDs remain unchanged.
const deepDive = (item) => ({
  minutes: 60,
  outcomes: item.objectives,
  lessons: [{
    id: item.lessonId, chapter: 'Quantitative finance · Deep dive', title: item.lessonTitle,
    minutes: 60, summary: item.summary, objectives: item.objectives, keyTerms: item.keyTerms,
    sections: item.sections, knowledgeCheck: item.knowledgeCheck, codingExercise: item.codingExercise
  }]
});
const content = [
  {
    "courseId": "quant-finance-introduction",
    "courseTitle": "Introduction to Quantitative Finance",
    "lessonId": "quant-finance-introduction-quantitative-finance-deep-dive",
    "lessonTitle": "A unified framework for quantitative financial reasoning",
    "summary": "Connect returns, discounting, risk, no-arbitrage, and model implementation into a coherent quantitative-finance workflow.",
    "objectives": [
      "Distinguish prices, cash flows, returns, and discount factors.",
      "Apply compounding and discounting consistently across time.",
      "Explain how no-arbitrage, risk measurement, and model validation constrain quantitative conclusions."
    ],
    "keyTerms": [
      "cash flow",
      "simple return",
      "log return",
      "discount factor",
      "no-arbitrage",
      "risk-neutral measure",
      "model risk",
      "backtesting"
    ],
    "sections": [
      {
        "heading": "The objects of quantitative finance",
        "body": [
          "A financial claim is defined by its contractual cash flows, timing, currency, seniority, and contingencies; its quoted price is the amount exchanged today for those future rights. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A quantitative analyst translates these contractual features into dated cash flows, state variables, and valuation or risk questions. This representation makes assumptions visible before selecting a model. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Price today = present value of future cash flows"
      },
      {
        "heading": "Returns and wealth dynamics",
        "body": [
          "A return measures the change in investment value over a stated interval, while a wealth index compounds returns through time. Simple and logarithmic returns have different aggregation properties. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "For a sequence of simple returns, wealth evolves multiplicatively; adding daily returns is only an approximation and can be materially wrong over volatile or long horizons. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "W_T = W_0 × ∏(1 + R_t)"
      },
      {
        "heading": "Time value and discounting",
        "body": [
          "Discounting converts a future cash flow into a value at an earlier date using a rate consistent with currency, tenor, compounding convention, and risk treatment. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A cash-flow schedule should identify payment dates and discount factors separately. This is essential when comparing bonds, loans, derivatives, and retirement liabilities with different timing. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "PV = Σ CF_t × DF(0,t)"
      },
      {
        "heading": "Risk, uncertainty, and distributions",
        "body": [
          "Risk analysis begins by defining the random outcome, horizon, probability model, and loss convention. Volatility summarizes dispersion but does not describe every tail or path-dependent feature. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A one-day return distribution may not describe a multi-year drawdown or liquidity shortfall. Match the risk measure to the decision and disclose estimation uncertainty. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "σ² = E[(R − E[R])²]"
      },
      {
        "heading": "No-arbitrage and replication",
        "body": [
          "No-arbitrage restricts prices when portfolios with identical future cash flows can be assembled from traded instruments. Replication therefore provides a pricing benchmark independent of subjective expected returns. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The argument requires executable trading, compatible funding and collateral, and controlled frictions. Apparent violations may reflect short-sale constraints, stale prices, or counterparty risk. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "V(A) = V(B) when A and B have identical payoffs"
      },
      {
        "heading": "Models, calibration, and assumptions",
        "body": [
          "A model maps observable inputs and assumptions into prices, hedge ratios, or risk estimates. Calibration selects parameters to align model outputs with chosen market observations. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Calibration fit is not proof of predictive accuracy. Inspect parameter stability, residual patterns, economic plausibility, and performance outside the calibration sample. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "θ̂ = arg min_θ Σ_i w_i(model_i(θ) − market_i)²"
      },
      {
        "heading": "Numerical implementation and controls",
        "body": [
          "Numerical methods approximate analytical quantities using finite precision, discretization, simulation, or optimization. Error can arise from the model, data, algorithm, or software implementation. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Independent checks include limiting cases, dimensional analysis, convergence studies, and comparison with closed-form benchmarks where available. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Total error = model error + numerical error + data error"
      },
      {
        "heading": "Research workflow and communication",
        "body": [
          "A defensible research result records the hypothesis, data provenance, transformations, model specification, validation protocol, and decision rule before interpreting performance. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Communicate both the result and the conditions under which it could fail. A transparent limitation statement is part of quantitative analysis, not an optional disclaimer. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Net performance = gross performance − implementation costs"
      }
    ],
    "knowledgeCheck": {
      "prompt": "Which principle provides a model-independent benchmark when two portfolios have identical future cash flows?",
      "choices": [
        "Expected utility maximization",
        "No-arbitrage",
        "Arithmetic averaging",
        "Historical volatility"
      ],
      "answer": 1,
      "explanation": "No-arbitrage requires identical replicable cash flows to have the same price under the stated trading and funding assumptions."
    },
    "codingExercise": {
      "prompt": "Compute compounded wealth and the corresponding cumulative return from a sequence of simple returns.",
      "starterCode": "returns = [0.02, -0.01, 0.015]\ninitial_wealth = 100.0\nfinal_wealth = None\ncumulative_return = None",
      "testCode": "expected = initial_wealth * (1 + 0.02) * (1 - 0.01) * (1 + 0.015)\nassert abs(final_wealth - expected) < 1e-10\nassert abs(cumulative_return - (expected / initial_wealth - 1)) < 1e-12",
      "hint": "Update wealth by multiplying by one plus each period return; divide final wealth by initial wealth to obtain cumulative return.",
      "solutionCode": "returns = [0.02, -0.01, 0.015]\ninitial_wealth = 100.0\nfinal_wealth = initial_wealth\nfor r in returns:\n    final_wealth *= (1 + r)\ncumulative_return = final_wealth / initial_wealth - 1"
    }
  },
  {
    "courseId": "time-value-money",
    "courseTitle": "Time Value of Money",
    "lessonId": "time-value-money-quantitative-finance-deep-dive",
    "lessonTitle": "Compounding, discount curves, and cash-flow valuation",
    "summary": "Build cash-flow valuation models using compounding conventions, annuities, yield curves, and duration-aware discounting.",
    "objectives": [
      "Convert rates between compounding conventions.",
      "Value annuities and irregular dated cash flows.",
      "Explain spot rates, forward rates, and duration-based sensitivity."
    ],
    "keyTerms": [
      "present value",
      "future value",
      "effective rate",
      "nominal rate",
      "annuity",
      "spot rate",
      "forward rate",
      "duration"
    ],
    "sections": [
      {
        "heading": "Accumulation and discount factors",
        "body": [
          "Accumulation describes how an amount grows from an initial date; discounting reverses that mapping. A rate is meaningful only together with its compounding frequency and day-count convention. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A quoted nominal annual rate compounded monthly differs from an effective annual rate. Convert conventions before comparing products or discounting cash flows on different bases. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "FV = PV(1 + j/m)^(mt)"
      },
      {
        "heading": "Effective and continuous compounding",
        "body": [
          "The effective annual rate measures the actual one-year growth factor, while continuous compounding expresses growth through an exponential function. These conventions are alternative representations of the same accumulation process. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "For an effective annual rate r, the continuously compounded equivalent is ln(1+r). Use the same convention for discount rates and cash-flow timing throughout a valuation. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "r_eff = (1 + j/m)^m − 1"
      },
      {
        "heading": "Level annuities and perpetuities",
        "body": [
          "An annuity is a sequence of equal payments at regular intervals. Ordinary annuities pay at period end; annuities due pay at period beginning and therefore receive one additional period of accumulation. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The closed-form annuity factor is convenient, but it assumes a constant rate and regular payment schedule. Irregular cash flows should be discounted individually. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "PV_annuity = C[1 − (1+i)^−n]/i"
      },
      {
        "heading": "Growing cash flows and deferred payments",
        "body": [
          "A growing annuity incorporates a constant payment growth rate, while a deferred annuity begins after an initial waiting period. Both require careful alignment of the valuation date and first payment date. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The growing-annuity formula becomes unstable as the growth rate approaches the discount rate. When g equals i, value the finite cash flows directly rather than dividing by zero. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "PV = C₁[1 − ((1+g)/(1+i))^n]/(i−g)"
      },
      {
        "heading": "Spot curves and zero-coupon discounting",
        "body": [
          "A spot rate applies to a single payment date. A zero-coupon discount factor maps one unit paid at maturity into its current value, making it a natural building block for arbitrary cash-flow valuation. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Different maturities generally have different spot rates. Discounting every payment using one yield can misstate value when the term structure is not flat. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "DF(0,t) = 1/(1 + s_t)^t"
      },
      {
        "heading": "Forward rates and curve consistency",
        "body": [
          "A forward rate is an implied rate for a future borrowing or investment period, derived from spot discount factors under a consistent compounding convention. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Forward rates are curve-implied break-even rates, not guaranteed forecasts of future realized short rates. They may incorporate term premia, liquidity, and market supply-demand effects. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "(1+s₂)² = (1+s₁)(1+f₁,₂)"
      },
      {
        "heading": "Duration and convexity",
        "body": [
          "Duration measures first-order price sensitivity to yield changes; convexity captures curvature and improves approximations for larger parallel shifts. Both depend on the cash-flow structure and yield convention. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Macaulay duration is a weighted average payment time, while modified duration scales it into a local price sensitivity. Floating-rate and option-embedded instruments need additional care. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "ΔP/P ≈ −D_mod Δy + ½ C(Δy)²"
      },
      {
        "heading": "Valuation controls and scenario analysis",
        "body": [
          "A valuation engine should reconcile cash-flow dates, discount factors, accrued interest, day counts, and curve inputs. Independent calculations are useful for detecting convention mismatches. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Stress the curve by parallel shifts, twists, and key-rate moves. Report both value changes and the assumptions that generated them; model output is not a guarantee of realizable exit value. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "PV = Σ_t CF_t DF(0,t)"
      }
    ],
    "knowledgeCheck": {
      "prompt": "Which rate convention must be aligned with the cash-flow period when discounting?",
      "choices": [
        "Any quoted annual rate",
        "A per-period effective rate consistent with timing",
        "A continuously compounded rate only",
        "The coupon rate regardless of maturity"
      ],
      "answer": 1,
      "explanation": "The discount rate and cash-flow period must use compatible compounding and timing conventions."
    },
    "codingExercise": {
      "prompt": "Calculate the present value of an ordinary annuity with constant payment, rate, and number of periods.",
      "starterCode": "payment = 250.0\nrate = 0.05\nperiods = 6\npresent_value = None",
      "testCode": "expected = payment * (1 - (1 + rate) ** (-periods)) / rate\nassert abs(present_value - expected) < 1e-10",
      "hint": "Use the ordinary-annuity present-value factor; rate must be a per-period effective rate.",
      "solutionCode": "payment = 250.0\nrate = 0.05\nperiods = 6\npresent_value = payment * (1 - (1 + rate) ** (-periods)) / rate"
    }
  },
  {
    "courseId": "portfolio-theory",
    "courseTitle": "Portfolio Theory",
    "lessonId": "portfolio-theory-quantitative-finance-deep-dive",
    "lessonTitle": "Covariance, diversification, and portfolio risk",
    "summary": "Derive portfolio moments and understand how correlations, constraints, and estimation choices shape diversified investment portfolios.",
    "objectives": [
      "Calculate expected portfolio return from asset weights.",
      "Compute portfolio variance from a covariance matrix.",
      "Explain diversification, correlation, and estimation risk."
    ],
    "keyTerms": [
      "portfolio weight",
      "expected return",
      "variance",
      "covariance",
      "correlation",
      "diversification",
      "efficient frontier",
      "estimation risk"
    ],
    "sections": [
      {
        "heading": "Portfolio weights and budget constraints",
        "body": [
          "A portfolio weight is the fraction of total capital allocated to an asset. Fully invested long-only portfolios typically have nonnegative weights summing to one, while leveraged or short portfolios require different constraints. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Weights must be measured at the same valuation time and on a consistent capital base. Beginning-of-period weights are appropriate for a one-period weighted return calculation. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Σ_i w_i = 1"
      },
      {
        "heading": "Expected return as a linear functional",
        "body": [
          "Portfolio expected return is the weighted sum of asset expected returns because expectation is linear. This result does not require asset returns to be independent. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The estimate remains sensitive to the sample period, frequency, and regime. Historical averages are noisy estimates, not known future expectations. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "E[R_p] = wᵀμ"
      },
      {
        "heading": "Variance and covariance contributions",
        "body": [
          "Portfolio variance combines individual variances with pairwise covariance terms. The cross terms explain why combining risky assets can reduce aggregate volatility without reducing each asset’s own volatility. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A covariance matrix must be symmetric and positive semidefinite. Small numerical violations may arise from rounding, but substantial violations indicate inconsistent inputs or estimation problems. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "σ²_p = wᵀΣw"
      },
      {
        "heading": "Correlation and diversification",
        "body": [
          "Correlation standardizes covariance and describes linear co-movement. Lower correlation can improve diversification, but correlation does not capture every nonlinear dependence or joint-tail behavior. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Diversification benefit is conditional on the dependence structure remaining relevant. During market stress, correlations may rise and liquidity may deteriorate simultaneously. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Cov(R_i,R_j) = ρ_ij σ_i σ_j"
      },
      {
        "heading": "Two-asset portfolio geometry",
        "body": [
          "For two assets, portfolio variance is a quadratic function of one weight and depends explicitly on both volatilities and their correlation. The minimum-variance weight can be derived analytically when short selling is permitted. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Long-only constraints may place the optimum at a boundary. Always compare the unconstrained solution with feasible weights and inspect sensitivity to correlation assumptions. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "σ²_p = w²σ₁² + (1−w)²σ₂² + 2w(1−w)Cov₁₂"
      },
      {
        "heading": "Efficient portfolios and dominance",
        "body": [
          "A portfolio is mean-variance efficient if no feasible portfolio offers at least as much expected return with no greater variance, with one strict improvement. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The efficient frontier is conditional on inputs and constraints. It should not be interpreted as a stable map of future opportunities when expected returns and covariances are estimated. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "min_w wᵀΣw subject to wᵀμ = μ_target"
      },
      {
        "heading": "Risk contributions and marginal risk",
        "body": [
          "Marginal volatility measures the derivative of portfolio volatility with respect to a weight. Component contributions allocate total volatility across holdings under a specified covariance model. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Risk contribution can differ sharply from capital weight. A small position may dominate risk when it is highly volatile or strongly correlated with other holdings. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "RC_i = w_i(Σw)_i/σ_p"
      },
      {
        "heading": "Estimation error and practical constraints",
        "body": [
          "Portfolio optimization amplifies small input errors because expected returns and covariances are estimated with uncertainty. Turnover, liquidity, leverage, taxes, and concentration constraints matter in implementation. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Use shrinkage, robust constraints, resampling, and out-of-sample evaluation as safeguards. Compare optimized portfolios with simple baselines such as equal weight or minimum variance. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "w* = arg min_w [wᵀΣw − λwᵀμ]"
      }
    ],
    "knowledgeCheck": {
      "prompt": "Which input captures how two assets move together in portfolio variance?",
      "choices": [
        "Their arithmetic average",
        "Their covariance",
        "Their individual expected returns only",
        "Their market capitalization"
      ],
      "answer": 1,
      "explanation": "Covariance enters the cross terms of portfolio variance and determines how co-movement affects aggregate risk."
    },
    "codingExercise": {
      "prompt": "Compute portfolio expected return and variance for a two-asset portfolio.",
      "starterCode": "weights = [0.6, 0.4]\nmeans = [0.08, 0.04]\nvariances = [0.04, 0.01]\ncovariance = 0.006\nexpected_return = None\nportfolio_variance = None",
      "testCode": "expected_mu = 0.6*0.08 + 0.4*0.04\nexpected_var = 0.6**2*0.04 + 0.4**2*0.01 + 2*0.6*0.4*0.006\nassert abs(expected_return - expected_mu) < 1e-12\nassert abs(portfolio_variance - expected_var) < 1e-12",
      "hint": "Use the weighted mean for expected return and include the covariance cross term twice in the two-asset variance.",
      "solutionCode": "weights = [0.6, 0.4]\nmeans = [0.08, 0.04]\nvariances = [0.04, 0.01]\ncovariance = 0.006\nexpected_return = sum(w*m for w, m in zip(weights, means))\nw1, w2 = weights\nportfolio_variance = w1**2*variances[0] + w2**2*variances[1] + 2*w1*w2*covariance"
    }
  },
  {
    "courseId": "markowitz-optimization",
    "courseTitle": "Markowitz Optimization",
    "lessonId": "markowitz-optimization-quantitative-finance-deep-dive",
    "lessonTitle": "Constrained mean–variance optimization and estimation risk",
    "summary": "Formulate and interpret mean–variance optimization, understand Lagrange multipliers, and evaluate constraints and instability in optimized weights.",
    "objectives": [
      "State the mean–variance optimization problem and its constraints.",
      "Interpret the role of risk aversion and the efficient frontier.",
      "Explain why estimation error and constraints affect optimal allocations."
    ],
    "keyTerms": [
      "quadratic program",
      "Lagrangian",
      "KKT conditions",
      "risk aversion",
      "efficient frontier",
      "short-sale constraint",
      "turnover constraint",
      "shrinkage"
    ],
    "sections": [
      {
        "heading": "The quadratic optimization problem",
        "body": [
          "The classical Markowitz problem minimizes portfolio variance for a target expected return, or maximizes expected return penalized by variance. The objective is quadratic in weights. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The covariance matrix defines curvature and must be positive semidefinite for a convex variance objective. Constraints define the feasible investment set and can materially change the solution. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "min_w ½wᵀΣw subject to μᵀw = μ_target and 1ᵀw = 1"
      },
      {
        "heading": "Lagrangian and first-order conditions",
        "body": [
          "Lagrange multipliers incorporate equality constraints into an unconstrained expression. First-order conditions characterize stationary candidates, while convexity and feasibility determine whether they are global optima. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The multiplier on a target-return constraint can be interpreted as a shadow value: it measures the marginal change in optimized objective when the target is relaxed. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "L(w,λ,γ)=½wᵀΣw−λ(μᵀw−μ*)−γ(1ᵀw−1)"
      },
      {
        "heading": "Closed-form solution without inequality constraints",
        "body": [
          "With an invertible covariance matrix and only budget and target-return equality constraints, the optimizer can be expressed using Σ inverse and three scalar portfolio coefficients. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The algebra clarifies how expected returns and covariance jointly determine weights. In practice, near-singular covariance matrices make the inverse unstable and amplify estimation noise. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "A=1ᵀΣ⁻¹1, B=1ᵀΣ⁻¹μ, C=μᵀΣ⁻¹μ"
      },
      {
        "heading": "Risk aversion and the efficient frontier",
        "body": [
          "A utility formulation trades expected return against variance through a risk-aversion parameter. Varying this parameter traces a set of optimal portfolios under fixed inputs and constraints. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Risk aversion is not a magic calibration constant. The selected portfolio also depends on expected-return estimates, covariance estimation, investor liabilities, and implementation costs. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "max_w μᵀw − (λ/2)wᵀΣw"
      },
      {
        "heading": "Inequality constraints and KKT logic",
        "body": [
          "Long-only, position-limit, sector, leverage, and turnover restrictions introduce inequality constraints. Karush–Kuhn–Tucker conditions combine stationarity, primal feasibility, dual feasibility, and complementary slackness. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "An active constraint binds at the optimum and may have a nonzero multiplier. The multiplier gives a local measure of the cost of tightening that restriction. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "g_i(w) ≤ 0, η_i ≥ 0, η_i g_i(w)=0"
      },
      {
        "heading": "Numerical solvers and diagnostics",
        "body": [
          "Quadratic programming solvers use numerical algorithms to find feasible weights satisfying optimality tolerances. Solver success flags alone do not establish that the result is economically sensible. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Inspect constraint violations, objective value, weight concentration, sensitivity to small input perturbations, and convergence status. Compare against a transparent benchmark allocation. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "||Σw − λμ − γ1 − Aᵀη|| ≈ 0"
      },
      {
        "heading": "Estimation error and robust alternatives",
        "body": [
          "Mean estimates are particularly noisy, and optimization can magnify small differences into extreme positions. Covariance estimates also become unstable when the number of assets is large relative to sample length. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Shrinkage, Bayesian priors, resampled frontiers, robust optimization, and minimum-variance objectives can reduce dependence on fragile inputs. None removes the need for out-of-sample evaluation. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Σ_shrunk = δF + (1−δ)S"
      },
      {
        "heading": "Implementation, turnover, and governance",
        "body": [
          "An optimizer should produce trades, not merely target weights. Existing holdings, transaction costs, market capacity, taxes, and liquidity determine whether a theoretical allocation can be implemented. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Use constraints and cost penalties that reflect the mandate, then monitor realized turnover and drift. Archive inputs, solver settings, and approvals so portfolio decisions are reproducible. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "w_target − w_current = trade weights"
      }
    ],
    "knowledgeCheck": {
      "prompt": "Why can an unconstrained mean–variance optimizer produce extreme weights?",
      "choices": [
        "The objective is always linear",
        "Small estimation errors can be amplified by optimization",
        "Covariance matrices contain no information",
        "The budget constraint forces leverage"
      ],
      "answer": 1,
      "explanation": "Optimization can magnify small errors in expected returns and covariance estimates, particularly with unstable matrix inversions."
    },
    "codingExercise": {
      "prompt": "Evaluate the mean–variance objective for a supplied portfolio weight vector.",
      "starterCode": "weights = [0.5, 0.3, 0.2]\nexpected_returns = [0.10, 0.06, 0.04]\ncovariance = [[0.04,0.01,0.0],[0.01,0.0225,0.004],[0.0,0.004,0.01]]\nrisk_aversion = 3.0\nobjective = None",
      "testCode": "mu = sum(w*r for w,r in zip(weights,expected_returns))\nvariance = sum(weights[i]*covariance[i][j]*weights[j] for i in range(3) for j in range(3))\nassert abs(objective - (mu - risk_aversion*variance/2)) < 1e-12",
      "hint": "Compute μᵀw and the full double sum wᵢΣᵢⱼwⱼ before applying the risk-aversion penalty.",
      "solutionCode": "weights = [0.5, 0.3, 0.2]\nexpected_returns = [0.10, 0.06, 0.04]\ncovariance = [[0.04,0.01,0.0],[0.01,0.0225,0.004],[0.0,0.004,0.01]]\nrisk_aversion = 3.0\nmu = sum(w*r for w,r in zip(weights,expected_returns))\nvariance = sum(weights[i]*covariance[i][j]*weights[j] for i in range(3) for j in range(3))\nobjective = mu - risk_aversion*variance/2"
    }
  },
  {
    "courseId": "capm",
    "courseTitle": "Capital Asset Pricing Model",
    "lessonId": "capm-quantitative-finance-deep-dive",
    "lessonTitle": "Beta, equilibrium pricing, and empirical CAPM tests",
    "summary": "Derive the CAPM expected-return relation, estimate beta, and critically assess its assumptions and empirical limitations.",
    "objectives": [
      "Estimate beta from covariance and market variance.",
      "Interpret the security market line and systematic risk premium.",
      "Identify assumptions and common empirical pitfalls in CAPM applications."
    ],
    "keyTerms": [
      "market portfolio",
      "systematic risk",
      "beta",
      "risk-free rate",
      "market risk premium",
      "security market line",
      "alpha",
      "Jensen alpha"
    ],
    "sections": [
      {
        "heading": "Diversification and systematic risk",
        "body": [
          "CAPM separates diversifiable asset-specific risk from market-related systematic risk. In its idealized setting, investors can eliminate idiosyncratic risk through broad diversification. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Only systematic exposure is priced in the model. This does not mean firm-specific events are harmless to concentrated investors or that real-world markets satisfy the model assumptions. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "β_i = Cov(R_i,R_m)/Var(R_m)"
      },
      {
        "heading": "The market portfolio and equilibrium",
        "body": [
          "The theoretical market portfolio contains all risky assets weighted by market value. CAPM equilibrium follows from restrictive assumptions about investor beliefs, borrowing, lending, and market access. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A broad equity index is only a proxy for the theoretical market portfolio. Proxy choice affects estimated beta and expected returns, particularly when global assets or human capital matter. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "E[R_i] = R_f + β_i(E[R_m]−R_f)"
      },
      {
        "heading": "Beta estimation from returns",
        "body": [
          "Beta is the slope coefficient in a regression of asset excess returns on market excess returns. It can also be expressed as covariance divided by market variance. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Regression beta depends on sampling frequency, estimation window, market proxy, currency, and outliers. Report standard errors and stability rather than treating beta as a fixed physical constant. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "R_i−R_f = α_i + β_i(R_m−R_f)+ε_i"
      },
      {
        "heading": "The security market line",
        "body": [
          "The security market line relates expected return to beta, with intercept equal to the risk-free rate and slope equal to the market risk premium. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A security above the line has a higher estimated expected return than CAPM predicts for its beta, but empirical alpha may reflect omitted factors, noise, or measurement error. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "SML slope = E[R_m]−R_f"
      },
      {
        "heading": "Jensen alpha and performance evaluation",
        "body": [
          "Jensen alpha is the intercept from a CAPM regression and measures average return unexplained by the market factor under the model. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Positive historical alpha is not proof of skill. Account for fees, survivorship, selection, multiple testing, and uncertainty in the estimated intercept. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "α = E[R_i]−[R_f+β_i(E[R_m]−R_f)]"
      },
      {
        "heading": "Assumptions and theoretical limitations",
        "body": [
          "The standard CAPM assumes frictionless markets, homogeneous expectations, a common horizon, and the ability to borrow or lend at a common risk-free rate. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "These assumptions make the model tractable but are not literal descriptions of market institutions. Use CAPM as a benchmark and explain which departures may matter for the application. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "E[R_i] is linear in β_i under CAPM"
      },
      {
        "heading": "Empirical testing and joint hypotheses",
        "body": [
          "Testing CAPM requires choosing proxies for the market portfolio and risk-free asset. A rejection may reflect model failure, proxy error, or both. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Cross-sectional tests, time-series regressions, and portfolio sorts answer different questions. Avoid treating a single regression p-value as a complete validation of asset-pricing theory. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "H₀: α_i = 0 for all test assets"
      },
      {
        "heading": "Practical use in cost of capital",
        "body": [
          "CAPM is often used to estimate a cost of equity by combining a risk-free rate, beta, and an equity market risk premium. Inputs should match currency, horizon, and market context. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A mechanically precise estimate can be misleading when beta is unstable or the premium is poorly estimated. Sensitivity analysis and alternative models help communicate valuation uncertainty. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "k_e = R_f + β_e ERP"
      }
    ],
    "knowledgeCheck": {
      "prompt": "In the CAPM, which risk measure determines the expected-return premium?",
      "choices": [
        "Total variance",
        "Idiosyncratic volatility",
        "Market beta",
        "Maximum drawdown"
      ],
      "answer": 2,
      "explanation": "CAPM prices systematic market exposure measured by beta, not diversifiable asset-specific risk."
    },
    "codingExercise": {
      "prompt": "Calculate CAPM expected return and Jensen alpha from supplied inputs.",
      "starterCode": "risk_free = 0.03\nmarket_return = 0.09\nbeta = 1.2\nasset_expected_return = 0.105\ncapm_return = None\njensen_alpha = None",
      "testCode": "expected_capm = risk_free + beta*(market_return-risk_free)\nassert abs(capm_return - expected_capm) < 1e-12\nassert abs(jensen_alpha - (asset_expected_return-expected_capm)) < 1e-12",
      "hint": "Multiply beta by the market excess return, add the risk-free rate, then subtract that prediction from the asset return.",
      "solutionCode": "risk_free = 0.03\nmarket_return = 0.09\nbeta = 1.2\nasset_expected_return = 0.105\ncapm_return = risk_free + beta*(market_return-risk_free)\njensen_alpha = asset_expected_return - capm_return"
    }
  },
  {
    "courseId": "arbitrage-pricing-theory",
    "courseTitle": "Arbitrage Pricing Theory",
    "lessonId": "arbitrage-pricing-theory-quantitative-finance-deep-dive",
    "lessonTitle": "Multifactor returns and no-arbitrage restrictions",
    "summary": "Understand factor models, factor-mimicking portfolios, cross-sectional expected returns, and the no-arbitrage intuition behind APT.",
    "objectives": [
      "Write a multifactor return-generating model.",
      "Interpret factor loadings and factor risk premia.",
      "Explain the diversification and no-arbitrage logic behind APT."
    ],
    "keyTerms": [
      "factor model",
      "factor loading",
      "factor risk premium",
      "idiosyncratic return",
      "factor-mimicking portfolio",
      "well-diversified portfolio",
      "arbitrage",
      "factor pricing"
    ],
    "sections": [
      {
        "heading": "From one factor to many",
        "body": [
          "A multifactor model represents asset returns as exposures to several common sources of systematic variation plus an asset-specific residual. Factors may be macroeconomic, statistical, or portfolio-based. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The model is a return decomposition; it becomes an asset-pricing model only with additional assumptions connecting factor exposures to expected returns. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "R_i = E[R_i] + Σ_k β_ik F_k + ε_i"
      },
      {
        "heading": "Factor loadings and interpretation",
        "body": [
          "A factor loading measures sensitivity to a factor shock, conditional on the model and factor scaling. Its magnitude cannot be interpreted without knowing how the factor is constructed. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "A loading of 0.8 on a factor measured in percentage points differs from 0.8 on a standardized factor. Document units, sign, and construction methodology. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "β_ik = Cov(R_i,F_k)/Var(F_k) in a single-factor regression"
      },
      {
        "heading": "Factor risk premia",
        "body": [
          "The factor risk premium is the expected compensation associated with exposure to a factor under the pricing relation. It is distinct from the factor’s realized return in one sample period. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Estimated premia can be unstable and may be sensitive to the chosen assets, period, and factor definitions. Report uncertainty and avoid interpreting sample averages as known constants. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "E[R_i] = R_f + Σ_k β_ik λ_k"
      },
      {
        "heading": "Diversification of idiosyncratic risk",
        "body": [
          "APT intuition relies on sufficiently broad portfolios that asset-specific residual risks diversify. Common factor exposures remain and therefore influence portfolio expected returns. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Residual independence is stronger than necessary in some formulations; what matters is that residual portfolio risk becomes small as the portfolio broadens under suitable conditions. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Var(Σ_i w_i ε_i) → small for diversified weights"
      },
      {
        "heading": "The no-arbitrage argument",
        "body": [
          "If two well-diversified portfolios have identical factor exposures but different expected returns, a long-short combination can remove common factor risk while retaining a positive expected payoff. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "In frictionless idealization, such a payoff invites arbitrage capital. Trading frictions, financing, model uncertainty, and limits to arbitrage can prevent immediate convergence in observed markets. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Same β vector ⇒ same expected return under APT"
      },
      {
        "heading": "Factor-mimicking portfolios",
        "body": [
          "A factor-mimicking portfolio is constructed to have targeted exposure to a factor and controlled exposure to others. Such portfolios make factor payoffs investable and measurable. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Construction may require long-short positions, leverage, and rebalancing. Turnover, borrow availability, and trading costs can materially change realized factor returns. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "F_k ≈ R_factor-mimicking portfolio"
      },
      {
        "heading": "Estimation and model selection",
        "body": [
          "Factor regressions estimate exposures, while cross-sectional procedures estimate prices of risk. Both stages introduce sampling error and may suffer from correlated factors. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Adding factors can improve in-sample fit while reducing interpretability and increasing overfitting. Use economic rationale, stability checks, and out-of-sample evaluation. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "R_it−R_ft = α_i + β_iᵀF_t + ε_it"
      },
      {
        "heading": "APT compared with CAPM and applications",
        "body": [
          "CAPM uses a single market factor under equilibrium assumptions; APT emphasizes a no-arbitrage restriction and permits multiple systematic factors. Neither identifies a unique universally correct factor set. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Use multifactor exposures for attribution, portfolio design, and risk control, while clearly separating explanatory factors from causal economic drivers. Validate that the factors remain investable and robust. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Expected excess return = βᵀλ"
      }
    ],
    "knowledgeCheck": {
      "prompt": "What is the key no-arbitrage implication for well-diversified portfolios with identical factor exposures?",
      "choices": [
        "They must have identical realized returns every period",
        "They should have the same expected return under APT assumptions",
        "They must have identical idiosyncratic risk",
        "They must have the same market capitalization"
      ],
      "answer": 1,
      "explanation": "If factor exposures match, a long-short portfolio can remove common factor risk; different expected returns would imply an arbitrage opportunity in the idealized setting."
    },
    "codingExercise": {
      "prompt": "Calculate a multifactor expected return from factor loadings and factor premia.",
      "starterCode": "risk_free = 0.025\nloadings = [0.8, -0.3, 0.5]\npremia = [0.04, 0.02, 0.015]\nexpected_return = None",
      "testCode": "expected = risk_free + sum(b*l for b,l in zip(loadings,premia))\nassert abs(expected_return-expected) < 1e-12",
      "hint": "Add the risk-free rate to the sum of each factor loading multiplied by its corresponding factor premium.",
      "solutionCode": "risk_free = 0.025\nloadings = [0.8, -0.3, 0.5]\npremia = [0.04, 0.02, 0.015]\nexpected_return = risk_free + sum(b*l for b,l in zip(loadings,premia))"
    }
  },
  {
    "courseId": "binomial-option-pricing",
    "courseTitle": "Binomial Option Pricing",
    "lessonId": "binomial-option-pricing-quantitative-finance-deep-dive",
    "lessonTitle": "Replication, risk-neutral valuation, and lattice convergence",
    "summary": "Derive one- and multi-period binomial option values, interpret risk-neutral probabilities, and connect lattice models to continuous-time pricing.",
    "objectives": [
      "Construct an up/down stock-price tree.",
      "Derive the replicating hedge and risk-neutral probability.",
      "Price European options by backward induction and identify model limitations."
    ],
    "keyTerms": [
      "binomial tree",
      "up factor",
      "down factor",
      "replicating portfolio",
      "delta",
      "risk-neutral probability",
      "backward induction",
      "early exercise"
    ],
    "sections": [
      {
        "heading": "One-period stock-price model",
        "body": [
          "A one-period binomial model assumes the underlying price can move to one of two values over a specified interval. The up and down factors summarize the modeled uncertainty. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The tree is a discrete approximation, not a claim that real prices only move twice. The time step and parameter choices determine the model’s resolution. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "S_u = S_0u; S_d = S_0d"
      },
      {
        "heading": "Replicating portfolio and delta",
        "body": [
          "A replicating portfolio combines the underlying asset and a risk-free borrowing or lending position to match an option payoff in both states. Matching state payoffs determines hedge units. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The hedge ratio is the change in option value divided by the change in underlying value. It is a discrete-state analogue of delta and depends on the current node. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Δ = (C_u−C_d)/(S_u−S_d)"
      },
      {
        "heading": "Risk-neutral probability",
        "body": [
          "No-arbitrage implies a risk-neutral probability that makes the discounted expected underlying price equal its current price in the one-period model. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "This probability is a pricing device, not necessarily an investor’s forecast of the real-world probability of an up move. It must lie between zero and one under the model’s no-arbitrage condition. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "q = (e^(rΔt)−d)/(u−d)"
      },
      {
        "heading": "Discounted expected payoff",
        "body": [
          "Once risk-neutral probabilities are defined, the option value is the discounted risk-neutral expectation of its future payoff. This is equivalent to the replication argument under model assumptions. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Use a risk-free discount factor consistent with the step length and compounding convention. Mixing annual rates with a shorter time step creates systematic pricing errors. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "C₀ = e^(−rΔt)[qC_u+(1−q)C_d]"
      },
      {
        "heading": "Multi-period recombining trees",
        "body": [
          "In a recombining tree, an up move followed by a down move reaches the same price as a down move followed by an up move. This reduces the number of distinct nodes. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "At maturity calculate contractual payoffs at every terminal node, then roll values backward one time step at a time. Verify that the tree has the expected node count and boundaries. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "S_(n,j)=S₀u^j d^(n−j)"
      },
      {
        "heading": "American exercise and node decisions",
        "body": [
          "An American option may be exercised at any permitted time. At each node, compare immediate exercise value with continuation value from discounted risk-neutral successors. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Early exercise can be optimal for some puts and dividend-paying calls. A European payoff rule must not be used for an American contract without justification. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "V = max(intrinsic value, continuation value)"
      },
      {
        "heading": "Convergence and parameter choice",
        "body": [
          "As the time step becomes finer, a properly specified binomial model can approach continuous-time option values. Convergence depends on the tree parameterization and assumptions. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Compare values across step counts and against analytical benchmarks when available. A single lattice price without a convergence check can conceal discretization error. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "lim_(n→∞) V_binomial(n) ≈ V_continuous"
      },
      {
        "heading": "Assumptions, dividends, and implementation",
        "body": [
          "The basic tree assumes a constant risk-free rate and volatility over the horizon, frictionless trading, and a correctly specified underlying process. Dividends require adjusted transition or valuation logic. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Real options may have discrete dividends, exercise restrictions, transaction costs, and volatility smiles. Document model scope and use market calibration and independent checks. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "No-arbitrage requires d < e^(rΔt) < u"
      }
    ],
    "knowledgeCheck": {
      "prompt": "What does the risk-neutral probability represent in a binomial pricing model?",
      "choices": [
        "The investor’s subjective forecast",
        "A pricing probability consistent with no-arbitrage",
        "The historical frequency of up moves",
        "The probability that an option expires in the money"
      ],
      "answer": 1,
      "explanation": "Risk-neutral probability is a pricing device derived from no-arbitrage, not necessarily a real-world forecast."
    },
    "codingExercise": {
      "prompt": "Price a one-period European call using risk-neutral valuation.",
      "starterCode": "spot = 100.0\nup = 1.1\ndown = 0.9\nstrike = 100.0\nrisk_free = 0.05\ndt = 1.0\ncall_value = None",
      "testCode": "import math\nq = (math.exp(risk_free*dt)-down)/(up-down)\nexpected = math.exp(-risk_free*dt)*(q*max(spot*up-strike,0)+(1-q)*max(spot*down-strike,0))\nassert 0 < q < 1\nassert abs(call_value-expected) < 1e-10",
      "hint": "Compute q from the no-arbitrage formula, calculate call payoffs in both states, take their q-weighted mean, and discount.",
      "solutionCode": "import math\nspot = 100.0\nup = 1.1\ndown = 0.9\nstrike = 100.0\nrisk_free = 0.05\ndt = 1.0\nq = (math.exp(risk_free*dt)-down)/(up-down)\ncall_value = math.exp(-risk_free*dt)*(q*max(spot*up-strike,0)+(1-q)*max(spot*down-strike,0))"
    }
  },
  {
    "courseId": "financial-economics",
    "courseTitle": "Financial Economics",
    "lessonId": "financial-economics-quantitative-finance-deep-dive",
    "lessonTitle": "Utility, equilibrium, information, and asset prices",
    "summary": "Connect investor preferences, risk aversion, market equilibrium, information, and asset pricing to the economic foundations of financial models.",
    "objectives": [
      "Explain expected utility and risk aversion.",
      "Distinguish market efficiency forms and information sets.",
      "Relate equilibrium, risk sharing, and asset-pricing predictions."
    ],
    "keyTerms": [
      "utility function",
      "expected utility",
      "risk aversion",
      "certainty equivalent",
      "risk premium",
      "market efficiency",
      "information asymmetry",
      "equilibrium"
    ],
    "sections": [
      {
        "heading": "Preferences and utility representation",
        "body": [
          "Expected utility represents preferences over uncertain outcomes by assigning utility to each possible outcome and averaging utility across states using probabilities. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The utility function is ordinal under increasing transformations, but curvature carries information about risk attitudes. Utility units are not directly comparable across unrelated individuals. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "EU = Σ_s p_s u(W_s)"
      },
      {
        "heading": "Risk aversion and curvature",
        "body": [
          "A risk-averse investor prefers a certain amount equal to the expected value of a risky payoff over the risky payoff itself. Concavity of utility captures this preference. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Absolute and relative risk aversion measure curvature in different wealth-scaled ways. Their properties matter for portfolio choice, insurance demand, and equilibrium risk sharing. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "A(W) = −u″(W)/u′(W)"
      },
      {
        "heading": "Certainty equivalents and risk premia",
        "body": [
          "The certainty equivalent is the sure wealth level that gives the same utility as a risky prospect. The difference between expected payoff and certainty equivalent is the risk premium. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "For small risks, a second-order approximation links the risk premium to variance and local absolute risk aversion. The approximation is not exact for large or skewed risks. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Risk premium ≈ ½ A(W) Var(X)"
      },
      {
        "heading": "Portfolio choice and risk sharing",
        "body": [
          "Investors choose portfolios by balancing expected payoff against the utility cost of uncertainty. Diversification and risk sharing allow different investors to hold claims suited to their preferences. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Market clearing aggregates individual demands into equilibrium prices. A change in risk tolerance, wealth, or supply can change equilibrium risk premia. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "max_w E[u(W(1+wᵀR))]"
      },
      {
        "heading": "Information asymmetry and adverse selection",
        "body": [
          "Information asymmetry arises when one party knows more about an asset or transaction than another. Adverse selection can cause less-informed traders to demand compensation or withdraw. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Market design, disclosure, due diligence, and signaling can mitigate information problems, but they cannot eliminate private information or guarantee truthful reporting. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Expected transaction quality depends on conditional information"
      },
      {
        "heading": "Market efficiency and information sets",
        "body": [
          "An efficient-market claim is always relative to an information set and a definition of abnormal return. Weak, semi-strong, and strong forms differ in the information considered. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Predictability does not automatically imply exploitable profit. Risk, transaction costs, data mining, and implementation constraints determine whether a pattern is economically meaningful. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "E[abnormal return | information set] = 0 under efficiency"
      },
      {
        "heading": "Equilibrium pricing and risk compensation",
        "body": [
          "In equilibrium, asset prices adjust so aggregate desired holdings equal available supply. Expected returns may compensate investors for bearing risks they cannot diversify away. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "The precise risk-return relation depends on the model’s assumptions about preferences, information, trading opportunities, and state variables. Avoid presenting one model as a universal law. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Price adjusts until aggregate demand = aggregate supply"
      },
      {
        "heading": "Behavioral evidence and model limitations",
        "body": [
          "Observed decisions can depart from expected-utility predictions because of framing, loss aversion, limited attention, beliefs, and institutional constraints. The central analytical task is to specify the objects, timing, and assumptions precisely before applying an equation. This prevents a familiar formula from being used outside the conditions that give it meaning.",
          "Behavioral explanations should generate testable implications and be compared with rational benchmarks. A behavioral label alone does not establish a causal mechanism. In a worked analysis, calculate the intermediate quantities explicitly, retain units and conventions, and test the result against a limiting case or an independently computed benchmark.",
          "For quantitative-finance practice, document the data source, estimation window, market convention, and implementation constraints relevant to this topic. A mathematically correct result can still be misleading when inputs or assumptions do not match the decision."
        ],
        "formula": "Prospect value is generally reference-dependent"
      }
    ],
    "knowledgeCheck": {
      "prompt": "What does concavity of a utility function represent?",
      "choices": [
        "Risk seeking",
        "Risk neutrality",
        "Risk aversion",
        "Market efficiency"
      ],
      "answer": 2,
      "explanation": "A concave utility function implies that the investor prefers a certain payoff to a risky payoff with the same expected wealth."
    },
    "codingExercise": {
      "prompt": "Calculate expected utility and the certainty equivalent for a simple two-state prospect using logarithmic utility.",
      "starterCode": "probabilities = [0.4, 0.6]\nwealth_outcomes = [80.0, 120.0]\nexpected_utility = None\ncertainty_equivalent = None",
      "testCode": "import math\nexpected_u = sum(p*math.log(w) for p,w in zip(probabilities,wealth_outcomes))\nassert abs(expected_utility-expected_u) < 1e-12\nassert abs(math.log(certainty_equivalent)-expected_u) < 1e-12",
      "hint": "Average log wealth using state probabilities; exponentiate expected utility to invert logarithmic utility.",
      "solutionCode": "import math\nprobabilities = [0.4, 0.6]\nwealth_outcomes = [80.0, 120.0]\nexpected_utility = sum(p*math.log(w) for p,w in zip(probabilities,wealth_outcomes))\ncertainty_equivalent = math.exp(expected_utility)"
    }
  }
];
export const phase16DepthExpansionStage1F = Object.fromEntries(content.map(item => [item.courseId, deepDive(item)]));
