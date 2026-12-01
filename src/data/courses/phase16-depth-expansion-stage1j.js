// Phase 16 · Stage 1J: stochastic processes, derivatives pricing, and tail risk. Additive deep-dive lessons preserve existing identifiers.
const buildLesson = (item) => ({ minutes: 75, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Stochastic processes, derivatives pricing, and tail risk · Deep dive', title: item.title, minutes: 75, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, ...paragraphs]) => ({ heading, body: paragraphs })), knowledgeCheck: { question: item.check[0], choices: item.check[1], answer: item.check[2], explanation: item.check[3] }, codingExercise: { prompt: item.code[0], starterCode: item.code[1], testCode: item.code[2], hint: item.code[3], solutionCode: item.code[4] } }] });
const content = [
  {
    "courseId": "stochastic-processes",
    "lessonId": "stochastic-processes-filtrations-markov-processes-and-martingales",
    "title": "Stochastic Processes: Filtrations, Markov Dynamics, and Martingales",
    "summary": "Model financial uncertainty through indexed random variables, information sets, transition laws, and martingale restrictions.",
    "objectives": [
      "Explain the mathematical structure and assumptions of stochastic processes: filtrations, markov dynamics, and martingales.",
      "Implement a reproducible numerical or analytical method relevant to stochastic processes: filtrations, markov dynamics, and martingales.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "A stochastic process is a family of random variables indexed by time. In finance, the index may be discrete trading dates or continuous calendar time, and each random variable represents a state such as an asset price, short rate, or credit state. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "A filtration formalizes the information available to an investor as time passes. Adaptedness prevents a strategy from using future information, while conditional distributions describe how states evolve given the information currently observable. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "A martingale has conditional expected future value equal to its current value under the specified measure. This property is central to fair-game arguments, risk-neutral pricing, and the absence of predictable gains under suitable assumptions. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying stochastic processes: filtrations, markov dynamics, and martingales in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Calculate a one-step conditional expectation for a two-state Markov chain.",
      "def next_state_probability(p_up, p_down, current_up):\n    pass",
      "assert next_state_probability(0.8, 0.3, True) == 0.8\nassert next_state_probability(0.8, 0.3, False) == 0.3",
      "Return the transition probability associated with the current state.",
      "def next_state_probability(p_up, p_down, current_up):\n    if not (0 <= p_up <= 1 and 0 <= p_down <= 1):\n        raise ValueError(\"transition probabilities must lie in [0, 1]\")\n    return p_up if current_up else p_down"
    ]
  },
  {
    "courseId": "brownian-motion",
    "lessonId": "brownian-motion-increments-scaling-and-simulation",
    "title": "Brownian Motion: Increments, Scaling, and Simulation",
    "summary": "Develop Brownian motion as the continuous-time driver of diffusion models and understand its scaling and simulation.",
    "objectives": [
      "Explain the mathematical structure and assumptions of brownian motion: increments, scaling, and simulation.",
      "Implement a reproducible numerical or analytical method relevant to brownian motion: increments, scaling, and simulation.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "Standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with variance equal to elapsed time. These properties distinguish it from smooth deterministic paths and from discrete random walks. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "For an interval of length Δt, the increment is distributed as a normal random variable with mean zero and variance Δt. Consequently, the standard deviation scales with the square root of time rather than linearly with time. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "Simulation uses independent normal draws multiplied by the square root of the time step, followed by cumulative summation. The time grid, random seed, and discretization convention must be recorded to make numerical experiments reproducible. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying brownian motion: increments, scaling, and simulation in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Scale a standard normal draw to obtain a Brownian increment over a time step.",
      "import math\ndef brownian_increment(z, dt):\n    pass",
      "assert abs(brownian_increment(2.0, 0.25) - 1.0) < 1e-12\nassert brownian_increment(0.0, 4.0) == 0.0",
      "A Brownian increment equals a standard normal draw multiplied by the square root of elapsed time.",
      "import math\ndef brownian_increment(z, dt):\n    if dt < 0:\n        raise ValueError(\"time step must be nonnegative\")\n    return z * math.sqrt(dt)"
    ]
  },
  {
    "courseId": "geometric-brownian-motion",
    "lessonId": "geometric-brownian-motion-price-dynamics-and-lognormality",
    "title": "Geometric Brownian Motion: Price Dynamics and Lognormality",
    "summary": "Derive lognormal asset-price dynamics and interpret drift, volatility, and model limitations.",
    "objectives": [
      "Explain the mathematical structure and assumptions of geometric brownian motion: price dynamics and lognormality.",
      "Implement a reproducible numerical or analytical method relevant to geometric brownian motion: price dynamics and lognormality.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "Geometric Brownian motion specifies proportional rather than additive price changes: the asset diffusion is driven by a drift term proportional to price and a volatility term proportional to price times Brownian motion. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "Applying Itô’s lemma to the logarithm shows that log price has a normal distribution. The log drift is μ minus one-half σ squared, while the diffusion coefficient remains σ; this correction is essential when translating between arithmetic and logarithmic growth. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "The model keeps prices positive and gives closed-form distributions, making it useful for introductory option pricing and simulation. Constant parameters, continuous paths, and normally distributed log returns are restrictive assumptions that empirical returns often violate. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying geometric brownian motion: price dynamics and lognormality in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Calculate the exact one-step geometric Brownian motion price update.",
      "import math\ndef gbm_step(price, mu, sigma, dt, z):\n    pass",
      "assert abs(gbm_step(100, 0.08, 0.2, 1, 0) - 106.1836546545) < 1e-8\nassert gbm_step(100, 0.0, 0.0, 1, 2) == 100",
      "Use S(t+dt) = S(t) exp((mu - sigma^2/2)dt + sigma sqrt(dt) z).",
      "import math\ndef gbm_step(price, mu, sigma, dt, z):\n    if price < 0 or sigma < 0 or dt < 0:\n        raise ValueError(\"price, volatility, and time step must be nonnegative\")\n    return price * math.exp((mu - 0.5 * sigma ** 2) * dt + sigma * math.sqrt(dt) * z)"
    ]
  },
  {
    "courseId": "stochastic-calculus",
    "lessonId": "stochastic-calculus-ito-integrals-and-quadratic-variation",
    "title": "Stochastic Calculus: Itô Integrals and Quadratic Variation",
    "summary": "Understand stochastic integration, quadratic variation, Itô’s lemma, and the role of adapted integrands.",
    "objectives": [
      "Explain the mathematical structure and assumptions of stochastic calculus: itô integrals and quadratic variation.",
      "Implement a reproducible numerical or analytical method relevant to stochastic calculus: itô integrals and quadratic variation.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "The Itô integral accumulates an adapted stochastic integrand against Brownian motion. Unlike an ordinary Riemann integral, its construction depends on probabilistic limits and the integrand must not anticipate future increments. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "Brownian quadratic variation over a time interval equals the interval length in the limit, even though individual increments become small. This explains why second-order terms survive in stochastic Taylor expansions and why ordinary chain rules fail. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "Itô’s lemma adds one-half of the diffusion variance times the second derivative to the usual time and first-derivative terms. This term drives the lognormal correction and appears in derivative-pricing PDE derivations. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying stochastic calculus: itô integrals and quadratic variation in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Apply Itô’s lemma to a power function of a diffusion.",
      "def ito_power_drift(x, mu, sigma, power):\n    pass",
      "assert abs(ito_power_drift(2, 0.1, 0.3, 2) - 1.16) < 1e-12\nassert ito_power_drift(3, 0.0, 0.0, 1) == 0",
      "For f(x)=x^n, compute f prime times mu*x plus one-half f double-prime times sigma squared x squared.",
      "def ito_power_drift(x, mu, sigma, power):\n    first = power * x ** (power - 1)\n    second = power * (power - 1) * x ** (power - 2)\n    return first * mu * x + 0.5 * second * sigma ** 2 * x ** 2"
    ]
  },
  {
    "courseId": "black-scholes",
    "lessonId": "black-scholes-risk-neutral-pricing-greeks-and-limitations",
    "title": "Black–Scholes: Risk-Neutral Pricing, Greeks, and Model Risk",
    "summary": "Derive the Black–Scholes valuation framework and interpret its hedge sensitivities and assumptions.",
    "objectives": [
      "Explain the mathematical structure and assumptions of black–scholes: risk-neutral pricing, greeks, and model risk.",
      "Implement a reproducible numerical or analytical method relevant to black–scholes: risk-neutral pricing, greeks, and model risk.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "The Black–Scholes framework combines a geometric Brownian motion for the underlying asset, frictionless trading, continuous hedging, a constant risk-free rate, and constant volatility. The assumptions create a tractable benchmark rather than a literal description of every market. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "A delta-hedged portfolio removes the instantaneous Brownian exposure. Under no-arbitrage and the model assumptions, the remaining return is linked to the risk-free rate, producing the Black–Scholes partial differential equation and its terminal payoff condition. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "Risk-neutral valuation discounts the expected payoff under a pricing measure, not the real-world expected return of the asset. Greeks quantify local sensitivity, while volatility smiles, jumps, discrete hedging, and transaction costs reveal important model limitations. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying black–scholes: risk-neutral pricing, greeks, and model risk in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Calculate a Black–Scholes call price using the standard normal CDF.",
      "import math\ndef black_scholes_call(spot, strike, rate, vol, maturity):\n    pass",
      "assert abs(black_scholes_call(100, 100, 0.05, 0.2, 1) - 10.4505835722) < 1e-8\nassert abs(black_scholes_call(100, 100, 0.0, 0.0, 1)) < 1e-12",
      "Use math.erf to construct the standard normal CDF, then evaluate d1, d2, and the discounted strike.",
      "import math\ndef black_scholes_call(spot, strike, rate, vol, maturity):\n    if min(spot, strike, maturity) <= 0 or vol < 0:\n        raise ValueError(\"spot, strike, and maturity must be positive and volatility nonnegative\")\n    if vol == 0:\n        return max(spot - strike * math.exp(-rate * maturity), 0.0)\n    root = vol * math.sqrt(maturity)\n    d1 = (math.log(spot / strike) + (rate + 0.5 * vol ** 2) * maturity) / root\n    d2 = d1 - root\n    cdf = lambda x: 0.5 * (1 + math.erf(x / math.sqrt(2)))\n    return spot * cdf(d1) - strike * math.exp(-rate * maturity) * cdf(d2)"
    ]
  },
  {
    "courseId": "monte-carlo-finance",
    "lessonId": "monte-carlo-pricing-convergence-and-variance-reduction",
    "title": "Monte Carlo Finance: Pricing, Convergence, and Variance Reduction",
    "summary": "Implement risk-neutral simulation and assess sampling error, convergence, and variance-reduction methods.",
    "objectives": [
      "Explain the mathematical structure and assumptions of monte carlo finance: pricing, convergence, and variance reduction.",
      "Implement a reproducible numerical or analytical method relevant to monte carlo finance: pricing, convergence, and variance reduction.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "Monte Carlo valuation approximates an expectation by simulating scenarios and averaging discounted payoffs. It is especially useful when payoffs depend on multiple risk factors, path features, or portfolio states that are difficult to integrate analytically. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "For independent samples with finite variance, the standard error of the sample mean decreases at the inverse square root of the number of paths. Increasing paths by a factor of one hundred therefore reduces standard error by roughly a factor of ten. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "Antithetic variates, control variates, stratification, and quasi-random sequences can improve efficiency. A simulation report should include the estimator, path count, seed, standard error, confidence interval, and discretization bias assessment. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying monte carlo finance: pricing, convergence, and variance reduction in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Estimate a discounted expected payoff and its Monte Carlo standard error.",
      "import math\ndef mc_estimate(discounted_payoffs):\n    pass",
      "assert abs(mc_estimate([1.0, 2.0, 3.0])[0] - 2.0) < 1e-12\nassert abs(mc_estimate([1.0, 2.0, 3.0])[1] - 0.5773502691896258) < 1e-12\nassert mc_estimate([5.0, 5.0]) == (5.0, 0.0)",
      "Compute the sample mean and sample standard deviation divided by the square root of sample size.",
      "import math\ndef mc_estimate(discounted_payoffs):\n    n = len(discounted_payoffs)\n    if n == 0:\n        raise ValueError(\"at least one payoff is required\")\n    mean = sum(discounted_payoffs) / n\n    if n == 1:\n        return mean, 0.0\n    variance = sum((x - mean) ** 2 for x in discounted_payoffs) / (n - 1)\n    return mean, math.sqrt(variance / n)"
    ]
  },
  {
    "courseId": "value-at-risk",
    "lessonId": "value-at-risk-quantile-estimation-and-backtesting",
    "title": "Value at Risk: Quantile Estimation, Methods, and Backtesting",
    "summary": "Compare parametric, historical, and simulation VaR and understand quantile uncertainty and backtesting.",
    "objectives": [
      "Explain the mathematical structure and assumptions of value at risk: quantile estimation, methods, and backtesting.",
      "Implement a reproducible numerical or analytical method relevant to value at risk: quantile estimation, methods, and backtesting.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "Value at Risk is a loss quantile at a stated confidence level and horizon. It is not the maximum possible loss and does not describe the severity of losses beyond the threshold. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "Historical VaR uses empirical portfolio losses, parametric VaR imposes a distributional model, and Monte Carlo VaR simulates risk-factor scenarios. Each method depends on data quality, horizon scaling, portfolio revaluation, and tail assumptions. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "Backtesting compares realized exceptions with forecasts and examines their frequency and clustering. A model can have the right average exception rate yet fail because exceptions arrive in clusters, so independence and conditional coverage matter. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying value at risk: quantile estimation, methods, and backtesting in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Estimate empirical Value at Risk using the nearest-rank loss quantile.",
      "import math\ndef historical_var(losses, confidence):\n    pass",
      "assert historical_var([1, 2, 3, 4, 5], 0.8) == 4\nassert historical_var([2, 8, 4, 6], 0.5) == 4",
      "Sort losses and select the ceiling of confidence times the sample size, using one-based indexing.",
      "import math\ndef historical_var(losses, confidence):\n    if not losses or not (0 < confidence < 1):\n        raise ValueError(\"losses must be nonempty and confidence must lie in (0, 1)\")\n    ordered = sorted(losses)\n    return ordered[max(0, math.ceil(confidence * len(ordered)) - 1)]"
    ]
  },
  {
    "courseId": "expected-shortfall",
    "lessonId": "expected-shortfall-tail-conditional-loss-and-estimation",
    "title": "Expected Shortfall: Tail Conditional Loss and Estimation",
    "summary": "Measure average tail severity, compare estimators, and understand coherence and practical implementation issues.",
    "objectives": [
      "Explain the mathematical structure and assumptions of expected shortfall: tail conditional loss and estimation.",
      "Implement a reproducible numerical or analytical method relevant to expected shortfall: tail conditional loss and estimation.",
      "Evaluate model outputs, limitations, and financial interpretation."
    ],
    "terms": [
      "stochastic process",
      "conditional expectation",
      "model measure",
      "discretization",
      "calibration",
      "model risk",
      "validation",
      "reproducibility"
    ],
    "sections": [
      [
        "Mathematical definition and notation",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. Define the time index, state variable, probability space, and model parameters before writing a stochastic equation. This prevents confusion between a random variable, a realized observation, and a conditional forecast.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. State whether time is discrete or continuous, whether values are levels or returns, and which probability measure governs expectations. Units and conventions should remain consistent throughout derivations and code.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. In a daily equity model, the state might be the closing price and the time index the trading-day number. In a short-rate model, the state is a rate observed continuously or on a numerical time grid."
      ],
      [
        "Information and conditional structure",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. Financial decisions are made with incomplete information. Conditional expectations and filtrations express what can be known at each time and provide the mathematical foundation for non-anticipating strategies.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Use conditional distributions to distinguish unconditional variability from uncertainty remaining after current information is observed. This distinction matters for forecasting, pricing, and risk measurement.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. A portfolio manager may condition a one-day risk forecast on current volatility estimates and positions, but cannot condition it on tomorrow’s realized market return."
      ],
      [
        "Core derivation and properties",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. Derive the principal relationship from the model assumptions rather than treating it as a formula to memorize. Identify which terms are deterministic, random, conditional, or asymptotic.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Check limiting cases, dimensions, signs, and boundary conditions. These checks often reveal mistakes in time scaling, discounting, volatility conventions, and the interpretation of conditional moments.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. When a diffusion interval is halved, the standard deviation of its Brownian increment scales by the square root of one-half, not by one-half."
      ],
      [
        "Financial interpretation",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. Translate the mathematical object into a financial quantity such as a price, return, exposure, discount factor, loss, or hedge ratio. Interpretation should identify whose perspective and which horizon are being measured.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Separate physical-measure forecasting from risk-neutral valuation. The former describes real-world outcomes for risk management; the latter supports arbitrage-consistent pricing under a pricing measure.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. A real-world expected stock return is not automatically the discount rate for a derivative payoff. Pricing uses the appropriate pricing measure and discounting convention."
      ],
      [
        "Numerical implementation",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. A numerical method replaces continuous or analytically intractable objects with finite grids, sampled paths, or estimated parameters. The implementation must reflect the mathematical model rather than silently changing it.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Document step size, number of paths, random seed, precision, and any approximation scheme. Test code on small examples where the expected result can be calculated independently.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. A simulation of a diffusion accumulates scaled normal increments. A reproducible implementation fixes the seed and reports the grid and number of simulated paths."
      ],
      [
        "Estimation and diagnostics",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. Model inputs are estimated from finite and imperfect data. Parameter estimates have sampling error, and model diagnostics should examine distributional fit, dependence, stability, and tail behavior.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Use out-of-sample checks where possible and avoid selecting parameters using information that would not have been available at the forecast date. Report uncertainty rather than presenting estimates as exact constants.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. Volatility estimated from a calm sample may understate risk during a crisis. Rolling estimates and stress-period diagnostics help reveal this instability."
      ],
      [
        "Assumptions, limitations, and failure modes",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. Every model is conditional on assumptions about market continuity, distributions, dependence, trading frictions, liquidity, and parameter stability. A correct calculation under an unsuitable model can still be misleading.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Identify the assumptions most consequential to the result and test alternatives through sensitivity analysis or stress scenarios. Explain when a model is a benchmark and when it is intended for operational decisions.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. Constant-volatility diffusion models can understate jump risk and volatility clustering. A tail-risk report should explain these omissions instead of implying that the model captures every possible market event."
      ],
      [
        "Integrated application and governance",
        "Expected Shortfall summarizes the average loss in the worst portion of the loss distribution beyond a selected quantile. It complements VaR by describing tail severity rather than only locating a threshold. An end-to-end financial application combines data controls, model specification, numerical implementation, validation, interpretation, and governance. Reproducibility is part of model quality, not an optional administrative step.",
        "For continuous loss distributions, Expected Shortfall at confidence level α is the conditional expected loss given that loss exceeds VaR at α. For distributions with atoms, a quantile-integral definition avoids ambiguity at the boundary. Preserve data lineage, code version, configuration, parameter estimates, validation results, and reviewer decisions. Escalate material deviations and define monitoring thresholds before production use.",
        "Estimation is sensitive to a small number of extreme observations and to the chosen tail model. Historical, parametric, and simulation estimators should be accompanied by uncertainty analysis, stress testing, and clear treatment of finite-sample quantiles. A model release should record the observation window, assumptions, random seed where applicable, validation evidence, limitations, and an owner responsible for monitoring performance."
      ]
    ],
    "check": [
      "Which practice is most important when applying expected shortfall: tail conditional loss and estimation in a financial model?",
      [
        "State the assumptions, horizon, measure, and validation evidence.",
        "Treat model outputs as guarantees about future markets.",
        "Ignore numerical error if the code executes.",
        "Use future observations when estimating historical forecasts."
      ],
      0,
      "Financial models are conditional on assumptions and implementation choices. Clear documentation, validation, and information discipline are essential to interpreting their outputs."
    ],
    "code": [
      "Estimate empirical Expected Shortfall as the average of losses at or beyond the VaR threshold.",
      "import math\ndef historical_es(losses, confidence):\n    pass",
      "assert historical_es([1, 2, 3, 4, 5], 0.8) == 4.5\nassert historical_es([1, 2, 3, 4, 5], 0.6) == 4.0",
      "Find the nearest-rank VaR threshold and average all observations greater than or equal to it.",
      "import math\ndef historical_es(losses, confidence):\n    if not losses or not (0 < confidence < 1):\n        raise ValueError(\"losses must be nonempty and confidence must lie in (0, 1)\")\n    ordered = sorted(losses)\n    threshold = ordered[max(0, math.ceil(confidence * len(ordered)) - 1)]\n    tail = [loss for loss in ordered if loss >= threshold]\n    return sum(tail) / len(tail)"
    ]
  }
];
export const phase16DepthExpansionStage1J = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
