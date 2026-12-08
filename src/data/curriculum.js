import { phase5Courses } from './courses/registry.js';
import { phase16DepthExpansions } from './courses/phase16-depth-expansion.js';
import { phase16DepthExpansionStage1B } from './courses/phase16-depth-expansion-stage1b.js';
import { phase16DepthExpansionStage1C } from './courses/phase16-depth-expansion-stage1c.js';
import { phase16DepthExpansionStage1D } from './courses/phase16-depth-expansion-stage1d.js';
import { phase16DepthExpansionStage1E } from './courses/phase16-depth-expansion-stage1e.js';
import { phase16DepthExpansionStage1F } from './courses/phase16-depth-expansion-stage1f.js';
import { phase16DepthExpansionStage1G } from './courses/phase16-depth-expansion-stage1g.js';
import { phase16DepthExpansionStage1H } from './courses/phase16-depth-expansion-stage1h.js';
import { phase16DepthExpansionStage1I } from './courses/phase16-depth-expansion-stage1i.js';
import { phase16DepthExpansionStage1J } from './courses/phase16-depth-expansion-stage1j.js';
import { phase16DepthExpansionStage1K } from './courses/phase16-depth-expansion-stage1k.js';
import { phase16DepthExpansionStage1L } from './courses/phase16-depth-expansion-stage1l.js';
import { phase17DepthExpansionStageA } from './courses/phase17-depth-expansion-stage-a.js';
import { phase17DepthExpansionStageB } from './courses/phase17-depth-expansion-stage-b.js';
import { phase17DepthExpansionStageC } from './courses/phase17-depth-expansion-stage-c.js';
import { phase17DepthExpansionStageD } from './courses/phase17-depth-expansion-stage-d.js';

const allPhase16DepthExpansions = [phase16DepthExpansions, phase16DepthExpansionStage1B, phase16DepthExpansionStage1C, phase16DepthExpansionStage1D, phase16DepthExpansionStage1E, phase16DepthExpansionStage1F, phase16DepthExpansionStage1G, phase16DepthExpansionStage1H, phase16DepthExpansionStage1I, phase16DepthExpansionStage1J, phase16DepthExpansionStage1K, phase16DepthExpansionStage1L, phase17DepthExpansionStageA, phase17DepthExpansionStageB, phase17DepthExpansionStageC, phase17DepthExpansionStageD].reduce((merged, batch) => {
  for (const [courseId, module] of Object.entries(batch)) {
    const previous = merged[courseId];
    merged[courseId] = previous ? {
      minutes: previous.minutes + module.minutes,
      outcomes: [...previous.outcomes, ...module.outcomes],
      lessons: [...previous.lessons, ...module.lessons]
    } : module;
  }
  return merged;
}, {});

const catalog = [
  {
    id: 'mathematics', code: 'PATH A', title: 'Mathematics for Quantitative Finance', shortTitle: 'Mathematics', icon: '∑', color: 'violet', level: 'Foundation → Advanced', description: 'Build the mathematical language behind pricing, optimization, risk, and quantitative models.', skills: ['Calculus', 'Linear algebra', 'Differential equations', 'Optimization'],
    courses: [
      ['mathematical-foundations','Mathematical Foundations','Functions, equations, notation, exponentials, logarithms, and the mathematical tools used throughout finance.','Beginner'],
      ['calculus-one-two','Calculus I and II','Limits, derivatives, integrals, sequences, series, and applications to rates of change and accumulation.','Beginner'],
      ['multivariable-calculus','Multivariable Calculus','Partial derivatives, gradients, multiple integrals, and constrained optimization.','Intermediate'],
      ['linear-algebra','Linear Algebra','Vectors, matrices, systems of equations, eigenvalues, and quadratic forms.','Beginner'],
      ['ordinary-differential-equations','Ordinary Differential Equations','First- and higher-order ODEs, systems, stability, and financial applications.','Intermediate'],
      ['partial-differential-equations','Partial Differential Equations','Diffusion equations, boundary conditions, and the connection to derivative pricing.','Advanced'],
      ['numerical-analysis','Numerical Analysis','Error, convergence, root finding, interpolation, and numerical integration.','Intermediate'],
      ['mathematical-optimization','Mathematical Optimization','Objective functions, constraints, convexity, and numerical optimization methods.','Intermediate'],
      ['real-analysis','Real Analysis','Rigorous foundations of limits, continuity, differentiation, integration, and convergence.','Expert'],
      ['convex-optimization','Convex Optimization','Convex sets and functions, duality, KKT conditions, and portfolio optimization.','Advanced']
    ]
  },
  {
    id: 'probability', code: 'PATH B', title: 'Probability and Statistics', shortTitle: 'Probability & Statistics', icon: 'σ', color: 'blue', level: 'Foundation → Advanced', description: 'Learn to reason about uncertainty, estimate relationships, and analyze noisy financial data.', skills: ['Probability', 'Inference', 'Regression', 'Time series'],
    courses: [
      ['probability-introduction','Introduction to Probability','Sample spaces, events, probability axioms, counting, and core rules of probability.','Beginner'],
      ['probability-distributions','Probability Distributions','Discrete and continuous distributions, probability mass and density functions, and distribution functions.','Beginner'],
      ['random-variables','Random Variables','Transformations, moments, variance, covariance, and joint behavior of random variables.','Beginner'],
      ['joint-distributions','Joint Probability Distributions','Joint, marginal, and conditional distributions; independence and dependence.','Intermediate'],
      ['mathematical-expectation','Mathematical Expectation','Linearity, conditional expectation, variance decomposition, and portfolio interpretation.','Intermediate'],
      ['conditional-probability','Conditional Probability','Bayes’ theorem, conditional independence, and updating beliefs with evidence.','Intermediate'],
      ['statistical-inference','Statistical Inference','Sampling distributions, estimators, bias, consistency, and confidence intervals.','Intermediate'],
      ['hypothesis-testing','Hypothesis Testing','Null hypotheses, test statistics, p-values, power, and multiple testing cautions.','Intermediate'],
      ['regression-analysis','Regression Analysis','Simple and multiple regression, assumptions, diagnostics, and interpretation.','Intermediate'],
      ['bayesian-statistics','Bayesian Statistics','Priors, likelihoods, posteriors, conjugacy, and Bayesian decision-making.','Advanced'],
      ['multivariate-statistics','Multivariate Statistics','Multivariate distributions, covariance structures, PCA, and dimension reduction.','Advanced'],
      ['time-series-analysis','Time Series Analysis','Stationarity, autocorrelation, ARIMA, volatility models, and forecast evaluation.','Advanced']
    ]
  },
  {
    id: 'programming', code: 'PATH C', title: 'Programming for Quants', shortTitle: 'Programming', icon: '{ }', color: 'cyan', level: 'Foundation → Advanced', description: 'Develop reliable computational skills for research, data analysis, modeling, and production systems.', skills: ['Python', 'Numerical computing', 'Data engineering', 'Software design'],
    courses: [
      ['python-fundamentals','Python Fundamentals','Variables, data types, control flow, functions, collections, and writing readable Python.','Beginner'],
      ['python-data-analysis','Python for Data Analysis','Load, clean, transform, summarize, and visualize tabular financial data.','Beginner'],
      ['numpy','NumPy','Vectorized operations, arrays, broadcasting, linear algebra, and random number generation.','Beginner'],
      ['pandas','Pandas','Series, DataFrames, indexing, joins, time series, and missing-data workflows.','Beginner'],
      ['matplotlib-seaborn','Matplotlib and Seaborn','Create reproducible charts for distributions, returns, relationships, and model diagnostics.','Beginner'],
      ['scipy','SciPy','Scientific computing, optimization, probability distributions, and numerical routines.','Intermediate'],
      ['statistical-computing','Statistical Computing','Simulation, resampling, numerical estimation, and reproducible computational experiments.','Intermediate'],
      ['object-oriented-python','Object-Oriented Programming','Classes, composition, interfaces, testing, and maintainable quantitative code.','Intermediate'],
      ['sql-financial-data','SQL for Financial Data','Query relational datasets, aggregate transactions, and prepare data for analysis.','Beginner'],
      ['algorithms-data-structures','Algorithms and Data Structures','Complexity, arrays, hash maps, trees, heaps, and algorithmic problem solving.','Intermediate'],
      ['cpp-quant-finance','C++ for Quantitative Finance','C++ fundamentals, performance, memory, templates, and numerical applications.','Advanced'],
      ['git-software-development','Git and Software Development','Version control, branching, code review, testing, and collaborative workflows.','Beginner']
    ]
  },
  {
    id: 'markets', code: 'PATH D', title: 'Financial Markets and Instruments', shortTitle: 'Financial Markets', icon: '⌁', color: 'amber', level: 'Foundation → Intermediate', description: 'Understand how financial instruments work, how they are traded, and how they generate cash flows.', skills: ['Equities', 'Fixed income', 'Derivatives', 'Portfolio basics'],
    courses: [
      ['financial-markets-introduction','Introduction to Financial Markets','Market participants, exchanges, dealers, trading venues, and the role of financial intermediaries.','Beginner'],
      ['equity-markets','Equity Markets','Stocks, indices, dividends, corporate actions, order types, and equity-market conventions.','Beginner'],
      ['bonds-fixed-income','Bonds and Fixed Income','Bond cash flows, prices, yields, duration, convexity, and yield curves.','Beginner'],
      ['foreign-exchange','Foreign Exchange Markets','Currency pairs, spot and forward FX, exchange-rate quotations, and carry.','Beginner'],
      ['futures-forwards','Futures and Forwards','Forward contracts, futures margining, settlement, basis, and hedging.','Intermediate'],
      ['options','Options','Calls, puts, payoff diagrams, moneyness, exercise, and option-market terminology.','Intermediate'],
      ['swaps','Swaps','Interest rate and currency swaps, cash-flow exchanges, and valuation intuition.','Intermediate'],
      ['interest-rate-products','Interest Rate Products','Money-market instruments, swaps, caps, floors, and bond-market conventions.','Advanced'],
      ['portfolio-management','Portfolio Management','Investment objectives, diversification, rebalancing, and performance measurement.','Intermediate'],
      ['financial-economics','Financial Economics','Risk preferences, utility, market efficiency, equilibrium, and asset-pricing intuition.','Intermediate']
    ]
  },
  {
    id: 'quant-finance', code: 'PATH E', title: 'Quantitative Finance', shortTitle: 'Quantitative Finance', icon: '⌗', color: 'green', level: 'Foundation → Expert', description: 'Connect probability, mathematics, and computing to pricing, portfolio construction, and financial risk.', skills: ['Asset pricing', 'Stochastic models', 'Derivatives', 'Risk measurement'],
    courses: [
      ['quant-finance-introduction','Introduction to Quantitative Finance','The role of models, returns, risk, discounting, no-arbitrage, and quantitative workflows.','Beginner'],
      ['time-value-money','Time Value of Money','Compounding, discounting, annuities, term structures, and present-value calculations.','Beginner'],
      ['portfolio-theory','Portfolio Theory','Expected return, variance, covariance, diversification, and efficient portfolios.','Intermediate'],
      ['markowitz-optimization','Markowitz Optimization','Mean-variance optimization, efficient frontiers, constraints, and estimation risk.','Intermediate'],
      ['capm','Capital Asset Pricing Model','Systematic risk, beta, the security market line, and empirical limitations.','Intermediate'],
      ['arbitrage-pricing-theory','Arbitrage Pricing Theory','Factor models, no-arbitrage restrictions, and multifactor expected returns.','Advanced'],
      ['stochastic-processes','Stochastic Processes','Filtrations, Markov processes, martingales, and continuous-time model foundations.','Advanced'],
      ['brownian-motion','Brownian Motion','Wiener processes, increments, scaling, and simulation.','Advanced'],
      ['geometric-brownian-motion','Geometric Brownian Motion','Lognormal price dynamics, drift, volatility, and Monte Carlo simulation.','Advanced'],
      ['stochastic-calculus','Stochastic Calculus','Quadratic variation, stochastic integrals, and Itô calculus.','Expert'],
      ['ito-lemma','Itô’s Lemma','Apply Itô’s formula to functions of stochastic processes and derive pricing equations.','Expert'],
      ['black-scholes','Black–Scholes Model','Risk-neutral valuation, replication, assumptions, Greeks, and model limitations.','Advanced'],
      ['binomial-option-pricing','Binomial Option Pricing','Replicating portfolios, risk-neutral probabilities, and backward induction.','Intermediate'],
      ['monte-carlo-finance','Monte Carlo Simulation','Risk-neutral simulation, variance reduction, confidence intervals, and convergence.','Intermediate'],
      ['numerical-methods-finance','Numerical Methods in Finance','Finite differences, trees, quadrature, and numerical stability.','Advanced'],
      ['interest-rate-modeling','Interest Rate Modeling','Short-rate, forward-rate, and term-structure models.','Expert'],
      ['credit-risk-modeling','Credit Risk Modeling','Default probabilities, recovery, exposure, and credit portfolio loss.','Advanced'],
      ['value-at-risk','Value at Risk','Parametric, historical, and simulation-based VaR with interpretation and limitations.','Intermediate'],
      ['expected-shortfall','Expected Shortfall','Tail conditional loss, estimation, coherence, and stress-period behavior.','Advanced'],
      ['financial-risk-management','Financial Risk Management','Risk governance, measurement, aggregation, limits, and model validation.','Intermediate']
    ]
  },
  {
    id: 'research-trading', code: 'PATH F', title: 'Quantitative Research and Algorithmic Trading', shortTitle: 'Research & Trading', icon: '⌁', color: 'rose', level: 'Intermediate → Expert', description: 'Turn financial data and testable hypotheses into robust, risk-aware systematic strategies.', skills: ['Research design', 'Backtesting', 'Market microstructure', 'Machine learning'],
    courses: [
      ['financial-data-analysis','Financial Data Analysis','Explore price data, compute returns, inspect missing observations, and avoid common data traps.','Beginner'],
      ['financial-time-series','Financial Time Series','Return dynamics, autocorrelation, volatility clustering, and temporal validation.','Intermediate'],
      ['statistical-arbitrage','Statistical Arbitrage','Research frameworks for relative-value signals, convergence, and execution-aware testing.','Advanced'],
      ['mean-reversion','Mean Reversion Strategies','Stationarity, spread construction, signal design, and mean-reversion risk.','Intermediate'],
      ['momentum-strategies','Momentum Strategies','Cross-sectional and time-series momentum, lookback windows, and portfolio construction.','Intermediate'],
      ['factor-models','Factor Models','Define, estimate, and evaluate common risk and return factors.','Advanced'],
      ['pairs-trading','Pairs Trading','Cointegration, spread models, entry and exit logic, and robust backtests.','Advanced'],
      ['research-portfolio-optimization','Portfolio Optimization for Research','Translate alpha forecasts and risk estimates into constrained portfolios.','Advanced'],
      ['algorithmic-trading','Algorithmic Trading','Order lifecycle, execution logic, market connectivity, and trading-system design.','Advanced'],
      ['backtesting-strategies','Backtesting Strategies','Event-driven and vectorized backtests, look-ahead bias, and survivorship bias.','Intermediate'],
      ['transaction-costs','Transaction Costs and Slippage','Spread, market impact, commissions, capacity, and realistic implementation shortfall.','Intermediate'],
      ['market-microstructure','Market Microstructure','Order books, liquidity, price discovery, adverse selection, and execution.','Advanced'],
      ['machine-learning-trading','Machine Learning for Trading','Feature design, leakage control, validation, regularization, and model evaluation.','Advanced'],
      ['deep-learning-finance','Deep Learning in Finance','Neural networks, sequence models, regularization, and limits of predictive claims.','Expert'],
      ['risk-adjusted-performance','Risk-Adjusted Performance Evaluation','Sharpe, Sortino, drawdown, turnover, capacity, and statistical significance.','Intermediate']
    ]
  },
  {
    id: 'risk', code: 'PATH G', title: 'Quantitative Risk Management', shortTitle: 'Risk Management', icon: '◇', color: 'orange', level: 'Foundation → Advanced', description: 'Measure, explain, and manage financial risks using quantitative models and sound governance.', skills: ['Market risk', 'Credit risk', 'Stress testing', 'Risk governance'],
    courses: [
      ['market-risk-foundations','Market Risk Foundations','Risk factors, P&L, sensitivity measures, VaR, expected shortfall, and model limitations.','Beginner'],
      ['credit-risk','Credit Risk','Probability of default, loss given default, exposure at default, and expected loss.','Intermediate'],
      ['liquidity-risk','Liquidity Risk','Funding and market liquidity, liquidity horizons, and liquidation costs.','Intermediate'],
      ['operational-risk','Operational Risk','Operational loss events, controls, scenario analysis, and risk indicators.','Beginner'],
      ['risk-var','Value at Risk','VaR definitions, estimation methods, backtesting, and interpretation.','Intermediate'],
      ['risk-expected-shortfall','Expected Shortfall','Tail risk measurement, estimation, and use in portfolio risk management.','Advanced'],
      ['stress-testing','Stress Testing','Historical and hypothetical scenarios, sensitivity analysis, and reverse stress tests.','Intermediate'],
      ['scenario-analysis','Scenario Analysis','Translate macroeconomic and market narratives into coherent risk-factor shocks.','Intermediate'],
      ['credit-scoring','Credit Scoring','Logistic regression, score calibration, classification metrics, and model monitoring.','Intermediate'],
      ['counterparty-risk','Counterparty Risk','Potential future exposure, wrong-way risk, netting, and collateral.','Advanced'],
      ['financial-risk-modeling','Financial Risk Modeling','Model governance, validation, data quality, uncertainty, and risk aggregation.','Advanced']
    ]
  }
];

const launchLessons = {
  'mathematical-foundations': {
    minutes: 45, prerequisites: 'Comfort with basic arithmetic and algebra.',
    outcomes: ['Read mathematical notation used in finance.', 'Work with exponential and logarithmic functions.', 'Translate a financial statement into a mathematical expression.'],
    lessons: [
      { id:'functions-notation', chapter:'Mathematical language', title:'Functions, variables, and notation', minutes:12, summary:'Read functions as input-output rules and understand notation used in quantitative models.', sections:[
        {heading:'A function is a rule', body:['A function assigns exactly one output to each permitted input. In quantitative finance, a model is often written as a function because an output—such as a bond price or option value—depends on inputs such as rates, time, and volatility.','For example, P(y) can represent the price of a bond as a function of its yield y. The notation tells us that changing y may change P.'], formula:'P: y ↦ P(y)', note:'The domain is the set of permitted inputs. The range is the set of outputs the function can produce.'},
        {heading:'Independent and dependent variables', body:['An independent variable is an input we choose or observe. A dependent variable is the output determined by the model. This distinction matters when interpreting sensitivities.','If V = V(S, σ, r, T), then V is the dependent variable, while S (underlying price), σ (volatility), r (interest rate), and T (time to maturity) are model inputs.'], formula:'V = f(S, σ, r, T)'},
        {heading:'Worked example', body:['Suppose a simplified fee model is C(q) = 2 + 0.01q, where q is the number of units processed and C is the fee in currency units. At q = 500, C(500) = 2 + 0.01(500) = 7.','The model is only meaningful over a domain where the business rule applies. A formula alone does not tell us whether negative q is possible; assumptions define the domain.'], formula:'C(500) = 7'}
      ]},
      { id:'exponents-logs', chapter:'Mathematical language', title:'Exponents and logarithms', minutes:16, summary:'Understand exponential growth, continuous compounding, and log returns.', sections:[
        {heading:'Exponential growth', body:['An exponential function has the variable in the exponent. It is useful for processes where growth is proportional to the current amount.','With continuously compounded growth at rate r for time t, an amount A₀ becomes A(t) = A₀e^(rt). The rate r is expressed per unit of the same time scale used for t.'], formula:'A(t) = A₀ e^(rt)', note:'This is a model assumption. Real prices do not grow at a constant deterministic rate.'},
        {heading:'Logarithms reverse exponentials', body:['The natural logarithm ln(x) is the inverse of e^x for x > 0. It turns products into sums: ln(ab) = ln(a) + ln(b).','For positive asset prices, the continuously compounded return from P₀ to P₁ is ln(P₁/P₀). Log returns add across consecutive periods, which is convenient for modeling.'], formula:'r_log = ln(P₁ / P₀)'},
        {heading:'Worked example', body:['A price rises from 100 to 105. The simple return is 105/100 − 1 = 5%. The log return is ln(1.05) ≈ 0.04879, or 4.879%.','For small returns, simple and log returns are close. They are not identical, especially for large moves.'], formula:'Simple: 5.00%   |   Log: 4.879%'}
      ]},
      { id:'summation-rates', chapter:'Mathematical language', title:'Summation and rates of change', minutes:17, summary:'Use sigma notation and interpret a derivative as a local rate of change.', sections:[
        {heading:'Summation notation', body:['The capital Greek letter sigma, Σ, means add a sequence of terms. If daily returns are r₁, …, rₙ, then Σ rᵢ adds them. The limits show where the index begins and ends.','Be careful: adding simple returns is generally not the same as compounding them. Multi-period simple return is found by multiplying gross returns and subtracting one.'], formula:'Σᵢ₌₁ⁿ rᵢ = r₁ + r₂ + … + rₙ', note:'For simple returns, cumulative return is Π(1 + rᵢ) − 1.'},
        {heading:'A derivative measures local sensitivity', body:['The derivative of f(x) describes how quickly f changes for a very small change in x. Geometrically, it is the slope of the tangent line.','In finance, ∂V/∂S is the sensitivity of a derivative value V to the underlying price S, holding other model inputs fixed. For an option, this sensitivity is commonly called delta.'], formula:'f′(x) = limₕ→₀ [f(x+h) − f(x)] / h'},
        {heading:'Worked example', body:['Let f(x) = x². Its derivative is f′(x) = 2x. At x = 3, the local slope is 6.','A derivative is a local approximation, not a guarantee that a large finite change follows the same slope. For larger changes, curvature may matter.'], formula:'f′(3) = 6'}
      ]}
    ]
  },
  'probability-introduction': {
    minutes:50, prerequisites:'Basic algebra; no prior probability course required.', outcomes:['Define sample spaces and events.','Apply addition and multiplication rules.','Distinguish mutually exclusive events from independent events.'],
    lessons:[
      {id:'sample-spaces',chapter:'Probability foundations',title:'Experiments, outcomes, and events',minutes:14,summary:'Describe random experiments with sample spaces and events.',sections:[
        {heading:'Model uncertainty with a sample space',body:['A random experiment has an outcome that is uncertain before the experiment is observed. The sample space Ω is the set of all possible outcomes.','An event is a subset of Ω. For a single coin toss, Ω = {H, T}; the event “heads” is {H}. In finance, an event might be that a daily return is below −2%.'],formula:'Event A ⊆ Ω'},
        {heading:'Probability rules',body:['A probability measure assigns each event a number between 0 and 1. The probability of the entire sample space is 1, and the probability of the empty event is 0.','For disjoint events A and B, P(A ∪ B) = P(A) + P(B). If events overlap, subtract the probability of the intersection.'],formula:'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)'},
        {heading:'Worked example',body:['Suppose 10% of trading days have a positive return and 8% have a return above a chosen high threshold. If every high-return day is positive, the high-return event is contained in the positive-return event.','The probability of either event is therefore 10%, not 18%, because the events overlap completely for the smaller event.']}
      ]},
      {id:'conditional-probability',chapter:'Probability foundations',title:'Conditional probability and independence',minutes:18,summary:'Update probabilities when information is available and identify independence correctly.',sections:[
        {heading:'Conditioning on information',body:['Conditional probability asks how likely A is when we know B occurred. We restrict attention to outcomes in B and renormalize their probabilities.','This requires P(B) > 0. Conditional probabilities are central to Bayesian updating, credit analysis, and filtering information through time.'],formula:'P(A | B) = P(A ∩ B) / P(B)'},
        {heading:'Independence is a specific condition',body:['Events A and B are independent when learning that B occurred does not change the probability of A. Formally, P(A ∩ B) = P(A)P(B).','Mutually exclusive events with positive probabilities are not independent: if one occurs, the other cannot. This distinction is a frequent source of errors.'],formula:'A ⟂ B  ⇔  P(A ∩ B) = P(A)P(B)'},
        {heading:'Worked example',body:['Suppose P(A) = 0.4, P(B) = 0.5, and P(A ∩ B) = 0.2. Then P(A | B) = 0.2/0.5 = 0.4.','Since P(A | B) = P(A), the events are independent in this example.']}
      ]},
      {id:'bayes-rule',chapter:'Probability foundations',title:'Bayes’ rule',minutes:18,summary:'Reverse conditional probabilities and interpret base rates.',sections:[
        {heading:'Reverse the conditioning',body:['P(A | B) and P(B | A) are generally different. Bayes’ rule connects them using the prior probability of A and the probability of observing B under A.','In credit risk, for example, Bayes’ rule can update a prior probability of default after new borrower information is observed.'],formula:'P(A | B) = P(B | A)P(A) / P(B)'},
        {heading:'A numerical illustration',body:['Suppose 2% of borrowers default. A warning signal appears for 80% of eventual defaulters and for 10% of non-defaulters.','The probability of default given a warning is not 80%. The base rate matters: P(default | warning) = (0.80 × 0.02) / [(0.80 × 0.02) + (0.10 × 0.98)] ≈ 14.1%.'],formula:'Posterior ≈ 0.016 / 0.114 = 14.1%',note:'The likelihood of a signal among defaulters is not the same as the probability of default among borrowers with the signal.'},
        {heading:'When Bayes is useful',body:['Bayesian updating provides a disciplined way to combine prior beliefs with data. The prior, likelihood, and data-generating assumptions all matter.','A posterior probability is conditional on the model and information used; it should not be presented as certainty.']}
      ]}
    ]
  },
  'python-fundamentals': {
    minutes:55, prerequisites:'No programming experience required.', outcomes:['Use Python values and variables.','Work with lists and dictionaries.','Write small functions with clear inputs and outputs.'],
    lessons:[
      {id:'python-values',chapter:'Python essentials',title:'Values, variables, and expressions',minutes:16,summary:'Store numbers and text, use expressions, and understand assignment.',sections:[
        {heading:'Python evaluates expressions',body:['Python has numeric types such as int and float, text values called strings, and Boolean values True and False. An expression combines values and operators to produce a result.','The assignment operator = binds a name to a value. It is not the same as mathematical equality; use == to compare two values.'],code:'initial_price = 100.0\nfinal_price = 103.5\nsimple_return = final_price / initial_price - 1\nprint(simple_return)'},
        {heading:'Names make analysis readable',body:['Use descriptive variable names such as daily_return or bond_price rather than short names with unclear meaning. Python is case-sensitive.','Parentheses can make order of operations explicit. A percentage is often stored as a decimal: 0.05 represents 5%.'],code:'annual_rate = 0.06\nmonthly_rate = annual_rate / 12\nprint(monthly_rate)'},
        {heading:'Worked example',body:['If a security moves from 250 to 260, the simple return is 260 / 250 − 1 = 0.04. As a percentage, that is 4%.','The calculation assumes both prices are comparable and does not adjust for dividends, fees, or corporate actions.'],formula:'return = (P₁ / P₀) − 1'}
      ]},
      {id:'python-collections',chapter:'Python essentials',title:'Lists, dictionaries, and iteration',minutes:19,summary:'Store sequences and labeled observations, then process them with loops.',sections:[
        {heading:'Lists preserve order',body:['A list stores an ordered collection. Indexing starts at zero, so prices[0] is the first value. Lists are useful for small sequences and for introducing iteration.','A for loop visits each element. The loop variable takes the next value on each pass.'],code:'prices = [100, 101.5, 99.8]\nfor price in prices:\n    print(price)'},
        {heading:'Dictionaries associate keys with values',body:['A dictionary stores key-value pairs. It is useful when observations have labels, such as instrument symbols mapped to prices.','Use a key to retrieve its value. Attempting to access a missing key raises an error unless you use a safe method such as get.'],code:'quotes = {"ABC": 102.5, "XYZ": 48.2}\nprint(quotes["ABC"])'},
        {heading:'A loop can calculate a total',body:['A running total is a common pattern. Initialize a variable before the loop, then update it for each observation.','For large numerical datasets, libraries such as NumPy and pandas are usually more efficient and expressive than hand-written Python loops.'],code:'returns = [0.02, -0.01, 0.015]\ntotal = 0.0\nfor r in returns:\n    total += r\nprint(total)'}
      ]},
      {id:'python-functions',chapter:'Python essentials',title:'Functions and reusable calculations',minutes:20,summary:'Encapsulate financial calculations in functions and validate inputs.',sections:[
        {heading:'Define a function once',body:['A function groups a calculation under a name. Parameters are inputs, and return sends a result back to the caller.','Functions reduce duplication and make assumptions easier to inspect and test.'],code:'def simple_return(start_price, end_price):\n    return end_price / start_price - 1\n\nprint(simple_return(100, 104))'},
        {heading:'Validate model inputs',body:['A mathematically valid formula may still receive invalid inputs. A return calculation requires a nonzero starting price; a bond yield calculation may require additional domain constraints.','Raise an exception with a clear message when an input violates the function’s assumptions.'],code:'def simple_return(start_price, end_price):\n    if start_price <= 0:\n        raise ValueError("start_price must be positive")\n    return end_price / start_price - 1'},
        {heading:'Test with known cases',body:['A simple test checks whether a function returns an expected result for a known input. Also test edge cases, such as zero values or invalid inputs.','For a production model, add automated tests, documentation, type hints, and version control.']}
      ]}
    ]
  },
  'financial-markets-introduction': {
    minutes:45, prerequisites:'No prior finance knowledge required.', outcomes:['Identify major market participants.','Distinguish primary and secondary markets.','Explain the basic purpose of common financial instruments.'],
    lessons:[
      {id:'market-participants',chapter:'Market structure',title:'Why financial markets exist',minutes:14,summary:'Understand how markets connect borrowers, investors, hedgers, and intermediaries.',sections:[
        {heading:'Moving capital through markets',body:['Financial markets connect entities that need funding with investors willing to provide capital. They also allow participants to transfer and manage financial risks.','Issuers raise capital; investors allocate savings; brokers and dealers facilitate transactions; exchanges and other venues organize trading; custodians and clearing organizations support post-trade processes.'],note:'A market price is formed through trading and market structure. It is not automatically a model of fundamental value.'},
        {heading:'Primary and secondary markets',body:['In a primary market transaction, an issuer sells a newly issued security and receives proceeds. In a secondary market, investors trade securities with one another.','Secondary-market liquidity can make primary issuance more attractive because investors may be able to exit positions later.'],formula:'Primary: issuer ↔ investor\nSecondary: investor ↔ investor'},
        {heading:'Market participants have different objectives',body:['A pension fund may invest to meet long-term liabilities. A market maker may quote two-sided prices and manage inventory. A hedge fund may seek returns from a particular risk premium or relative-value hypothesis.','The same instrument can be used for investment, hedging, speculation, or liquidity management.']}
      ]},
      {id:'financial-instruments',chapter:'Market structure',title:'A map of financial instruments',minutes:15,summary:'Compare equities, bonds, currencies, and derivatives by their cash flows and risks.',sections:[
        {heading:'Equities and debt',body:['An equity share represents an ownership claim. Its return may come from price appreciation and distributions such as dividends; payments are not guaranteed.','A bond is a debt claim with contractual cash flows, commonly coupons and principal repayment. Its price is sensitive to interest rates and credit risk.'],note:'Equity and debt are not simply “high risk” and “low risk.” Risk depends on issuer, seniority, maturity, leverage, market conditions, and investor exposure.'},
        {heading:'Currencies and derivatives',body:['Foreign exchange markets allow participants to exchange one currency for another. Exchange rates are quoted as currency pairs.','A derivative is a contract whose value depends on an underlying variable or asset. Forwards, futures, options, and swaps are common examples.'],formula:'Derivative value = f(underlying, contract terms, market inputs)'},
        {heading:'Match instruments to questions',body:['To fund a company, an issuer might issue equity or debt. To reduce uncertainty about a future purchase price, a business might use a forward contract. To obtain convex downside protection, an investor might purchase a put option.','Instrument choice depends on objectives, cash-flow needs, legal terms, cost, liquidity, and risk tolerance.']}
      ]},
      {id:'market-prices',chapter:'Market structure',title:'Prices, quotes, and returns',minutes:16,summary:'Read bid and ask quotes and calculate a simple holding-period return.',sections:[
        {heading:'Bid, ask, and spread',body:['The bid is the price at which a buyer is willing to buy; the ask (or offer) is the price at which a seller is willing to sell. The bid-ask spread is ask minus bid.','A market order generally executes against available quotes, while a limit order specifies a price constraint and may not execute. Actual execution depends on the venue and order-book state.'],formula:'Quoted spread = Ask − Bid'},
        {heading:'Holding-period returns',body:['For an asset with beginning price P₀ and ending price P₁, the price return is P₁/P₀ − 1. Include distributions when computing total return.','For multiple periods, compound gross returns: multiply (1 + rₜ) across periods and subtract one.'],formula:'R₀,ₙ = Πₜ₌₁ⁿ (1 + rₜ) − 1'},
        {heading:'Worked example',body:['You buy at 50 and later sell at 52.50, with no distributions or costs. The price return is 52.50/50 − 1 = 5%.','This is a gross price return. It excludes transaction costs, taxes, financing, and any cash distributions.']}
      ]}
    ]
  },
  'quant-finance-introduction': {
    minutes:50, prerequisites:'Basic algebra and familiarity with financial assets are helpful.', outcomes:['Describe the quantitative finance workflow.','Calculate return and volatility from observations.','Explain diversification and no-arbitrage at an introductory level.'],
    lessons:[
      {id:'quant-workflow',chapter:'Quantitative thinking',title:'What quantitative finance does',minutes:14,summary:'See how data, assumptions, mathematics, and code combine in a financial model.',sections:[
        {heading:'From question to model',body:['Quantitative finance uses mathematical and computational methods to analyze financial decisions and risks. Typical tasks include pricing derivatives, allocating portfolios, forecasting risk, and evaluating trading strategies.','A disciplined workflow starts with a clearly defined question, identifies relevant data, states assumptions, chooses a model, implements it, validates results, and communicates limitations.'],note:'A sophisticated model does not rescue a poorly defined question or unreliable data.'},
        {heading:'Models simplify reality',body:['A model deliberately omits details to make a problem tractable. An assumption is part of the model specification, not a fact about the world.','For example, a constant-volatility option model is analytically convenient, but observed implied volatility varies across strikes and maturities.'],formula:'Model output = f(inputs | assumptions)'},
        {heading:'Validation is part of modeling',body:['Check units, limiting cases, numerical stability, and whether results behave sensibly when inputs change. Compare with independent calculations or market observations where appropriate.','Separate implementation correctness from model adequacy: code can implement a model perfectly even when the model is a poor description of reality.']}
      ]},
      {id:'returns-risk',chapter:'Returns and risk',title:'Measuring return and volatility',minutes:18,summary:'Compute simple returns and understand sample volatility.',sections:[
        {heading:'Returns make prices comparable',body:['A price change in currency units is not comparable across assets with very different price levels. A simple return scales the change by the initial price.','For price series P₀, P₁, …, Pₙ, the one-period return is rₜ = Pₜ/Pₜ₋₁ − 1. Use adjusted prices when the objective is total return and the data source provides appropriate adjustment.'],formula:'rₜ = Pₜ / Pₜ₋₁ − 1'},
        {heading:'Volatility summarizes dispersion',body:['The sample variance measures squared deviations from the sample mean. Its square root, the sample standard deviation, is often used as a historical volatility estimate.','The estimate depends on the sampling frequency and window. Annualizing daily volatility commonly uses √252 as a trading-day convention, but this scaling relies on assumptions about return aggregation.'],formula:'s² = Σ(rᵢ − r̄)² / (n − 1)'},
        {heading:'Worked example',body:['Consider three returns: 1%, −1%, and 2%. Their arithmetic mean is (0.01 − 0.01 + 0.02)/3 = 0.00667, or approximately 0.667%.','A three-observation sample is far too small for a stable risk estimate. Report the sample size and estimation window with any empirical statistic.']}
      ]},
      {id:'diversification-no-arbitrage',chapter:'Returns and risk',title:'Diversification and no-arbitrage',minutes:18,summary:'Understand how covariance affects portfolio risk and why arbitrage restrictions matter.',sections:[
        {heading:'Portfolio return is weighted',body:['For portfolio weights wᵢ that sum to one, the portfolio return is the weighted sum of asset returns, before costs and rebalancing effects.','Expected portfolio return is linear in weights. Portfolio variance also depends on covariances, so combining imperfectly correlated assets can reduce risk.'],formula:'E[Rₚ] = wᵀ μ     |     Var(Rₚ) = wᵀ Σ w'},
        {heading:'No-arbitrage as a consistency principle',body:['An arbitrage is commonly described as a strategy requiring no net initial investment, with no possibility of loss and a positive probability of gain, under the specified market assumptions.','No-arbitrage relationships constrain prices. For example, two portfolios with identical future cash flows should have the same price in an ideal frictionless market.'],note:'Real markets include transaction costs, funding constraints, short-sale restrictions, and other frictions that affect practical arbitrage.'},
        {heading:'What to check in a model',body:['Check that portfolio weights use a consistent convention, covariance matrices are aligned to the same assets, and units are consistent.','When testing a pricing relationship, specify contract details, dates, settlement conventions, funding rates, and transaction costs.']}
      ]}
    ]
  },
  'financial-data-analysis': {
    minutes:50, prerequisites:'Basic Python and spreadsheet familiarity are useful.', outcomes:['Describe a financial price dataset.','Compute and summarize returns.','Interpret correlation without making causal claims.'],
    lessons:[
      {id:'price-data',chapter:'Working with market data',title:'Prices, timestamps, and data quality',minutes:15,summary:'Understand what a financial dataset represents before modeling it.',sections:[
        {heading:'Know what each row means',body:['A price dataset may contain a timestamp, instrument identifier, open, high, low, close, volume, and adjusted close. Always inspect definitions and units before analysis.','Daily closing prices, intraday quotes, and transaction prices represent different measurement processes. Time zones, trading calendars, stale quotes, and corporate actions can create hidden inconsistencies.'],note:'Never assume that two datasets use the same timestamp convention or price adjustment method.'},
        {heading:'Common data problems',body:['Missing observations may reflect holidays, suspensions, illiquidity, or collection failures. Duplicated timestamps and out-of-order rows can corrupt calculations.','Survivorship bias occurs when a dataset includes only instruments that survived to the end of the sample. Look-ahead bias occurs when a strategy uses information that would not have been available at the decision time.']},
        {heading:'A safe first inspection',body:['Inspect row counts, date ranges, duplicate keys, missing values, and extreme observations. Plot prices and volumes before computing model features.','Keep a record of data sources, transformations, and exclusions so the analysis can be reproduced.']}
      ]},
      {id:'returns-summary',chapter:'Working with market data',title:'Returns and descriptive statistics',minutes:17,summary:'Transform prices into returns and summarize their distribution.',sections:[
        {heading:'Calculate returns after sorting',body:['Sort observations by instrument and timestamp before calculating period-to-period returns. A return must compare the current observation with the correct prior observation.','Simple returns are intuitive for portfolio aggregation over a single period. Log returns are additive over time for a single price series.'],formula:'Simple return = Pₜ/Pₜ₋₁ − 1'},
        {heading:'Summarize with context',body:['Mean, median, standard deviation, quantiles, skewness, and kurtosis describe different features of a return distribution. Extreme values can strongly influence mean and standard deviation.','Financial returns often exhibit heavy tails and volatility clustering. A normal distribution may be a convenient approximation, but it should be tested rather than assumed.']},
        {heading:'Interpret the estimation window',body:['A statistic calculated over one year may differ from one calculated over five years because market conditions and volatility regimes change.','Always communicate the sample period, frequency, sample size, treatment of missing values, and annualization convention.']}
      ]},
      {id:'correlation',chapter:'Working with market data',title:'Covariance and correlation',minutes:18,summary:'Measure co-movement and understand why correlation is not a causal explanation.',sections:[
        {heading:'Covariance has units',body:['Covariance measures whether two variables tend to move together relative to their means. Positive covariance indicates same-direction deviations on average; negative covariance indicates opposite-direction deviations.','Its magnitude depends on the units and scales of the variables, which makes direct comparisons difficult.'],formula:'Cov(X,Y) = E[(X − E[X])(Y − E[Y])]'},
        {heading:'Correlation is standardized',body:['Correlation divides covariance by the product of standard deviations. It lies between −1 and 1 when both standard deviations are positive.','Correlation measures linear association. A low correlation does not rule out nonlinear dependence, and correlation does not establish causation.'],formula:'ρₓᵧ = Cov(X,Y) / (σₓ σᵧ)'},
        {heading:'Portfolio application',body:['For two assets, portfolio variance includes a covariance term. Therefore, an asset’s contribution to portfolio risk depends not only on its own volatility but also on how it co-moves with the rest of the portfolio.','Correlations are not constant. Stress periods can feature sharp changes in dependence, so historical correlations should not be treated as fixed laws.']}
      ]}
    ]
  },
  'market-risk-foundations': {
    minutes:50, prerequisites:'Basic statistics and familiarity with investment returns are helpful.', outcomes:['Distinguish risk factors from risk measures.','Interpret VaR as a quantile-based threshold.','Explain expected shortfall and core limitations of historical risk estimates.'],
    lessons:[
      {id:'risk-factors',chapter:'Risk measurement',title:'Risk factors and portfolio sensitivity',minutes:15,summary:'Map portfolio value changes to underlying market risk factors.',sections:[
        {heading:'A risk factor drives valuation',body:['Market risk arises from changes in market variables such as equity prices, interest rates, foreign exchange rates, credit spreads, and commodity prices.','A portfolio’s profit and loss can be approximated using sensitivities for small changes, but nonlinear positions may require higher-order terms or full revaluation.'],formula:'ΔV ≈ Σᵢ (∂V/∂xᵢ) Δxᵢ'},
        {heading:'Sensitivity is not the same as risk',body:['A sensitivity describes how value changes with a specified input under a specified model. Risk also depends on how that input may move, the time horizon, position size, and interactions among factors.','For a bond, duration approximates the percentage price change for a small yield change. Convexity helps account for curvature for larger changes.'],note:'State whether a sensitivity is per unit, per percentage point, or per basis point.'},
        {heading:'Model and data limitations',body:['Risk estimates inherit data quality, pricing-model, and parameter uncertainty. Historical relationships can break when market structure or economic conditions change.','A risk report should explain exposure, horizon, confidence level, methodology, and important exclusions.']}
      ]},
      {id:'value-at-risk',chapter:'Risk measurement',title:'Value at Risk: a quantile threshold',minutes:18,summary:'Define VaR and distinguish it from a maximum-loss guarantee.',sections:[
        {heading:'Quantile interpretation',body:['For a loss variable L, VaR at confidence level α is the α-quantile of the loss distribution under a stated horizon and model. At 99% confidence, losses are expected to exceed the VaR threshold in roughly 1% of outcomes under the model.','VaR is not the worst possible loss and does not describe how severe losses are beyond the threshold.'],formula:'VaRα(L) = inf{ℓ : P(L ≤ ℓ) ≥ α}'},
        {heading:'Historical simulation',body:['A historical approach applies observed changes in risk factors to today’s portfolio, revalues the portfolio under each scenario, and takes the chosen loss quantile.','Its strengths include relatively few distributional assumptions. Its weaknesses include dependence on the historical window, data availability, and the assumption that past scenarios are informative about the future.']},
        {heading:'Worked interpretation',body:['A one-day 99% VaR of 2 million means that, under the model and assumptions, the loss threshold is exceeded with approximately 1% probability over one day.','It does not mean the maximum loss is 2 million, nor does it state the expected loss when the threshold is exceeded.']}
      ]},
      {id:'expected-shortfall',chapter:'Risk measurement',title:'Expected Shortfall and tail loss',minutes:17,summary:'Measure the average severity of losses in the tail beyond VaR.',sections:[
        {heading:'Look beyond the quantile',body:['Expected Shortfall (ES), under a common continuous-distribution definition, is the expected loss conditional on the loss being at or beyond the VaR threshold. More general definitions handle probability mass at the quantile carefully.','ES answers a different question from VaR: once the tail threshold is crossed, how large are losses on average?'],formula:'ESα(L) ≈ E[L | L ≥ VaRα(L)]'},
        {heading:'Why tail shape matters',body:['Two portfolios can have the same VaR but very different expected shortfalls if one has more severe extreme losses. ES is therefore useful for understanding tail severity.','Estimating ES reliably is difficult because it relies on relatively few tail observations and is sensitive to distributional and data assumptions.']},
        {heading:'Use multiple risk views',body:['Combine VaR and ES with stress testing, scenario analysis, sensitivities, liquidity analysis, and qualitative review. No single measure captures all dimensions of risk.','Backtesting compares model forecasts with realized outcomes, but exceptions should be analyzed rather than treated as a simple pass/fail score.']}
      ]}
    ]
  }
};

const completeLessons = { ...launchLessons, ...phase5Courses };

const courses = catalog.flatMap(path => path.courses.map((item, index) => {
  const [id, title, description, level] = item;
  const launch = completeLessons[id];
  const depth = allPhase16DepthExpansions[id];
  return {
    id, title, description, level, pathId: path.id, pathCode: path.code,
    status: launch || depth ? 'available' : 'planned',
    minutes: ((launch?.minutes ?? 0) + (depth?.minutes ?? 0)) || null,
    prerequisites: launch?.prerequisites ?? `Recommended background: ${level === 'Beginner' ? 'basic numeracy and curiosity about finance' : 'the preceding courses in this learning path'}.`,
    outcomes: [...new Set([...(launch?.outcomes ?? []), ...(depth?.outcomes ?? [])])],
    lessons: [...(launch?.lessons ?? []), ...(depth?.lessons ?? [])],
    catalogIndex: index
  };
}));

export const learningPaths = catalog;
export const courseCatalog = courses;
export const getCourse = (id) => courseCatalog.find(course => course.id === id);
export const getPath = (id) => learningPaths.find(path => path.id === id);
export const getFirstAvailableCourse = (pathId) => courseCatalog.find(course => course.pathId === pathId && course.status === 'available');
