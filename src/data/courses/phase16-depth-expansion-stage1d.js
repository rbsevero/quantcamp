// Phase 16 · Stage 1D: programming for quantitative finance.
// Additive deep-dive modules; all existing course and lesson IDs remain unchanged.
const deepDive = (item) => ({
  minutes: 60,
  outcomes: item.objectives,
  lessons: [{
    id: item.lessonId, chapter: 'Programming for quants · Deep dive', title: item.lessonTitle,
    minutes: 60, summary: item.summary, objectives: item.objectives, keyTerms: item.keyTerms,
    sections: item.sections, knowledgeCheck: item.knowledgeCheck, codingExercise: item.codingExercise
  }]
});
const content = [
  {
    "courseId": "python-data-analysis",
    "courseTitle": "Python for Data Analysis",
    "lessonId": "python-data-analysis-financial-data-workflow",
    "lessonTitle": "A reproducible Python workflow for financial data",
    "summary": "Develop a disciplined workflow for inspecting, cleaning, transforming, aggregating, and validating financial datasets with Python.",
    "objectives": [
      "Define a data contract before analysis.",
      "Handle missing, duplicated, and malformed observations without hiding data-quality problems.",
      "Build reproducible transformations and summary statistics for financial returns."
    ],
    "keyTerms": [
      "data frame",
      "schema",
      "data lineage",
      "missingness",
      "duplicate key",
      "grouped aggregation",
      "vectorization",
      "reproducibility"
    ],
    "sections": [
      {
        "heading": "From raw files to analytical tables",
        "body": [
          "A data-analysis workflow begins with an explicit question and a clear description of the observation unit. A row might represent a daily asset price, a trade, or a borrower-month; confusing these units creates invalid joins and misleading aggregates. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Record source, extraction time, units, frequency, timezone, identifiers, and expected row count. Treat these as a data contract that can be checked whenever a new file arrives. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "For a daily close-price file, verify one row per asset and date before calculating returns; otherwise duplicate prices can silently distort the time series. The workflow should separate ingestion, validation, transformation, analysis, and reporting so that every result can be traced to its inputs. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Inspecting structure and types",
        "body": [
          "Inspection is not a cosmetic first step. Numeric-looking strings, inconsistent dates, mixed currencies, and sentinel values such as -999 can change calculations while leaving code syntactically valid. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Check column names, data types, ranges, uniqueness, missingness, and a small sample of rows. Compare observed properties with the data contract rather than assuming the file is well formed. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A price column imported as text cannot be safely differenced; convert it only after identifying commas, currency symbols, and invalid tokens. For financial data, units and timestamps are part of the type system: price, percentage return, basis points, and local timestamps are not interchangeable. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Missing observations and duplicate keys",
        "body": [
          "Missing values can represent market holidays, suspended trading, vendor outages, or failed joins. These causes imply different treatments, so dropping every incomplete row is rarely a defensible default. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Measure missingness by field and time, identify duplicate business keys, and distinguish structural absence from data errors. Preserve an audit trail of exclusions and imputations. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "If a daily price is absent because the exchange was closed, forward filling may be appropriate for valuation snapshots but not for inventing a traded return. A missingness report should accompany performance and risk estimates because selective gaps can bias volatility, drawdown, and coverage. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Transformations and derived variables",
        "body": [
          "A transformation should encode a documented mathematical definition. Simple returns, log returns, price differences, and percentage-point changes answer different questions and must not be mixed. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use small pure functions for repeatable transformations, preserve original columns, and test edge cases such as zero prices, nonpositive values, and the first observation in a series. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "For prices 100 and 103, the simple return is 3%; the log return is ln(1.03), approximately 2.956%. Store derived columns with clear names and units so downstream users can distinguish decimal returns from percentage display values. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Grouping, sorting, and time alignment",
        "body": [
          "Financial calculations often depend on order. A grouped cumulative product or lagged return is wrong if observations are not sorted within each asset and timestamps are not aligned consistently. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Sort explicitly by entity and time before applying lag, rolling, or cumulative operations. For joins, state whether matching is exact, nearest-prior, or based on a common calendar. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A market factor joined to an asset return should use information available at that timestamp; a careless nearest-date join can introduce look-ahead bias. Panel data workflows should check gaps and frequency consistency separately for each instrument rather than assuming a single complete calendar. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Aggregation and summary statistics",
        "body": [
          "Aggregation changes the unit of analysis. A mean daily return, compounded monthly return, and annualized arithmetic return are distinct statistics with different assumptions. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Name the aggregation window, weighting rule, denominator convention, and treatment of missing observations. Keep intermediate counts so a summary can be reconciled to source rows. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A monthly compounded return is the product of one plus each daily return minus one, not simply the sum unless an approximation is deliberately used. For portfolio reports, calculate asset-level and portfolio-level summaries from the appropriate return series; averaging asset volatilities does not produce portfolio volatility. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Validation and automated checks",
        "body": [
          "Data validation converts assumptions into executable rules. Assertions can detect impossible values, duplicate keys, unexpected date ranges, and transformations that violate known identities. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use unit tests for transformation functions and data-level checks for each new batch. Prefer explicit tolerances for floating-point comparisons and report the failing rows. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A return series should satisfy the identity between simple return and adjacent prices within a small numerical tolerance. Validation is especially important in automated research pipelines where a silent vendor schema change can alter results for weeks. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Reproducible analysis and reporting",
        "body": [
          "A reproducible analysis records code version, input vintage, parameters, environment, and output definitions. A notebook alone is not a reproducibility guarantee if it relies on hidden execution order or external mutable files. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Separate reusable functions from exploratory presentation, fix random seeds for simulations, and export machine-readable results alongside charts and narrative. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A monthly risk report should state the sample period, observation count, annualization convention, missing-data policy, and return definition. A reviewer should be able to regenerate key tables from a clean environment and trace every reported figure back to a source and transformation. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Calculate simple returns from consecutive prices and store the list in returns.",
      "starterCode": "prices = [100.0, 102.0, 99.0, 103.95]\nreturns = None",
      "testCode": "expected = [prices[i]/prices[i-1]-1 for i in range(1, len(prices))]\nassert len(returns) == len(prices)-1\nassert all(abs(a-b) < 1e-12 for a,b in zip(returns, expected))",
      "hint": "For each adjacent pair, divide the current price by the previous price and subtract one.",
      "solutionCode": "prices = [100.0, 102.0, 99.0, 103.95]\nreturns = [prices[i]/prices[i-1]-1 for i in range(1, len(prices))]"
    },
    "knowledgeCheck": {
      "prompt": "Which join is generally appropriate when attaching a market observation known at or before each asset timestamp?",
      "choices": [
        "An unrestricted nearest-date join",
        "A backward as-of join with a documented tolerance",
        "A forward fill from future market observations",
        "A Cartesian join followed by averaging"
      ],
      "answer": 1,
      "explanation": "A backward as-of join uses the latest observation available at or before the asset timestamp, reducing look-ahead risk. A tolerance and calendar policy should still be documented."
    }
  },
  {
    "courseId": "numpy",
    "courseTitle": "NumPy",
    "lessonId": "numpy-vectorization-broadcasting-linear-algebra",
    "lessonTitle": "Array computing, vectorization, broadcasting, and numerical linear algebra",
    "summary": "Understand NumPy’s array model and use vectorized operations, broadcasting, matrix algebra, and random generators safely.",
    "objectives": [
      "Explain shape, dtype, axis, and memory layout.",
      "Use broadcasting and vectorization without accidental shape expansion.",
      "Apply matrix operations and reproducible random simulation."
    ],
    "keyTerms": [
      "ndarray",
      "shape",
      "dtype",
      "axis",
      "broadcasting",
      "vectorization",
      "view",
      "random generator"
    ],
    "sections": [
      {
        "heading": "The ndarray abstraction",
        "body": [
          "A NumPy array is a homogeneous, multidimensional container whose shape and data type determine how values are interpreted and stored. Unlike a general Python list, it is designed for compact numerical computation. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Inspect shape, ndim, size, and dtype before applying operations. Shape is part of the mathematical meaning: a vector of observations and a matrix of scenarios should not be confused. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A matrix with 252 rows and 5 columns can represent 252 daily observations for five assets; the axis convention determines which dimension is reduced. Consistent array shapes make portfolio calculations explicit and help prevent accidental broadcasting across the wrong dimension. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Dtypes, precision, and numerical stability",
        "body": [
          "The dtype controls representation, range, and precision. Integer overflow, unintended object arrays, and low-precision floating point can produce incorrect or unstable calculations. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Choose floating-point types for returns and weights, retain integer types for identifiers where appropriate, and inspect dtype after concatenation or file loading. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A portfolio variance computed from rounded covariance entries may differ from one computed at full precision, especially when the matrix is ill-conditioned. Numerical reporting should distinguish precision in storage from economic accuracy in the input data; more decimal places do not repair noisy prices. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Vectorization and ufuncs",
        "body": [
          "Vectorization expresses elementwise numerical work as array operations rather than Python loops. Universal functions apply compiled operations elementwise and often improve speed and clarity. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Prefer expressions such as prices[1:]/prices[:-1]-1 for simple returns, while checking that the two slices have identical shapes and valid denominators. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "For a matrix of asset returns, subtracting a column mean from each observation can be done with broadcasting rather than nested loops. Vectorization is valuable in repeated simulation and portfolio calculations, but code should remain explicit about units and missing values. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Broadcasting and shape discipline",
        "body": [
          "Broadcasting aligns dimensions from the right and permits dimensions of size one to expand without copying the underlying data. It is powerful but can silently create a larger result than intended. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Write down the intended input and output shapes before combining arrays. Use reshape or newaxis to express row-versus-column orientation explicitly. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A vector of five portfolio weights can multiply a 252-by-5 return matrix elementwise; summing across the asset axis then yields 252 portfolio returns. Shape assertions are useful safeguards when a data feed changes the number or ordering of assets. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Indexing, slicing, and memory views",
        "body": [
          "Basic slicing often returns a view that shares memory with the original array, while advanced indexing generally returns a copy. Mutating a view can therefore change data elsewhere in a pipeline. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use explicit copies when an independent working array is required, and use boolean masks for well-defined filters. Avoid relying on implicit chained indexing. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A stress-scenario slice that is modified in place may unintentionally alter the original return matrix if it is a view. This distinction matters when the same raw observations feed multiple risk scenarios or model variants. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Linear algebra and portfolio geometry",
        "body": [
          "NumPy matrix operations map directly to linear algebra. Matrix multiplication, transpose, decompositions, and linear solves support covariance analysis, regression, and portfolio optimization. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use @ for matrix multiplication and solve linear systems rather than explicitly computing a matrix inverse when possible. Check symmetry and positive semidefiniteness before using covariance matrices. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Portfolio variance is wᵀΣw. With a covariance matrix Σ and weight vector w, the result is a scalar variance, not a vector of asset variances. Ill-conditioned covariance matrices can destabilize optimized weights; regularization and shrinkage should be justified and validated. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Random number generation and simulation",
        "body": [
          "Simulation requires a clearly defined stochastic model and reproducible random-number generation. Modern NumPy generators separate generator state from global legacy random state. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Create a Generator with a fixed seed for repeatable experiments, document distributions and parameters, and distinguish pseudo-random reproducibility from statistical validity. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A simulated normal shock is not a calibrated financial return model merely because it has the desired sample mean and variance. Monte Carlo estimates should report simulation count, seed, convergence diagnostics, and model limitations. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Performance, memory, and numerical checks",
        "body": [
          "Array code can still be inefficient if it creates many large temporary arrays or ignores memory layout. Performance should be measured on representative data rather than inferred from concise syntax. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Profile bottlenecks, avoid unnecessary copies, use stable reductions, and test numerical identities with tolerances. Chunk very large datasets when full in-memory computation is unnecessary. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A 10-million-row simulation may require chunked aggregation rather than retaining every intermediate scenario matrix. Reliable quantitative computing balances speed, memory, precision, and auditability; a fast result that cannot be reproduced is not a sound research result. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Compute portfolio returns for each row of asset_returns using weights and store them in portfolio_returns.",
      "starterCode": "asset_returns = [[0.01, 0.02], [-0.02, 0.01], [0.03, -0.01]]\nweights = [0.6, 0.4]\nportfolio_returns = None",
      "testCode": "expected = [sum(r*w for r,w in zip(row, weights)) for row in asset_returns]\nassert len(portfolio_returns) == len(expected)\nassert all(abs(a-b) < 1e-12 for a,b in zip(portfolio_returns, expected))",
      "hint": "Take the weighted sum across columns for every observation row.",
      "solutionCode": "asset_returns = [[0.01, 0.02], [-0.02, 0.01], [0.03, -0.01]]\nweights = [0.6, 0.4]\nportfolio_returns = [sum(r*w for r,w in zip(row, weights)) for row in asset_returns]"
    },
    "knowledgeCheck": {
      "prompt": "A 252-by-5 return array is multiplied elementwise by a 5-element weight vector. Which shape rule explains the operation?",
      "choices": [
        "The array is transposed automatically",
        "Broadcasting aligns the final dimension of length five",
        "NumPy repeats rows until all shapes match",
        "The weight vector is interpreted as a matrix inverse"
      ],
      "answer": 1,
      "explanation": "Broadcasting aligns dimensions from the right. A length-five vector is compatible with the final dimension of a 252-by-5 matrix."
    }
  },
  {
    "courseId": "pandas",
    "courseTitle": "Pandas",
    "lessonId": "pandas-indexing-time-series-joins",
    "lessonTitle": "Series, DataFrames, indexing, joins, and financial time series",
    "summary": "Use pandas concepts to structure tabular data, select observations safely, join datasets, and compute time-aware features.",
    "objectives": [
      "Distinguish labels from positions and use explicit indexing.",
      "Choose join keys and cardinality checks that preserve panel meaning.",
      "Construct time-series features without leakage."
    ],
    "keyTerms": [
      "Series",
      "DataFrame",
      "Index",
      "loc",
      "iloc",
      "merge cardinality",
      "resampling",
      "rolling window"
    ],
    "sections": [
      {
        "heading": "Series, DataFrames, and the index",
        "body": [
          "A Series is a labeled one-dimensional array and a DataFrame is a labeled two-dimensional table. The index is not merely a row number; it can encode dates, assets, or a composite key. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Inspect index type, uniqueness, monotonicity, and column dtypes before analysis. Decide whether identifiers belong in columns or in an index based on downstream operations. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A panel indexed by asset and date makes the observation key explicit, but a duplicate asset-date pair still violates the intended uniqueness constraint. In market data, a well-designed index supports alignment while a poorly designed index can create silent row expansion or missing matches. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Label-based and position-based selection",
        "body": [
          "Label-based selection uses index and column labels; position-based selection uses integer positions. Confusing the two is especially dangerous after sorting, filtering, or resetting an index. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use loc for labels and iloc for positions, and make row and column selections explicit. Avoid ambiguous chained assignment patterns. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Selecting the fifth row after a date sort is a positional operation, whereas selecting a named trading date is a label operation. Stable selection logic makes data transformations easier to review and less sensitive to changes in row ordering. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Filtering, assignment, and missing data",
        "body": [
          "Boolean masks define inclusion criteria, while assignment creates or updates variables. Missing values require explicit policies because arithmetic and comparisons may propagate or exclude them. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Build masks from named conditions, inspect filtered row counts, and use deliberate missing-value methods such as dropna or fillna only after identifying why values are absent. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Filtering to positive prices before calculating logarithms prevents undefined values, but excluding zero or negative records should trigger a data-quality investigation. Documented filters are essential for backtests because survivorship and availability filters can materially change the investable universe. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Groupby and split-apply-combine",
        "body": [
          "Groupby operations partition observations by one or more keys, apply a calculation, and combine the results. The grouping level determines the meaning of the resulting statistic. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use explicit group keys and aggregation names. Retain observation counts and sort results when time order matters. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Computing volatility by asset requires grouping returns by asset; computing a portfolio volatility requires first constructing portfolio returns. Groupwise transformations support cross-sectional ranking, rolling risk estimates, and borrower-level summaries, but aggregation should not erase relevant variation. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Joins and relational integrity",
        "body": [
          "A merge combines tables through keys. One-to-one, one-to-many, and many-to-many relationships have different row-count implications and should be declared and validated. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Check key uniqueness on the expected side, specify join type, inspect unmatched rows, and use cardinality validation when available. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Joining each daily asset return to multiple sector records duplicates observations and can inflate sample size unless the relationship is intentional. A data lineage report should record join keys, row counts before and after, unmatched records, and the expected relationship. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Time indexes, resampling, and frequency",
        "body": [
          "Time-series indexing supports calendar-aware slicing and resampling. Calendar frequency, trading frequency, and observation frequency are distinct concepts. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Parse timestamps consistently, set time zones deliberately, sort the index, and define whether resampling labels represent period start or end. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A monthly last-price series should use the final valid observation in each month; averaging daily prices answers a different question. Financial calendars include holidays and irregular sessions, so resampling should not manufacture tradable observations without an explicit rule. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Rolling and lagged features",
        "body": [
          "Rolling calculations summarize local windows, while shifts create lagged observations. Window size, minimum observations, and alignment determine whether a feature is available at a decision time. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Specify window and min_periods, inspect the first valid timestamp, and shift signals when the strategy assumes execution after signal formation. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A 20-day moving average used to trade at the same day close may be unavailable until that close is observed. Time-aware feature engineering is a central defense against look-ahead bias in predictive modeling and backtesting. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Reshaping, validation, and pipeline design",
        "body": [
          "Long and wide formats support different operations. Reshaping should preserve keys and be followed by checks that row counts, values, and missingness remain consistent. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Prefer tidy long-form records for relational joins and group operations; pivot only when a matrix representation is required for a model. Encapsulate repeatable steps in functions. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A wide price matrix is convenient for covariance estimation, while a long asset-date-price table is often safer for joins and audit trails. A robust pandas pipeline is explicit, deterministic, and testable, with data contracts at ingestion and invariants after every major transformation. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Calculate a three-observation rolling mean for values. Use only complete windows and store results in rolling_means.",
      "starterCode": "values = [1.0, 2.0, 4.0, 5.0, 8.0]\nwindow = 3\nrolling_means = None",
      "testCode": "expected = [sum(values[i-window+1:i+1])/window for i in range(window-1, len(values))]\nassert len(rolling_means) == len(expected)\nassert all(abs(a-b) < 1e-12 for a,b in zip(rolling_means, expected))",
      "hint": "The first complete window ends at index window - 1.",
      "solutionCode": "values = [1.0, 2.0, 4.0, 5.0, 8.0]\nwindow = 3\nrolling_means = [sum(values[i-window+1:i+1])/window for i in range(window-1, len(values))]"
    },
    "knowledgeCheck": {
      "prompt": "What is the main risk of a many-to-many merge when the analyst expects one row per asset-date?",
      "choices": [
        "It always sorts rows alphabetically",
        "It can multiply rows and implicitly reweight observations",
        "It removes all missing values",
        "It converts dates to integers"
      ],
      "answer": 1,
      "explanation": "A many-to-many merge can create a Cartesian expansion within duplicate keys, multiplying observations and distorting later statistics."
    }
  },
  {
    "courseId": "matplotlib-seaborn",
    "courseTitle": "Matplotlib and Seaborn",
    "lessonId": "matplotlib-seaborn-financial-visualization",
    "lessonTitle": "Statistical graphics and financial diagnostics",
    "summary": "Design accurate, interpretable charts for return distributions, time series, relationships, and model diagnostics.",
    "objectives": [
      "Choose chart forms that match the statistical question.",
      "Label axes, units, scales, and uncertainty clearly.",
      "Use visual diagnostics without confusing appearance with statistical evidence."
    ],
    "keyTerms": [
      "figure",
      "axes",
      "histogram",
      "ECDF",
      "log scale",
      "confidence interval",
      "faceting",
      "visual encoding"
    ],
    "sections": [
      {
        "heading": "A chart is an analytical argument",
        "body": [
          "A visualization encodes data through position, length, area, color, and shape. These encodings influence what viewers notice, so the chart type should follow the question rather than stylistic preference. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Identify the observation unit, comparison, and target quantity before plotting. Use position on a common scale for precise comparisons and avoid unnecessary three-dimensional effects. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A line chart is appropriate for a return path over time, while a bar chart may be better for comparing a small number of categorical risk estimates. Financial charts should make the horizon, currency, return convention, and benchmark explicit. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Time-series plots and scale",
        "body": [
          "A time-series plot reveals trend, volatility clustering, breaks, and missing intervals. Axis scaling changes visual emphasis and must be disclosed when it materially affects interpretation. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Plot timestamps in chronological order, use consistent units, and distinguish price levels from cumulative wealth or periodic returns. Avoid truncating axes in ways that exaggerate small differences. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A price series and a cumulative-return series may tell different stories because the starting price and compounding convention affect visual comparison. Use log scales for multiplicative growth only when the data are strictly positive and the interpretation is explained. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Histograms, density, and empirical distributions",
        "body": [
          "Histograms summarize distributions but depend on bin width and boundary choices. Kernel density curves smooth the data and can conceal tail observations or multimodality. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Report sample size and consider an empirical cumulative distribution function as a bin-free complement. Use consistent bins when comparing groups. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A return histogram with a normal reference curve can reveal skewness or heavy tails, but visual overlap is not a formal goodness-of-fit test. Tail-focused risk analysis should supplement central-distribution graphics with quantile and exceedance plots. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Scatterplots and dependence",
        "body": [
          "Scatterplots reveal nonlinear patterns, clusters, outliers, and heteroskedasticity that a correlation coefficient cannot describe. Overplotting can hide density in large samples. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use transparency, sampling, hexagonal binning, or small multiples when points overlap. Label units and distinguish explanatory from response variables. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A scatterplot of asset returns against market returns can reveal changing beta, asymmetric downside behavior, and influential crisis observations. A fitted line is a model summary, not proof of causality; report sample period and uncertainty where relevant. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Uncertainty and interval displays",
        "body": [
          "Point estimates alone can imply more certainty than the data support. Confidence intervals, prediction intervals, and bootstrap bands represent different sources of uncertainty. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Name the interval type and confidence level, explain the sampling or model assumptions, and avoid treating overlapping intervals as a definitive hypothesis test. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A forecast fan chart can display uncertainty widening with horizon, whereas a confidence interval around the conditional mean is generally narrower. Risk communication should show uncertainty and stress scenarios rather than a single precise-looking forecast path. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Faceting and visual comparisons",
        "body": [
          "Faceting creates aligned panels for categories, assets, or regimes. Shared axes support direct comparison, while free scales can reveal within-panel structure but hinder magnitude comparisons. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use shared scales when comparing levels; use separate scales only when the purpose is to inspect shape and the scale difference is clearly indicated. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Small multiples of rolling volatility across assets can expose synchronized spikes while preserving a common vertical scale. Faceted views are useful for portfolio monitoring, but too many panels can overwhelm the reader and obscure the main message. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Model diagnostics as graphics",
        "body": [
          "Residual-versus-fitted plots, Q-Q plots, leverage plots, and time-ordered residuals reveal different model failures. No single diagnostic establishes that a model is valid. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Pair plots with formal diagnostics and domain knowledge. Investigate patterns, influential observations, changing variance, and structural breaks before revising a model. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A funnel-shaped residual plot suggests nonconstant variance, while serial structure in time-ordered residuals suggests dependence not captured by the specification. Diagnostic graphics should be retained with model versions so that specification changes can be compared transparently. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Reproducible chart production",
        "body": [
          "A production chart should be deterministic, accessible, and understandable outside the notebook that created it. Styling should not substitute for metadata or careful statistical definitions. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Set figure dimensions, labels, units, legend order, date range, and export resolution explicitly. Use descriptive titles and captions that state the analytical takeaway. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A monthly performance chart should state whether returns are gross or net of fees and identify the benchmark and sample period. Store chart code with data version and parameters; review color accessibility and provide non-color cues where possible. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Given a list of daily returns, calculate cumulative wealth starting from 1.0 and store each period-end value in wealth.",
      "starterCode": "returns = [0.02, -0.01, 0.03]\nwealth = None",
      "testCode": "expected = []\nvalue = 1.0\nfor r in returns:\n    value *= 1+r\n    expected.append(value)\nassert len(wealth) == len(expected)\nassert all(abs(a-b) < 1e-12 for a,b in zip(wealth, expected))",
      "hint": "Compound one plus each return sequentially, beginning with initial wealth equal to one.",
      "solutionCode": "returns = [0.02, -0.01, 0.03]\nwealth = []\nvalue = 1.0\nfor r in returns:\n    value *= 1+r\n    wealth.append(value)"
    },
    "knowledgeCheck": {
      "prompt": "Which graphic is most useful for assessing whether regression residual variance changes with fitted values?",
      "choices": [
        "A pie chart of coefficient signs",
        "Residuals versus fitted values scatterplot",
        "A stacked bar chart of dates",
        "A choropleth map"
      ],
      "answer": 1,
      "explanation": "A residual-versus-fitted plot can reveal changing spread, curvature, and outliers. It is a diagnostic aid rather than a formal test by itself."
    }
  },
  {
    "courseId": "scipy",
    "courseTitle": "SciPy",
    "lessonId": "scipy-optimization-integration-distributions",
    "lessonTitle": "Scientific computing for quantitative models",
    "summary": "Apply numerical optimization, root finding, integration, and probability tools while understanding convergence and error.",
    "objectives": [
      "Select numerical methods appropriate to a problem’s structure.",
      "Interpret convergence, tolerances, and failure conditions.",
      "Use numerical routines for calibration and valuation tasks."
    ],
    "keyTerms": [
      "root finding",
      "bracketing",
      "Newton method",
      "quadrature",
      "objective function",
      "gradient",
      "tolerance",
      "convergence"
    ],
    "sections": [
      {
        "heading": "Numerical problems and mathematical formulation",
        "body": [
          "Scientific computing starts by translating a mathematical problem into a numerical task with defined inputs, outputs, constraints, and accuracy requirements. The method should follow the structure of the problem. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Distinguish solving f(x)=0, minimizing an objective, evaluating an integral, and sampling a distribution. Each task has different guarantees and failure modes. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Implied volatility calibration solves for a volatility parameter that makes a model price match an observed option price. A well-posed numerical formulation includes parameter bounds, units, objective scaling, and a criterion for acceptable error. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Root finding and bracketing",
        "body": [
          "A root is a value where a function equals zero. Bracketing methods require a sign change over an interval and can converge reliably when continuity assumptions hold. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Check endpoint signs, interval validity, and function behavior before iteration. A tolerance controls stopping precision, not model correctness. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "For a monotone option pricing function in volatility, a bracket can bound the implied volatility solution before a bisection or Brent-style method is used. Bracketing is often preferable to an unguarded Newton step when derivatives are unreliable or the initial guess is uncertain. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Newton methods and derivatives",
        "body": [
          "Newton’s method updates a candidate using the local derivative. It can converge rapidly near a well-behaved root but may diverge, stall, or leave feasible parameter ranges. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Inspect derivative magnitude, use line searches or bounds where appropriate, and retain a fallback method. A small step does not always imply a small residual. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A calibration parameter near a flat region of the pricing function can be poorly identified because small price changes correspond to large parameter changes. Report convergence status and residual, not merely the returned parameter value. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Optimization and objective design",
        "body": [
          "Optimization chooses parameters that minimize or maximize an objective. The objective’s scale, smoothness, constraints, and local minima affect the choice of solver. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Normalize variables where scales differ substantially, provide gradients when reliable, and inspect multiple starts for nonconvex problems. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A least-squares curve fit may weight every maturity equally, while a price-error objective may overweight expensive instruments unless normalized. Calibration design should reflect economic priorities and measurement uncertainty rather than convenience alone. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Numerical integration and quadrature",
        "body": [
          "Numerical quadrature approximates an integral using weighted function evaluations. Error estimates depend on smoothness, interval structure, and the integration algorithm. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Check integrability, domain boundaries, tail behavior, and convergence as tolerances tighten. Transform infinite intervals only with a mathematically valid mapping. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Expected payoff under a continuous risk-neutral distribution can be written as an integral of discounted payoff against a density. Compare numerical integration against analytic cases or independent methods when possible, especially for tail-sensitive prices. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Probability distributions and special functions",
        "body": [
          "Scientific libraries provide distribution functions, quantiles, and special functions that are difficult to implement robustly from scratch. Correct parameterization is essential. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Confirm whether a library parameter represents scale, rate, variance, or standard deviation. Test CDF and quantile consistency and handle boundary probabilities. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A Student-t model uses degrees of freedom to control tail thickness; confusing scale with standard deviation changes the fitted risk level. Distribution tools support risk estimates only when fitted parameters, sample selection, and tail assumptions are documented. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Conditioning, tolerances, and stability",
        "body": [
          "Conditioning describes sensitivity of a problem’s solution to perturbations in inputs, while stability describes how algorithmic errors behave during computation. These are related but distinct. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use scale-aware tolerances, monitor residuals and gradients, and test sensitivity to small perturbations in data and initial values. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A nearly singular covariance matrix can make an optimization problem sensitive to tiny changes in estimated correlations. Numerical confidence should reflect both algorithmic accuracy and statistical uncertainty in the input estimates. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Validation and calibration governance",
        "body": [
          "A solver’s success flag is not a guarantee that the financial model is appropriate. Numerical output should be checked against bounds, invariants, benchmarks, and economic intuition. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Retain initial guesses, bounds, tolerances, solver status, residuals, and model version. Compare independent methods and test edge cases. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "An implied volatility surface should be checked for missing quotes, implausible values, and static-arbitrage inconsistencies after pointwise calibration. Production calibration needs monitoring, reproducibility, fallback behavior, and escalation rules when convergence or market-data quality deteriorates. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Use bisection to approximate the root of f(x)=x²−2 on [1,2] after 40 iterations. Store the midpoint as root.",
      "starterCode": "low = 1.0\nhigh = 2.0\nroot = None",
      "testCode": "assert abs(root*root - 2.0) < 1e-10\nassert 1.0 < root < 2.0",
      "hint": "At each iteration, keep the half-interval whose endpoints have opposite signs.",
      "solutionCode": "low = 1.0\nhigh = 2.0\nfor _ in range(40):\n    mid = (low+high)/2\n    if mid*mid-2.0 > 0:\n        high = mid\n    else:\n        low = mid\nroot = (low+high)/2"
    },
    "knowledgeCheck": {
      "prompt": "What does a small solver tolerance establish?",
      "choices": [
        "That the model assumptions are correct",
        "That the optimizer found the global optimum",
        "A numerical stopping precision criterion, subject to method and problem behavior",
        "That parameter estimates have low statistical uncertainty"
      ],
      "answer": 2,
      "explanation": "A tolerance is a numerical criterion. It does not establish model validity, global optimality, or low sampling uncertainty."
    }
  },
  {
    "courseId": "object-oriented-python",
    "courseTitle": "Object-Oriented Programming",
    "lessonId": "object-oriented-python-quant-code-design",
    "lessonTitle": "Classes, composition, interfaces, and testing for quantitative software",
    "summary": "Design maintainable quantitative components using encapsulation, composition, explicit interfaces, and tests.",
    "objectives": [
      "Model financial concepts as cohesive objects with clear invariants.",
      "Prefer composition and dependency injection over unnecessary inheritance.",
      "Test object behavior and numerical edge cases."
    ],
    "keyTerms": [
      "class",
      "instance",
      "encapsulation",
      "invariant",
      "composition",
      "polymorphism",
      "dependency injection",
      "unit test"
    ],
    "sections": [
      {
        "heading": "Objects as state and behavior",
        "body": [
          "An object combines state with operations that preserve rules about that state. A class defines a reusable structure, while instances represent concrete portfolios, instruments, or model configurations. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Identify the data an object owns, the operations it supports, and invariants that must remain true after every operation. Avoid classes that merely bundle unrelated values. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A portfolio object may own positions and expose methods for market value and weights, while a pricing model may receive market inputs without owning the portfolio. Good object boundaries reflect domain concepts and make assumptions visible in the interface. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Encapsulation and invariants",
        "body": [
          "Encapsulation protects internal state from invalid mutation. An invariant is a condition that must always hold, such as nonnegative position quantities or weights summing to a specified total. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Validate inputs at construction and at public mutation boundaries. Prefer methods that express domain actions instead of exposing mutable internal structures. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A bond instrument can validate that maturity exceeds valuation date and that coupon frequency is positive before allowing yield calculations. Invariants prevent invalid states from propagating into downstream risk and valuation results. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Composition over inheritance",
        "body": [
          "Composition builds complex behavior from collaborating objects. Inheritance can express a genuine subtype relationship, but deep hierarchies often make quantitative models hard to extend and test. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use a portfolio composed of position objects, and inject pricing or market-data services rather than hard-coding dependencies inside the class. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A risk engine can accept any object implementing a valuation interface, allowing equity and option positions to be tested through the same workflow. Composition supports interchangeable model components and reduces coupling between financial logic and infrastructure. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Interfaces and polymorphism",
        "body": [
          "An interface specifies the operations a component promises to provide. Polymorphism allows different implementations to be used through a common contract without assuming they share internal details. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Define small methods such as price, cash_flows, or value_at rather than one universal object with many unrelated optional fields. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A European call and a fixed-income instrument can both expose a valuation method while implementing distinct payoff and discounting logic. Stable interfaces make it easier to add instruments, compare models, and run portfolio-wide calculations. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Immutability and reproducibility",
        "body": [
          "Immutable configuration reduces accidental changes during a calculation. Mutable market state should be separated from model parameters and captured with a timestamp or data version. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use immutable records for model configuration where practical, pass dependencies explicitly, and avoid hidden global state or mutable default arguments. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A backtest should preserve the parameter set and market-data snapshot used for each run so results can be reproduced later. Reproducibility is a design property: object lifecycles and dependencies should make the source of every result clear. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Exceptions and numerical contracts",
        "body": [
          "Exceptions communicate invalid inputs or failed operations. Numerical methods should define what happens when a price is unavailable, a matrix is singular, or a solver does not converge. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Raise specific exceptions for violated preconditions and return structured diagnostics for expected numerical failure. Do not silently replace failures with plausible-looking defaults. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A volatility calibration object should report non-convergence rather than return the last iterate as if it were a valid implied volatility. Explicit failure contracts are essential in automated valuation and risk pipelines where silent errors can have financial consequences. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Testing objects and collaborating components",
        "body": [
          "Unit tests verify local behavior; integration tests verify how objects collaborate. Tests should cover invariants, boundaries, error paths, and deterministic numerical examples. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use small fixtures, isolate external services, and test public behavior rather than private implementation details. Include tolerances for floating-point comparisons. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A portfolio test can verify that adding a position updates market value and that invalid quantities are rejected. Testability improves when classes have narrow responsibilities and dependencies are injected rather than created internally. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Design patterns for research systems",
        "body": [
          "Patterns such as Strategy, Factory, and Adapter can organize interchangeable models and external data interfaces. They should solve an actual design problem rather than add ceremony. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use a Strategy interface when several execution-cost models are interchangeable; use an Adapter when a vendor API differs from the internal market-data contract. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A backtester can select between fixed-spread and volume-impact cost models without changing portfolio accounting code. A maintainable quantitative system keeps domain rules, numerical algorithms, data access, and presentation concerns separate. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Implement a Position class with quantity and price attributes and a market_value method returning quantity times price.",
      "starterCode": "class Position:\n    def __init__(self, quantity, price):\n        pass\n    def market_value(self):\n        pass\nposition = Position(12, 25.0)\nvalue = position.market_value()",
      "testCode": "assert value == 300.0\nassert Position(-2, 10).market_value() == -20",
      "hint": "Assign both arguments to instance attributes using self, then return their product.",
      "solutionCode": "class Position:\n    def __init__(self, quantity, price):\n        self.quantity = quantity\n        self.price = price\n    def market_value(self):\n        return self.quantity * self.price\nposition = Position(12, 25.0)\nvalue = position.market_value()"
    },
    "knowledgeCheck": {
      "prompt": "Which design choice most directly supports substituting different pricing implementations in a portfolio engine?",
      "choices": [
        "Hard-code one pricing formula in every position",
        "Use a shared valuation interface with interchangeable implementations",
        "Store all model parameters in global variables",
        "Make every instrument inherit from one class with dozens of unrelated methods"
      ],
      "answer": 1,
      "explanation": "A small common interface allows different instrument implementations to be used consistently while keeping their internal valuation logic separate."
    }
  },
  {
    "courseId": "sql-financial-data",
    "courseTitle": "SQL for Financial Data",
    "lessonId": "sql-financial-data-relational-querying",
    "lessonTitle": "Relational modeling, joins, aggregation, and temporal SQL",
    "summary": "Formulate reliable SQL queries for financial datasets and reason about relational keys, joins, aggregation, and time filters.",
    "objectives": [
      "Explain primary keys, foreign keys, and table grain.",
      "Use filtering, aggregation, joins, and window functions appropriately.",
      "Avoid duplicate-counting and temporal leakage in financial queries."
    ],
    "keyTerms": [
      "relation",
      "primary key",
      "foreign key",
      "grain",
      "join",
      "GROUP BY",
      "window function",
      "CTE"
    ],
    "sections": [
      {
        "heading": "Relational tables and data grain",
        "body": [
          "A relational table represents rows with a defined grain, such as one trade, one daily asset observation, or one account snapshot. The grain determines which columns identify a unique record. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Define primary keys and foreign-key relationships before writing analytical queries. Check uniqueness and nullability rather than assuming identifiers are reliable. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A prices table keyed by asset_id and trade_date should contain one close per asset per session; duplicate keys require investigation. A clear relational model prevents accidental multiplication when transaction, instrument, and calendar tables are combined. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "SELECT, filtering, and NULL semantics",
        "body": [
          "SELECT chooses expressions and columns, while WHERE filters rows before aggregation. SQL NULL represents unknown or absent information and does not behave like an ordinary numeric value. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use IS NULL rather than equality to test missing values, and make date boundaries explicit. Avoid SELECT * in stable analytical pipelines. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A query for trades after a cutoff should use a documented inclusive or exclusive timestamp boundary and account for timezone conventions. Filtering policy affects sample coverage and should be recorded with the output, especially for historical backtests. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Aggregation and grouping",
        "body": [
          "GROUP BY partitions rows into groups and aggregate functions summarize each group. The selected columns must be compatible with the grouping semantics of the SQL engine. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Count observations alongside sums and averages. Distinguish COUNT(*) from COUNT(column), and check how NULL values are treated. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Monthly traded notional by instrument should aggregate transaction quantity times execution price and retain trade count for reconciliation. Aggregates should match the economic question: average trade size, total notional, and volume-weighted price are different measures. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Joins and cardinality",
        "body": [
          "Joins combine rows according to matching predicates. A one-to-many join expands rows by design; a many-to-many join can create large unintended multiplicities. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Validate key uniqueness on the expected one-side, specify join predicates, and compare row counts and totals before and after joining. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Joining each trade to multiple classification records can double-count notional unless classifications are effective-dated and unique at trade time. Join diagnostics are a core financial control because duplicated cash flows or positions can materially distort risk and performance. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Subqueries and common table expressions",
        "body": [
          "Subqueries and common table expressions break complex logic into named stages. They improve readability when each stage has a clear grain and purpose. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Name intermediate results, document filters, and avoid repeating subtly different expressions across report queries. Check execution plans for large tables. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A CTE can first aggregate trades to instrument-day, then join daily prices to compute turnover without joining raw trades to every price row. Modular queries are easier to review, optimize, and compare across reporting periods. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Window functions and time-series queries",
        "body": [
          "Window functions compute values across related rows while retaining row-level detail. PARTITION BY defines groups and ORDER BY defines sequence within each group. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Specify deterministic ordering and explicit frames. Distinguish ROWS frames from RANGE frames and understand how ties affect results. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "LAG(close) over each asset ordered by trade_date supports a prior-close return calculation without collapsing the daily rows. Window functions support rolling risk, ranking, lagged signals, and cumulative measures, but timestamp availability must still be respected. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Temporal joins and point-in-time correctness",
        "body": [
          "Financial reference data often changes over time. A current sector classification or index membership may not have been known historically. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use effective-from and effective-to intervals or point-in-time snapshots. Join each observation to the record valid at its timestamp. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A backtest using today’s index constituents for a decade of history introduces survivorship bias by excluding past constituents that later disappeared. Temporal data governance is essential for unbiased research and defensible historical reporting. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Performance, security, and reproducibility",
        "body": [
          "Query performance depends on table size, indexes, predicates, join order, and data layout. Security requires parameterized queries and least-privilege access. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Inspect query plans, filter early when logically valid, select only required columns, and bind user-supplied values as parameters rather than concatenating SQL strings. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A date-bounded query on an indexed trade_date may avoid scanning the full transaction history. Store query text, parameters, source snapshot, and result metadata so analytical extracts can be reproduced and audited. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Write a SQL query that returns one row per asset_id and the average daily_return from a table named asset_returns. Store the query string in sql_query.",
      "starterCode": "sql_query = None",
      "testCode": "normalized = \" \".join(sql_query.lower().split())\nassert \"select asset_id\" in normalized\nassert \"avg(daily_return)\" in normalized\nassert \"from asset_returns\" in normalized\nassert \"group by asset_id\" in normalized",
      "hint": "Select the grouping key and aggregate, then group by the same key.",
      "solutionCode": "sql_query = \"SELECT asset_id, AVG(daily_return) AS average_return FROM asset_returns GROUP BY asset_id\""
    },
    "knowledgeCheck": {
      "prompt": "Why can joining trades to an effective-dated classification table using asset_id alone be incorrect?",
      "choices": [
        "SQL cannot join numeric identifiers",
        "It may match multiple historical classifications and multiply rows",
        "It automatically drops all old trades",
        "AVG cannot be used after a join"
      ],
      "answer": 1,
      "explanation": "A key-only join can match multiple historical records. The join must also enforce the validity interval at the trade timestamp."
    }
  },
  {
    "courseId": "algorithms-data-structures",
    "courseTitle": "Algorithms and Data Structures",
    "lessonId": "algorithms-data-structures-quantitative-workloads",
    "lessonTitle": "Complexity, hash maps, heaps, sorting, and algorithmic design",
    "summary": "Choose data structures and algorithms suited to quantitative workloads and analyze their time and space costs.",
    "objectives": [
      "Estimate time and space complexity using Big-O notation.",
      "Use hash maps, heaps, and sorting for common financial data tasks.",
      "Recognize algorithmic trade-offs and test correctness under edge cases."
    ],
    "keyTerms": [
      "algorithm",
      "Big-O",
      "array",
      "hash map",
      "heap",
      "binary search",
      "stable sort",
      "invariant"
    ],
    "sections": [
      {
        "heading": "Problem formulation and correctness",
        "body": [
          "An algorithm is a finite sequence of operations that maps valid inputs to outputs. Correctness requires that it produces the intended result for all inputs within the stated domain, not just a familiar example. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Specify input constraints, output format, edge cases, and invariants before optimizing. A proof idea or test suite should explain why the procedure works. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A trade-matching routine must define how equal timestamps, partial fills, and duplicate order identifiers are handled. In quantitative systems, a fast algorithm that mishandles edge cases can create incorrect positions, P&L, or risk estimates. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Time and space complexity",
        "body": [
          "Big-O notation describes how resource use grows with input size, abstracting away constant factors. It helps compare approaches as datasets become larger. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Identify the dominant operation and how often it runs. Distinguish worst-case, average-case, and amortized complexity where relevant. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A nested scan over n trades and n quotes may require O(n²) comparisons, while sorting and a two-pointer merge can often reduce work substantially. Benchmarking remains important because memory access, vectorization, and implementation details affect real runtime beyond asymptotic notation. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Arrays, lists, and access patterns",
        "body": [
          "Arrays and dynamic lists provide efficient indexed access, while insertion or deletion in the middle may require shifting elements. Data layout influences cache behavior and memory use. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Choose sequential scans for ordered data and avoid repeated front deletion from array-backed lists. Use slices or iterators carefully to control copies. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A rolling window over returns can be maintained incrementally rather than recomputing the full window sum for every date. Large market histories often benefit from contiguous numerical storage and streaming algorithms that avoid retaining unnecessary copies. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Hash maps and sets",
        "body": [
          "Hash maps support average constant-time key lookup by mapping keys to buckets. Performance depends on hash distribution, collision handling, and the cost of hashing keys. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use immutable, well-defined keys and account for worst-case behavior. Sets are useful for membership tests and duplicate detection. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A dictionary keyed by asset identifier can retrieve the latest state for each instrument without scanning every position for each update. Hash-based indexes are useful for joins and event processing, but key normalization and collision-safe equality remain essential. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Sorting and binary search",
        "body": [
          "Sorting orders records under a comparison rule, while binary search locates a value in an already sorted sequence. The precondition of sorted input is critical. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use a consistent ordering key and decide how ties and missing values are handled. Binary search reduces comparisons from linear to logarithmic growth. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "Searching for the most recent quote before a timestamp can use binary search on sorted quote times. Stable sorting preserves relative order among equal keys and can matter when event ordering determines state transitions. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Heaps and priority queues",
        "body": [
          "A heap maintains a partial order that exposes the minimum or maximum element efficiently. It does not keep every element fully sorted. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Use a heap when repeatedly retrieving the next extreme value, and use a bounded heap to maintain top-k observations without sorting the entire dataset. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A streaming monitor can retain the ten largest absolute price moves using a bounded priority queue as observations arrive. Heaps support event simulation, scheduling, top-k screening, and order-book-like operations, but they do not replace a full matching engine. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Streaming and online algorithms",
        "body": [
          "Streaming algorithms process observations incrementally with limited memory. They are valuable when data are too large to store or when low-latency updates are required. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Maintain sufficient statistics where possible, define reset behavior, and test numerical drift. Some quantities require storing more history or accepting approximation. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A running mean can be updated from each new return without retaining the full sample; exact historical quantiles require more sophisticated storage or approximation. Online risk monitoring should document whether reported metrics are exact, windowed, or approximate and how state is recovered after restart. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      },
      {
        "heading": "Testing, profiling, and algorithm selection",
        "body": [
          "Algorithm selection balances correctness, complexity, memory, maintainability, and workload characteristics. Optimization should follow measurement rather than intuition. This section establishes the relevant abstraction and the conditions under which it is useful. Start from the observation unit and the question being answered; then make data types, dimensions, time ordering, and domain assumptions explicit before choosing an implementation.",
          "Test empty inputs, repeated values, sorted and reverse-sorted inputs, ties, and extreme sizes. Profile realistic workloads and compare outputs against a simple reference implementation. In practice, test the operation on a small hand-worked example, inspect intermediate values, and add assertions for the expected shape, range, key uniqueness, or numerical tolerance. This makes the reasoning auditable and exposes edge cases before they contaminate a larger analysis.",
          "A fast rolling-volatility routine should be checked against a straightforward recomputation on a small dataset before deployment. Production quantitative code needs performance budgets, reproducible benchmarks, and clear fallback behavior when input assumptions are violated. In quantitative finance, implementation details affect valuation, portfolio weights, risk estimates, and research conclusions. Record conventions and limitations, compare against a simple benchmark where possible, and do not interpret computational precision as evidence that the underlying financial model is correct."
        ],
        "formula": null
      }
    ],
    "codingExercise": {
      "prompt": "Implement a single-pass maximum drawdown from a list of portfolio wealth values. Store the non-positive drawdown as max_drawdown.",
      "starterCode": "wealth = [1.0, 1.1, 1.05, 1.2, 0.9, 1.0]\nmax_drawdown = None",
      "testCode": "peak = wealth[0]\nexpected = 0.0\nfor value in wealth:\n    peak = max(peak, value)\n    expected = min(expected, value/peak-1)\nassert abs(max_drawdown-expected) < 1e-12\nassert max_drawdown <= 0",
      "hint": "Track the running peak and the most negative value divided by that peak minus one.",
      "solutionCode": "wealth = [1.0, 1.1, 1.05, 1.2, 0.9, 1.0]\npeak = wealth[0]\nmax_drawdown = 0.0\nfor value in wealth:\n    peak = max(peak, value)\n    max_drawdown = min(max_drawdown, value/peak-1)"
    },
    "knowledgeCheck": {
      "prompt": "Which data structure is best suited to repeatedly retrieving the smallest pending event time?",
      "choices": [
        "A stack",
        "A priority queue implemented with a heap",
        "An unsorted linked list with full scan",
        "A set with no ordering"
      ],
      "answer": 1,
      "explanation": "A min-heap exposes the smallest element efficiently and supports repeated insertion and removal without sorting the entire collection after every update."
    }
  }
];
export const phase16DepthExpansionStage1D = Object.fromEntries(content.map(item => [item.courseId, deepDive(item)]));
