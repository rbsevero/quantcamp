// Phase 16 · Stage 1I: advanced risk and financial modeling. Additive deep-dive lessons preserve existing identifiers.
const buildLesson = (item) => ({ minutes: 75, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Advanced risk and financial modeling · Deep dive', title: item.title, minutes: 75, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, core, method, application]) => ({ heading, body: [core, method, application].map(paragraph => paragraph.trim().split(/\s+/).length < 25 ? paragraph + ' In applied work, analysts should document the measurement horizon, assumptions, data sources, units, limitations, and validation evidence so independent reviewers can reproduce and interpret the result.' : paragraph) })), knowledgeCheck: { question: item.check[0], choices: item.check[1], answer: item.check[2], explanation: item.check[3] }, codingExercise: { prompt: item.code[0], starterCode: item.code[1], testCode: item.code[2], hint: item.code[3], solutionCode: item.code[4] } }] });
const content = [
  {
    "courseId": "counterparty-risk",
    "lessonId": "counterparty-exposure-netting-collateral-and-wrong-way-risk",
    "title": "Counterparty Exposure, Netting, Collateral, and Wrong-Way Risk",
    "summary": "Measure changing derivative exposure and connect legal netting, collateral, and dependence to counterparty credit risk.",
    "objectives": [
      "Distinguish current exposure, potential future exposure, and expected exposure.",
      "Explain enforceable netting, collateral margining, and close-out mechanics.",
      "Identify general and specific wrong-way risk."
    ],
    "terms": [
      "current exposure",
      "potential future exposure",
      "expected positive exposure",
      "netting set",
      "variation margin",
      "initial margin",
      "wrong-way risk",
      "CVA"
    ],
    "sections": [
      [
        "Counterparty risk over a trade life cycle",
        "Counterparty credit risk arises when a trading partner defaults while the portfolio has positive replacement value. Unlike a funded loan, exposure changes with market factors, contractual cash flows, and collateral transfers.",
        "Define the counterparty, agreement, product scope, valuation time, and close-out horizon before calculation. A trade-level mark-to-market is not automatically the legally recoverable portfolio exposure.",
        "A receive-fixed swap can move from negative to positive value as rates change. The same contract therefore creates exposure at one date and no current exposure at another."
      ],
      [
        "Current exposure and replacement cost",
        "Current exposure is positive replacement value after eligible collateral and enforceable netting. Negative values owed to the counterparty generally cannot offset trades outside the same legally recognized netting set.",
        "Aggregate only trades covered by an enforceable agreement; apply collateral currency, haircut, threshold, and settlement timing consistently. Document disputes and margin-call lags as sources of residual exposure.",
        "Trades worth plus four million and minus three million create one million net current exposure only when they belong to the same enforceable netting set."
      ],
      [
        "Potential future exposure",
        "Potential future exposure describes a quantile of possible positive exposure at a future horizon. It captures market movements that have not yet occurred and is not a single worst-case forecast.",
        "Simulate relevant risk factors, revalue trades along each path, and calculate exposure quantiles by future date. State confidence level, horizon, calibration window, and aggregation method.",
        "A long-dated swap portfolio can have modest current exposure but substantial future exposure because rates and discount factors may move materially before maturity."
      ],
      [
        "Expected exposure profiles",
        "Expected positive exposure is the average positive exposure across scenarios at a future date. Effective exposure profiles may apply additional constructions for particular regulatory or valuation purposes.",
        "Keep pathwise exposure, date-level averages, and time-averaged measures distinct. Apply consistent discounting and ensure the profile matches the capital or valuation objective.",
        "A collateralized portfolio can have low average exposure while retaining a high tail quantile. Reporting only the average conceals stressed replacement-cost potential."
      ],
      [
        "Netting and legal enforceability",
        "Close-out netting replaces multiple contractual claims with a single net amount after default and termination. Its benefit depends on enforceability across products, branches, jurisdictions, and insolvency regimes.",
        "Maintain legal opinions by counterparty type and jurisdiction, map trades to agreements, and test termination and collateral rights under relevant insolvency proceedings.",
        "A master agreement may cover derivatives while a guarantee or securities-financing trade sits under another agreement; a shared client name does not establish netting eligibility."
      ],
      [
        "Collateral and margin period of risk",
        "Variation margin covers current mark-to-market changes, while initial margin protects against potential changes during close-out. Thresholds, minimum transfer amounts, and disputes create residual exposure.",
        "Model collateral calls, settlement delays, haircuts, eligible assets, and margin period of risk. Do not assume collateral is instantly available or perfectly correlated with secured exposure.",
        "If default occurs just after a margin call and markets gap before positions can be replaced, losses can occur despite daily variation margin."
      ],
      [
        "Wrong-way risk and dependence",
        "Wrong-way risk occurs when exposure increases as counterparty default likelihood rises. General wrong-way risk reflects broad market dependence; specific wrong-way risk links exposure to the particular counterparty.",
        "Assess joint exposure and credit-quality behavior rather than multiplying independent marginal estimates without justification. Use stress scenarios and conservative treatment when dependence is difficult to estimate.",
        "A protection buyer may face specific wrong-way risk when the protection seller is exposed to the same sovereign whose deterioration increases the protection value."
      ],
      [
        "CVA, limits, and governance",
        "Credit valuation adjustment reflects the market value effect of counterparty non-performance risk. It depends on exposure, default probability, recovery, discounting, collateral, and market conventions.",
        "Reconcile trading valuations, independent price verification, credit curves, collateral data, and adjustments. Set limits using exposure profiles and monitor disputes, concentrations, and wrong-way risk.",
        "A modest current exposure can still warrant escalation if potential future exposure rises sharply or collateral reliability deteriorates during the same market stress."
      ]
    ],
    "check": [
      "Which statement distinguishes current exposure from potential future exposure?",
      [
        "Current exposure is present replacement value after eligible netting and collateral; potential future exposure describes future exposure quantiles.",
        "Current exposure is always the maximum possible future loss.",
        "Potential future exposure is expected loss on a funded loan.",
        "Both measures ignore collateral."
      ],
      0,
      "Current exposure is a present measure; potential future exposure summarizes a future distribution or quantile and depends on horizon, confidence level, and modeling assumptions."
    ],
    "code": [
      "Calculate net current exposure after collateral.",
      "def net_current_exposure(market_values, collateral):\n    pass",
      "assert net_current_exposure([4.0, -3.0], 0.5) == 0.5\nassert net_current_exposure([2.0, -1.0], 2.0) == 0.0\nassert net_current_exposure([-2.0], 0.0) == 0.0",
      "Sum signed trade values within a valid netting set, subtract eligible collateral, and floor exposure at zero.",
      "def net_current_exposure(market_values, collateral):\n    if collateral < 0:\n        raise ValueError(\"collateral cannot be negative\")\n    return max(sum(market_values) - collateral, 0.0)"
    ]
  },
  {
    "courseId": "financial-risk-modeling",
    "lessonId": "risk-model-architecture-validation-and-aggregation",
    "title": "Risk Model Architecture, Validation, and Aggregation",
    "summary": "Design a controlled risk-model lifecycle covering data, assumptions, uncertainty, validation, aggregation, and governance.",
    "objectives": [
      "Map the end-to-end risk-model lifecycle and its controls.",
      "Distinguish model risk, parameter uncertainty, and data risk.",
      "Explain validation evidence and aggregation choices."
    ],
    "terms": [
      "model inventory",
      "conceptual soundness",
      "implementation verification",
      "outcomes analysis",
      "parameter uncertainty",
      "model risk",
      "risk aggregation",
      "use test"
    ],
    "sections": [
      [
        "Risk models as decision systems",
        "A risk model transforms observations and assumptions into estimates used for limits, capital, pricing, or decisions. Quality depends on purpose, data, implementation, interpretation, and governance rather than predictive accuracy alone.",
        "Specify intended use, users, population, horizon, target, outputs, and prohibited uses. A model suitable for portfolio monitoring may not be suitable for transaction-level approval.",
        "A daily market-risk model and a lifetime credit-loss model have different horizons and data requirements. Comparing accuracy without recognizing those purposes is not meaningful validation."
      ],
      [
        "Conceptual soundness",
        "Conceptual soundness asks whether the mathematical and economic structure is appropriate for the risk measured. Simplifying assumptions can be useful, but must be explicit and tested against the decision context.",
        "Review economic rationale, distributional assumptions, dependence, stationarity, boundary conditions, and known failure modes. Identify where expert judgment replaces observable evidence.",
        "A Gaussian portfolio model may be tractable for routine sensitivities but understate joint tail risk when defaults or liquidity shocks become dependent in crises."
      ],
      [
        "Data lineage and quality",
        "Model outputs inherit weaknesses from missing observations, survivorship, stale prices, inconsistent identifiers, and changing definitions. Data quality is a model-risk control, not merely preprocessing.",
        "Trace inputs from source through transformation to model fields. Test completeness, accuracy, timeliness, representativeness, and reconciliation; preserve versioned data and transformation code.",
        "A backtest using only current index constituents omits delisted firms and can overstate historical performance even when the model code is correct."
      ],
      [
        "Parameter and model uncertainty",
        "Estimated parameters are uncertain because samples are finite, regimes change, and observations may be dependent. Treating a fitted coefficient or volatility as known creates false precision downstream.",
        "Use confidence intervals, bootstrap analysis, sensitivity grids, shrinkage, and alternative calibration windows. Distinguish parameter uncertainty from process variability and model-form uncertainty.",
        "A correlation estimate from a short calm period may be unstable. Recomputing portfolio risk across plausible correlations reveals decisions that depend on one fragile estimate."
      ],
      [
        "Implementation verification",
        "Implementation verification checks whether code correctly implements the approved specification. It is distinct from assessing whether the specification itself is appropriate.",
        "Use unit tests, independent calculations, boundary tests, numerical tolerances, code review, deterministic seeds, and version control. Reconcile development and production outputs.",
        "A discounting routine may use annual rates as if continuously compounded. An independent benchmark catches the convention mismatch even when the code runs without errors."
      ],
      [
        "Outcomes analysis and monitoring",
        "Outcomes analysis compares model estimates with realized outcomes or suitable benchmarks. A model can deteriorate when market structure, customer behavior, or data pipelines change.",
        "Track calibration, discrimination, forecast errors, exceptions, stability, and segment performance. Define triggers for investigation, recalibration, redevelopment, restriction, or retirement.",
        "A volatility model that underpredicts realized volatility after a structural market shift requires review even if its original in-sample fit was strong."
      ],
      [
        "Aggregation and diversification",
        "Risk aggregation combines exposures across desks, products, entities, and risk types. Simple addition can be conservative, while covariance aggregation can mislead when dependence is unstable or nonlinear.",
        "Specify additive, scenario-based, or dependence-adjusted methods. Prevent double counting and make diversification assumptions visible; report standalone and aggregated contributions.",
        "Market-risk and counterparty teams may report losses from the same stress driver. Enterprise aggregation should identify common drivers without counting identical losses twice."
      ],
      [
        "Governance and use tests",
        "Model governance assigns accountable owners for development, validation, approval, change control, monitoring, and use. A sophisticated model can still create risk when users misunderstand its scope.",
        "Maintain an inventory, tier models by materiality, record limitations, track findings, approve overrides, and verify actual use against approved use. Escalate unresolved material issues.",
        "A model approved for internal stress analysis should not silently become an automated lending decision engine. A use test can detect this scope expansion."
      ]
    ],
    "check": [
      "Which activity checks whether code implements the approved specification?",
      [
        "Implementation verification",
        "Conceptual soundness review",
        "Portfolio diversification",
        "Business use testing"
      ],
      0,
      "Implementation verification tests code and numerical behavior against the approved specification; conceptual soundness evaluates whether that specification is appropriate."
    ],
    "code": [
      "Compute covariance-based portfolio variance.",
      "def portfolio_variance(weights, covariance):\n    pass",
      "assert round(portfolio_variance([0.5, 0.5], [[0.04, 0.01], [0.01, 0.09]]), 6) == 0.0375",
      "Check that covariance is n by n, then evaluate the double sum of wi times wj times covariance[i][j].",
      "def portfolio_variance(weights, covariance):\n    n = len(weights)\n    if len(covariance) != n or any(len(row) != n for row in covariance):\n        raise ValueError(\"dimension mismatch\")\n    return sum(weights[i] * weights[j] * covariance[i][j] for i in range(n) for j in range(n))"
    ]
  },
  {
    "courseId": "risk-adjusted-performance",
    "lessonId": "risk-adjusted-performance-and-statistical-evaluation",
    "title": "Risk-Adjusted Performance and Statistical Evaluation",
    "summary": "Evaluate investment performance using return, volatility, downside risk, drawdown, benchmark-relative measures, and uncertainty.",
    "objectives": [
      "Calculate and interpret Sharpe, Sortino, and drawdown measures.",
      "Distinguish absolute from benchmark-relative metrics.",
      "Assess sampling uncertainty, serial correlation, and strategy capacity."
    ],
    "terms": [
      "Sharpe ratio",
      "Sortino ratio",
      "maximum drawdown",
      "tracking error",
      "information ratio",
      "serial correlation",
      "capacity",
      "multiple testing"
    ],
    "sections": [
      [
        "Return definitions and comparability",
        "A performance statistic is meaningful only when its return series is defined consistently. Gross versus net returns, simple versus logarithmic returns, cash flows, valuation timing, and currency treatment change results.",
        "Document frequency, benchmark, risk-free rate, fee treatment, leverage, and external flows. Align all series to common dates before calculating ratios.",
        "Gross monthly strategy returns cannot be fairly compared with a benchmark net of fees and on a different calendar. Normalize conventions before ranking performance."
      ],
      [
        "Sharpe ratio and excess return",
        "The Sharpe ratio is average excess return divided by the standard deviation of excess returns over the same sampling interval. It measures reward per unit of total variability, not probability of profit.",
        "Use a risk-free return series matched to return frequency. Square-root annualization assumes conditions that can fail under serial correlation or changing volatility.",
        "A monthly Sharpe estimate based on 24 observations is highly uncertain. A high point estimate is not evidence by itself of a durable investment edge."
      ],
      [
        "Downside deviation and Sortino",
        "The Sortino ratio replaces total volatility with downside deviation relative to a target return. The target may be zero, a minimum acceptable return, or a liability-linked hurdle.",
        "State whether downside deviation uses all periods or only shortfalls, and define the target consistently. Different conventions produce different values and should not be mixed.",
        "A strategy with occasional large gains and frequent small losses may have a different Sortino profile from its Sharpe profile, changing the economic interpretation."
      ],
      [
        "Drawdown and path dependence",
        "Drawdown measures decline from a prior wealth peak. Maximum drawdown captures the worst observed peak-to-trough decline, while duration and recovery time describe time below a high-water mark.",
        "Build a compounded wealth index, track the running maximum, and calculate percentage declines from that peak. State the initial wealth and reinvestment conventions.",
        "Two portfolios can share annual return and volatility yet have very different drawdowns. Investors facing withdrawals or margin calls may care more about the loss path."
      ],
      [
        "Benchmark-relative measures",
        "Tracking error is the standard deviation of active returns, while the information ratio divides average active return by tracking error. Both require a suitable benchmark and aligned observations.",
        "Check benchmark investability, currency, fees, and exposure match. Decompose active returns by factor and sector to distinguish skill from unintended systematic bets.",
        "A portfolio may outperform a broad index because it carries more market beta rather than because security selection adds value. Factor attribution helps interpret the ratio."
      ],
      [
        "Serial correlation and annualization",
        "Serially correlated returns violate the independent-period assumption behind common square-root scaling. Smoothing, illiquidity, and overlapping holdings can suppress measured volatility and inflate annualized ratios.",
        "Inspect autocorrelation and use an annualization method appropriate to the data-generating process. Consider robust inference or block bootstrap methods for uncertainty.",
        "Appraisal-based property returns may look unusually smooth because valuations update slowly. A naive Sharpe ratio can exaggerate risk-adjusted performance."
      ],
      [
        "Uncertainty and selection bias",
        "Performance estimates are noisy, especially with short samples or many tested strategies. Selecting the best backtest creates multiple-testing bias even when each individual test is correctly computed.",
        "Report confidence intervals, effective sample size, number of trials, and out-of-sample evidence. Separate research, validation, and final evaluation periods.",
        "When hundreds of parameter combinations are searched, the best Sharpe is likely upward biased. A holdout period reduces but does not eliminate selection concerns."
      ],
      [
        "Capacity, costs, and investor experience",
        "Realized strategy performance depends on fees, turnover, market impact, borrow costs, leverage, taxes, and deployed capital. Capacity can decline as a strategy becomes crowded.",
        "Estimate implementation shortfall across realistic trade sizes and liquidity regimes. Report gross and net results, turnover, exposure, drawdown, and capacity assumptions.",
        "A small-cap strategy may lose its edge when orders become large relative to daily volume. Performance evaluation must include scalable execution costs."
      ]
    ],
    "check": [
      "What is the conventional Sharpe ratio risk denominator?",
      [
        "Standard deviation of excess returns",
        "Maximum drawdown only",
        "Average absolute return",
        "Tracking error against any benchmark"
      ],
      0,
      "The conventional Sharpe ratio divides average excess return by standard deviation of excess returns over a consistent measurement interval."
    ],
    "code": [
      "Calculate a sample Sharpe ratio from periodic returns.",
      "def sharpe_ratio(returns, risk_free=0.0):\n    pass",
      "assert round(sharpe_ratio([0.02, 0.00, 0.03, 0.01]), 6) == 1.161895\nassert sharpe_ratio([0.01, 0.01, 0.01]) is None",
      "Use sample standard deviation; return None when volatility is zero and reject fewer than two observations.",
      "import math\ndef sharpe_ratio(returns, risk_free=0.0):\n    if len(returns) < 2:\n        raise ValueError(\"at least two returns are required\")\n    excess = [r - risk_free for r in returns]\n    mean = sum(excess) / len(excess)\n    variance = sum((x - mean) ** 2 for x in excess) / (len(excess) - 1)\n    sd = math.sqrt(variance)\n    return None if sd == 0 else mean / sd"
    ]
  },
  {
    "courseId": "market-microstructure",
    "lessonId": "limit-order-books-price-discovery-and-execution",
    "title": "Limit Order Books, Price Discovery, and Execution",
    "summary": "Understand order-book mechanics, spreads, market impact, adverse selection, and execution quality in electronic markets.",
    "objectives": [
      "Interpret order-book depth, bid–ask spreads, and queue priority.",
      "Distinguish temporary impact, permanent impact, and adverse selection.",
      "Evaluate execution quality using implementation shortfall and liquidity measures."
    ],
    "terms": [
      "limit order book",
      "bid–ask spread",
      "market depth",
      "queue priority",
      "market impact",
      "adverse selection",
      "implementation shortfall",
      "VWAP"
    ],
    "sections": [
      [
        "Venues and order types",
        "Market microstructure studies how trading protocols translate orders into transactions and prices. Market orders prioritize immediacy, while limit orders specify a price constraint and accept execution uncertainty.",
        "Identify venue rules, tick size, matching algorithm, auction schedule, and order instructions. A marketable limit order controls the worst acceptable price while seeking immediacy.",
        "A buy market order consumes displayed offers until filled. A buy limit order may remain unexecuted if the market never trades at its limit."
      ],
      [
        "Limit order book structure",
        "A limit order book organizes resting buys by descending price and sells by ascending price. The best bid and best ask define the quoted spread at a point in time.",
        "Measure depth at the best quote and across price levels. Distinguish displayed quantity from hidden liquidity, and account for cancellations and amendments.",
        "A narrow spread with little displayed depth may be less liquid for a large order than a wider market with substantial depth behind the best quote."
      ],
      [
        "Spread, depth, and resiliency",
        "Liquidity has several dimensions: tightness, depth, immediacy, and resiliency. A single spread statistic cannot describe the cost of executing a large order under changing conditions.",
        "Track quoted and effective spreads, depth, turnover, price impact, and recovery after trades. Compare conditions across time of day and volatility regimes.",
        "After a large sell order, a resilient book replenishes bids quickly. A thin book that remains depleted signals fragile liquidity even if the initial spread was small."
      ],
      [
        "Priority and queue position",
        "Many continuous books allocate executions by price priority and then time priority, although venue-specific rules differ. Queue position affects the probability that a resting order fills.",
        "Model expected queue ahead, trade arrivals, cancellations, and partial fills. Include the opportunity cost of waiting and risk of adverse price movement.",
        "A passive best bid may have thousands of shares ahead. Improving by one tick can gain priority but may pay more and invite adverse selection."
      ],
      [
        "Market impact and execution cost",
        "Market impact is price movement associated with executing an order. It is often decomposed into temporary impact, which may reverse, and permanent impact, reflecting information or lasting repricing.",
        "Estimate impact against order size, participation rate, volatility, spread, and liquidity. Avoid treating simple correlations as causal because informed trades coincide with price moves.",
        "A large buy program can walk up the offer book. Its average execution price may exceed the arrival midpoint even if the market later partially reverses."
      ],
      [
        "Adverse selection",
        "Liquidity providers face adverse selection when incoming orders are more likely to come from traders with superior information. This risk can widen spreads or reduce displayed depth.",
        "Compare price changes after buyer- and seller-initiated trades, recognizing trade classification and event timing are imperfect. Evaluate whether passive fills precede unfavorable price moves.",
        "A passive buy order may fill just before negative news because the seller knew more. High fill rates are not always evidence of good execution."
      ],
      [
        "Execution algorithms and benchmarks",
        "Execution algorithms divide parent orders into child orders to balance market impact, timing risk, and completion risk. VWAP and implementation shortfall answer different performance questions.",
        "Specify decision price, arrival time, benchmark window, unfilled quantity treatment, and market-movement attribution. Compare realized cost with a counterfactual execution policy.",
        "A VWAP schedule may perform poorly when volume is concentrated early. An arrival-price strategy may better reflect the cost of delaying a time-sensitive order."
      ],
      [
        "Fragmentation and market quality",
        "Trading can be fragmented across exchanges, alternative venues, and internalizers. Best execution considers accessible liquidity, fees, latency, information leakage, and routing obligations.",
        "Reconcile consolidated and venue-specific data, monitor routing, detect manipulative patterns, and assess outages or stale quotes. Interpret market-quality metrics within local rules.",
        "A displayed best price may be unavailable for full order size or disappear before arrival. Routing analysis should include fill probability and realized execution quality."
      ]
    ],
    "check": [
      "Why can a high passive-order fill rate be a warning sign?",
      [
        "Orders may fill when informed counterparties expect prices to move adversely.",
        "It proves unlimited market depth.",
        "It guarantees positive execution alpha.",
        "It means the quoted spread is zero."
      ],
      0,
      "A passive order may be adversely selected when counterparties trade against it because they possess information or expect a short-term price move."
    ],
    "code": [
      "Compute effective spread in basis points.",
      "def effective_spread_bps(side, execution_price, midpoint):\n    pass",
      "assert round(effective_spread_bps(\"buy\", 100.10, 100.00), 6) == 20.0\nassert round(effective_spread_bps(\"sell\", 99.90, 100.00), 6) == 20.0",
      "Use twice the signed execution-minus-midpoint difference divided by midpoint, multiplied by 10,000.",
      "def effective_spread_bps(side, execution_price, midpoint):\n    if midpoint <= 0 or side not in (\"buy\", \"sell\"):\n        raise ValueError(\"invalid side or midpoint\")\n    sign = 1 if side == \"buy\" else -1\n    return 2 * sign * (execution_price - midpoint) / midpoint * 10000"
    ]
  },
  {
    "courseId": "credit-risk-modeling",
    "lessonId": "credit-portfolio-models-and-default-dependence",
    "title": "Credit Portfolio Models and Default Dependence",
    "summary": "Build a portfolio view of credit loss using default indicators, factor dependence, migration, tail loss, and concentration analysis.",
    "objectives": [
      "Derive portfolio loss from obligor-level exposures and recoveries.",
      "Explain latent-factor dependence and correlated defaults.",
      "Interpret credit loss distributions, concentration, and tail capital."
    ],
    "terms": [
      "Bernoulli default indicator",
      "latent factor",
      "asset correlation",
      "default threshold",
      "credit migration",
      "granularity",
      "unexpected loss",
      "credit VaR"
    ],
    "sections": [
      [
        "From single-name to portfolio loss",
        "Portfolio loss sums obligor-level losses determined by default, exposure, and recovery. Portfolio risk depends not only on average default rates but also on the joint pattern of defaults.",
        "Represent default with an indicator and calculate loss as indicator times exposure times loss severity. Keep maturity, currency, recovery timing, and horizon consistent across names.",
        "Many small diversified loans can behave differently from a few large borrowers even when both portfolios have the same expected loss."
      ],
      [
        "Expected and unexpected loss",
        "Expected loss is probability-weighted average loss over a defined horizon. Unexpected loss concerns deviations around that average, especially the upper tail relevant to capital and risk appetite.",
        "Estimate PD, LGD, and EAD by segment and aggregate expected loss. Use a loss distribution or suitable approximation to estimate quantiles and tail measures.",
        "Two portfolios can have equal expected loss but different capital needs when one has concentrated exposures or stronger default dependence."
      ],
      [
        "Default indicators and latent quality",
        "A latent-variable model represents default as a threshold event driven by systematic and idiosyncratic factors. It creates correlated defaults while preserving marginal default probabilities.",
        "Map target PD to a normal threshold and combine a common factor with name-specific noise. Correlation assumptions govern joint tail behavior and should be stressed.",
        "In a one-factor model, a recession factor can push many borrowers toward default together, while idiosyncratic shocks explain differing borrower outcomes."
      ],
      [
        "Asset correlation and dependence",
        "Asset correlation describes co-movement in latent borrower asset values, not simply observed correlation of binary defaults. This distinction matters when calibrating a portfolio model.",
        "Estimate dependence from suitable market or historical data, recognize sparse defaults, and test plausible correlations. Avoid assuming correlation is constant through crises.",
        "Raising asset correlation can leave expected loss unchanged while increasing clustered defaults and the portfolio loss quantile."
      ],
      [
        "Loss distribution and simulation",
        "Monte Carlo simulation generates portfolio loss distributions by sampling systematic factors, idiosyncratic shocks, defaults, and recoveries. Simulation error is material in extreme tails.",
        "Use reproducible seeds, enough scenarios, variance reduction where suitable, and confidence intervals for quantiles. Validate marginal default rates and dependence behavior.",
        "A 99.9% credit-loss quantile is estimated from very few observations in a modest simulation. Report uncertainty rather than treating the quantile as exact."
      ],
      [
        "Migration, maturity, and transitions",
        "Credit quality can migrate before default, affecting mark-to-market value, spread risk, and future default probabilities. Migration matrices must distinguish default, withdrawal, and rating categories consistently.",
        "Check transition-matrix row sums, cohort definitions, and horizon. Multi-period matrix powers require a time-homogeneous Markov assumption that may fail across regimes.",
        "A bond can lose value after downgrade even if the issuer avoids default. A model focused only on default loss omits migration risk."
      ],
      [
        "Concentration and granularity",
        "Granularity describes how evenly exposure is distributed across obligors. Many small exposures can diversify idiosyncratic risk, but common sector or geographic factors remain.",
        "Calculate top-name shares, Herfindahl concentration, sector exposures, and single-name contributions. Evaluate concentration after collateral and guarantees without double-counting risk transfer.",
        "A bank may have thousands of borrowers but remain concentrated when many depend on the same commodity price or regional labor market."
      ],
      [
        "Validation and capital interpretation",
        "Credit portfolio outputs depend on dependence, recovery, maturity, and calibration choices. Capital estimates should be interpreted alongside stress tests, data limitations, and governance.",
        "Backtest where outcomes permit, benchmark alternative models, stress correlation and recovery, and reconcile portfolio outputs with single-name monitoring. Document use restrictions.",
        "A benign calibration period may understate losses when default correlation and recoveries deteriorate together. Sensitivity analysis is essential before using results for limits or capital."
      ]
    ],
    "check": [
      "What primarily creates dependence among obligor defaults in a one-factor latent-variable model?",
      [
        "A shared systematic risk factor",
        "Independent random seeds only",
        "The sum of expected losses",
        "The coupon rate"
      ],
      0,
      "The common systematic factor links obligor asset values. When it is adverse, many borrowers can cross default thresholds together."
    ],
    "code": [
      "Calculate portfolio loss from default flags, exposures, and LGDs.",
      "def portfolio_loss(defaulted, exposures, lgds):\n    pass",
      "assert portfolio_loss([1, 0, 1], [100, 200, 50], [0.4, 0.5, 0.2]) == 50.0",
      "Validate equal lengths and binary default flags, then sum exposure times LGD for defaulted names.",
      "def portfolio_loss(defaulted, exposures, lgds):\n    if not (len(defaulted) == len(exposures) == len(lgds)):\n        raise ValueError(\"input lengths must match\")\n    if any(flag not in (0, 1) for flag in defaulted):\n        raise ValueError(\"default flags must be binary\")\n    if any(e < 0 or not 0 <= lgd <= 1 for e, lgd in zip(exposures, lgds)):\n        raise ValueError(\"invalid exposure or LGD\")\n    return sum(flag * e * lgd for flag, e, lgd in zip(defaulted, exposures, lgds))"
    ]
  },
  {
    "courseId": "interest-rate-modeling",
    "lessonId": "short-rate-models-and-term-structure-dynamics",
    "title": "Short-Rate Models and Term-Structure Dynamics",
    "summary": "Understand short-rate and forward-rate models, curve fitting, risk-neutral dynamics, and pricing-versus-forecasting measures.",
    "objectives": [
      "Define short rates, zero-coupon yields, and instantaneous forward rates.",
      "Explain mean reversion and volatility in short-rate models.",
      "Distinguish risk-neutral calibration from real-world forecasting."
    ],
    "terms": [
      "short rate",
      "zero-coupon yield",
      "forward rate",
      "mean reversion",
      "risk-neutral measure",
      "Vasicek model",
      "CIR model",
      "term structure"
    ],
    "sections": [
      [
        "Term structure and discount rates",
        "The term structure describes how discount rates vary with maturity. Zero-coupon yields summarize discount factors, while forward rates describe rates implied between future dates under a compounding convention.",
        "Represent the curve with discount factors P(0,T), derive continuously compounded zero yields, and calculate instantaneous forwards from maturity derivatives of log discount factors.",
        "A flat yield curve implies similar zero rates across maturities, but it does not imply every future short rate is expected to equal today’s rate."
      ],
      [
        "Short-rate models and state variables",
        "A short-rate model specifies stochastic evolution of the instantaneous risk-free rate. The short rate is a state variable from which bond prices and the broader curve are derived.",
        "Write the model as a stochastic differential equation with drift and diffusion. Identify state variables, parameter units, boundary behavior, and whether the model is for pricing or forecasting.",
        "A one-factor short-rate model is computationally convenient but may not reproduce all curve movements because real yield curves have multiple sources of variation."
      ],
      [
        "Vasicek dynamics and mean reversion",
        "The Vasicek model uses linear mean-reverting drift and constant absolute volatility. Its Gaussian state distribution permits negative rates, which can be a feature or limitation.",
        "Interpret long-run level, speed of mean reversion, and volatility separately. A speed parameter is measured per unit time, while volatility scales with square-root time.",
        "When the short rate exceeds its long-run level, Vasicek drift pulls it downward on average, creating a distribution of future rates rather than a deterministic path."
      ],
      [
        "Cox–Ingersoll–Ross dynamics",
        "The CIR model scales diffusion by the square root of the short rate, reducing absolute volatility near zero. Under parameter restrictions, the process remains nonnegative.",
        "Check the Feller condition in the selected parameterization. Numerical discretization must preserve the intended state domain or document how boundary violations are handled.",
        "A naive Euler step can produce negative simulated rates even when the continuous-time CIR process is nonnegative. Positivity-aware schemes may be needed."
      ],
      [
        "Bond pricing and affine structure",
        "In affine short-rate models, zero-coupon bond prices often take an exponential-affine form in the current short rate. This structure supports efficient pricing across maturities.",
        "Use model-specific coefficient functions A(t,T) and B(t,T), and distinguish time-to-maturity from calendar dates. Validate prices against limiting cases and curve inputs.",
        "A model bond price should approach par as maturity approaches zero, subject to discounting conventions. This is a useful implementation check."
      ],
      [
        "Risk-neutral and real-world dynamics",
        "Derivative pricing uses risk-neutral dynamics consistent with traded prices, while forecasting and economic scenarios generally require real-world dynamics. The measures answer different questions.",
        "Calibrate pricing parameters to liquid instruments such as caps, floors, or swaptions. Use historical or macroeconomic evidence for real-world forecasting and do not transfer parameters without justification.",
        "A risk-neutral expected short rate embeds a risk premium. Treating it as an unbiased forecast of the realized rate can mislead economic conclusions."
      ],
      [
        "Multi-factor models and curve risk",
        "One-factor models constrain curve changes to a narrow structure. Multi-factor models represent level, slope, and curvature movements more flexibly, at the cost of additional parameters.",
        "Assess factor loadings, correlation, identification, and stability. Compare model-implied covariance with observed changes in key-rate yields and instrument prices.",
        "A portfolio of long and short bonds can be exposed to curve twists even when parallel duration is small. Multi-factor views reveal non-parallel sensitivity."
      ],
      [
        "Calibration, simulation, and model risk",
        "Interest-rate models are sensitive to curve construction, volatility inputs, numerical methods, and measure choice. Calibration fit alone does not establish suitability for every product.",
        "Check repricing errors, parameter stability, numerical convergence, out-of-sample behavior, and stress scenarios. Document interpolation, extrapolation, and market-data quality.",
        "A model may fit at-the-money swaptions but perform poorly for callable bonds or large shocks. Product-specific validation should accompany use beyond calibration instruments."
      ]
    ],
    "check": [
      "What distinguishes risk-neutral from real-world short-rate dynamics?",
      [
        "Risk-neutral dynamics support arbitrage-consistent pricing; real-world dynamics describe physical outcome probabilities.",
        "Risk-neutral rates are always lower.",
        "Real-world dynamics cannot mean-revert.",
        "The two measures must have identical drifts."
      ],
      0,
      "Risk-neutral dynamics use a pricing measure, whereas real-world dynamics describe physical probabilities for forecasting and economic scenarios."
    ],
    "code": [
      "Calculate the Vasicek conditional expected short rate.",
      "def vasicek_expected_rate(r0, theta, kappa, years):\n    pass",
      "assert round(vasicek_expected_rate(0.06, 0.04, 0.5, 2), 6) == 0.047358\nassert vasicek_expected_rate(0.04, 0.04, 0.5, 2) == 0.04",
      "Use theta + (r0 - theta) * exp(-kappa * years); validate nonnegative horizon and mean-reversion speed.",
      "import math\ndef vasicek_expected_rate(r0, theta, kappa, years):\n    if kappa < 0 or years < 0:\n        raise ValueError(\"kappa and years must be nonnegative\")\n    return theta + (r0 - theta) * math.exp(-kappa * years)"
    ]
  },
  {
    "courseId": "numerical-methods-finance",
    "lessonId": "numerical-pricing-error-convergence-and-stability",
    "title": "Numerical Pricing, Error, Convergence, and Stability",
    "summary": "Choose and validate numerical methods for derivative pricing, including trees, finite differences, quadrature, and Monte Carlo.",
    "objectives": [
      "Distinguish truncation, discretization, round-off, and sampling errors.",
      "Explain convergence and stability in numerical pricing.",
      "Compare tree, finite-difference, quadrature, and Monte Carlo methods."
    ],
    "terms": [
      "discretization error",
      "truncation error",
      "round-off error",
      "convergence order",
      "stability",
      "finite difference",
      "quadrature",
      "variance reduction"
    ],
    "sections": [
      [
        "Why numerical methods are needed",
        "Many financial models lack closed-form prices for realistic contracts, state variables, or exercise rules. Numerical methods approximate solutions and must be judged by accuracy, stability, speed, and robustness.",
        "Start from the pricing equation or expectation, identify domain and boundary conditions, and select a method aligned with payoff structure and model dynamics.",
        "A path-dependent option may require simulation because its payoff depends on the route taken by the underlying, not only its terminal price."
      ],
      [
        "Sources of numerical error",
        "Numerical results can contain discretization, truncation, round-off, and sampling error. These sources behave differently and require separate diagnostics rather than one generic accuracy check.",
        "Vary time and space steps, domain boundaries, arithmetic precision, and simulation count separately. Compare analytical benchmarks where available and record tolerance definitions.",
        "A price that changes when the spatial grid widens may suffer boundary truncation error even when the finite-difference time step is very small."
      ],
      [
        "Convergence and order",
        "A method converges when its approximation approaches the target solution as discretization is refined. Convergence order describes how error scales with step size under suitable regularity conditions.",
        "Estimate observed order using successive refinements and compare with theoretical expectations. Nominal order may fail near discontinuous payoffs or irregular boundaries.",
        "If halving a time step reduces error by roughly four, observed behavior is consistent with second-order convergence in that step size."
      ],
      [
        "Binomial and trinomial trees",
        "Lattice methods approximate asset or rate evolution through discrete steps. They suit early-exercise features because backward induction compares continuation and exercise values naturally.",
        "Check risk-neutral probabilities remain valid and match intended moments. Test convergence as steps increase and align dividends, discounting, and exercise dates.",
        "An American put is priced by comparing intrinsic value with discounted expected continuation value at each node, repeated backward through the tree."
      ],
      [
        "Finite-difference pricing PDEs",
        "Finite-difference methods approximate derivatives on a grid and solve a discretized pricing PDE. Explicit, implicit, and Crank–Nicolson schemes differ in stability, accuracy, and cost.",
        "Set terminal payoff, spatial boundaries, and time direction correctly. Check grid resolution near payoff kinks and compare schemes under refinement.",
        "An explicit scheme may require restrictive time and space steps for stability, while an implicit scheme can remain stable with larger time steps."
      ],
      [
        "Quadrature and deterministic integration",
        "Quadrature approximates integrals using weighted function evaluations. It can outperform Monte Carlo in low-dimensional smooth problems but becomes less practical as dimension rises.",
        "Choose nodes and weights suited to the integrand, handle tails and discontinuities carefully, and compare independent rules or adaptive tolerances.",
        "A one-dimensional risk-neutral expectation for a European option can often be evaluated accurately with Gaussian quadrature after transforming the integration variable."
      ],
      [
        "Monte Carlo convergence",
        "Monte Carlo error typically declines in proportion to the inverse square root of independent path count. More paths reduce sampling error but do not remove model bias.",
        "Report standard errors and confidence intervals, use common random numbers for comparisons, and consider antithetic or control variates when justified.",
        "Doubling paths reduces standard error by only about square-root two. A tenfold accuracy improvement may require roughly one hundred times as many paths."
      ],
      [
        "Verification and method choice",
        "Numerical verification asks whether an algorithm solves its specified mathematical problem accurately. Validation asks whether assumptions represent the financial contract and market adequately.",
        "Use independent implementations, limiting cases, monotonicity checks, grid convergence, and benchmarks. Match method choice to dimension, payoff, exercise, and accuracy needs.",
        "Finite-difference and Monte Carlo engines should agree within numerical uncertainty for a benchmark European option when they implement the same model and conventions."
      ]
    ],
    "check": [
      "How does Monte Carlo standard error typically scale with independent path count N?",
      [
        "Proportional to 1 divided by square root of N",
        "Proportional to 1 divided by N squared",
        "Constant regardless of N",
        "Proportional to N"
      ],
      0,
      "For independent sampling, standard error decreases approximately as one over square root N. More paths do not eliminate model or discretization bias."
    ],
    "code": [
      "Estimate Monte Carlo standard error from payoff observations.",
      "def standard_error(samples):\n    pass",
      "assert round(standard_error([1, 2, 3, 4]), 6) == 0.645497",
      "Compute sample variance with denominator n minus one, then divide its square root by square root n.",
      "import math\ndef standard_error(samples):\n    n = len(samples)\n    if n < 2:\n        raise ValueError(\"at least two observations are required\")\n    mean = sum(samples) / n\n    variance = sum((x - mean) ** 2 for x in samples) / (n - 1)\n    return math.sqrt(variance / n)"
    ]
  },
  {
    "courseId": "ito-lemma",
    "lessonId": "itos-lemma-and-stochastic-differential-calculus",
    "title": "Itô’s Lemma and Stochastic Differential Calculus",
    "summary": "Apply Itô’s lemma to stochastic processes and connect quadratic variation to derivative-pricing equations.",
    "objectives": [
      "State Itô’s lemma for an Itô process and smooth function.",
      "Explain the quadratic-variation term absent from ordinary calculus.",
      "Apply Itô’s lemma to log prices and common transformations."
    ],
    "terms": [
      "Itô process",
      "Brownian motion",
      "quadratic variation",
      "Itô’s lemma",
      "drift",
      "diffusion",
      "geometric Brownian motion",
      "Itô correction"
    ],
    "sections": [
      [
        "Itô processes and stochastic dynamics",
        "An Itô process combines drift proportional to time with diffusion driven by Brownian motion. Diffusion creates random variation whose squared increments accumulate over time.",
        "Write dX = a(t,X)dt + b(t,X)dW and identify drift, diffusion, state, and Brownian driver. Verify regularity assumptions before applying stochastic calculus results.",
        "A stock under geometric Brownian motion has proportional drift and diffusion. Its percentage changes remain stochastic even when model parameters are constant."
      ],
      [
        "Quadratic variation",
        "Brownian increments have mean zero and variance equal to the time increment. In the stochastic-calculus limit, squared Brownian increments contribute at order dt, creating quadratic variation.",
        "Use (dW)^2 = dt, dt times dW = 0, and (dt)^2 = 0 as differential bookkeeping rules derived from limiting behavior.",
        "Ordinary calculus discards squared infinitesimals. Itô calculus retains the Brownian squared-increment contribution because its accumulated effect does not vanish."
      ],
      [
        "Statement of Itô’s lemma",
        "For a sufficiently smooth function f(t,X), Itô’s lemma includes a time derivative, first derivative times drift, first derivative times diffusion, and second-derivative quadratic-variation correction.",
        "For dX = a dt + b dW, df has drift f_t + a f_x + one-half b-squared f_xx and diffusion b f_x. Keep both terms separate.",
        "The second-derivative term is the Itô correction. Omitting it produces incorrect dynamics for nonlinear transformations such as logarithms and exponentials."
      ],
      [
        "Log transformation of geometric Brownian motion",
        "If an asset follows dS = mu S dt + sigma S dW, applying Itô’s lemma to log S yields drift mu minus one-half sigma squared and diffusion sigma.",
        "Set f(S)=log(S), calculate first and second derivatives, and substitute into the lemma. Check that drift and volatility units match the time scale.",
        "Log-price drift is lower than arithmetic price drift by half the variance rate. This explains why expected log growth differs from expected simple return."
      ],
      [
        "Power functions and moments",
        "Itô’s lemma transforms powers of a stochastic process and derives moment dynamics. These calculations support distributional results and checks on simulation methods.",
        "For f(S)=S to power p, differentiate twice and retain the curvature term. The resulting drift includes p times p minus one and volatility squared.",
        "For p equal to two, the volatility term increases drift of the squared price process, consistent with convexity and positive variance."
      ],
      [
        "Time-dependent functions and discounting",
        "The time derivative in Itô’s lemma matters for functions with explicit calendar-time dependence, including discounted assets and candidate derivative prices.",
        "Include f_t even when the state process has no explicit time dependence. Distinguish calendar time from time-to-maturity so the derivative sign is correct.",
        "A discounted asset under a suitable pricing measure can be a martingale. Applying Itô’s lemma makes the drift restriction visible as a consistency check."
      ],
      [
        "From Itô’s lemma to pricing PDEs",
        "Derivative-pricing PDEs arise by applying Itô’s lemma to claim value and constructing a hedged portfolio or invoking risk-neutral valuation. Diffusion exposure is central to the hedge.",
        "Identify the underlying process, claim derivatives, financing account, and terminal payoff. The pricing measure and market assumptions determine the drift restriction.",
        "For a European option under Black–Scholes assumptions, the PDE links time decay, underlying-price sensitivity, curvature, and risk-free discounting."
      ],
      [
        "Assumptions and common errors",
        "Classical Itô’s lemma relies on a continuous semimartingale and sufficient smoothness. Processes with jumps require additional terms and different formulas.",
        "Check for jumps, stochastic volatility, correlated Brownian drivers, or non-smooth payoffs. Use generalized versions where required and state the process assumptions.",
        "Applying the continuous diffusion formula unchanged to a jump-diffusion omits jump contributions. A derivation must match the process actually specified."
      ]
    ],
    "check": [
      "What is the role of the one-half b-squared f double-prime term?",
      [
        "It captures quadratic variation from the diffusion component.",
        "It is an arbitrary numerical correction.",
        "It replaces the time derivative.",
        "It is zero for every nonlinear function."
      ],
      0,
      "The second-derivative term arises because Brownian increments have non-vanishing quadratic variation and is essential for nonlinear transformations."
    ],
    "code": [
      "Calculate log-price drift and diffusion under geometric Brownian motion.",
      "def log_gbm_coefficients(mu, sigma):\n    pass",
      "assert log_gbm_coefficients(0.08, 0.2) == (0.06, 0.2)",
      "The log drift is mu minus one-half sigma squared; diffusion remains sigma.",
      "def log_gbm_coefficients(mu, sigma):\n    if sigma < 0:\n        raise ValueError(\"volatility must be nonnegative\")\n    return (mu - 0.5 * sigma ** 2, sigma)"
    ]
  }
];
export const phase16DepthExpansionStage1I = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
