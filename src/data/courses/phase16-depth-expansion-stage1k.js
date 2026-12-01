// Phase 16 · Stage 1K: systematic trading and quantitative research deep dives.
const content = [
  {
    "courseId": "statistical-arbitrage",
    "lessonId": "stat-arb-robustness-and-portfolio-construction",
    "title": "Statistical Arbitrage: Robust Signals and Portfolio Construction",
    "summary": "Build a relative-value research process from economic hypothesis through portfolio construction, execution, and live monitoring.",
    "objectives": [
      "Distinguish statistical arbitrage from guaranteed arbitrage.",
      "Construct point-in-time relative-value signals and validate them out of sample.",
      "Evaluate portfolio outcomes after costs, financing, capacity, and model uncertainty."
    ],
    "terms": [
      "statistical arbitrage",
      "cointegration",
      "residualization",
      "signal decay",
      "borrow cost",
      "capacity",
      "multiple testing"
    ],
    "sections": [
      {
        "heading": "Research hypothesis and economic mechanism",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Point-in-time data and universe design",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Signal construction and normalization",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Statistical validation and multiple testing",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Portfolio construction and neutralization",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Execution, borrow, and transaction costs",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Performance attribution and regime analysis",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Deployment monitoring and governance",
        "body": [
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For relative-value signals, convergence hypotheses, residual risk, cross-sectional ranking, borrow availability, and net-of-cost performance, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "Which practice most directly reduces selection bias?",
      "choices": [
        "Preserve all trials and use an untouched test period.",
        "Select the best model on the final test sample.",
        "Use revised data without timestamps.",
        "Assume every short is borrowable."
      ],
      "answer": 0,
      "explanation": "Preserving the research record and evaluating a frozen specification on untouched data helps reveal whether a selected relationship generalizes."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "gross=0.018\ncosts=0.006\nnet_return=None",
      "solutionCode": "gross=0.018\ncosts=0.006\nnet_return=gross-costs",
      "testCode": "assert abs(net_return-0.012)<1e-12",
      "hint": "Subtract all modeled costs from gross return using consistent decimal-return units."
    }
  },
  {
    "courseId": "mean-reversion",
    "lessonId": "mean-reversion-half-life-and-regime-risk",
    "title": "Mean Reversion: Half-Life and Regime Risk",
    "summary": "Estimate convergence speed, test equilibrium stability, and design mean-reversion trades with explicit regime controls.",
    "objectives": [
      "Derive the link between autoregressive persistence and half-life.",
      "Estimate convergence speed with uncertainty and correct time units.",
      "Distinguish stationary behavior from structural breaks and regime shifts."
    ],
    "terms": [
      "stationarity",
      "AR(1)",
      "Ornstein–Uhlenbeck process",
      "half-life",
      "structural break",
      "entry threshold",
      "stop rule"
    ],
    "sections": [
      {
        "heading": "Economic meaning of equilibrium",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Discrete-time mean-reversion model",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Half-life derivation and units",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Estimation and uncertainty",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Entry, exit, and sizing rules",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Regime changes and structural breaks",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Portfolio and execution risks",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Monitoring and governance",
        "body": [
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For stationarity, AR(1) dynamics, Ornstein–Uhlenbeck processes, half-life, structural breaks, and conditional execution, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "For an AR(1) coefficient φ=0.8, what is the approximate half-life?",
      "choices": [
        "3.11 observation periods",
        "0.20 observation periods",
        "5.00 observation periods",
        "8.00 observation periods"
      ],
      "answer": 0,
      "explanation": "Half-life is ln(0.5)/ln(φ), which is approximately 3.11 observations when φ equals 0.8."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "import math\nphi=0.8\nhalf_life=None",
      "solutionCode": "import math\nphi=0.8\nhalf_life=math.log(0.5)/math.log(phi)",
      "testCode": "assert abs(half_life-3.1062837195)<1e-8",
      "hint": "Divide the natural logarithm of one half by the natural logarithm of the persistence coefficient."
    }
  },
  {
    "courseId": "momentum-strategies",
    "lessonId": "momentum-crash-risk-and-portfolio-design",
    "title": "Momentum Strategies: Signal Horizons and Crash Risk",
    "summary": "Study momentum formation, skip periods, volatility scaling, factor overlap, and crash-aware portfolio implementation.",
    "objectives": [
      "Differentiate cross-sectional from time-series momentum.",
      "Design formation, skip, and holding periods without information leakage.",
      "Measure crash risk, turnover, crowding, and factor overlap."
    ],
    "terms": [
      "cross-sectional momentum",
      "time-series momentum",
      "formation period",
      "skip period",
      "reversal",
      "volatility scaling",
      "crowding"
    ],
    "sections": [
      {
        "heading": "Economic intuition and momentum definitions",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Formation and holding-period design",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Cross-sectional ranking and portfolio sorts",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Time-series momentum and trend signals",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Risk scaling and portfolio aggregation",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Momentum crashes and reversal exposure",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Costs, crowding, and capacity",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Validation and live monitoring",
        "body": [
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For cross-sectional and time-series momentum, formation periods, volatility scaling, reversal risk, and factor crowding, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "What is the main purpose of a skip period in some momentum designs?",
      "choices": [
        "Reduce contamination from recent short-term reversal effects.",
        "Use future returns in ranking.",
        "Guarantee positive returns.",
        "Remove all transaction costs."
      ],
      "answer": 0,
      "explanation": "A skip period excludes the most recent observations because short-term reversals and microstructure effects can distort the momentum formation signal."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "winner_return=0.14\nloser_return=0.03\nspread=None",
      "solutionCode": "winner_return=0.14\nloser_return=0.03\nspread=winner_return-loser_return",
      "testCode": "assert abs(spread-0.11)<1e-12",
      "hint": "Subtract the loser portfolio return from the winner portfolio return over the same period."
    }
  },
  {
    "courseId": "factor-models",
    "lessonId": "factor-model-estimation-and-attribution",
    "title": "Factor Models: Construction and Risk Attribution",
    "summary": "Build interpretable factor models and distinguish factor returns, exposures, alpha estimates, and residual risk.",
    "objectives": [
      "Distinguish factor-mimicking portfolio returns from factor exposures.",
      "Estimate and diagnose multifactor return models.",
      "Use factor models for risk attribution while recognizing identification limits."
    ],
    "terms": [
      "factor-mimicking portfolio",
      "factor loading",
      "alpha",
      "specific risk",
      "multicollinearity",
      "factor covariance",
      "attribution"
    ],
    "sections": [
      {
        "heading": "Factor-model purpose and specification",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Economic versus statistical factors",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Time-series exposure estimation",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Cross-sectional pricing tests",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Factor covariance and risk decomposition",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Identification and estimation diagnostics",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Portfolio attribution and constraints",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Model comparison and governance",
        "body": [
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For factor construction, time-series regression, cross-sectional pricing, covariance decomposition, and model instability, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "In a multifactor regression, what does a loading β_k represent?",
      "choices": [
        "Sensitivity of the asset return to factor k under the model.",
        "The realized return of factor k.",
        "A guaranteed causal effect.",
        "The portfolio transaction cost."
      ],
      "answer": 0,
      "explanation": "A factor loading is an estimated exposure or sensitivity to a factor return, conditional on the regression specification."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "market=0.02\nbeta=1.3\ncontribution=None",
      "solutionCode": "market=0.02\nbeta=1.3\ncontribution=beta*market",
      "testCode": "assert abs(contribution-0.026)<1e-12",
      "hint": "Multiply the factor return by the asset loading to obtain its contribution."
    }
  },
  {
    "courseId": "pairs-trading",
    "lessonId": "pairs-trading-cointegration-and-execution",
    "title": "Pairs Trading: Cointegration and Execution",
    "summary": "Develop pairs strategies from economic selection and cointegration through hedge estimation and realistic execution.",
    "objectives": [
      "Explain why correlation alone does not establish a stable tradable pair.",
      "Estimate and validate a hedge relationship and spread.",
      "Design execution and risk controls for divergence and liquidity shocks."
    ],
    "terms": [
      "cointegration",
      "hedge ratio",
      "spread",
      "Engle–Granger",
      "residual stationarity",
      "convergence risk",
      "synchronization"
    ],
    "sections": [
      {
        "heading": "Economic selection of candidate pairs",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Correlation versus cointegration",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Hedge-ratio estimation",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Spread construction and diagnostics",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Entry and exit design",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Execution and synchronized data",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Risk management and break scenarios",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Out-of-sample research protocol",
        "body": [
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For pair selection, cointegration, hedge ratios, residual dynamics, convergence risk, and market-neutral implementation, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "Why is cointegration more relevant than simple price correlation for pairs trading?",
      "choices": [
        "It tests whether a linear combination of nonstationary series is stationary.",
        "It guarantees opposite daily price moves.",
        "It removes execution costs.",
        "It prevents structural breaks."
      ],
      "answer": 0,
      "explanation": "Cointegration concerns a stationary long-run combination of nonstationary series; correlation alone does not establish that equilibrium property."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "price_a=105.0\nprice_b=50.0\nhedge_ratio=2.0\nspread=None",
      "solutionCode": "price_a=105.0\nprice_b=50.0\nhedge_ratio=2.0\nspread=price_a-hedge_ratio*price_b",
      "testCode": "assert abs(spread-5.0)<1e-12",
      "hint": "Multiply the second instrument by the hedge ratio and subtract it from the first price."
    }
  },
  {
    "courseId": "research-portfolio-optimization",
    "lessonId": "research-portfolio-robust-optimization",
    "title": "Research Portfolio Optimization: Robust Weights and Constraints",
    "summary": "Connect noisy alpha forecasts, covariance estimation, constraints, and turnover-aware portfolio decisions.",
    "objectives": [
      "Formulate portfolio optimization with realistic objectives and constraints.",
      "Explain why estimation error destabilizes optimized weights.",
      "Evaluate shrinkage, robust methods, and turnover-aware rebalancing."
    ],
    "terms": [
      "objective function",
      "covariance matrix",
      "regularization",
      "shrinkage",
      "long-only constraint",
      "turnover penalty",
      "risk budget"
    ],
    "sections": [
      {
        "heading": "From research forecasts to portfolio inputs",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Mean-variance objective and geometry",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Expected-return uncertainty",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Covariance estimation and conditioning",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Constraints and regularization",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Turnover and transaction-cost penalties",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Out-of-sample portfolio evaluation",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Governance and implementation",
        "body": [
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For mean-variance optimization, estimation error, shrinkage, regularization, constraints, and transaction-cost-aware rebalancing, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "Why can unconstrained mean-variance optimization produce extreme weights?",
      "choices": [
        "Small input errors can be amplified by optimization.",
        "The optimizer always ignores expected returns.",
        "Covariance matrices contain no risk information.",
        "Weights are independent of inputs."
      ],
      "answer": 0,
      "explanation": "Optimization can magnify noisy inputs, especially when covariance estimates are ill-conditioned and expected-return differences are small."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "weights=[0.6,0.4]\nreturns=[0.05,-0.02]\nportfolio_return=None",
      "solutionCode": "weights=[0.6,0.4]\nreturns=[0.05,-0.02]\nportfolio_return=sum(w*r for w,r in zip(weights,returns))",
      "testCode": "assert abs(portfolio_return-0.022)<1e-12",
      "hint": "Calculate the weighted sum of asset returns using beginning-of-period portfolio weights."
    }
  },
  {
    "courseId": "algorithmic-trading",
    "lessonId": "algorithmic-trading-event-driven-controls",
    "title": "Algorithmic Trading: Event-Driven Systems and Controls",
    "summary": "Extend execution knowledge into event-driven architecture, resilient order handling, and operational risk controls.",
    "objectives": [
      "Design an order lifecycle using explicit states and events.",
      "Explain idempotency, reconciliation, and failure-safe handling.",
      "Implement pre-trade risk checks and operational monitoring."
    ],
    "terms": [
      "event-driven system",
      "state machine",
      "idempotency",
      "reconciliation",
      "pre-trade control",
      "kill switch",
      "market data heartbeat"
    ],
    "sections": [
      {
        "heading": "Trading-system architecture and event flow",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Order state machines and event handling",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Market data quality and timestamps",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Pre-trade validation and risk limits",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Execution algorithms and scheduling",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Resilience, idempotency, and reconciliation",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Monitoring and incident response",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Testing, release, and operational governance",
        "body": [
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For event-driven architecture, order state machines, idempotency, pre-trade controls, market data quality, and kill switches, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "Which design property prevents a retried fill event from increasing a position twice?",
      "choices": [
        "Idempotent event processing with stable identifiers.",
        "A random identifier for every retry.",
        "Ignoring broker acknowledgements.",
        "Overwriting the event log."
      ],
      "answer": 0,
      "explanation": "Idempotent processing recognizes duplicate events and applies their economic effect only once, preserving correct positions and cash during recovery."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "current_position=120\norder_quantity=35\nposition_limit=150\nallowed=None",
      "solutionCode": "current_position=120\norder_quantity=35\nposition_limit=150\nallowed=abs(current_position+order_quantity)<=position_limit",
      "testCode": "assert allowed is False",
      "hint": "Check the projected position after the order against the absolute position limit."
    }
  },
  {
    "courseId": "backtesting-strategies",
    "lessonId": "backtesting-event-driven-validation",
    "title": "Backtesting: Event Timing and Portfolio Accounting",
    "summary": "Build realistic backtests with explicit event timing, portfolio accounting, corporate actions, and statistical safeguards.",
    "objectives": [
      "Specify signal, order, fill, and return timestamps consistently.",
      "Account for positions, cash, corporate actions, and trading frictions.",
      "Use chronological validation and assess backtest overfitting."
    ],
    "terms": [
      "event-driven backtest",
      "signal lag",
      "fill model",
      "cash ledger",
      "corporate action",
      "walk-forward validation",
      "multiple testing"
    ],
    "sections": [
      {
        "heading": "Backtest design and event-time conventions",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Define the observation unit, time index, state variables, and target quantity before selecting a model. Write down the assumptions connecting the mathematical representation to an investable financial decision.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Derive the central relationship from stated assumptions and check units, signs, and boundary cases. Distinguish estimated quantities from observed data and forecasts from realized outcomes.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Signal generation and execution lag",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. The dataset must represent information actually available at each historical decision time. Preserve publication timestamps, universe membership, corporate actions, and revisions so historical decisions can be reconstructed faithfully.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Missing values, stale observations, asynchronous markets, and survivorship can alter apparent relationships. Document filtering and alignment choices, then test whether plausible alternatives materially change the result.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Order fills and market constraints",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Estimate parameters only from the information set permitted at the decision time. Window length, normalization, shrinkage, and parameter updates affect signal stability and must be treated as model choices.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Compare the proposed signal with transparent baselines and inspect its distribution, persistence, and sensitivity. A signal needs a defined horizon, direction, scale, and economic interpretation before it becomes a position.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Portfolio, cash, and corporate-action accounting",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Statistical evidence should reflect serial dependence, cross-sectional dependence, non-normality, and the number of research variants considered. Conventional standard errors can mislead when observations overlap or volatility changes.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Use chronological validation, appropriate uncertainty estimates, and diagnostics targeting the hypothesized mechanism. Statistical significance alone does not establish economic value, causality, or robustness to costs.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Costs, financing, and short positions",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Convert forecasts into positions under explicit exposure, leverage, liquidity, and concentration constraints. The objective should represent the mandate and account for estimation uncertainty rather than treating inputs as known constants.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Assess aggregate exposures and risk contributions because individually attractive positions can combine into a concentrated portfolio. Compare constrained and unconstrained outcomes and explain the trade-offs.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Chronological validation and walk-forward testing",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. A trading rule is feasible only when orders can be submitted, filled, financed, and monitored under realistic market conditions. Include spreads, fees, market impact, borrow, latency, and partial fills where relevant.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Specify timestamps for observation, decision, order, fill, and return attribution. Test stressed liquidity and adverse price movement while waiting, because implementation assumptions often dominate small forecast edges.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Multiple testing and overfitting",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Evaluate losses beyond average volatility, including drawdowns, gaps, crowded exits, parameter instability, and dependence changes. Identify scenarios in which the economic mechanism may fail rather than relying on historical averages.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Set exposure limits, stop conditions, and monitoring thresholds before deployment. Controls should specify what happens when data, models, brokers, or market access become unreliable.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      },
      {
        "heading": "Reproducibility and reporting standards",
        "body": [
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. Preserve data lineage, code version, configuration, experiment history, and reviewer decisions needed to reproduce results. Governance is part of analytical quality because model changes can alter capital allocation.",
          "The application in this lesson concerns event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting. A release decision should consider out-of-sample evidence, implementation readiness, independent review, and monitoring ownership. Treat live performance as new evidence, not a reason for uncontrolled tuning.",
          "For event-driven simulation, signal lag, fill assumptions, cash accounting, corporate actions, walk-forward validation, and backtest overfitting, the researcher must separate what the model estimates from what the evidence establishes. State the relevant horizon, preserve the information set, and report uncertainty so the result is not mistaken for a guarantee."
        ]
      }
    ],
    "check": {
      "question": "Why is a signal generated after the close usually shifted before earning subsequent returns?",
      "choices": [
        "The strategy cannot generally trade at a price observed only after its decision.",
        "Shifting guarantees positive returns.",
        "Costs are always zero at the next open.",
        "Chronological order is irrelevant."
      ],
      "answer": 0,
      "explanation": "Signal and execution timestamps must reflect information availability and feasible fills; otherwise the simulation introduces look-ahead or impossible execution."
    },
    "code": {
      "prompt": "Complete the Python calculation for this lesson and verify the result with the supplied assertion.",
      "starterCode": "daily_returns=[0.02,-0.01,0.03]\nwealth=1.0\ntotal_return=None",
      "solutionCode": "daily_returns=[0.02,-0.01,0.03]\nwealth=1.0\nfor r in daily_returns:\n    wealth*=1+r\ntotal_return=wealth-1",
      "testCode": "assert abs(total_return-0.040094)<1e-12",
      "hint": "Compound simple returns by multiplying each one-plus-return factor, then subtract one from terminal wealth."
    }
  }
];
const buildLesson = item => ({ minutes: 80, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Systematic trading and quantitative research · Deep dive', title: item.title, minutes: 80, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections, knowledgeCheck: { question: item.check.question, choices: item.check.choices, answer: item.check.answer, explanation: item.check.explanation }, codingExercise: item.code }] });
export const phase16DepthExpansionStage1K = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
