// Phase 16 · Stage 1G: probability, econometrics, time series, and machine learning.
// Additive lessons preserve all existing course and lesson identifiers.
const deepDive = (item) => ({ minutes: 60, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Probability, econometrics & machine learning · Deep dive', title: item.title, minutes: 60, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, core, workflow, application]) => ({ heading, body: [ `${core} This distinction determines the mathematical object being estimated, the assumptions required for interpretation, and the conditions under which results can be compared across samples.`, `${workflow} A disciplined analysis records the sample, frequency, transformations, parameter choices, and diagnostic evidence so another analyst can reproduce the calculation and identify where judgment entered.`, `${application} Translate the result into an economic or portfolio decision only after considering estimation uncertainty, nonstationarity, implementation costs, and whether the relationship survives genuinely out-of-sample evaluation.`] })), knowledgeCheck: { question: item.check[0], choices: item.check[1], answer: item.check[2], explanation: item.check[3] }, codingExercise: { prompt: item.code[0], starterCode: item.code[1], testCode: item.code[2], hint: item.code[3], solutionCode: item.code[4] } }] });
const content = [
{
  "courseId": "bayesian-statistics",
  "lessonId": "bayesian-statistics-modeling-and-decision-making",
  "title": "Bayesian Modeling, Computation, and Decision-Making",
  "summary": "Develop Bayesian models from prior specification through posterior checking and decision analysis, with examples motivated by financial uncertainty.",
  "objectives": [
    "Derive posterior distributions from priors and likelihoods.",
    "Interpret credible intervals and posterior predictive distributions.",
    "Compare Bayesian decisions under explicit loss functions and assess sensitivity to prior assumptions."
  ],
  "terms": [
    "prior distribution",
    "likelihood",
    "posterior distribution",
    "conjugacy",
    "credible interval",
    "posterior predictive check",
    "Bayes factor",
    "decision loss"
  ],
  "sections": [
    [
      "Bayesian reasoning and the data-generating model",
      "Bayesian inference treats unknown parameters as uncertain quantities and combines a prior distribution with a likelihood supplied by observed data. The posterior is conditional on both the model and the evidence.",
      "Begin by defining the observation process, parameter space, sampling assumptions, and target estimand before choosing a prior. A mathematically convenient model is not automatically a plausible financial model.",
      "For an equity-return model, distinguish uncertainty about the next return from uncertainty about the unknown mean and volatility. These are different random quantities and require different predictive calculations."
    ],
    [
      "Priors as explicit assumptions",
      "A prior distribution represents information or regularization available before the current sample is observed. It can encode plausible scales, symmetry, sign restrictions, or weakly informative beliefs.",
      "Prior specification should be expressed in the units and parameterization of the model. A prior that appears diffuse on one scale may be highly informative after a nonlinear transformation.",
      "In a short return history, the prior can materially influence estimates of mean return. Report prior sensitivity rather than presenting a posterior mean as if data alone determined it."
    ],
    [
      "Likelihood construction",
      "The likelihood describes how probable the observed sample is for each candidate parameter value. It is built from the sampling distribution and any conditional independence assumptions.",
      "Write the joint likelihood carefully, including dependence over time when observations are not independent. Check whether the likelihood uses prices, simple returns, log returns, or another transformed variable.",
      "A Gaussian likelihood for daily returns can be a useful baseline, but volatility clustering and heavy tails can make its tail probabilities misleading during stressed markets."
    ],
    [
      "Conjugate updating and analytical posteriors",
      "Conjugate prior-likelihood pairs produce posterior distributions in the same family as the prior, allowing transparent analytical updating. This convenience is valuable for learning and fast baseline calculations.",
      "For a normal sample with known variance and a normal prior on the mean, posterior precision is the sum of prior and sample precisions. The posterior mean is a precision-weighted average.",
      "Conjugacy makes the source of shrinkage visible in portfolio-return estimation. It does not remove model risk: the assumed observation variance and sampling structure still require justification."
    ],
    [
      "Credible intervals and posterior summaries",
      "A credible interval contains a stated posterior probability for the parameter, conditional on the model and observed data. Its interpretation differs from the repeated-sampling coverage of a confidence interval.",
      "Summarize posterior distributions with means, medians, quantiles, and interval widths where appropriate. Skewed or multimodal posteriors should not be reduced to a mean without inspecting their shape.",
      "A 95% posterior interval for a factor loading is a probability statement under the fitted model. It is not a guarantee that the parameter remains stable across market regimes."
    ],
    [
      "Posterior prediction and model checking",
      "Posterior prediction integrates uncertainty in parameters with uncertainty in future observations. It therefore produces a predictive distribution rather than a single plug-in forecast.",
      "Generate replicated data from posterior draws and compare features such as dispersion, tail frequency, autocorrelation, and drawdown behavior with the observed sample.",
      "A model that estimates average returns well may still understate large losses. Predictive checks should examine the features that matter for the intended risk or trading decision."
    ],
    [
      "Bayesian model comparison and sensitivity",
      "Bayes factors compare marginal likelihoods, which average each model likelihood over its prior. Consequently, model comparison can be sensitive to prior scale and model specification.",
      "Use sensitivity analysis to vary plausible prior scales and likelihood assumptions. Compare posterior conclusions, predictive performance, and decision outcomes rather than relying on one ranking statistic.",
      "When evaluating competing volatility models, prior-sensitive evidence should be combined with out-of-sample forecast scores and economic usefulness after realistic implementation costs."
    ],
    [
      "Bayesian decisions in finance",
      "Bayesian decision theory combines posterior beliefs with a loss function to select an action. The best action depends on the consequences of errors, not only on the most probable parameter.",
      "Compute posterior expected loss for each available action and choose the action with the smallest value. Make the loss function, constraints, and utility assumptions explicit.",
      "A risk manager may choose a capital buffer using asymmetric costs of undercapitalization and excess capital. The optimal threshold can differ from a simple posterior probability cutoff."
    ]
  ],
  "check": [
    "Which statement best describes a Bayesian credible interval?",
    [
      "It has a fixed long-run coverage probability under every possible parameter value.",
      "Conditional on the model and data, it contains the parameter with the stated posterior probability.",
      "It is the range containing a stated fraction of future observations.",
      "It is unaffected by prior assumptions when the sample is finite."
    ],
    1,
    "A credible interval is a posterior probability statement conditional on the specified model, prior, and observed data; it is not automatically a frequentist coverage guarantee."
  ],
  "code": [
    "Implement a normal-normal posterior update for an unknown mean when the observation variance is known. Return the posterior mean and variance.",
    "def normal_posterior(sample, prior_mean, prior_variance, observation_variance):\n    # Return (posterior_mean, posterior_variance)\n    pass",
    "result = normal_posterior([0.01, 0.03, -0.01], 0.0, 0.04, 0.01)\nassert abs(result[0] - (3 / 325)) < 1e-12\nassert abs(result[1] - (1 / 325)) < 1e-12",
    "Use precisions, which are reciprocals of variances. Posterior precision equals prior precision plus sample size divided by observation variance.",
    "def normal_posterior(sample, prior_mean, prior_variance, observation_variance):\n    if not sample or prior_variance <= 0 or observation_variance <= 0:\n        raise ValueError(\"sample and variances must be valid\")\n    prior_precision = 1.0 / prior_variance\n    sample_precision = len(sample) / observation_variance\n    posterior_variance = 1.0 / (prior_precision + sample_precision)\n    sample_mean = sum(sample) / len(sample)\n    posterior_mean = posterior_variance * (prior_precision * prior_mean + sample_precision * sample_mean)\n    return posterior_mean, posterior_variance"
  ]
},
{
  "courseId": "multivariate-statistics",
  "lessonId": "multivariate-statistics-covariance-and-dimension-reduction",
  "title": "Multivariate Distributions, Covariance, and Dimension Reduction",
  "summary": "Analyze joint financial observations using covariance structures, multivariate models, principal components, and dependence diagnostics.",
  "objectives": [
    "Interpret covariance matrices and multivariate dependence.",
    "Derive and use principal component analysis with appropriate scaling.",
    "Evaluate multivariate model assumptions and the limits of linear dependence measures."
  ],
  "terms": [
    "covariance matrix",
    "correlation matrix",
    "positive semidefinite",
    "multivariate normal",
    "Mahalanobis distance",
    "eigenvalue",
    "principal component",
    "explained variance"
  ],
  "sections": [
    [
      "From univariate to multivariate data",
      "Financial decisions usually depend on vectors of returns, yields, spreads, or risk factors rather than one variable in isolation. Their joint distribution determines portfolio behavior.",
      "Represent each observation as a consistently ordered vector and document units, timestamps, and missing-value treatment. Misaligned instruments can create covariance estimates that have no coherent interpretation.",
      "A portfolio of equities and bonds depends on the full covariance matrix, not just each asset volatility. Cross-asset relationships can dominate diversification benefits during changing market conditions."
    ],
    [
      "Covariance matrices",
      "A covariance matrix stores variances on its diagonal and pairwise covariances off diagonal. It must be symmetric and positive semidefinite for a valid covariance structure.",
      "Estimate covariance using aligned observations and a clearly stated denominator convention. Inspect eigenvalues and condition numbers because near-singularity can destabilize optimization and inversion.",
      "Mean-variance portfolio optimization uses covariance to translate weights into portfolio variance. Estimation noise in small eigenvalue directions can create extreme and fragile positions."
    ],
    [
      "Correlation and dependence",
      "Correlation standardizes linear covariance but does not capture every form of dependence. Zero correlation does not imply independence except under special distributional conditions such as joint normality.",
      "Compare scatterplots, rank correlations, conditional relationships, and tail co-movement. Check whether a small number of extreme observations dominate the estimated linear association.",
      "Two assets may show modest unconditional correlation but become strongly dependent during market stress. A static correlation matrix can therefore understate joint downside exposure."
    ],
    [
      "Multivariate normal models",
      "The multivariate normal distribution is characterized by a mean vector and covariance matrix, making it analytically tractable for linear combinations. Its tails and dependence structure are restrictive.",
      "Use the multivariate normal as a benchmark, then examine marginal tails, joint extremes, and residual dependence. Parameter estimates should be paired with uncertainty and sample-size diagnostics.",
      "A Gaussian risk model can simplify portfolio VaR calculations, but its tail assumptions may materially understate clustered crashes and nonlinear dependence in financial markets."
    ],
    [
      "Mahalanobis distance and outliers",
      "Mahalanobis distance measures how unusual a vector is relative to a multivariate mean and covariance structure. It accounts for scale and linear correlation among variables.",
      "Compute the distance using a stable linear solve rather than explicitly inverting a covariance matrix. Robust estimates may be preferable when observations contain influential outliers.",
      "A multivariate surveillance system can flag unusual combinations of equity, rates, and currency moves that would not look extreme when each risk factor is inspected separately."
    ],
    [
      "Eigenvalues and principal components",
      "Principal component analysis rotates correlated variables into orthogonal directions ordered by explained sample variance. Each component is a linear combination of the original variables.",
      "Center variables before PCA and decide whether standardization is appropriate. Eigenvectors depend on variable scales, so covariance-based and correlation-based PCA answer different questions.",
      "Yield-curve PCA often reveals level, slope, and curvature movements. These components can compress risk-factor shocks, but their economic interpretation depends on the chosen data and sample period."
    ],
    [
      "Dimension reduction and reconstruction",
      "Retaining leading components approximates the original data with fewer coordinates. The discarded variance quantifies reconstruction loss under the squared-error criterion used by ordinary PCA.",
      "Choose component count using explained variance, stability, downstream forecast performance, and interpretability. Fit the transformation only on training data when constructing predictive features.",
      "A trading model can reduce a large set of correlated indicators to a few components. Components must be estimated without future information to avoid look-ahead leakage."
    ],
    [
      "Limitations and robust multivariate practice",
      "Covariance estimates are sensitive to outliers, structural breaks, and high dimensionality relative to sample size. A mathematically valid matrix can still be economically unstable.",
      "Consider shrinkage, robust covariance, factor structure, and rolling estimation. Validate stability across subperiods and stress scenarios before using estimates in allocation or risk limits.",
      "For large portfolios, shrinkage covariance can reduce estimation error and improve weight stability. The selected estimator should be judged by realized risk and turnover, not elegance alone."
    ]
  ],
  "check": [
    "What does a principal component represent in ordinary PCA?",
    [
      "A nonlinear transformation that maximizes classification accuracy.",
      "A linear combination of variables capturing an ordered amount of sample variance.",
      "A residual that is necessarily independent of future returns.",
      "A covariance estimate that is guaranteed stable out of sample."
    ],
    1,
    "Ordinary PCA constructs orthogonal linear combinations ordered by explained sample variance; it does not optimize predictive accuracy or guarantee future stability."
  ],
  "code": [
    "Compute the sample covariance between two equally sized series using the n−1 denominator.",
    "def sample_covariance(x, y):\n    # Return unbiased sample covariance\n    pass",
    "assert abs(sample_covariance([1, 2, 3], [2, 4, 6]) - 2.0) < 1e-12",
    "Center each series, multiply corresponding deviations, sum the products, and divide by n minus one.",
    "def sample_covariance(x, y):\n    if len(x) != len(y) or len(x) < 2:\n        raise ValueError(\"series must have equal length of at least two\")\n    mx, my = sum(x) / len(x), sum(y) / len(y)\n    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / (len(x) - 1)"
  ]
},
{
  "courseId": "regression-analysis",
  "lessonId": "regression-analysis-econometric-identification-and-inference",
  "title": "Econometric Identification, Inference, and Financial Applications",
  "summary": "Extend regression foundations into econometric identification, endogeneity, robust inference, and credible empirical financial research.",
  "objectives": [
    "Distinguish prediction from causal identification.",
    "Explain omitted-variable bias, simultaneity, and instrumental-variable assumptions.",
    "Choose robust inference procedures and evaluate specification sensitivity."
  ],
  "terms": [
    "estimand",
    "exogeneity",
    "endogeneity",
    "omitted-variable bias",
    "instrumental variable",
    "heteroskedasticity",
    "autocorrelation",
    "robust standard error"
  ],
  "sections": [
    [
      "Econometric questions and estimands",
      "Econometrics connects economic questions to statistical models and data. Before fitting a regression, define whether the target is prediction, association, a treatment effect, or a structural parameter.",
      "Specify the population, unit of observation, time period, outcome, explanatory variables, and estimand. A coefficient has no stable interpretation when the underlying question remains vague.",
      "A regression of stock returns on interest-rate changes may describe conditional association, but it does not automatically identify the causal effect of monetary policy on returns."
    ],
    [
      "The conditional mean and OLS",
      "Ordinary least squares selects coefficients minimizing the sum of squared residuals. Its population interpretation depends on the conditional mean restriction and the design of the data.",
      "Inspect the design matrix, intercept convention, variable coding, and missing-data exclusions. Report units and transformations so coefficient magnitudes can be interpreted correctly.",
      "In a cross-sectional income model, a coefficient on education is an adjusted association conditional on included covariates; it is not automatically the return to schooling."
    ],
    [
      "Omitted-variable bias",
      "Omitted-variable bias occurs when an excluded determinant of the outcome is correlated with an included regressor. The direction depends on both relationships and coefficient signs.",
      "Draw a causal diagram or write the omitted-variable formula before interpreting a coefficient. Adding many controls is not a substitute for understanding which variables are confounders or mediators.",
      "A trading signal may appear predictive because it proxies for market exposure or liquidity. The estimated alpha can disappear after relevant risk factors and implementation variables are included."
    ],
    [
      "Endogeneity and simultaneity",
      "Endogeneity means a regressor is correlated with the regression disturbance, violating the exogeneity condition required for standard OLS interpretation. Reverse causality is one possible source.",
      "Investigate omitted variables, measurement error, simultaneity, and selection. Robust standard errors address some uncertainty calculations but do not repair biased coefficient estimates.",
      "Trading volume and volatility can influence each other within a period. A contemporaneous regression may not identify direction, even when its coefficient is precisely estimated."
    ],
    [
      "Instrumental variables",
      "An instrumental variable can isolate variation in an endogenous regressor when it is relevant and satisfies an exclusion restriction. These assumptions are substantive, not merely statistical.",
      "Assess first-stage relevance, weak-instrument diagnostics, and the plausibility that the instrument affects the outcome only through the endogenous variable. State the population and treatment effect identified.",
      "An instrument based on an external rule change may help identify a causal effect, but weak or invalid instruments can produce unstable estimates and misleading conventional confidence intervals."
    ],
    [
      "Heteroskedasticity and serial dependence",
      "Heteroskedasticity changes conditional error variance, while serial correlation links errors across observations. Both can invalidate conventional standard errors even when OLS coefficients remain useful.",
      "Use heteroskedasticity-robust errors for suitable cross-sectional settings and HAC estimators for appropriate time-series settings. Clustering should reflect the dependence structure and sampling design.",
      "Daily financial residuals often exhibit volatility clustering and dependence. Inference should reflect time ordering rather than treating every observation as an independent cross-sectional draw."
    ],
    [
      "Specification, diagnostics, and robustness",
      "Diagnostics evaluate whether a model captures relevant structure, but no single test proves that a specification is correct. Statistical significance is not a substitute for economic reasoning.",
      "Review residual patterns, functional form, leverage, influential observations, parameter stability, and alternative plausible specifications. Correct for multiple testing when many models or signals are explored.",
      "An empirical factor premium should be examined across subperiods, universes, and reasonable definitions. A result selected from hundreds of trials requires stronger evidence than a prespecified test."
    ],
    [
      "From empirical estimates to decisions",
      "Econometric estimates are inputs to decisions, not decisions themselves. Their usefulness depends on uncertainty, external validity, costs, and whether the relationship persists after implementation.",
      "Separate estimation, validation, and deployment samples. Translate coefficient uncertainty into forecast uncertainty and test whether conclusions survive alternative assumptions and realistic constraints.",
      "A statistically significant return predictor may be too weak to overcome spreads, market impact, borrow fees, and turnover. Economic significance should be evaluated net of those frictions."
    ]
  ],
  "check": [
    "Which condition is central to a valid instrumental-variable design?",
    [
      "The instrument must be strongly correlated with the outcome after all controls.",
      "The instrument must be relevant for the endogenous regressor and satisfy a defensible exclusion restriction.",
      "The instrument must be normally distributed.",
      "The second-stage residuals must have zero variance."
    ],
    1,
    "An instrument needs relevance and a credible exclusion restriction; statistical strength alone cannot establish validity."
  ],
  "code": [
    "Calculate the OLS slope and intercept for a simple regression with an intercept.",
    "def ols_line(x, y):\n    # Return (intercept, slope)\n    pass",
    "a, b = ols_line([1, 2, 3], [3, 5, 7])\nassert abs(a - 1.0) < 1e-12 and abs(b - 2.0) < 1e-12",
    "Use the centered covariance numerator divided by the centered sum of squares for x.",
    "def ols_line(x, y):\n    if len(x) != len(y) or len(x) < 2:\n        raise ValueError(\"x and y must have equal length of at least two\")\n    mx, my = sum(x) / len(x), sum(y) / len(y)\n    denominator = sum((v - mx) ** 2 for v in x)\n    if denominator == 0:\n        raise ValueError(\"x must vary\")\n    slope = sum((a - mx) * (b - my) for a, b in zip(x, y)) / denominator\n    return my - slope * mx, slope"
  ]
},
{
  "courseId": "time-series-analysis",
  "lessonId": "time-series-analysis-dynamic-models-and-forecasting",
  "title": "Dynamic Models, Stationarity, and Forecast Evaluation",
  "summary": "Build a rigorous workflow for dependent observations, ARMA-style models, diagnostics, and time-aware forecasting.",
  "objectives": [
    "Distinguish strict, weak, and difference stationarity in practical modeling.",
    "Interpret autoregressive and moving-average dynamics.",
    "Evaluate forecasts using rolling-origin validation and benchmark comparisons."
  ],
  "terms": [
    "stationarity",
    "autocorrelation",
    "partial autocorrelation",
    "AR process",
    "MA process",
    "ARIMA",
    "unit root",
    "rolling-origin evaluation"
  ],
  "sections": [
    [
      "Why time order changes statistical analysis",
      "Time-series observations are indexed and ordered, so the information available at one date differs from information available later. Random shuffling destroys temporal structure.",
      "Plot levels, differences, returns, and residuals before fitting a model. Check timestamps, frequency, missing intervals, market holidays, and whether observations represent closing or intraday values.",
      "A price series can trend because of compounding even when returns are stationary. Modeling price levels and return changes answers different questions and can produce very different diagnostics."
    ],
    [
      "Stationarity and its practical meaning",
      "Weak stationarity requires constant mean and variance over time and autocovariance depending only on lag. Many standard time-series results rely on some form of stability.",
      "Inspect rolling means and variances, autocorrelation patterns, and structural breaks. Statistical unit-root tests have limited power and should be interpreted alongside economic and graphical evidence.",
      "Financial returns are often treated as approximately stationary over short windows, while volatility may remain time-varying. The modeling assumption should be matched to the forecast horizon."
    ],
    [
      "Autocorrelation and partial autocorrelation",
      "The autocorrelation function measures linear association between observations separated by a lag. Partial autocorrelation measures the remaining lag relationship after controlling for intermediate lags.",
      "Use ACF and PACF as diagnostic summaries rather than automatic order-selection rules. Confidence bands are approximate and multiple lag inspection creates a selection problem.",
      "Return autocorrelation may be weak while squared returns show persistent dependence. This distinction motivates separate models for conditional mean and conditional variance."
    ],
    [
      "Autoregressive dynamics",
      "An autoregressive model expresses the current observation as a function of its own lagged values and an innovation. Stability depends on the roots of its characteristic polynomial.",
      "Estimate candidate orders on training data, inspect residual autocorrelation, and verify that fitted dynamics are stable. Avoid interpreting a fitted coefficient outside its model assumptions.",
      "An AR(1) model can describe short-term persistence in a spread or macroeconomic series. A coefficient near one implies slow mean reversion and substantial forecast uncertainty."
    ],
    [
      "Moving-average and ARMA models",
      "A moving-average model relates observations to current and lagged innovations, while ARMA combines autoregressive and moving-average components for stationary series.",
      "Compare a small set of defensible specifications using information criteria and residual diagnostics. Parameter estimates near non-invertible boundaries can signal weak identification or overfitting.",
      "ARMA models may capture linear dynamics in interest-rate changes or spreads, but their forecasts can fail after policy shifts or market structure changes."
    ],
    [
      "Differencing, trends, and ARIMA",
      "Differencing can remove stochastic trends, allowing autoregressive and moving-average dynamics to model changes rather than nonstationary levels. Over-differencing can introduce unnecessary noise.",
      "Decide whether a deterministic trend, seasonal pattern, or unit root is plausible. Use the smallest differencing order that yields an interpretable and adequately stable series.",
      "An ARIMA model for an exchange rate level is not interchangeable with an ARMA model for returns. Transformations determine both the statistical object and how forecasts must be reconstructed."
    ],
    [
      "Forecast construction and uncertainty",
      "A point forecast summarizes a conditional expectation or another chosen loss-optimal statistic. A prediction interval reflects both innovation uncertainty and parameter uncertainty to varying degrees.",
      "Generate forecasts recursively using only observations available at each origin. Compare against simple benchmarks such as a historical mean, random walk, or no-change forecast.",
      "For a trading application, evaluate directional accuracy only if direction is the decision target. For risk, tail calibration and interval coverage may matter more than average squared error."
    ],
    [
      "Rolling validation and model risk",
      "Time-aware validation preserves chronology by fitting on past data and evaluating on later observations. Repeated model selection can still overfit a sequence of validation periods.",
      "Use expanding or rolling windows, preserve a final untouched test period, and report performance by regime. Track the number of specifications considered during research.",
      "A model that performs well in one low-volatility period may fail during crises. Robust forecasting requires benchmark comparisons, parameter monitoring, and a clear retraining policy."
    ]
  ],
  "check": [
    "Why is random train-test splitting usually inappropriate for forecasting?",
    [
      "It always produces smaller training samples.",
      "It can allow future observations to inform models evaluated on earlier periods, violating the information timeline.",
      "It prevents calculation of standard errors.",
      "It guarantees that residuals are normally distributed."
    ],
    1,
    "Forecast evaluation must respect the time order so that each prediction uses only information available at its forecast origin."
  ],
  "code": [
    "Compute the lag-one sample autocorrelation using the overall sample mean and a common denominator convention.",
    "def lag1_autocorrelation(values):\n    # Return lag-one autocorrelation\n    pass",
    "assert abs(lag1_autocorrelation([1, 2, 3, 4]) - 0.25) < 1e-12",
    "Center all observations by the sample mean, then divide the lag-one cross-product sum by the total centered sum of squares.",
    "def lag1_autocorrelation(values):\n    if len(values) < 3:\n        raise ValueError(\"at least three observations are required\")\n    mean = sum(values) / len(values)\n    centered = [v - mean for v in values]\n    denominator = sum(v * v for v in centered)\n    if denominator == 0:\n        raise ValueError(\"series must vary\")\n    return sum(centered[i] * centered[i - 1] for i in range(1, len(centered))) / denominator"
  ]
},
{
  "courseId": "financial-time-series",
  "lessonId": "financial-time-series-volatility-and-market-dynamics",
  "title": "Financial Return Dynamics, Volatility, and Temporal Validation",
  "summary": "Study stylized facts of asset returns, volatility clustering, conditional variance models, and robust financial forecast evaluation.",
  "objectives": [
    "Explain heavy tails, volatility clustering, and leverage effects in returns.",
    "Construct and interpret simple conditional-volatility recursions.",
    "Design financial backtests that respect temporal dependence and changing regimes."
  ],
  "terms": [
    "stylized facts",
    "volatility clustering",
    "ARCH",
    "GARCH",
    "leverage effect",
    "realized volatility",
    "volatility forecast",
    "regime change"
  ],
  "sections": [
    [
      "Stylized facts of asset returns",
      "Financial returns often display weak linear autocorrelation, heavy tails, volatility clustering, and time-varying dependence. These patterns challenge simple independent and identically distributed Gaussian assumptions.",
      "Calculate simple and log returns only after validating price adjustments, timestamps, and corporate actions. Inspect empirical distributions and compare moments across distinct sample windows.",
      "A strategy calibrated to a quiet sample may underestimate losses when volatility rises. Descriptive stylized facts motivate conditional models but do not guarantee a particular parametric specification."
    ],
    [
      "Volatility clustering",
      "Large absolute returns tend to be followed by large absolute returns, while quiet periods often persist. This pattern appears as dependence in squared or absolute returns.",
      "Inspect autocorrelation in returns, squared returns, and absolute returns separately. Distinguish volatility persistence from directional predictability because they have different portfolio implications.",
      "Volatility clustering matters for margin, option valuation, position sizing, and risk limits even when the conditional expected return is close to zero."
    ],
    [
      "ARCH effects and conditional variance",
      "An ARCH model makes current conditional variance depend on past squared innovations. It captures volatility clustering through a transparent recursion.",
      "Estimate the conditional mean before interpreting residual variance dynamics. Check positivity and persistence restrictions, and compare fitted conditional volatility with realized patterns.",
      "A basic ARCH model can react strongly to recent shocks, but a short memory specification may require many lags to represent persistent financial volatility."
    ],
    [
      "GARCH persistence",
      "A GARCH model adds lagged conditional variance to the variance recursion, allowing shocks to influence volatility over multiple future periods.",
      "For a GARCH(1,1), inspect nonnegative parameters and the sum of ARCH and GARCH coefficients. A sum near one implies highly persistent conditional variance.",
      "Persistent volatility forecasts affect risk budgets and option hedges over multiple horizons. Long-run variance interpretations require stationarity conditions and careful treatment of estimated parameters."
    ],
    [
      "Asymmetry and leverage effects",
      "Some markets exhibit different volatility responses to positive and negative shocks. Leverage and asymmetric volatility models attempt to represent this directional response.",
      "Compare symmetric and asymmetric specifications using residual diagnostics and out-of-sample loss functions. Do not infer an economic leverage mechanism solely from a negative-shock coefficient.",
      "Equity volatility can rise more after negative returns than after positive returns of similar magnitude. This asymmetry is relevant to downside risk and option-implied skew."
    ],
    [
      "Realized volatility and high-frequency data",
      "Realized variance aggregates squared high-frequency returns to estimate variation over a day. Its quality depends on sampling frequency, market microstructure noise, and data cleaning.",
      "Document sampling intervals, overnight treatment, stale prices, and outlier filters. Higher frequency is not automatically better when bid-ask bounce and asynchronous trading contaminate returns.",
      "Realized volatility can support volatility forecasting and risk monitoring, but noisy estimates can destabilize model comparisons and falsely suggest rapid changes in risk."
    ],
    [
      "Volatility forecast evaluation",
      "Volatility forecasts are not directly observable, so evaluation uses proxies and loss functions with different statistical properties. QLIKE and squared-error losses emphasize different forecast errors.",
      "Use strictly out-of-sample forecasts and a consistent proxy for realized variance. Compare against simple benchmarks and report sensitivity to proxy construction and evaluation window.",
      "A model with lower average forecast loss may not improve a risk decision if it performs poorly in the extreme tail or produces unstable forecasts during stress."
    ],
    [
      "Regimes, risk control, and deployment",
      "Financial volatility is exposed to structural breaks, policy changes, liquidity shocks, and regime transitions. Historical persistence estimates can become unreliable after such changes.",
      "Monitor forecast errors, parameter drift, tail exceptions, and data quality. Establish escalation rules and fallback models rather than relying on automatic parameter updates without review.",
      "Use volatility forecasts as one input to exposure sizing, not as a guarantee of future risk. Include liquidity, gap risk, concentration, and model uncertainty in portfolio controls."
    ]
  ],
  "check": [
    "What does a high persistence estimate in a GARCH(1,1) model generally imply?",
    [
      "Conditional variance quickly returns to its long-run level after shocks.",
      "Volatility shocks decay slowly, subject to the model’s stationarity conditions.",
      "The conditional mean return must be positive.",
      "The model eliminates heavy tails from the innovation distribution."
    ],
    1,
    "A high sum of ARCH and GARCH coefficients implies slowly decaying volatility shocks; it does not determine the conditional mean or remove tail risk."
  ],
  "code": [
    "Generate a one-step GARCH(1,1) variance forecast from the previous squared innovation and previous variance.",
    "def garch_next_variance(omega, alpha, beta, shock, previous_variance):\n    # Return next conditional variance\n    pass",
    "assert abs(garch_next_variance(0.1, 0.2, 0.7, -0.5, 0.4) - 0.43) < 1e-12",
    "Apply omega + alpha times the squared shock + beta times the previous conditional variance. Validate nonnegative parameters and positive variance.",
    "def garch_next_variance(omega, alpha, beta, shock, previous_variance):\n    if omega < 0 or alpha < 0 or beta < 0 or previous_variance < 0:\n        raise ValueError(\"variance parameters and prior variance must be nonnegative\")\n    return omega + alpha * shock ** 2 + beta * previous_variance"
  ]
},
{
  "courseId": "statistical-computing",
  "lessonId": "statistical-computing-simulation-and-resampling",
  "title": "Simulation, Resampling, and Reproducible Statistical Computing",
  "summary": "Use simulation and resampling to quantify uncertainty, validate estimators, and build reproducible numerical experiments.",
  "objectives": [
    "Design Monte Carlo experiments with controlled random seeds and error analysis.",
    "Apply bootstrap and permutation procedures while respecting data structure.",
    "Diagnose simulation error, computational cost, and reproducibility risks."
  ],
  "terms": [
    "Monte Carlo estimator",
    "standard error",
    "law of large numbers",
    "bootstrap",
    "permutation test",
    "random seed",
    "variance reduction",
    "reproducibility"
  ],
  "sections": [
    [
      "Statistical computing as an experiment",
      "Statistical computing turns a mathematical procedure into an explicit computational experiment. The algorithm, random-number generator, inputs, and stopping rule all affect the result.",
      "State the target quantity, data-generating process, estimator, number of replications, and random seed. Separate simulation uncertainty from uncertainty in the real-world model.",
      "A Monte Carlo estimate of option value is conditional on the assumed price process and parameters. More simulation paths reduce numerical error but cannot repair a misspecified model."
    ],
    [
      "Random number generation",
      "Pseudo-random number generators produce deterministic sequences from an initial state while approximating desired statistical properties. Reproducibility requires recording generator and seed details.",
      "Use independent streams or carefully managed seeds for separate experiments. Avoid resetting the generator inside loops, which can create repeated sequences and invalidate simulation results.",
      "A risk simulation should be reproducible for audit and debugging, while independent runs should use distinct streams to assess Monte Carlo variability honestly."
    ],
    [
      "Monte Carlo estimation and error",
      "Monte Carlo integration estimates expectations using sample averages. Under suitable conditions, its standard error decreases at a rate proportional to the inverse square root of sample size.",
      "Report the estimate together with its Monte Carlo standard error and replication count. Doubling precision generally requires roughly four times as many independent draws.",
      "For a derivative price, a narrow simulation confidence interval describes numerical sampling error under the model; it does not include market-data or model-parameter uncertainty."
    ],
    [
      "Variance reduction",
      "Variance-reduction methods improve simulation precision without simply increasing the number of paths. Common techniques include antithetic variates, control variates, and stratification.",
      "Compare methods using variance of the estimator at equal computational budgets. A control variate is useful only when its expectation is known and its relationship with the target is effective.",
      "Antithetic paths can reduce noise in symmetric payoff settings, but benefits depend on payoff shape and correlation. Measure performance rather than assuming a technique always helps."
    ],
    [
      "Bootstrap uncertainty",
      "The bootstrap approximates an estimator’s sampling distribution by resampling observed data. Its validity depends on whether the resampling scheme reflects the data-generating dependence.",
      "Use ordinary resampling for suitable independent observations and block or stationary bootstrap methods for dependent time series. Recompute the full estimator in every resample.",
      "Bootstrapping daily returns independently can destroy volatility clustering. A block bootstrap may preserve short-run dependence, though block length selection introduces additional uncertainty."
    ],
    [
      "Permutation and randomization tests",
      "Permutation tests construct a reference distribution by rearranging labels or observations under a null exchangeability assumption. The rearrangement must reflect the design and null hypothesis.",
      "Specify exactly what is exchangeable and what remains fixed. For paired or clustered data, use restricted permutations rather than freely shuffling individual observations.",
      "A naive permutation test for time-series strategy returns can destroy serial dependence and overstate evidence. The test design must preserve the structure relevant under the null."
    ],
    [
      "Numerical diagnostics and convergence",
      "A simulation result should be checked for convergence, numerical stability, coding errors, and sensitivity to discretization or approximation choices.",
      "Run independent seeds, compare increasing sample sizes, inspect extreme draws, and test simplified cases with known analytical answers. Profile bottlenecks before optimizing code.",
      "A discretized stochastic process may converge slowly or exhibit bias. Comparing simulation estimates with closed-form benchmarks can reveal implementation errors that a large path count hides."
    ],
    [
      "Reproducible computational research",
      "Reproducibility requires more than a seed: code versions, dependencies, input data, transformations, and experiment configuration must also be recorded.",
      "Store parameters and results in structured outputs, write deterministic tests for core calculations, and distinguish exploratory runs from the final reported experiment.",
      "A research team should be able to regenerate a risk estimate and trace changes to data or code. Reproducibility supports model governance but does not prove the model is correct."
    ]
  ],
  "check": [
    "If Monte Carlo standard error is approximately proportional to 1 divided by the square root of path count, what happens when path count is quadrupled?",
    [
      "Standard error is approximately halved.",
      "Standard error is approximately quartered.",
      "Standard error doubles.",
      "Standard error is unchanged."
    ],
    0,
    "Because standard error scales as N to the power negative one-half, multiplying N by four divides standard error by two."
  ],
  "code": [
    "Estimate the Monte Carlo standard error of a sample mean.",
    "def monte_carlo_se(values):\n    # Return sample standard deviation divided by sqrt(n)\n    pass",
    "assert abs(monte_carlo_se([1, 2, 3, 4]) - (5 / 12) ** 0.5) < 1e-12",
    "Calculate the sample variance with denominator n−1, take its square root, and divide by the square root of sample size.",
    "import math\ndef monte_carlo_se(values):\n    if len(values) < 2:\n        raise ValueError(\"at least two values are required\")\n    mean = sum(values) / len(values)\n    variance = sum((v - mean) ** 2 for v in values) / (len(values) - 1)\n    return math.sqrt(variance / len(values))"
  ]
},
{
  "courseId": "machine-learning-trading",
  "lessonId": "machine-learning-trading-leakage-and-validation",
  "title": "Machine Learning for Finance: Leakage, Validation, and Economic Evaluation",
  "summary": "Design financial machine-learning experiments that respect information timing, nonstationarity, and implementation constraints.",
  "objectives": [
    "Identify look-ahead, target, and preprocessing leakage in financial features.",
    "Design chronological and purged validation schemes for dependent labels.",
    "Evaluate predictive models using calibrated statistical and economic metrics."
  ],
  "terms": [
    "feature leakage",
    "label leakage",
    "purged cross-validation",
    "embargo",
    "walk-forward validation",
    "concept drift",
    "calibration",
    "net strategy return"
  ],
  "sections": [
    [
      "Prediction targets and information sets",
      "A financial prediction target must be defined by an outcome horizon and an information set available at the decision time. Ambiguous timestamps can silently introduce future information.",
      "Write a timeline for feature observation, signal generation, order submission, and label realization. Include publication delays, market close conventions, and data vendor timestamps.",
      "A feature built from a revised macroeconomic series may contain values unavailable historically. Point-in-time data is essential when evaluating whether a strategy could have been traded."
    ],
    [
      "Feature engineering without leakage",
      "Feature transformations can leak information when they use full-sample statistics, future prices, or labels indirectly. Leakage often produces impressive validation scores that disappear live.",
      "Fit scaling, imputation, feature selection, and dimensionality reduction inside each training fold. Use lagged data and preserve the original timestamp of every feature.",
      "A rolling volatility feature must use returns observed before the forecast origin. Centered rolling windows or full-sample normalization can accidentally include future observations."
    ],
    [
      "Chronological validation",
      "Random cross-validation assumes a sampling structure that is usually unsuitable for forecasting. Chronological splits better represent deployment from past data into future periods.",
      "Use expanding or rolling training windows and evaluate on subsequent blocks. Keep a final holdout period untouched during model selection and hyperparameter tuning.",
      "A model can exploit regime-specific patterns when train and test samples are randomly mixed. Chronological evaluation exposes deterioration after market conditions change."
    ],
    [
      "Purging and embargo for overlapping labels",
      "Financial labels often overlap in time, so training observations can share outcome information with validation observations. Purging removes overlapping training labels around validation intervals.",
      "Define each observation’s label start and end times. Purge training samples whose label intervals intersect validation labels, and consider an embargo after validation windows.",
      "A multi-day forward-return label can overlap many adjacent observations. Without purging, a model may indirectly train on information contained in its validation outcomes."
    ],
    [
      "Class imbalance and probability calibration",
      "Financial events such as large drawdowns or default episodes may be rare. Accuracy can be misleading when a model predicts the majority class almost everywhere.",
      "Inspect precision, recall, confusion matrices, ROC and precision-recall curves, and probability calibration. Choose thresholds using costs and benefits rather than maximizing accuracy mechanically.",
      "A crash classifier with high accuracy may miss most crashes. Risk applications should emphasize missed-event costs, calibration, and the consequences of false alarms."
    ],
    [
      "Nonstationarity and concept drift",
      "The relationship between features and outcomes can change as participants, regulations, market structure, and macroeconomic regimes evolve. Historical validation cannot guarantee future stability.",
      "Monitor feature distributions, calibration, forecast errors, and performance by regime. Define retraining triggers and compare adaptive models with stable baseline approaches.",
      "A liquidity signal learned during normal markets may behave differently during market stress. Drift monitoring should trigger investigation, not automatic acceptance of a new model."
    ],
    [
      "Economic evaluation and trading frictions",
      "Predictive accuracy does not directly measure investment value. A useful signal must survive portfolio construction, execution, financing, turnover, and risk constraints.",
      "Translate predictions into a prespecified decision rule and backtest with realistic spreads, market impact, borrow costs, delays, and capacity limits. Avoid tuning the strategy on the final test sample.",
      "A small improvement in forecast loss can be economically irrelevant if it creates high turnover. Report gross and net performance alongside drawdowns and exposure concentration."
    ],
    [
      "Research governance and deployment",
      "A deployable financial model needs reproducible data lineage, model documentation, monitoring, fallback behavior, and clear responsibility for overrides.",
      "Version datasets, features, code, model parameters, and validation results. Preserve rejected experiments to understand multiple-testing exposure and reduce repeated false discoveries.",
      "A model should be suspended when data quality or drift checks fail. Human review and risk limits remain necessary because statistical performance does not guarantee safe operation."
    ]
  ],
  "check": [
    "What is the main purpose of purging overlapping labels in financial cross-validation?",
    [
      "To increase the number of training observations.",
      "To remove training observations whose label intervals overlap validation information.",
      "To force all classes to have equal frequency.",
      "To make features normally distributed."
    ],
    1,
    "Purging addresses information overlap between training and validation labels, which can otherwise make performance estimates optimistic."
  ],
  "code": [
    "Create a chronological split index for a sequence, reserving the final fraction as test data.",
    "def chronological_split(values, test_fraction):\n    # Return (train, test) as lists\n    pass",
    "train, test = chronological_split([1, 2, 3, 4, 5], 0.4)\nassert train == [1, 2, 3] and test == [4, 5]",
    "Compute the number of test observations using the ceiling of n times the fraction, then split from the end.",
    "import math\ndef chronological_split(values, test_fraction):\n    if not 0 < test_fraction < 1 or len(values) < 2:\n        raise ValueError(\"fraction must be between zero and one and data must contain at least two values\")\n    n_test = max(1, math.ceil(len(values) * test_fraction))\n    if n_test >= len(values):\n        raise ValueError(\"test fraction leaves no training observations\")\n    return list(values[:-n_test]), list(values[-n_test:])"
  ]
},
{
  "courseId": "deep-learning-finance",
  "lessonId": "deep-learning-finance-sequence-models-and-regularization",
  "title": "Deep Learning for Financial Data: Sequence Models and Generalization",
  "summary": "Understand neural-network architectures for financial sequences, regularization, temporal evaluation, and the limits of predictive claims.",
  "objectives": [
    "Explain feedforward, recurrent, and attention-based sequence architectures.",
    "Apply regularization and validation strategies to high-noise financial datasets.",
    "Assess whether model complexity produces robust incremental economic value."
  ],
  "terms": [
    "feedforward network",
    "backpropagation",
    "recurrent network",
    "attention",
    "overfitting",
    "dropout",
    "early stopping",
    "concept drift"
  ],
  "sections": [
    [
      "Why deep learning is difficult in finance",
      "Financial datasets often contain weak signals, nonstationarity, changing market structure, and limited independent crisis observations. Large models can fit noise more easily than durable relationships.",
      "Begin with a simple baseline and estimate the effective sample size after accounting for overlapping labels and serial dependence. Complexity should be justified by incremental out-of-sample evidence.",
      "A neural network that fits millions of intraday rows may still have few independent market regimes. Raw row count can exaggerate the amount of information available."
    ],
    [
      "Feedforward networks and representation",
      "A feedforward network transforms inputs through layers of affine maps and nonlinear activation functions. It can represent nonlinear interactions but requires careful scaling and regularization.",
      "Standardize features using training data only, monitor gradient behavior, and compare against linear and tree-based baselines. Keep the target horizon and loss function aligned with the decision.",
      "A network can model nonlinear interactions among valuation, momentum, and volatility features, but an apparent fit may reflect unstable relationships or feature leakage."
    ],
    [
      "Training and backpropagation",
      "Training adjusts parameters to reduce a chosen loss using gradients computed through the network. Optimization behavior depends on initialization, learning rate, batch construction, and data scaling.",
      "Track training and validation curves, use reproducible seeds, and inspect gradient or loss instability. Early stopping should rely on a validation design that respects chronology.",
      "A decreasing training loss with worsening validation loss is evidence of overfitting. More epochs or wider layers may improve memorization without improving future predictions."
    ],
    [
      "Sequence models and temporal structure",
      "Recurrent networks and related sequence architectures represent ordered inputs, allowing hidden states to summarize prior observations. Their ability to learn dependencies does not remove data leakage risks.",
      "Construct sequences using only observations available at each forecast time. Split data chronologically before generating overlapping windows to avoid contamination across boundaries.",
      "A sequence model for volatility may use recent returns and volume, but the window must end before the forecast interval begins and must respect market-session boundaries."
    ],
    [
      "Attention and transformer-style models",
      "Attention mechanisms weight relationships among sequence elements and can represent long-range interactions. Their flexibility comes with substantial data, compute, and tuning demands.",
      "Control sequence length, positional information, parameter count, and validation frequency. Compare attention models with simpler temporal baselines using the same information set.",
      "Attention weights are not automatically causal explanations. A model may attend to patterns that are unstable, leaked, or merely correlated with a hidden regime."
    ],
    [
      "Regularization and model selection",
      "Regularization constrains model complexity through penalties, dropout, early stopping, or architectural choices. Hyperparameter search itself creates selection bias when validation data is reused repeatedly.",
      "Use nested or carefully separated validation for tuning and final evaluation. Record all tried configurations and prefer simpler models when performance differences are uncertain.",
      "A deep network with marginally better validation loss may be less attractive than a compact model with stable performance and lower operational complexity."
    ],
    [
      "Evaluation under financial uncertainty",
      "Financial model evaluation should combine predictive metrics, calibration, stability by regime, and economic outcomes after realistic costs. A single aggregate score hides important failure modes.",
      "Report performance across multiple chronological folds and stress periods. Use uncertainty intervals or repeated periods to avoid overinterpreting small differences in noisy data.",
      "A neural model can rank assets well but produce poorly calibrated probabilities. Portfolio construction needs reliable ranking, calibration, and exposure controls for its intended use."
    ],
    [
      "Deployment, monitoring, and responsible claims",
      "Production systems introduce latency, missing data, changing feature distributions, dependency failures, and model drift. Operational reliability is part of model validity.",
      "Monitor input schemas, prediction distributions, latency, drift, and realized outcomes. Define fallback rules, retraining criteria, and rollback procedures before deployment.",
      "Do not describe a complex model as discovering market laws from a backtest. Claims should match evidence, disclose uncertainty, and distinguish research performance from live results."
    ]
  ],
  "check": [
    "Why should deep learning models be compared with simpler baselines in financial research?",
    [
      "Because neural networks cannot represent nonlinear relationships.",
      "Because simple baselines reveal whether added complexity produces robust incremental value beyond noise and tuning.",
      "Because baselines guarantee the final model is profitable.",
      "Because financial data are always independent and identically distributed."
    ],
    1,
    "Simple baselines provide an essential reference for determining whether model complexity adds stable, out-of-sample value."
  ],
  "code": [
    "Implement a numerically stable sigmoid activation for a scalar input.",
    "def sigmoid(x):\n    # Return 1 / (1 + exp(-x)) without overflow\n    pass",
    "assert abs(sigmoid(0) - 0.5) < 1e-12\nassert abs(sigmoid(1000) - 1.0) < 1e-12\nassert abs(sigmoid(-1000) - 0.0) < 1e-12",
    "For nonnegative x, use exp(-x). For negative x, rewrite the expression using exp(x) to avoid overflow.",
    "import math\ndef sigmoid(x):\n    if x >= 0:\n        z = math.exp(-x)\n        return 1.0 / (1.0 + z)\n    z = math.exp(x)\n    return z / (1.0 + z)"
  ]
}
]
export const phase16DepthExpansionStage1G = Object.fromEntries(content.map(item => [item.courseId, deepDive(item)]));
