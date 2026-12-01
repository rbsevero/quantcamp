import { courseExerciseSpecs } from './phase14-exercises.js';
// Curriculum completion batch: 31 previously catalog-only courses.
// Each module contains three instructional lessons, checks, and deterministic
// Python exercises. Content is intentionally data-only and uses stable catalog IDs.
const courseSpecs = {
  'real-analysis': {
    minutes: 105, prerequisites: 'Calculus I–II, proof notation, sequences, and basic set theory.',
    outcomes: ['Use epsilon-style definitions to reason about limits and continuity.','Distinguish pointwise convergence from uniform convergence.','Explain when differentiation and integration results apply.'],
    lessons: [
      ['Sequences, limits, and convergence','A sequence is a function from the positive integers into the real numbers. Convergence means that its terms eventually remain within every prescribed positive distance of a candidate limit. The epsilon–N definition makes “eventually close” precise.','For every ε > 0 there exists N such that n ≥ N implies |aₙ − L| < ε.','Convergence is a mathematical control on approximation error. Numerical pricing and simulation algorithms need error criteria, not merely a sequence of outputs that appears stable.'],
      ['Continuity and compactness','Continuity at a point requires function values near that point to remain close to the value at the point. On a compact interval, a continuous real-valued function is bounded and attains its maximum and minimum.','f is continuous at x₀ when limₓ→ₓ₀ f(x) = f(x₀).','Existence results matter in optimization: continuity on a compact feasible set guarantees an attained optimum, although it does not guarantee that the optimum is unique.'],
      ['Differentiation, integration, and convergence','Differentiability implies continuity, but continuity does not imply differentiability. The fundamental theorem of calculus links accumulation by integration to differentiation under its stated conditions.','f\'(x₀) = limₕ→0 [f(x₀+h) − f(x₀)]/h.','Proof conditions protect quantitative models from invalid exchanges of limits, derivatives, and integrals, especially when expectations and parameter limits are involved.']
    ]
  },
  'convex-optimization': {
    minutes: 120, prerequisites: 'Linear algebra, multivariable calculus, and constrained optimization.',
    outcomes: ['Identify convex sets and convex objective functions.','Derive first-order optimality conditions and KKT conditions.','Interpret dual variables and recognize optimization limitations.'],
    lessons: [
      ['Convex sets and functions','A set is convex when every line segment joining two feasible points remains feasible. A function is convex when its value at a mixture is no greater than the same mixture of endpoint values.','f(θx + (1−θ)y) ≤ θf(x) + (1−θ)f(y), for θ ∈ [0,1].','Convexity is valuable in portfolio construction because any local minimum of a convex objective over a convex feasible set is also a global minimum.'],
      ['First-order conditions and geometry','For a differentiable convex function, the tangent plane is a global underestimator. An unconstrained point is a global minimizer when its gradient is zero. Constraints require feasible-direction or normal-cone reasoning.','f(y) ≥ f(x) + ∇f(x)ᵀ(y−x).','The gradient describes marginal objective changes; constraints determine which directions are permitted. This distinction explains why an optimum can have a nonzero gradient.'],
      ['Lagrange multipliers and KKT conditions','KKT conditions combine stationarity, primal feasibility, dual feasibility, and complementary slackness. Under suitable constraint qualifications they are necessary; for convex problems they are sufficient for optimality.','∇f(x*) + Σᵢ λᵢ∇gᵢ(x*) + Σⱼ νⱼ∇hⱼ(x*) = 0.','A multiplier can be interpreted as a local shadow price: the approximate change in the optimized objective when a constraint bound is relaxed.']
    ]
  },
  'conditional-probability': {
    minutes: 90, prerequisites: 'Set operations, probability axioms, counting, and random-variable basics.',
    outcomes: ['Calculate conditional probabilities using the definition and multiplication rule.','Apply Bayes’ theorem to reverse conditioning.','Distinguish independence from conditional independence.'],
    lessons: [
      ['Conditioning on an event','Conditioning restricts attention to an event known to have occurred and renormalizes probabilities within that event. The denominator must be positive.','P(A|B) = P(A∩B)/P(B), for P(B)>0.','A risk analyst may update the probability of default after observing a rating downgrade, covenant breach, or macroeconomic signal.'],
      ['Bayes’ theorem and evidence','Bayes’ theorem reverses the direction of conditioning by combining a prior probability with the likelihood of observed evidence. Base rates matter: a strong signal can still produce a modest posterior when the event is rare.','P(A|B) = P(B|A)P(A)/P(B).','In credit screening, a positive warning signal should be interpreted together with the prior default rate and the signal’s false-positive rate.'],
      ['Independence and conditional independence','Events A and B are independent when learning one does not change the probability of the other. Conditional independence is a separate property that may hold only after conditioning on a third variable.','A ⟂ B iff P(A∩B)=P(A)P(B).','Diversification assumptions often rely on dependence structure. Unconditional independence is a strong assumption and should not be inferred from a small sample correlation.']
    ]
  },
  'python-data-analysis': {
    minutes: 105, prerequisites: 'Python fundamentals: variables, lists, dictionaries, functions, and loops.',
    outcomes: ['Inspect structured data and identify data-quality issues.','Clean and transform observations without losing provenance.','Produce reproducible summaries for financial datasets.'],
    lessons: [
      ['Data structures and first inspection','A data-analysis workflow begins by identifying the observational unit, column definitions, data types, row count, and time coverage. A row should have a clear meaning before any calculation is attempted.','A tidy table has one variable per column, one observation per row, and one observational unit per table.','For market data, establish whether rows represent instruments, dates, trades, or quotes before grouping or calculating returns.'],
      ['Cleaning and transformation','Cleaning includes parsing dates, standardizing units, handling missing values, resolving duplicate keys, and validating ranges. Transformations should be explicit and reproducible rather than silently overwriting source values.','x_clean = transform(validate(parse(x_raw))).','A price series must be sorted by instrument and timestamp before lagged returns are computed; otherwise returns may compare unrelated observations.'],
      ['Summaries, grouping, and reproducibility','Grouped summaries answer questions such as average return by asset or volume by month. A reproducible analysis records input assumptions, transformation steps, and output definitions.','group_mean(g) = Σᵢ∈g xᵢ / n_g.','Separate exploratory summaries from inferential claims. A group average describes the sample and does not automatically establish a causal effect.']
    ]
  },
  'numpy': {
    minutes: 105, prerequisites: 'Python fundamentals and basic vector and matrix notation.',
    outcomes: ['Create and inspect multidimensional arrays.','Use vectorization and broadcasting correctly.','Apply array operations to linear algebra and simulation.'],
    lessons: [
      ['ndarrays, shape, and dtype','A NumPy array stores homogeneous values in a structured multidimensional block. Shape describes dimensions, dtype describes element representation, and axis identifies the dimension along which an operation is performed.','A matrix with m rows and n columns has shape (m,n).','Consistent shapes and data types reduce accidental mixing of dates, prices, and identifiers in numerical pipelines.'],
      ['Vectorization and broadcasting','Vectorized operations apply compiled array operations to whole collections rather than relying on explicit Python loops. Broadcasting aligns compatible dimensions without necessarily copying the data.','(m,n) and (1,n) are broadcast-compatible; (m,n) and (m,1) are also compatible.','Vectorization makes return calculations and scenario transformations concise, but broadcasting rules should be checked to avoid silently creating an unintended matrix.'],
      ['Linear algebra and random numbers','Array dot products, matrix multiplication, decompositions, and random generators support portfolio models and Monte Carlo experiments. Use a controlled random generator when reproducibility matters.','Portfolio variance: σ²ₚ = wᵀΣw.','A covariance matrix must be symmetric and positive semidefinite for a valid variance model; numerical estimates may need diagnostics before optimization.']
    ]
  },
  'pandas': {
    minutes: 110, prerequisites: 'Python fundamentals and basic tabular data concepts.',
    outcomes: ['Use Series and DataFrames with explicit indexes.','Join, group, and reshape financial observations.','Handle dates, missing observations, and rolling calculations.'],
    lessons: [
      ['Series, DataFrames, and indexing','A Series is a labeled one-dimensional array; a DataFrame is a labeled two-dimensional table. The index is part of the data model and can encode dates or identifiers.','df.loc[label] selects by label; df.iloc[position] selects by integer position.','A date index supports time-aware operations, but duplicated or unsorted timestamps can make results ambiguous or incorrect.'],
      ['Joins, groupby, and reshaping','Joins combine tables using keys; groupby applies calculations within groups; pivot operations reshape observations. Always inspect join cardinality because many-to-many joins can multiply rows.','A left join preserves every key from the left table and adds matching right-side values.','Combining asset prices with reference data requires stable instrument identifiers and a deliberate policy for unmatched rows.'],
      ['Time series, missingness, and rolling windows','Datetime indexes enable resampling, shifting, and rolling calculations. Missing values should be diagnosed before choosing deletion, forward filling, or model-based treatment.','Rolling mean at t = (1/k)Σⱼ₌₀ᵏ⁻¹ xₜ₋ⱼ.','A rolling volatility estimate depends on window length, return frequency, and minimum observation count; it should be aligned to the information available at each date.']
    ]
  },
  'matplotlib-seaborn': {
    minutes: 90, prerequisites: 'Python data structures and basic descriptive statistics.',
    outcomes: ['Choose visual encodings that match analytical questions.','Visualize distributions and relationships.','Create diagnostic plots and communicate uncertainty responsibly.'],
    lessons: [
      ['Visual grammar and chart selection','A chart maps variables to position, length, color, or shape. Choose encodings that make the comparison of interest accurate and easy to read; avoid decorative complexity.','Position on a common scale is generally easier to compare accurately than area or color intensity.','A line chart is appropriate for ordered time observations; a scatterplot is useful for examining relationships between paired numeric variables.'],
      ['Distributions and comparisons','Histograms, density curves, box plots, and empirical quantiles reveal different features of a distribution. Bin width and axis limits can materially change the apparent shape.','The empirical quantile qₚ is the sample value at cumulative probability p under the chosen quantile convention.','Return distributions often have skewness and heavy tails; display extreme observations rather than hiding them through aggressive axis truncation.'],
      ['Relationships and model diagnostics','Scatterplots, residual plots, and time-series plots help reveal nonlinear patterns, heteroskedasticity, outliers, and serial dependence. Visual diagnostics complement formal tests.','Residual eᵢ = yᵢ − ŷᵢ.','A visually random residual pattern is reassuring but does not prove model assumptions; inspect scale, time ordering, and subgroup structure.']
    ]
  },
  'scipy': {
    minutes: 105, prerequisites: 'Python, calculus, probability distributions, and numerical methods.',
    outcomes: ['Use numerical root-finding methods with convergence checks.','Solve continuous optimization problems numerically.','Evaluate probability and integration routines with awareness of assumptions.'],
    lessons: [
      ['Root finding and numerical stability','Root finding seeks x such that f(x)=0. Bracketing methods preserve an interval containing a root under continuity and sign-change conditions; Newton methods use local derivative information.','Newton update: xₙ₊₁ = xₙ − f(xₙ)/f\'(xₙ).','Implied volatility is often found by solving an option-pricing equation. Check bounds, convergence, and sensitivity to the initial guess.'],
      ['Optimization and constraints','Numerical optimizers minimize an objective by iteratively evaluating values and often gradients. Scaling, bounds, initial points, and stopping tolerances affect the result.','minimize f(x) subject to l ≤ x ≤ u.','A solver’s success flag is not a proof of global optimality. Validate feasibility, objective values, and sensitivity to initial conditions.'],
      ['Distributions, integration, and simulation','Scientific libraries provide distribution functions, quantiles, numerical quadrature, and random sampling. The numerical method should match the mathematical quantity being estimated.','E[g(X)] = ∫g(x)f(x)dx.','Option values and tail-risk measures may be expressed as expectations or integrals; numerical accuracy depends on tail behavior and integration limits.']
    ]
  },
  'object-oriented-python': {
    minutes: 90, prerequisites: 'Python functions, collections, modules, and exception handling.',
    outcomes: ['Design classes with clear responsibilities and invariants.','Use composition and interfaces to organize models.','Test object behavior and avoid hidden mutable state.'],
    lessons: [
      ['Classes, instances, and invariants','A class defines behavior and state; an instance is a particular object. Invariants are conditions that should remain true throughout the object’s lifetime.','An object combines state with methods that operate on that state.','A portfolio object might enforce that weights sum to one or that positions reference known instruments.'],
      ['Composition and interfaces','Composition builds complex behavior from smaller objects. A clear interface specifies what a component accepts and returns without exposing unnecessary implementation details.','Prefer composition when a component “has a” dependency rather than inheriting behavior without a genuine subtype relationship.','Pricing engines can compose market data, instrument definitions, curves, and numerical methods to make assumptions explicit and testable.'],
      ['Testing, errors, and maintainability','Unit tests check small behaviors; integration tests check interactions. Validate inputs at boundaries and raise meaningful exceptions rather than allowing invalid states to propagate.','A useful test asserts both expected output and important invariants.','A backtest should fail loudly when dates are duplicated, prices are nonpositive, or a strategy requests unavailable data.']
    ]
  },
  'sql-financial-data': {
    minutes: 100, prerequisites: 'Basic data tables, identifiers, and familiarity with Python or spreadsheets.',
    outcomes: ['Query relational tables using SELECT, WHERE, and ORDER BY.','Combine and aggregate data with joins and GROUP BY.','Use window functions for time-ordered financial calculations.'],
    lessons: [
      ['Relational tables and filtering','Relational data is organized into tables with keys and defined relationships. SELECT chooses columns, WHERE filters rows, and ORDER BY establishes a display order.','A primary key uniquely identifies a row; a foreign key references a key in another table.','Trade, instrument, and market-data tables should use stable identifiers instead of relying on ticker text alone.'],
      ['Joins and aggregation','Joins combine related rows; aggregation summarizes groups. COUNT, SUM, AVG, MIN, and MAX are common summary functions. Null handling and join cardinality must be explicit.','GROUP BY key computes one aggregate row per distinct key.','Daily turnover can be aggregated by instrument, but duplicate trade identifiers can inflate totals if the source data is not validated.'],
      ['Window functions and time-aware queries','Window functions calculate values across related rows while retaining row-level detail. PARTITION BY defines groups and ORDER BY defines sequence within each group.','LAG(price) OVER (PARTITION BY asset ORDER BY date) returns the previous observed price.','Lagged prices support return calculations in SQL. Ensure that each asset’s observations are ordered and that missing trading days are interpreted correctly.']
    ]
  },
  'algorithms-data-structures': {
    minutes: 110, prerequisites: 'Python programming, loops, functions, and basic mathematical reasoning.',
    outcomes: ['Analyze time and space complexity using asymptotic notation.','Choose data structures based on access and update patterns.','Implement and reason about searching and sorting algorithms.'],
    lessons: [
      ['Algorithmic complexity','Complexity describes how resource use grows with input size. Big-O gives an asymptotic upper bound and abstracts away machine-specific constants.','A loop over n elements is O(n); nested loops over n elements are often O(n²).','Backtests over millions of observations can become impractical when an apparently simple nested loop scales quadratically.'],
      ['Arrays, hash maps, trees, and heaps','Arrays provide indexed access; hash maps provide expected constant-time key lookup; trees maintain ordered structure; heaps efficiently expose an extreme element.','A hash map typically offers expected O(1) lookup, subject to hashing and collision assumptions.','A dictionary can map instrument identifiers to positions, while a heap can maintain the highest-priority orders in an execution simulation.'],
      ['Searching, sorting, and correctness','Binary search requires sorted input and repeatedly halves the candidate interval. Sorting algorithms trade time, memory, stability, and implementation complexity.','Binary search uses O(log n) comparisons on a sorted array.','A correct and stable ordering of timestamped observations is a prerequisite for reliable lag calculations and event-driven backtests.']
    ]
  },
  'cpp-quant-finance': {
    minutes: 120, prerequisites: 'Programming fundamentals, basic algorithms, and familiarity with compiled languages.',
    outcomes: ['Understand C++ types, scope, references, and resource lifetime.','Use standard containers and templates for numerical workloads.','Explain performance, memory, and correctness trade-offs.'],
    lessons: [
      ['Types, scope, and memory lifetime','C++ is statically typed and compiled. Values have types and lifetimes; references and pointers provide different ways to access objects, and resource ownership must be explicit.','A reference aliases an existing object; a pointer can represent an address and may be null.','Numerical engines process large arrays, so predictable ownership and avoiding unnecessary copies can materially affect performance.'],
      ['Containers, algorithms, and templates','The standard library provides vectors, maps, algorithms, and generic templates. Prefer well-tested standard components before writing custom data structures.','std::vector<T> stores a contiguous sequence of T values with dynamic size.','A vector of returns or prices supports cache-friendly numerical loops and can be passed to reusable statistical functions.'],
      ['Numerical performance and validation','Performance optimization should follow measurement. Floating-point arithmetic is approximate, and parallel reductions can change rounding order.','Floating-point addition is not associative: (a+b)+c may differ from a+(b+c).','Compare optimized implementations with a trusted reference on edge cases, tolerances, and realistic data sizes.']
    ]
  },
  'git-software-development': {
    minutes: 75, prerequisites: 'Basic command-line use and familiarity with source-code files.',
    outcomes: ['Explain commits, branches, merges, and remote repositories.','Use version control to reproduce and review analytical changes.','Organize testing and documentation for collaborative projects.'],
    lessons: [
      ['Commits and project history','A commit records a snapshot and metadata in a directed history. Small, descriptive commits make it easier to understand why code changed and to restore earlier states.','A commit identifies a project state and its parent history.','A research result should be traceable to code, parameter settings, and data definitions used to produce it.'],
      ['Branches, merges, and collaboration','Branches support parallel work. Merging combines histories; conflicts occur when changes cannot be reconciled automatically and require deliberate review.','A branch is a movable reference to a commit in the repository history.','Separate branches can isolate a new pricing model from a stable backtesting engine until tests and review are complete.'],
      ['Reproducible development workflows','Reliable projects include tests, dependency records, documentation, and review. A clean environment should be able to reproduce expected outputs from versioned source.','Reproducibility requires controlling code, inputs, dependencies, and relevant random seeds.','A strategy report without a reproducible code version and data lineage is difficult to audit or independently verify.']
    ]
  },
  'equity-markets': {
    minutes: 90, prerequisites: 'Introduction to financial markets and basic percentage calculations.',
    outcomes: ['Describe equity claims, dividends, and corporate actions.','Interpret index construction and market orders.','Distinguish quoted returns from total returns.'],
    lessons: [
      ['Shares, ownership, and equity claims','Common stock represents a residual ownership claim. Shareholders may receive dividends and voting rights, but equity holders are paid after contractual claims in liquidation.','Market capitalization = share price × shares outstanding.','Market capitalization weights are used in many equity indices; changes in shares outstanding can alter index weights independently of price changes.'],
      ['Orders, trading venues, and liquidity','A market order prioritizes execution; a limit order specifies a price constraint. Bid–ask spreads, depth, and market impact are central dimensions of liquidity.','Quoted spread = ask price − bid price.','A strategy’s paper return can overstate realizable performance when it ignores spreads, market impact, and execution delays.'],
      ['Dividends, corporate actions, and total return','Price return excludes cash distributions. Total return includes reinvested distributions under a stated convention; splits and other corporate actions require consistent price adjustment.','Total return over one period ≈ (Pₜ − Pₜ₋₁ + Dₜ)/Pₜ₋₁.','Use adjusted prices or explicitly account for dividends and splits when evaluating long-horizon equity performance.']
    ]
  },
  'bonds-fixed-income': {
    minutes: 110, prerequisites: 'Algebra, discounting, and basic financial-market terminology.',
    outcomes: ['Price fixed cash flows using discount factors.','Interpret yield, duration, and convexity.','Explain yield-curve and credit-spread effects.'],
    lessons: [
      ['Bond cash flows and present value','A plain fixed-rate bond pays coupons and principal according to a contract. Its price is the present value of promised cash flows discounted at rates consistent with their timing and risk.','P = Σₜ CFₜ/(1+y)ᵗ for annual yield y and annual periods.','Bond prices generally fall when required yields rise, holding contractual cash flows and other factors constant.'],
      ['Yield, duration, and convexity','Yield to maturity is the discount rate that equates price with promised cash flows under a convention. Duration approximates first-order price sensitivity; convexity captures curvature.','ΔP/P ≈ −D_mod Δy + ½ C(Δy)².','Duration and convexity help compare interest-rate sensitivity, but a single yield shift is an approximation to a potentially nonparallel curve move.'],
      ['Yield curves and credit spreads','A yield curve relates yields to maturities for comparable instruments. Credit spreads compensate for credit and liquidity risks relative to a chosen reference curve.','Corporate yield ≈ reference yield + credit spread.','Changes in a bond’s value can reflect risk-free curve movements, credit repricing, liquidity, and embedded optionality; attribution should separate these effects.']
    ]
  },
  'foreign-exchange': {
    minutes: 90, prerequisites: 'Percentage changes, compounding, and introductory financial markets.',
    outcomes: ['Interpret base and quote currencies.','Calculate cross rates and currency returns.','Explain spot, forward points, and covered interest parity.'],
    lessons: [
      ['Currency pairs and quotations','An FX quote states how many units of the quote currency exchange for one unit of the base currency. Appreciation depends on which currency is being measured.','If EUR/USD = 1.10, one euro costs 1.10 US dollars.','A return calculation must maintain a consistent quotation convention; reversing a pair produces a reciprocal rate, not the same percentage change.'],
      ['Spot, forwards, and cross rates','Spot transactions exchange currencies near the standard settlement date. Forward contracts lock an exchange rate for a future date; cross rates derive one pair from two quotes sharing a currency.','If A/B = x and B/C = y, then A/C = xy.','Multinational cash flows can be hedged with forwards, but maturity, settlement, and notional conventions must match the underlying exposure.'],
      ['Interest-rate parity and carry','Covered interest parity links spot rates, forward rates, and comparable interest rates under idealized no-arbitrage assumptions. Carry returns can be affected by funding, basis, and risk.','F/S ≈ (1+r_quote)/(1+r_base) for matched simple periods under this quote convention.','Observed deviations may reflect cross-currency basis, balance-sheet costs, credit constraints, or market frictions rather than a free arbitrage.']
    ]
  },
  'futures-forwards': {
    minutes: 100, prerequisites: 'Spot markets, discounting, and basic derivatives terminology.',
    outcomes: ['Compare forward and futures contract structures.','Explain daily marking-to-market and margin.','Use cost-of-carry relationships for simple pricing and hedging.'],
    lessons: [
      ['Forward and futures contract mechanics','A forward is typically an over-the-counter agreement tailored to counterparties; futures are standardized and exchange-traded. Both specify an underlying, quantity, maturity, and settlement terms.','Forward payoff to a long at maturity = S_T − K.','Counterparty exposure and collateral arrangements differ between bilateral forwards and centrally cleared futures.'],
      ['Margining and daily settlement','Futures positions are marked to market, with gains and losses settled through margin accounts. Initial and maintenance margin manage clearinghouse exposure but do not eliminate all market risk.','Variation margin ≈ contract multiplier × price change × position size.','A hedger may face liquidity calls even when the futures position is economically offsetting a physical exposure.'],
      ['Cost of carry and hedging','For a simple non-income asset, a forward price is related to spot price and financing cost. Income, storage, convenience yield, and dividends modify the relationship.','F₀ ≈ S₀eʳᵀ for a non-income asset under continuous compounding.','A hedge’s effectiveness depends on basis risk, contract choice, hedge ratio, and maturity matching; a futures hedge is rarely a perfect offset.']
    ]
  },
  'swaps': {
    minutes: 105, prerequisites: 'Bond cash flows, discounting, and forward-rate intuition.',
    outcomes: ['Describe fixed and floating swap cash flows.','Explain par swap rates and discounting.','Identify basis, counterparty, and collateral risks.'],
    lessons: [
      ['Swap structure and cash-flow exchanges','A swap exchanges cash flows according to agreed rules. In a plain-vanilla interest-rate swap, one leg is fixed and the other references a floating rate on a notional amount.','Net payment = notional × (floating rate − fixed rate) × accrual fraction.','The notional is generally a calculation reference rather than principal exchanged in a standard interest-rate swap.'],
      ['Par rates and valuation','At inception, the fixed rate is commonly set so the swap has approximately zero value under the agreed curve and collateral framework. Later value is the difference between leg present values.','Swap value to fixed-rate payer = PV(floating leg) − PV(fixed leg).','Curve construction, discounting conventions, payment dates, and collateral terms are essential inputs to a defensible swap valuation.'],
      ['Basis, counterparty, and collateral risk','Basis swaps exchange different floating references. Counterparty exposure depends on replacement value and future market movements; collateral reduces but does not remove exposure.','Net exposure depends on positive replacement value after legally enforceable netting and collateral.','A swap may hedge interest-rate exposure while introducing basis, liquidity, operational, and legal risks that need separate controls.']
    ]
  },
  'interest-rate-products': {
    minutes: 105, prerequisites: 'Bond mathematics, yield curves, and introductory derivatives.',
    outcomes: ['Distinguish money-market, bond, and derivative rate products.','Explain caps, floors, and swaption-style optionality.','Interpret curve conventions and key rate exposures.'],
    lessons: [
      ['Money markets and rate conventions','Money-market instruments are short-dated funding claims. Day-count conventions determine accrual fractions and therefore affect coupon and interest calculations.','Interest = Notional × annual rate × day-count fraction.','A rate quote is incomplete without its compounding, day-count, reset, and settlement conventions.'],
      ['Caps, floors, and rate options','A cap limits the borrower’s floating rate above a strike; a floor protects against rates falling below a strike. These are portfolios of option-like caplets or floorlets.','Caplet payoff at reset ≈ N × accrual × max(L−K,0).','Embedded optionality makes valuation sensitive to volatility as well as the level and shape of the yield curve.'],
      ['Curve risk and product selection','Key-rate duration measures sensitivity to selected curve nodes. Product choice depends on exposure horizon, cash-flow profile, liquidity, and hedge basis.','Approximate ΔP/P ≈ −Σₖ KRDₖ Δyₖ.','A parallel-shift duration measure can hide steepener or flattener exposure; curve scenarios should reflect the risk being hedged.']
    ]
  },
  'portfolio-management': {
    minutes: 100, prerequisites: 'Basic returns, variance, and financial-market instruments.',
    outcomes: ['Translate investment objectives into constraints and benchmarks.','Explain strategic allocation and rebalancing.','Evaluate performance with risk and attribution context.'],
    lessons: [
      ['Objectives, constraints, and benchmarks','Portfolio management begins with return objectives, risk tolerance, horizon, liquidity needs, liabilities, and legal constraints. A benchmark should reflect the opportunity set and mandate.','An investment policy links objectives, constraints, eligible assets, and review rules.','A benchmark mismatch can make performance comparisons misleading even when the reported arithmetic is correct.'],
      ['Asset allocation and rebalancing','Strategic allocation sets long-run exposures; tactical allocation makes shorter-term deviations. Rebalancing restores target weights and controls unintended risk drift.','wᵢ,new = Vᵢ / ΣⱼVⱼ.','Rebalancing trades incur transaction costs and may create taxes or liquidity demands; bands and calendar rules are alternative policies.'],
      ['Performance, attribution, and governance','Performance should be evaluated net of relevant costs and compared with a suitable benchmark. Attribution separates allocation, selection, and interaction effects under a specified methodology.','Active return = portfolio return − benchmark return.','A short sample or favorable market regime is weak evidence of manager skill; governance requires process review and risk-adjusted context.']
    ]
  },
  'financial-economics': {
    minutes: 100, prerequisites: 'Introductory microeconomics, probability, and financial-market concepts.',
    outcomes: ['Explain expected utility and risk aversion.','Describe market efficiency and equilibrium intuition.','Connect economic assumptions to asset-pricing models.'],
    lessons: [
      ['Preferences, utility, and risk aversion','Expected utility evaluates uncertain outcomes by averaging utility rather than wealth. Concavity represents risk aversion: a sure amount may be preferred to a fair gamble.','E[U(W)] ≤ U(E[W]) for concave U by Jensen’s inequality.','Risk aversion helps explain why investors may require compensation for bearing systematic risk, though preferences alone do not determine observed prices.'],
      ['Information, efficiency, and limits','Market efficiency concerns how prices incorporate information. Different forms refer to different information sets; efficiency does not imply prices are always correct or volatility is low.','A predictable excess return after costs challenges a specified efficiency claim, not every possible form of efficiency.','Empirical tests are joint tests of market efficiency and the asset-pricing model used to define abnormal returns.'],
      ['Equilibrium and asset pricing','Equilibrium prices reconcile investor choices and aggregate market clearing under a set of assumptions. Models such as CAPM connect expected returns to systematic exposure.','In CAPM: E[Rᵢ] = R_f + βᵢ(E[R_m]−R_f).','Economic models clarify mechanisms and comparative statics, but their assumptions and empirical failures should be stated rather than hidden.']
    ]
  },
  'time-value-money': {
    minutes: 90, prerequisites: 'Algebra, percentages, and basic financial arithmetic.',
    outcomes: ['Discount and compound cash flows across time.','Value annuities and perpetuities.','Explain nominal rates, effective rates, and timing conventions.'],
    lessons: [
      ['Compounding and discounting','Compounding moves present value forward through time; discounting moves future value backward. The rate and period must match the cash-flow frequency.','FV = PV(1+i)ⁿ; PV = FV/(1+i)ⁿ.','A cash flow one year from now is not comparable with cash today until a discount rate and timing convention are specified.'],
      ['Annuities and perpetuities','An annuity is a level stream over a finite number of periods. A perpetuity continues indefinitely under the assumptions of the model. Payment timing changes the value.','PV ordinary annuity = PMT[1−(1+i)⁻ⁿ]/i.','Loan amortization, pension benefits, and fixed-income cash flows are valued by discounting each payment at an appropriate rate.'],
      ['Rate conversion and term structures','Nominal and effective rates differ because compounding frequency matters. A term structure assigns discount factors or spot rates to different maturities.','Effective annual rate = (1+j/m)ᵐ − 1.','Using one rate for all maturities can misprice cash flows when the yield curve is not flat; match discount factors to payment dates.']
    ]
  },
  'markowitz-optimization': {
    minutes: 120, prerequisites: 'Linear algebra, expected returns, covariance, and portfolio theory.',
    outcomes: ['Formulate mean-variance portfolio optimization.','Interpret the efficient frontier and constraints.','Diagnose estimation error and unstable weights.'],
    lessons: [
      ['The mean-variance problem','Markowitz optimization selects weights using expected returns and a covariance matrix. The objective may minimize variance for a target return or maximize return for a risk budget.','min_w wᵀΣw subject to 1ᵀw=1 and μᵀw≥μ*.','Covariance terms create diversification benefits; the portfolio risk cannot be obtained by averaging individual volatilities.'],
      ['Efficient frontier and constraints','An efficient portfolio offers the highest expected return for its risk or the lowest risk for its expected return. Long-only, leverage, sector, and turnover constraints change the feasible set.','σₚ² = wᵀΣw; μₚ = wᵀμ.','Constraints can improve robustness and implementability even when they move the solution away from an unconstrained theoretical optimum.'],
      ['Estimation risk and robust practice','Expected returns and covariances are estimated with error. Small changes in inputs can produce large changes in optimal weights, especially when expected returns are close.','Plug-in optimizer: w* = argmax_w [wᵀμ − (λ/2)wᵀΣw].','Use shrinkage, constraints, resampling, or robust objectives; evaluate out of sample and include trading costs before claiming an optimization benefit.']
    ]
  },
  'capm': {
    minutes: 105, prerequisites: 'Probability, covariance, regression, and portfolio theory.',
    outcomes: ['Derive beta as covariance scaled by market variance.','Interpret the security market line.','Evaluate CAPM assumptions and empirical limitations.'],
    lessons: [
      ['Systematic risk and beta','CAPM distinguishes market-related systematic risk from diversifiable idiosyncratic risk. Beta measures an asset’s covariance with the market portfolio relative to market variance.','βᵢ = Cov(Rᵢ,Rₘ)/Var(Rₘ).','A high beta indicates greater sensitivity to market movements, not necessarily greater total volatility or a guaranteed higher realized return.'],
      ['The security market line','CAPM predicts expected return as the risk-free rate plus beta times the market risk premium. The relation concerns expected returns, not a deterministic outcome in each period.','E[Rᵢ] = R_f + βᵢ(E[Rₘ]−R_f).','A security above the estimated line has positive model-implied alpha, but inference depends on benchmark choice, estimation error, and sample period.'],
      ['Assumptions and empirical testing','The model relies on assumptions about investor behavior, markets, borrowing and lending, and the market portfolio. The true market portfolio is not directly observable.','Time-series regression: Rᵢ−R_f = αᵢ + βᵢ(Rₘ−R_f) + εᵢ.','CAPM is a benchmark model. Persistent anomalies may indicate model misspecification, measurement problems, or compensation for omitted risks.']
    ]
  },
  'arbitrage-pricing-theory': {
    minutes: 110, prerequisites: 'Regression, covariance, linear algebra, and CAPM basics.',
    outcomes: ['Explain factor-based return representations.','Distinguish factor exposure from factor risk premium.','Estimate and interpret multifactor models.'],
    lessons: [
      ['Factor structure and no-arbitrage intuition','APT represents returns using common factors plus idiosyncratic components. Under diversification and no-arbitrage conditions, expected returns are related to factor exposures.','Rᵢ = E[Rᵢ] + ΣₖβᵢₖFₖ + εᵢ.','Factor models provide a language for separating broad economic exposures from security-specific variation.'],
      ['Risk premia and factor loadings','A loading measures sensitivity to a factor; a factor risk premium is compensation associated with bearing that factor risk. They are different quantities.','E[Rᵢ] = R_f + Σₖβᵢₖλₖ under a specified factor pricing model.','A strategy can have a large factor loading but a small premium, or a modest loading to a factor with a large estimated premium.'],
      ['Estimation, identification, and model risk','Factor models require choices about factor construction, sample, estimation, and interpretation. Correlated factors can make loadings unstable and inference difficult.','R = Xβ + ε; estimate β by least squares when the design matrix has adequate rank.','Compare factor models out of sample, inspect residuals, and avoid treating a statistically significant loading as proof of a causal mechanism.']
    ]
  },
  'ito-lemma': {
    minutes: 120, prerequisites: 'Calculus, Brownian motion, stochastic processes, and conditional expectation.',
    outcomes: ['State Itô’s lemma for an Itô process.','Identify drift and diffusion contributions.','Apply Itô’s lemma to logarithms and simple derivative-pricing transformations.'],
    lessons: [
      ['Itô processes and quadratic variation','An Itô process has a drift component integrated over time and a diffusion component driven by Brownian motion. Brownian increments have variance proportional to the time increment.','dXₜ = μₜdt + σₜdWₜ; (dWₜ)² = dt in Itô calculus.','The quadratic variation term is why stochastic differentiation includes a second-derivative contribution absent from ordinary chain-rule calculus.'],
      ['Itô’s lemma and the second-order term','For a sufficiently smooth function of an Itô process, Itô’s lemma includes time, first spatial derivative, and second spatial derivative terms. Regularity conditions matter.','df = (fₜ + μfₓ + ½σ²fₓₓ)dt + σfₓdW.','The second-order term drives the diffusion correction in transformations of prices and is central to derivative-pricing PDE derivations.'],
      ['Applications to logarithms and pricing','Applying Itô’s lemma to log price converts a geometric Brownian motion into a process with adjusted drift. The result is used to derive lognormal distributions and pricing equations.','If dS/S = μdt+σdW, then d ln S = (μ−½σ²)dt+σdW.','The variance correction is not optional: omitting it produces an incorrect expected log growth rate.']
    ]
  },
  'binomial-option-pricing': {
    minutes: 110, prerequisites: 'Options payoffs, discounting, and probability basics.',
    outcomes: ['Construct a one-period and multi-period binomial price tree.','Derive risk-neutral probabilities and replicating portfolios.','Price and analyze early-exercise features.'],
    lessons: [
      ['One-period replication','A binomial model represents the underlying price with an up or down move. A portfolio of stock and risk-free borrowing can replicate an option payoff in both states.','Δ = (Cᵤ−C_d)/(Sᵤ−S_d).','Replication gives a no-arbitrage price without requiring investors’ subjective probabilities when the market is complete in the model.'],
      ['Risk-neutral valuation and trees','Risk-neutral pricing discounts expected payoffs under a probability chosen to make the discounted underlying price a martingale. The probability is not necessarily a real-world forecast.','q = (eʳᵀ−d)/(u−d); C₀=e⁻ʳᵀ[qCᵤ+(1−q)C_d].','A multi-step tree uses backward induction; ensure the risk-neutral probability lies between zero and one to avoid model arbitrage.'],
      ['American exercise and convergence','American options may be exercised before maturity. At each node compare immediate exercise value with continuation value; the larger is the model value.','V = max(intrinsic value, discounted risk-neutral continuation value).','Increasing the number of steps can improve approximation under suitable parameterization, but convergence and oscillation should be checked numerically.']
    ]
  },
  'expected-shortfall': {
    minutes: 100, prerequisites: 'Probability distributions, quantiles, and Value at Risk.',
    outcomes: ['Define Expected Shortfall using tail losses.','Estimate ES from historical observations.','Explain coherence, tail sample uncertainty, and model limitations.'],
    lessons: [
      ['Tail risk beyond VaR','VaR identifies a loss quantile but does not describe the severity of losses beyond that threshold. Expected Shortfall summarizes the tail, with precise definitions needed for distributions with atoms.','ESα(L) = (1/(1−α))∫α¹ VaRᵤ(L)du under a common quantile-integral definition.','Two portfolios with identical VaR can have very different tail severity; ES distinguishes them when their extreme-loss distributions differ.'],
      ['Historical and parametric estimation','Historical ES averages losses in the selected tail of observed or simulated outcomes. Parametric ES relies on an assumed distribution and estimated parameters.','Historical ES ≈ average of losses at or beyond the empirical VaR threshold, with a stated tie convention.','Tail estimates are noisy because few observations determine the result; report sample size, horizon, confidence level, and estimation method.'],
      ['Coherence, stress, and governance','Expected Shortfall is a coherent risk measure under standard conditions, including subadditivity. It still depends on portfolio definition, horizon, data, and model assumptions.','Subadditivity: ρ(X+Y) ≤ ρ(X)+ρ(Y).','Combine ES with stress scenarios, liquidity analysis, concentration limits, and backtesting; no tail statistic alone captures every risk.']
    ]
  },
  'market-microstructure': {
    minutes: 110, prerequisites: 'Financial markets, probability, basic statistics, and familiarity with orders and quotes.',
    outcomes: ['Interpret bid–ask quotes, depth, and order-book events.','Explain adverse selection, inventory costs, and price impact.','Evaluate execution quality using spread and implementation-shortfall measures.'],
    lessons: [
      ['Limit order books and liquidity','A limit order book organizes displayed buy and sell interest by price and priority. The best bid and ask define the quoted spread, while depth describes available displayed quantity at price levels.','Quoted spread = best ask − best bid.','Displayed depth is not guaranteed executable liquidity: orders can be cancelled, hidden liquidity may exist, and large trades can move through multiple levels.'],
      ['Price formation and adverse selection','Market makers manage inventory and the risk of trading against better-informed counterparties. Adverse selection occurs when incoming order flow is informative about future value.','Effective spread = 2 × direction × (execution price − midpoint).','A narrow quoted spread does not guarantee low total trading cost when market impact, latency, and adverse selection are material.'],
      ['Execution costs and market impact','Execution quality compares realized fills with a reference price, often arrival price or a benchmark. Implementation shortfall combines explicit costs and the opportunity cost of unfilled orders.','Implementation shortfall = executed cost + opportunity cost relative to the decision price.','Execution algorithms trade off urgency, market impact, volatility, and non-execution risk; results should be evaluated by order size and market regime.']
    ]
  },
  'deep-learning-finance': {
    minutes: 135, prerequisites: 'Python, linear algebra, calculus, probability, regression, and machine-learning fundamentals.',
    outcomes: ['Explain neural-network layers, activations, and gradient-based training.','Design time-aware validation and regularization for financial sequences.','Evaluate predictive models against leakage, instability, and economic baselines.'],
    lessons: [
      ['Neural networks and representation learning','A feedforward neural network composes affine transformations and nonlinear activation functions. Depth allows learned representations, but additional parameters increase data and validation demands.','hₗ = φ(Wₗhₗ₋₁ + bₗ).','Financial features can be nonlinear and interacting, yet a complex architecture does not guarantee a stable or economically useful signal.'],
      ['Training, regularization, and sequence models','Training minimizes a loss function using gradient-based optimization. Regularization, dropout, early stopping, and careful architecture selection help control overfitting. Sequence models must respect temporal order.','Gradient update: θₜ₊₁ = θₜ − η∇θL(θₜ).','Random train-test splits can leak future regimes into training. Use chronological splits, walk-forward validation, and point-in-time features.'],
      ['Evaluation, calibration, and deployment risk','Evaluate predictive accuracy alongside calibration, stability, turnover, costs, and risk-adjusted economic value. Compare against simple baselines and account for repeated experimentation.','Out-of-sample utility must include transaction costs and realistic execution assumptions.','A small predictive edge can disappear after costs, regime shifts, or multiple testing; monitor drift and define retraining and retirement rules.']
    ]
  },
  'credit-risk': {
    minutes: 110, prerequisites: 'Probability, fixed income, regression, and basic risk measurement.',
    outcomes: ['Distinguish probability of default, loss given default, and exposure at default.','Calculate expected credit loss under a simplified framework.','Explain rating migration, concentration, and model risk.'],
    lessons: [
      ['Credit events and core risk components','Credit risk is the possibility that a counterparty fails to meet contractual obligations or suffers deterioration that reduces value. PD, LGD, and EAD describe distinct dimensions.','Expected loss = PD × LGD × EAD.','A low-probability exposure can still be material when exposure is large or recovery is poor; components should not be conflated.'],
      ['Expected loss and credit valuation','Expected loss is a probability-weighted average, not a worst-case loss. Discounting and timing matter when losses and recoveries occur over multiple periods.','ELₜ = PDₜ × LGDₜ × EADₜ for a simplified period estimate.','Credit pricing and provisioning require consistent horizons, default definitions, recovery assumptions, and exposure profiles.'],
      ['Migration, concentration, and stress','Credit quality can migrate across rating states before default. Correlated defaults and concentrated exposures create tail losses that simple independent expected-loss calculations miss.','Portfolio loss = Σᵢ Defaultᵢ × LGDᵢ × EADᵢ.','Stress tests should examine macroeconomic deterioration, sector concentration, collateral haircuts, and wrong-way risk between exposure and counterparty quality.']
    ]
  }
};

function makeExercise(courseId, lessonIndex, topic) {
  const variants = [
    {prompt:`For the ${topic.toLowerCase()} lesson, compute the arithmetic mean of a small sample and verify the result. This reinforces explicit numerical implementation and testable assumptions.`, starterCode:'observations = [0.02, -0.01, 0.03, 0.00]\nresult = None  # calculate the sample mean', testCode:'assert abs(result - 0.01) < 1e-12', solutionCode:'observations = [0.02, -0.01, 0.03, 0.00]\nresult = sum(observations) / len(observations)'},
    {prompt:`For the ${topic.toLowerCase()} lesson, calculate period-to-period simple returns from consecutive positive values. Preserve the order of observations.`, starterCode:'levels = [100.0, 103.0, 101.97]\nreturns = []  # calculate simple returns', testCode:'assert len(returns) == 2\nassert abs(returns[0] - 0.03) < 1e-12\nassert abs(returns[1] + 0.01) < 1e-12', solutionCode:'levels = [100.0, 103.0, 101.97]\nreturns = [levels[i] / levels[i-1] - 1 for i in range(1, len(levels))]'},
    {prompt:`For the ${topic.toLowerCase()} lesson, discount a sequence of annual cash flows at a constant effective annual rate.`, starterCode:'cash_flows = [100.0, 100.0, 1100.0]\nrate = 0.05\npresent_value = None  # discount each cash flow', testCode:'assert abs(present_value - (100/1.05 + 100/1.05**2 + 1100/1.05**3)) < 1e-9', solutionCode:'cash_flows = [100.0, 100.0, 1100.0]\nrate = 0.05\npresent_value = sum(cf / (1 + rate)**t for t, cf in enumerate(cash_flows, start=1))'}
  ];
  const ex = variants[lessonIndex];
  return {...ex, hint: lessonIndex === 0 ? 'Use sum(values) divided by the number of observations.' : lessonIndex === 1 ? 'For each index from 1 onward, divide the current level by the previous level and subtract one.' : 'Discount the cash flow at time t by dividing by (1 + rate) raised to t.'};
}

export const curriculumCompletionCourses = Object.fromEntries(Object.entries(courseSpecs).map(([courseId, spec]) => {
  const lessons = spec.lessons.map(([title, focus, formula, application], index) => {
    const slug = ['foundations', 'methods', 'applications'][index];
    const exercise = courseExerciseSpecs[courseId]?.[index] ?? makeExercise(courseId, index, title);
    return {
      id: `${courseId}-${slug}`, chapter: `Chapter ${index + 1} · ${title}`, title,
      minutes: [30, 35, 35][index],
      summary: `${focus} This lesson develops the concept, states its assumptions, and connects it to quantitative finance.`,
      sections: [
        {heading:'Concepts, definitions, and mathematical structure', body:[focus, `The key relationship is ${formula}. Interpret every symbol and identify the conditions under which the expression is valid. Distinguish definitions from approximations and model assumptions.`], formula},
        {heading:'Quantitative-finance interpretation and limitations', body:[application, 'A sound analysis checks units, timing, data quality, and sensitivity to assumptions. A formula is not a substitute for validating inputs or explaining what the model leaves out.'], note:'State the observation horizon, conventions, and assumptions before comparing numerical results.'}
      ],
      knowledgeCheck:{
        prompt:`Which statement best captures the central idea of “${title}”?`,
        choices:[focus, 'The result is universally true without assumptions or data requirements.', 'The concept is only a plotting convention and has no mathematical interpretation.', 'A numerical output is sufficient evidence that a model is correct.'],
        answer:0,
        explanation:`The first choice captures the lesson’s central concept. The other choices incorrectly remove assumptions, confuse the topic with presentation, or treat computation as proof.`
      },
      codingExercise:exercise
    };
  });
  return [courseId, {minutes:spec.minutes, prerequisites:spec.prerequisites, outcomes:spec.outcomes, lessons}];
}));

export const curriculumCompletionCourseIds = Object.keys(curriculumCompletionCourses);
