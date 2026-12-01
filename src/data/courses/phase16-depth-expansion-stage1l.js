// Phase 16 · Stage 1L: final nine course deep dives, completing first-pass coverage of the 90-course catalog.
const content = [
  {
    "courseId": "probability-introduction",
    "lessonId": "probability-foundations-and-financial-events",
    "title": "Probability Foundations: Events, Conditioning, and Financial Decisions",
    "summary": "Develop a rigorous probability model for financial events, from sample spaces and counting through conditional probability, independence, and Bayes’ rule.",
    "objectives": [
      "Define sample spaces, events, complements, unions, and intersections using set notation.",
      "Apply probability axioms, counting rules, conditional probability, and Bayes’ theorem.",
      "Translate financial uncertainty into explicit events and assess model assumptions."
    ],
    "terms": [
      "sample space",
      "event algebra",
      "probability measure",
      "complement",
      "conditional probability",
      "independence",
      "Bayes’ theorem",
      "law of total probability"
    ],
    "sections": [
      [
        "Modeling experiments and sample spaces",
        "A probability model begins by specifying an experiment and its sample space Ω, the set of outcomes regarded as possible. In finance, an experiment might be the next-day return, a borrower’s one-year default status, or whether a portfolio breaches a loss threshold. The outcome space must match the question and horizon.",
        "A discrete sample space can list outcomes, while a continuous one may use intervals on the real line or regions in a multidimensional space. Events are subsets of Ω, and the event algebra must be rich enough to represent the questions being asked. Changing the horizon or information set changes the experiment.",
        "For a daily return R, the event {R < −0.02} means a loss exceeding two percent over that day, not a two-percent loss over a month. Define units, currency, valuation time, and treatment of missing observations before estimating probabilities. Ambiguous event definitions make later calculations uninterpretable."
      ],
      [
        "Axioms and event algebra",
        "A probability measure P assigns numbers to events and satisfies non-negativity, normalization P(Ω)=1, and countable additivity for disjoint events. These axioms imply familiar rules rather than requiring each rule to be memorized independently. They also constrain any empirical frequency estimate intended to represent a coherent probability model.",
        "The complement rule gives P(Aᶜ)=1−P(A), while inclusion–exclusion gives P(A∪B)=P(A)+P(B)−P(A∩B). The intersection term prevents double counting outcomes that belong to both events. For three or more events, the same principle extends through alternating intersections.",
        "Suppose a portfolio has a 4% probability of a market-loss event and a 3% probability of a liquidity event, with 1% probability of both. The probability of at least one event is 6%, not 7%. Overlapping risk categories must be combined with their intersections."
      ],
      [
        "Counting and equally likely outcomes",
        "When outcomes are equally likely, probability can be calculated as the number of favorable outcomes divided by the total number of outcomes. Permutations count ordered selections, whereas combinations count unordered selections. The distinction matters whenever order changes the outcome being modeled.",
        "For n distinct objects, there are n! orderings; choosing k objects without regard to order gives n!/[k!(n−k)!] combinations. These formulas rely on distinct objects and uniform weighting. If outcomes have unequal likelihoods, counting alone does not determine probability.",
        "A random selection of five securities from a universe of twenty has C(20,5) possible unordered portfolios under a uniform selection design. Real portfolio weights are not generally uniform, and liquidity or eligibility constraints alter the sample space. Counting is a design calculation, not an empirical return model."
      ],
      [
        "Unions, intersections, and dependence",
        "The union A∪B represents at least one event occurring, while A∩B represents both events occurring. These operations are essential when defining compound risk scenarios such as a market decline accompanied by a funding shock. A joint event is not determined by its marginal probabilities alone.",
        "The Fréchet bounds state max(0,P(A)+P(B)−1) ≤ P(A∩B) ≤ min(P(A),P(B)). They show how little can be inferred about joint risk without dependence information. Independence is a much stronger assumption that fixes the intersection at P(A)P(B).",
        "During stressed markets, credit deterioration and liquidity pressure may become more likely together. Estimating each marginal probability separately can therefore understate the chance of a joint event. Dependence should be examined in relevant regimes, not assumed from a convenient baseline."
      ],
      [
        "Conditional probability",
        "Conditional probability P(A|B)=P(A∩B)/P(B) measures the probability of A within the subset of outcomes where B occurred, provided P(B)>0. Conditioning changes the reference population and often changes the relevant denominator. It does not automatically imply that B causes A.",
        "The multiplication rule P(A∩B)=P(A|B)P(B) follows directly from the definition. Reversing the conditioning requires Bayes’ theorem; P(A|B) and P(B|A) are generally different because their denominators differ.",
        "A bank may ask for the probability of default given that a borrower has entered arrears. This conditional rate is not the same as the probability of arrears given default. Confusing the two can distort early-warning thresholds and loss forecasts."
      ],
      [
        "Independence and repeated trials",
        "Events A and B are independent when P(A∩B)=P(A)P(B), equivalently when conditioning on either event leaves the probability of the other unchanged where defined. Independence is a statement about the joint distribution, not merely a small observed correlation.",
        "For independent Bernoulli trials with constant success probability p, the count of successes in n trials is binomial. The model additionally assumes identical trial probabilities and independence across trials. Serial clustering, changing regimes, or common shocks violate this simple repeated-trial structure.",
        "A binomial model can approximate the number of defaults in a homogeneous pool only when the default indicators are sufficiently independent and share a common probability. Shared macroeconomic exposure produces default clustering, making a dependence model necessary for portfolio credit risk."
      ],
      [
        "Total probability and Bayes’ theorem",
        "If B₁,…,Bₖ partition Ω, then P(A)=ΣᵢP(A|Bᵢ)P(Bᵢ). This law decomposes an event across mutually exclusive states. Bayes’ theorem reverses conditional probabilities by combining likelihoods with prior state probabilities.",
        "Bayes’ theorem gives P(Bⱼ|A)=P(A|Bⱼ)P(Bⱼ)/P(A). A numerical calculation should identify the prior, likelihood, and evidence explicitly. The denominator is a weighted average likelihood and ensures the posterior probabilities sum to one.",
        "A credit analyst can update a prior default probability after observing a warning signal. Even a signal with a high true-positive rate may have modest positive predictive value when default is rare. Base rates are therefore indispensable when interpreting model alerts."
      ],
      [
        "Empirical probabilities and model risk",
        "Relative-frequency estimates approximate probabilities when observations are generated by a stable process and the sample is representative. A large sample reduces sampling noise under suitable assumptions, but it does not repair selection bias, data errors, or a changing data-generating process.",
        "For an event observed x times in n trials, the empirical estimate is x/n. Its approximate standard error under an independent Bernoulli model is √[p(1−p)/n]. Dependence reduces effective sample size, while rare events require particularly careful uncertainty reporting.",
        "A historical 1% daily loss frequency based on a short sample is not a guarantee that future frequency will be 1%. Tail estimates are sensitive to regime changes, overlapping observations, and measurement choices. Report confidence intervals and scenario analysis alongside point estimates."
      ]
    ],
    "check": {
      "question": "If P(A)=0.04, P(B)=0.03, and P(A∩B)=0.01, what is P(A∪B)?",
      "choices": [
        "0.06",
        "0.07",
        "0.01",
        "0.12"
      ],
      "answer": 0,
      "explanation": "Use inclusion–exclusion: P(A∪B)=P(A)+P(B)−P(A∩B)=0.04+0.03−0.01=0.06. The overlap must be subtracted once."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "p_a=0.04\np_b=0.03\np_both=0.01\np_union=None",
      "solutionCode": "p_a=0.04\np_b=0.03\np_both=0.01\np_union=p_a+p_b-p_both",
      "testCode": "assert abs(p_union-0.06)<1e-12",
      "hint": "Subtract the joint probability once to avoid double counting the overlap."
    }
  },
  {
    "courseId": "python-fundamentals",
    "lessonId": "python-for-quantitative-research-workflows",
    "title": "Python for Quantitative Research: Reliable Data and Numerical Workflows",
    "summary": "Move beyond syntax to build reproducible Python workflows for financial data, numerical calculations, validation, and research-quality reporting.",
    "objectives": [
      "Use Python data structures and functions to represent financial observations and calculations.",
      "Write defensive numerical code with explicit validation, exceptions, and tests.",
      "Structure reproducible analysis workflows and understand floating-point limitations."
    ],
    "terms": [
      "mutability",
      "iterable",
      "function contract",
      "exception handling",
      "floating-point arithmetic",
      "unit test",
      "module",
      "reproducibility"
    ],
    "sections": [
      [
        "Python execution model and types",
        "Python executes statements by evaluating expressions and binding names to objects. Names do not contain values in the way a fixed-width numeric variable might in a lower-level language; they refer to objects with types and behavior. Understanding this model helps explain assignment, aliasing, and mutation.",
        "Integers have arbitrary precision in ordinary Python, while floats usually use IEEE 754 binary floating-point. A decimal such as 0.1 cannot be represented exactly in binary, so repeated calculations can accumulate tiny rounding differences. Type conversion should be deliberate rather than implicit.",
        "Financial calculations often combine dates, identifiers, prices, and returns. A date string is not interchangeable with a timestamp, and a percentage represented as 5 is not the same as 0.05. Validate units and types at data boundaries before performing calculations."
      ],
      [
        "Collections and data modeling",
        "Lists preserve order and allow mutation, tuples provide immutable ordered groupings, dictionaries map keys to values, and sets represent unique elements. Choosing a structure based on the meaning of the data makes code easier to reason about and reduces accidental data corruption.",
        "A dictionary keyed by ticker can support direct instrument lookup, while a list of dated observations preserves sequence. Iteration order and uniqueness requirements should be explicit. Nested mutable objects can be shared by reference, so copying and aliasing deserve attention in stateful workflows.",
        "A return series should retain chronological order; converting it to a set would destroy that order and remove repeated values. A mapping from instrument identifier to metadata is more appropriate for lookups. Data structure choice is part of analytical correctness, not merely style."
      ],
      [
        "Functions and contracts",
        "A function packages a calculation behind a named interface. Parameters define required inputs, a return value defines the output, and a docstring can record units, assumptions, and edge cases. Small functions make numerical logic independently testable and reusable across research notebooks and applications.",
        "A robust function validates preconditions, computes a result, and either returns a meaningful value or raises a clear exception. Avoid hidden dependence on global variables because it makes results sensitive to execution order and complicates reproducibility. Prefer explicit arguments and deterministic behavior.",
        "A function computing simple returns should reject zero or negative prices and should state whether it expects prices or already-computed returns. Silent coercion can turn malformed financial data into plausible but incorrect outputs. Contracts prevent downstream portfolio metrics from inheriting invalid inputs."
      ],
      [
        "Control flow and iteration",
        "Conditional statements select behavior based on explicit predicates, while loops and comprehensions transform collections. Iteration should make the observation order and stopping condition clear, especially when a calculation depends on the prior state such as compounded wealth or a running maximum.",
        "For simple returns rₜ, wealth evolves recursively as Wₜ=Wₜ₋₁(1+rₜ). This is a stateful recurrence, so the order of observations matters. A cumulative product or explicit loop can implement it, but sorting or filtering must occur before the recurrence.",
        "A drawdown calculation requires both current wealth and the historical peak. Recomputing each period from the original capital would lose path dependence. Choose a transparent loop when the state transition is central to the financial interpretation."
      ],
      [
        "Numerical stability and precision",
        "Floating-point arithmetic approximates real-number arithmetic with finite precision. Addition of values with very different magnitudes can lose small contributions, and algebraically equivalent expressions can have different numerical stability. Tolerances should reflect scale and the purpose of the calculation.",
        "Use math.isclose or an absolute and relative tolerance when comparing floating-point outputs. Avoid exact equality for computed decimals. For sums of many values, math.fsum can reduce accumulated rounding error; for money requiring exact decimal representation, Decimal may be appropriate.",
        "A backtest assertion should test that a metric is within a justified tolerance rather than requiring bit-for-bit equality. Rounding every intermediate return can introduce systematic distortion. Preserve precision during computation and round only for presentation or contractual monetary rules."
      ],
      [
        "Exceptions, validation, and testing",
        "Exceptions communicate that a computation cannot proceed under its stated contract. Raise ValueError for invalid values, TypeError for inappropriate types where useful, and avoid broad exception handling that hides the source of failure. Input validation belongs close to the system boundary.",
        "Unit tests should cover ordinary values, boundaries, malformed inputs, and invariants. For a return function, test a rising price, a falling price, a zero denominator, and the identity that a flat price produces zero return. Tests should verify meaning, not just execution.",
        "A financial data pipeline can fail silently if missing prices are converted to zero or malformed strings are ignored. Explicit exceptions make the failure visible and auditable. A test suite cannot prove a model is economically valid, but it can catch implementation regressions."
      ],
      [
        "Modules, environments, and reproducibility",
        "A module separates reusable functions from a script’s execution flow. Imports should be explicit, dependencies should be documented, and configuration should be separated from code. A reproducible project records data provenance, package versions, parameters, and the code revision used for each result.",
        "Randomized procedures should use an explicit random-number generator and seed when exact replication is required. A seed alone does not guarantee reproducibility across all library versions or parallel execution settings, so environment details also matter.",
        "A research result should be traceable from source data through transformations, parameter choices, and final tables. Notebooks are useful for exploration, but production workflows benefit from functions, tests, version control, and scripted execution from a clean environment."
      ],
      [
        "Performance and readable research code",
        "Readable code reduces the cost of review and makes assumptions visible. Profile before optimizing; algorithmic complexity often matters more than micro-optimizing syntax. Vectorized numerical libraries can improve throughput, but their behavior and missing-value conventions must be understood.",
        "For n observations, a nested pairwise loop may require O(n²) operations, while a single pass over a series is O(n). Choosing the appropriate algorithm can change whether a portfolio-scale computation is practical. Measure runtime on representative data rather than guessing.",
        "A fast calculation that mishandles dates, missing observations, or units is not an improvement. Keep a clear reference implementation for critical calculations and compare optimized results against it on test cases. Performance, correctness, and maintainability should be assessed together."
      ]
    ],
    "check": {
      "question": "Why should a function that computes simple returns reject a previous price of zero?",
      "choices": [
        "The return denominator would be zero, making the ratio undefined.",
        "Python cannot store zero.",
        "A zero price always means a 100% gain.",
        "It improves runtime."
      ],
      "answer": 0,
      "explanation": "The simple return is Pₜ/Pₜ₋₁−1. A zero denominator makes the expression undefined, so the function should fail explicitly rather than produce a misleading result."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "prices=[100,105,99]\nreturns=[]",
      "solutionCode": "prices=[100,105,99]\nreturns=[prices[i]/prices[i-1]-1 for i in range(1,len(prices))]",
      "testCode": "assert len(returns)==2 and abs(returns[0]-0.05)<1e-12 and abs(returns[1]+0.05714285714285716)<1e-12",
      "hint": "Loop over adjacent prices and divide each current price by the immediately preceding price, then subtract one."
    }
  },
  {
    "courseId": "cpp-quant-finance",
    "lessonId": "cpp-performance-and-memory-safe-finance",
    "title": "C++ for Quantitative Finance: Performance, Types, and Memory Safety",
    "summary": "Understand how modern C++ supports performance-sensitive financial systems while preserving correctness through types, resource ownership, and disciplined interfaces.",
    "objectives": [
      "Explain compilation, static types, value semantics, and the role of the standard library.",
      "Use vectors, algorithms, functions, and templates conceptually for numerical finance.",
      "Identify resource-lifetime and memory-safety risks in performance-sensitive code."
    ],
    "terms": [
      "compilation",
      "static typing",
      "RAII",
      "value semantics",
      "std::vector",
      "template",
      "iterator",
      "undefined behavior"
    ],
    "sections": [
      [
        "Compilation and the C++ execution model",
        "C++ source is translated by a compiler into machine code, with compilation and linking stages that expose errors before runtime. Static types allow many mistakes to be detected early and enable optimization. Build configuration, compiler version, and library versions are part of reproducibility.",
        "A declaration such as double price = 101.25 establishes a floating-point type, while std::size_t is commonly used for container sizes. Type conversions can lose information, and signed/unsigned comparisons can behave unexpectedly. Compiler warnings should be treated as useful feedback.",
        "Low-latency market-data handlers and pricing engines may need predictable execution and memory behavior. C++ can provide that control, but performance depends on data layout, algorithms, compiler options, and system architecture rather than the language name alone."
      ],
      [
        "Containers and data locality",
        "The standard library provides containers such as std::vector, std::array, std::map, and std::unordered_map. A vector stores elements contiguously, supporting efficient sequential traversal and cache locality. Container selection should follow access patterns and mutation requirements.",
        "Appending to a vector is amortized constant time, while inserting near its beginning requires shifting elements. Reallocation can invalidate pointers and iterators. Reserve capacity when a useful size estimate is available, but do not retain references across operations that may reallocate.",
        "A large time series is often naturally represented as a vector of observations because numerical routines scan it sequentially. A map may suit ordered timestamp lookup, but its node-based storage can have different memory and cache costs. Benchmark representative workloads."
      ],
      [
        "Functions, interfaces, and value semantics",
        "Functions should express a narrow operation with explicit inputs and outputs. Passing large objects by const reference can avoid copying, while returning small values is often efficient and clear. Interfaces should state ownership and mutation behavior so callers know what may change.",
        "C++ distinguishes values, references, pointers, and const-qualified access. A reference must bind to an existing object, while a pointer can represent an optional address and may be null. Lifetime errors arise when a reference or pointer outlives its target.",
        "A pricing function that receives immutable market data should generally not mutate that data. Explicit const interfaces make this contract visible and allow reviewers to distinguish calculation from state changes in a trading system."
      ],
      [
        "RAII and resource lifetime",
        "Resource Acquisition Is Initialization (RAII) ties resource lifetime to object lifetime. Constructors acquire resources and destructors release them, so scope exit handles cleanup during normal control flow and exception unwinding. This pattern is central to robust modern C++.",
        "Smart pointers such as std::unique_ptr express exclusive ownership, while std::shared_ptr represents shared ownership with reference counting. Raw pointers are often best treated as non-owning observers. Ownership should be designed explicitly to avoid leaks, double deletion, and cycles.",
        "Market-data sockets, file handles, locks, and allocated buffers are resources that must be released reliably. RAII reduces cleanup paths and helps prevent failures that occur only under exceptional market or network conditions."
      ],
      [
        "Templates and generic numerical code",
        "Templates allow functions and classes to operate on types known at compile time. Generic algorithms such as std::sort can work with many containers and comparison rules without duplicating implementations. Template constraints and clear type requirements improve diagnostics and maintainability.",
        "A templated rolling statistic can accept different numeric types or iterators, but the algorithm must define its assumptions about ordering, missing values, and arithmetic. Generic code is not automatically safe: type requirements and overflow behavior still matter.",
        "Reusable numerical components can support prices, returns, and risk vectors, but their interfaces should prevent mixing incompatible units. Strong wrapper types or explicit naming can help distinguish price levels, percentages, and basis points."
      ],
      [
        "Numerical computation and precision",
        "C++ built-in floating-point types provide fast approximate arithmetic. double is common for scientific calculations, but it does not represent every decimal exactly. Integer overflow, cancellation, and accumulation error remain possible and should be considered in algorithm design.",
        "For a sum of many returns or cash flows, accumulation order can affect rounding. Pairwise or compensated summation can improve accuracy. Financial systems may require decimal or fixed-point representations for specific cash and settlement rules, depending on legal and operational requirements.",
        "Pricing and risk engines should use numerical tolerances justified by model scale and validation requirements. Do not assume that more decimal digits imply more accuracy; model assumptions and input uncertainty can dominate machine precision."
      ],
      [
        "Concurrency and deterministic systems",
        "Concurrency allows independent work to execute simultaneously, but shared mutable state introduces races and nondeterministic behavior. Threads, mutexes, atomics, and task systems each have costs. Parallelization should follow a clear ownership and synchronization design.",
        "A data race on unsynchronized shared memory is undefined behavior in C++. Immutable snapshots and message passing can reduce contention. Deterministic reduction order is important when parallel aggregation changes floating-point summation order.",
        "Parallel scenario valuation can reduce latency when scenarios are independent. However, a race in shared portfolio state can produce irreproducible exposures or P&L. Validate parallel results against a serial baseline and test under realistic load."
      ],
      [
        "Testing, profiling, and production controls",
        "C++ correctness requires compiler diagnostics, unit tests, integration tests, sanitizers, and profiling. AddressSanitizer and UndefinedBehaviorSanitizer can expose memory and language-level defects during development. Performance measurements should be made with representative inputs and realistic release builds.",
        "Benchmark both average and tail latency; a system with low mean latency may still have unacceptable high-percentile delays. Separate warm-up, allocation, I/O, and computation costs where possible. Keep tests deterministic and record build metadata.",
        "A fast strategy engine must also fail safely when inputs are stale, malformed, or unavailable. Performance targets should never justify unchecked memory access or suppressed errors. Release review should combine numerical validation, operational controls, and measured latency."
      ]
    ],
    "check": {
      "question": "Which C++ principle ties resource cleanup to object lifetime?",
      "choices": [
        "RAII",
        "Template specialization",
        "Operator precedence",
        "Loop unrolling"
      ],
      "answer": 0,
      "explanation": "RAII associates acquisition and release with object construction and destruction, allowing scope-based cleanup even when exceptions occur."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "prices=[100.0,101.0,99.0]\nreturns=[]",
      "solutionCode": "prices=[100.0,101.0,99.0]\nreturns=[prices[i]/prices[i-1]-1.0 for i in range(1,len(prices))]",
      "testCode": "assert len(returns)==2 and abs(returns[0]-0.01)<1e-12 and abs(returns[1]-(99/101-1))<1e-12",
      "hint": "This Python analogue reinforces the adjacent-observation calculation that a C++ vector-based implementation would perform."
    }
  },
  {
    "courseId": "git-software-development",
    "lessonId": "git-reproducible-quant-research",
    "title": "Git and Software Development: Reproducible Quantitative Research",
    "summary": "Apply version control, branching, review, testing, and release discipline to quantitative research where code and data changes affect reported results.",
    "objectives": [
      "Explain commits, branches, merges, and immutable project history.",
      "Use review and automated testing to control changes to analytical code.",
      "Design reproducible research releases that record code, data, and configuration versions."
    ],
    "terms": [
      "repository",
      "commit",
      "branch",
      "merge",
      "conflict",
      "tag",
      "pull request",
      "continuous integration"
    ],
    "sections": [
      [
        "Repositories and snapshots",
        "A Git repository stores project history as a sequence of commits. A commit records a snapshot of tracked content together with metadata and parent relationships; it is not simply a folder backup. This history allows a researcher to inspect how a calculation or assumption evolved.",
        "The working tree contains current files, the index stages selected changes, and a commit records the staged snapshot. This separation supports small, focused commits. A useful commit message states the intent and analytical consequence of the change.",
        "When a risk metric changes after a code revision, the repository can identify the exact implementation that produced an earlier report. Version history is necessary for auditability, but it does not by itself preserve external datasets or package environments."
      ],
      [
        "Branches and parallel development",
        "A branch is a movable reference to a commit, allowing work to proceed independently from the main line. Feature branches isolate experiments and make it easier to compare alternatives before integrating them. Branches are lightweight, so they can be used frequently.",
        "A branch does not copy the entire repository; it identifies a line of development. Switching branches changes the working tree to the selected snapshot. Uncommitted changes should be understood before switching to avoid accidental mixing of unrelated work.",
        "A researcher can test a new volatility estimator on a branch while the approved implementation remains unchanged. Experimental results should be labeled as provisional until reviewed and merged with tests that demonstrate intended behavior."
      ],
      [
        "Merging and conflict resolution",
        "Merging integrates histories from different branches. Git can automatically combine changes when edits do not conflict, but overlapping edits may require a human decision. A conflict is a signal that the intended combined behavior needs review.",
        "A merge commit can preserve both parent histories, while fast-forward integration moves a branch reference when no divergence exists. Rebase rewrites commit ancestry and should be used carefully on shared branches. The chosen workflow should be consistent across the team.",
        "A conflict in a portfolio constraint is not merely textual. Choosing one side may change leverage, concentration, or risk limits. Review the resulting logic and rerun relevant tests rather than resolving conflicts solely to make the merge complete."
      ],
      [
        "Code review and analytical review",
        "A pull request or merge request provides a structured place to inspect changes, discuss assumptions, and run automated checks. Reviewers should examine both implementation details and the research claim that motivates the change. Small changes are easier to reason about than large mixed-purpose revisions.",
        "A strong review asks whether inputs are point-in-time, units are consistent, missing data are handled, and tests cover boundary cases. Numerical outputs should be compared with a trusted baseline or independently derived calculation where practical.",
        "In quantitative research, code review should include model risk questions: does the new parameter use future information, did a universe filter change, and are transaction costs applied consistently? A clean diff is useful only when the analytical implications are understood."
      ],
      [
        "Testing and continuous integration",
        "Automated tests execute when code changes and provide rapid feedback about regressions. Unit tests target small functions, integration tests check components together, and end-to-end tests validate user-visible workflows. Continuous integration makes the checks repeatable.",
        "A test pipeline should run deterministic checks, static analysis, formatting rules, and relevant builds. Randomized tests should use controlled seeds or property-based invariants. A passing suite means only that specified behaviors passed under tested conditions.",
        "A change to return compounding should trigger tests for positive, negative, and zero returns, as well as invalid input. Financial model review also needs independent validation; a test that reproduces the same mistaken formula is not evidence of correctness."
      ],
      [
        "Data and environment versioning",
        "Git is designed primarily for source code and text, not large evolving market datasets. Record stable dataset identifiers, checksums, vendor snapshots, extraction timestamps, and transformation code. Large artifacts may require dedicated storage or data-versioning tools.",
        "A reproducible run can be described by a tuple containing code commit, data snapshot, dependency environment, configuration, and random seed. If any component is missing, exact reproduction may be impossible even when the source code is unchanged.",
        "A backtest report should identify the price-data vendor snapshot and corporate-action treatment used. A Git commit cannot reconstruct a vendor’s revised historical dataset unless that data version is separately retained and accessible."
      ],
      [
        "Release management and rollback",
        "A release tag identifies a particular commit as a named version. Semantic versioning can communicate whether changes are patches, backward-compatible features, or breaking changes, although teams should define the policy explicitly. Release notes summarize user-visible and analytical changes.",
        "A rollback restores a known-good code version, but it does not automatically reverse database migrations, external side effects, or decisions already made using a flawed result. Operational rollback plans must cover dependent systems and data state.",
        "For a production risk report, retain the exact code and inputs associated with each published result. If a defect is discovered, identify affected reports, quantify impact, and issue corrected outputs rather than silently replacing the implementation."
      ],
      [
        "Research workflow and team standards",
        "A disciplined workflow starts with a hypothesis, creates an isolated branch, records a small change, runs tests, requests review, and merges only after acceptance. The process creates traceability from research question to implementation and release.",
        "Repository conventions should specify naming, formatting, test commands, data handling, secrets management, and review requirements. Credentials must not be committed; use environment variables or a managed secret store and rotate exposed keys promptly.",
        "Version control improves collaboration but cannot guarantee sound economics, secure deployment, or unbiased research. Combine it with data governance, independent model review, documented assumptions, and controlled access to sensitive datasets."
      ]
    ],
    "check": {
      "question": "What does a Git commit primarily represent?",
      "choices": [
        "A snapshot of tracked project content with history metadata",
        "A live connection to a market-data vendor",
        "A guaranteed backup of every external dataset",
        "A deployment to production"
      ],
      "answer": 0,
      "explanation": "A commit records a repository snapshot and links it to its parent history. External data and runtime environments require separate preservation."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "commits=[(\"a\",None),(\"b\",\"a\"),(\"c\",\"a\"),(\"d\",\"b\"),(\"e\",\"c\")]\nparents={name:parent for name,parent in commits}\ncommon=None",
      "solutionCode": "commits=[(\"a\",None),(\"b\",\"a\"),(\"c\",\"a\"),(\"d\",\"b\"),(\"e\",\"c\")]\nparents={name:parent for name,parent in commits}\ndef ancestors(node):\n    seen=set()\n    while node is not None:\n        seen.add(node)\n        node=parents[node]\n    return seen\ncommon=max(ancestors(\"d\") & ancestors(\"e\"), key=lambda x: len(ancestors(x)))",
      "testCode": "assert common==\"a\"",
      "hint": "Trace parent links from each commit to find the shared ancestor in this simplified commit graph."
    }
  },
  {
    "courseId": "financial-markets-introduction",
    "lessonId": "financial-markets-mechanics-and-instruments",
    "title": "Financial Markets: Market Structure, Instruments, and Price Formation",
    "summary": "Connect market participants, trading venues, order mechanics, and core instruments to the price and risk data used in quantitative finance.",
    "objectives": [
      "Explain primary and secondary markets and the roles of major participants.",
      "Distinguish market, limit, stop, and auction execution mechanics.",
      "Relate equity, bond, FX, futures, and options cash flows to their risks."
    ],
    "terms": [
      "primary market",
      "secondary market",
      "bid–ask spread",
      "market depth",
      "limit order",
      "market order",
      "clearing",
      "settlement"
    ],
    "sections": [
      [
        "Why financial markets exist",
        "Financial markets connect entities seeking capital with investors allocating savings and risk. Primary markets create or issue claims, while secondary markets allow existing claims to trade. Secondary-market liquidity can support primary issuance by making investors more willing to hold tradable instruments.",
        "Market prices aggregate orders, information, constraints, and expectations. They are not necessarily frictionless estimates of fundamental value. Trading costs, asymmetric information, inventory risk, and market design all affect the price at which transactions occur.",
        "A quantitative analyst must understand whether a price is an executable quote, a last trade, an evaluated bond price, or an end-of-day mark. These observations have different meanings and should not be treated as interchangeable inputs."
      ],
      [
        "Participants and market organization",
        "Issuers, investors, dealers, brokers, exchanges, clearing houses, custodians, and regulators perform distinct functions. Dealers may provide immediacy by holding inventory, while brokers route client orders and exchanges operate trading systems under defined rules.",
        "Markets may be exchange-traded, dealer-intermediated, or organized through electronic request-for-quote systems. Transparency, access, tick sizes, trading hours, and reporting rules vary by venue and instrument. Fragmentation can make a consolidated market view difficult.",
        "Execution quality depends on participant incentives and venue rules. A displayed quote may not represent all available liquidity, particularly in fragmented or over-the-counter markets. Data coverage and venue selection therefore influence backtest assumptions."
      ],
      [
        "Order types and execution",
        "A market order prioritizes execution but accepts price uncertainty; a limit order sets a price boundary but may not execute. Stop orders become active after a trigger, with the resulting execution price potentially different from the stop level.",
        "A limit order joins or improves displayed liquidity depending on price and venue priority rules. Queue position, hidden liquidity, cancellations, and partial fills matter. A marketable limit order can combine price protection with immediate execution up to its limit.",
        "A backtest that assumes every limit order fills whenever the market touches its price ignores queue priority and available size. Fill models should account for order placement, market volume, latency, and partial execution."
      ],
      [
        "Quotes, spreads, and depth",
        "The bid is the highest displayed buying price and the ask is the lowest displayed selling price. The quoted spread is ask minus bid, while the midpoint is their average. Depth describes displayed quantity available at different price levels.",
        "The relative spread divides the quoted spread by a reference price, often the midpoint. Effective spread compares an execution price with the midpoint at the relevant decision time. Realized spread evaluates the execution against a later midpoint and reflects subsequent price movement.",
        "A narrow spread does not guarantee low total trading cost. Large orders may consume several levels of depth and move prices. Analysts should distinguish quoted spread, effective spread, market impact, and fees when evaluating implementation."
      ],
      [
        "Equities and corporate actions",
        "An equity share represents a residual ownership claim with rights defined by corporate law and security terms. Returns include price changes and distributions, while corporate actions such as splits, rights issues, and mergers alter the interpretation of historical prices.",
        "A split changes share count and quoted price without creating economic value by itself. Total-return calculations must account for dividends and reinvestment conventions. Delisted securities and changing index membership matter when constructing historical universes.",
        "Using unadjusted prices across a split can create a fictitious extreme return. Using adjusted prices without understanding the adjustment convention can also introduce errors, especially when aligning price histories with executable trading prices."
      ],
      [
        "Bonds, rates, and foreign exchange",
        "A bond promises contractual cash flows subject to issuer credit and instrument terms. Its price is the discounted value of expected payments under a yield convention, while duration approximates sensitivity to yield changes. FX quotes express one currency in units of another and require a consistent base/quote convention.",
        "For small yield changes, ΔP/P≈−D_modΔy, with convexity improving the approximation for larger moves. FX forward points reflect interest-rate differentials and market conventions, not a simple directional forecast. Day-count and settlement conventions affect cash-flow valuation.",
        "A bond’s yield is not a guaranteed realized return if the bond is sold early or defaults. An FX return changes sign depending on quote direction. Quantitative systems should store instrument conventions explicitly rather than infer them from ticker strings."
      ],
      [
        "Derivatives and clearing",
        "Futures and forwards specify future transactions, while options create asymmetric rights and obligations. Swaps exchange cash-flow streams under contractual terms. Derivative valuation depends on underlying prices, rates, volatility, time, and contract details.",
        "Exchange-traded futures are typically standardized and centrally cleared with margining, while forwards are often bilateral. Initial and variation margin create funding needs even when a derivative has no large initial purchase price. Options have nonlinear sensitivities.",
        "A futures position can generate daily variation-margin cash flows that differ from an equity position’s financing pattern. A derivatives risk system must model collateral, expiry, roll, contract multipliers, and settlement details."
      ],
      [
        "Market data and practical risk",
        "Market data includes trades, quotes, order books, reference data, corporate actions, and event timestamps. Data quality requires checking units, time zones, stale observations, crossed markets, duplicates, and instrument identifiers.",
        "A valid research record should distinguish event time, publication time, receipt time, and processing time. Asynchronous feeds can create apparent arbitrage that cannot be captured. Survivorship and look-ahead biases can enter through reference data as well as prices.",
        "Before modeling a market, document the instrument universe, venue coverage, trading calendar, currency, and adjustment rules. Market literacy is a prerequisite for interpreting model output: a mathematically correct statistic can still describe an impossible trade."
      ]
    ],
    "check": {
      "question": "Which order type prioritizes execution while accepting price uncertainty?",
      "choices": [
        "Market order",
        "Limit order",
        "Good-till-cancelled instruction only",
        "Stop-limit order in every circumstance"
      ],
      "answer": 0,
      "explanation": "A market order seeks immediate execution at available prices, whereas a limit order constrains the acceptable price and may remain unfilled."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "bid=99.8\nask=100.2\nmidpoint=None\nrelative_spread=None",
      "solutionCode": "bid=99.8\nask=100.2\nmidpoint=(bid+ask)/2\nrelative_spread=(ask-bid)/midpoint",
      "testCode": "assert abs(midpoint-100.0)<1e-12 and abs(relative_spread-0.004)<1e-12",
      "hint": "Compute the midpoint first, then divide the quoted spread by that midpoint."
    }
  },
  {
    "courseId": "financial-risk-management",
    "lessonId": "integrated-financial-risk-governance",
    "title": "Financial Risk Management: Measurement, Aggregation, and Governance",
    "summary": "Integrate market, credit, liquidity, operational, and model risks into a coherent framework for measurement, limits, stress testing, and governance.",
    "objectives": [
      "Classify material financial and non-financial risk exposures.",
      "Connect risk measures, aggregation, stress testing, and capital decisions.",
      "Design limits, escalation, and model governance around risk appetite."
    ],
    "terms": [
      "risk appetite",
      "risk taxonomy",
      "exposure",
      "risk aggregation",
      "limit framework",
      "stress testing",
      "economic capital",
      "model risk"
    ],
    "sections": [
      [
        "Risk taxonomy and interconnections",
        "Financial risk management begins with a taxonomy that identifies market, credit, liquidity, operational, legal, conduct, and model risks. Categories help assign ownership, but real losses often cross boundaries. A market shock can create counterparty stress, funding pressure, and operational strain simultaneously.",
        "Risk identification should specify the source, exposure, event, transmission channel, and potential consequence. A risk register is useful only when it links to measurable indicators, accountable owners, and controls. Classification should be stable enough for comparison but flexible enough to capture new threats.",
        "A bank holding derivatives faces market movements in the underlying, counterparty default, collateral calls, funding liquidity, and valuation-model uncertainty. Treating each risk silo independently can conceal common drivers and correlated tail outcomes."
      ],
      [
        "Risk appetite and governance",
        "Risk appetite expresses the types and amount of risk an organization is willing to accept while pursuing its objectives. It should connect strategy to measurable limits, escalation thresholds, and responsibilities. A statement without operational metrics is difficult to enforce.",
        "A limit framework may include exposure, sensitivity, VaR, expected shortfall, concentration, liquidity horizon, and stress-loss limits. Metrics should have clear scope, frequency, ownership, and breach procedures. Limits are complementary rather than interchangeable.",
        "A trading desk can remain within a VaR limit while accumulating concentrated exposure to a single issuer or illiquid instrument. Governance should therefore combine aggregate measures with granular controls and qualitative judgment."
      ],
      [
        "Measurement and model selection",
        "Risk measurement translates uncertain outcomes into quantities useful for decisions. Sensitivity measures describe local changes, scenario analysis describes specified shocks, and distribution-based measures summarize modeled outcomes. Each measure answers a different question and inherits assumptions from its data and model.",
        "A risk model should define horizon, confidence level, valuation basis, aggregation method, and treatment of nonlinearity. Backtesting compares forecasts with realized outcomes, while benchmarking and sensitivity analysis probe model dependence. No single diagnostic establishes universal validity.",
        "A one-day market-risk measure may not capture the time needed to liquidate a large position. Credit losses evolve over longer horizons and depend on default, recovery, and exposure. Match measurement horizon to the risk-management decision."
      ],
      [
        "Aggregation and diversification",
        "Portfolio risk depends on the joint distribution of exposures, not just the sum of standalone risk numbers. Covariance-based aggregation works under particular assumptions, while nonlinear and tail-dependent risks may require scenario or simulation methods. Diversification is conditional on dependence behavior.",
        "For two linear exposures, variance is σₚ²=w₁²σ₁²+w₂²σ₂²+2w₁w₂ρσ₁σ₂. Correlation can rise during stress, and nonlinear instruments may require full revaluation. Aggregation across business units also requires consistent definitions and units.",
        "A portfolio that appears diversified under calm-period correlations can suffer simultaneous losses during a systemic event. Report concentration and stress results alongside average covariance-based risk, and avoid treating historical correlation as a fixed structural parameter."
      ],
      [
        "Liquidity, funding, and collateral",
        "Market liquidity concerns the ability to transact without excessive price impact; funding liquidity concerns the ability to meet cash obligations. Collateral and margin calls connect the two. A solvent institution can still fail if cash cannot be raised when required.",
        "Liquidity analysis should consider cash-flow timing, asset liquidation horizons, haircuts, concentration, encumbrance, and contingent outflows. Stress tests should combine market shocks with wider spreads, lower depth, higher margin, and reduced funding access.",
        "A futures portfolio may be economically hedged yet face large variation-margin calls after a volatility shock. Risk governance must monitor cash buffers and collateral eligibility, not just net market exposure."
      ],
      [
        "Stress testing and scenario analysis",
        "Stress testing evaluates outcomes under severe but plausible conditions, while reverse stress testing asks what conditions could make a business model or institution fail. Scenarios should be coherent narratives translated into market, credit, funding, and operational variables.",
        "A scenario design records shock size, horizon, path, dependencies, management actions, and valuation assumptions. Sensitivity analysis can vary scenario parameters to identify nonlinearities. Historical scenarios are informative but cannot represent every future combination of risks.",
        "A rate shock can affect bond values, mortgage prepayments, derivative collateral, customer behavior, and funding costs. A useful scenario follows these transmission channels rather than shocking each risk factor independently without economic consistency."
      ],
      [
        "Controls, escalation, and resilience",
        "Controls reduce the likelihood or impact of risk events. Preventive controls constrain activity before loss, detective controls identify emerging problems, and corrective controls restore safe operation. Control design should be proportionate to exposure and tested regularly.",
        "Breach procedures should define notification timing, temporary restrictions, remediation ownership, and approval authority. Near misses and limit overrides provide evidence about control effectiveness. Repeated exceptions can indicate that limits or incentives are poorly designed.",
        "An automated trading system needs kill switches, stale-data checks, order-size limits, and broker connectivity controls. These safeguards do not eliminate market risk, but they can prevent a technical fault from escalating into uncontrolled exposure."
      ],
      [
        "Capital, reporting, and model governance",
        "Capital frameworks translate risk into resources intended to absorb losses, but regulatory capital, economic capital, and liquidity buffers serve different purposes. Reports should communicate uncertainty, concentration, scenario outcomes, and decisions rather than only headline numbers.",
        "Model governance includes inventory, tiering, independent validation, change control, performance monitoring, and documented limitations. Overrides should be justified and recorded. A model’s approval status should not be interpreted as proof that it remains appropriate under changed conditions.",
        "Senior decision-makers need concise reporting that links risk metrics to actions and accountability. A dashboard with many indicators but no thresholds or ownership can obscure emerging problems. Governance closes the loop from measurement to decision and follow-up."
      ]
    ],
    "check": {
      "question": "Which statement best describes risk aggregation?",
      "choices": [
        "It depends on joint behavior and dependence among exposures.",
        "It is always the sum of standalone VaRs.",
        "It eliminates model uncertainty.",
        "It assumes all risks are independent."
      ],
      "answer": 0,
      "explanation": "Portfolio risk depends on how exposures co-move, including dependence in stressed states. Simple addition or independence assumptions can misstate aggregate risk."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "vol1=0.12\nvol2=0.08\nweight1=0.6\nweight2=0.4\ncorr=0.25\nportfolio_vol=None",
      "solutionCode": "vol1=0.12\nvol2=0.08\nweight1=0.6\nweight2=0.4\ncorr=0.25\nportfolio_var=weight1**2*vol1**2+weight2**2*vol2**2+2*weight1*weight2*corr*vol1*vol2\nportfolio_vol=portfolio_var**0.5",
      "testCode": "assert abs(portfolio_vol-0.08579044235810887)<1e-12",
      "hint": "Apply the two-asset variance formula, including the covariance term, then take the square root."
    }
  },
  {
    "courseId": "financial-data-analysis",
    "lessonId": "financial-data-analysis-from-source-to-signal",
    "title": "Financial Data Analysis: From Raw Records to Defensible Signals",
    "summary": "Build a disciplined workflow for importing, cleaning, aligning, transforming, exploring, and communicating financial datasets without introducing avoidable bias.",
    "objectives": [
      "Assess data provenance, quality, timestamps, and missingness.",
      "Compute and interpret returns, descriptive statistics, and dependence measures.",
      "Construct leakage-aware analytical datasets and communicate limitations."
    ],
    "terms": [
      "data provenance",
      "missingness mechanism",
      "corporate action",
      "resampling",
      "winsorization",
      "look-ahead bias",
      "survivorship bias",
      "data lineage"
    ],
    "sections": [
      [
        "Data provenance and observation design",
        "A financial dataset is defined by more than its column names. Source, instrument coverage, timestamp meaning, currency, units, adjustment policy, and revision history determine what each row represents. A reproducible analysis documents these choices before calculating summary statistics.",
        "Distinguish event time from publication and receipt time. A macroeconomic value may describe one month but become available later and may subsequently be revised. Joining on the observation period instead of the availability timestamp can leak future information into a historical model.",
        "A backtest should only use records that were available when the strategy made its decision. Preserve original vendor fields and transformation metadata so analysts can reconstruct how a feature was formed and detect changes in source methodology."
      ],
      [
        "Cleaning and data-quality diagnostics",
        "Cleaning should identify errors without silently erasing economically meaningful extremes. Check duplicates, impossible values, stale prices, inconsistent identifiers, currency mismatches, and missing observations. Every rule should be documented and its impact measured.",
        "Missingness may be completely at random, conditionally related to observed variables, or related to the missing value itself. Dropping missing rows can therefore change the sample composition. Forward filling may be reasonable for some state variables but dangerous for prices or traded quotes.",
        "A stale quote can create an artificial zero return followed by a large catch-up move. Replacing it with an interpolated price may hide the data problem and invent a non-executable path. Flag stale observations and report how exclusions affect conclusions."
      ],
      [
        "Corporate actions and adjusted prices",
        "Splits, dividends, rights issues, mergers, and delistings affect the relationship between recorded prices and investor wealth. Price adjustment conventions must be understood before calculating returns. Total-return series include distributions under a specified reinvestment convention.",
        "For a split ratio of k new shares per old share, historical per-share prices are scaled by 1/k while share quantities scale by k. Dividend-adjusted series apply additional factors. Vendor conventions and adjustment timestamps can differ, so validation against event records is valuable.",
        "A strategy simulation needs internally consistent price and share data. Adjusted historical prices can support return analysis but may not be directly executable prices. Keep a distinction between analytical total-return series and actual trading-price records."
      ],
      [
        "Returns, scaling, and aggregation",
        "Simple return is Pₜ/Pₜ₋₁−1, while log return is ln(Pₜ/Pₜ₋₁). Simple returns compound multiplicatively and log returns add across time for positive prices. The choice affects aggregation, interpretation, and approximation quality.",
        "For small r, ln(1+r)≈r, but the approximation deteriorates for large moves. Annualizing mean returns and volatility requires assumptions about sampling frequency and dependence. A 252-day convention is common for daily equity data, not a universal constant.",
        "A report should state whether returns are simple or logarithmic, gross or net of costs, and measured in which currency. Mixing conventions can create inconsistent performance comparisons and incorrect portfolio aggregation."
      ],
      [
        "Exploratory statistics and distributions",
        "Mean, median, quantiles, variance, skewness, and kurtosis summarize different aspects of a distribution. Financial returns often exhibit heavy tails, volatility clustering, and asymmetry, so a normal approximation may be inadequate for risk decisions.",
        "Sample variance depends on the denominator convention, and standard deviation is sensitive to outliers. Quantiles are more robust to extreme magnitudes but become unstable in the far tail when sample sizes are small. Always report sample size and missingness alongside estimates.",
        "A mean daily return close to zero can coexist with material drawdowns and tail losses. Distribution summaries should be paired with time-series plots, drawdown analysis, and stress scenarios rather than treated as a complete description of investment risk."
      ],
      [
        "Dependence, covariance, and rolling analysis",
        "Covariance measures joint variation in original units, while correlation standardizes covariance to a dimensionless measure between −1 and 1. Neither statistic alone captures all nonlinear or tail dependence. Rolling estimates reveal time variation but introduce window and sample-size choices.",
        "For assets X and Y, covariance is E[(X−μX)(Y−μY)] and correlation divides it by σXσY. Pairwise deletion can use different observation sets for different pairs, potentially producing a non-positive-semidefinite correlation matrix.",
        "Portfolio construction uses covariance information, but unstable estimates can create extreme weights. Compare rolling and full-sample estimates, apply shrinkage when justified, and examine stress-period dependence rather than assuming a single correlation matrix is permanent."
      ],
      [
        "Feature engineering and leakage control",
        "Feature engineering transforms raw observations into model inputs such as lagged returns, volatility, momentum, valuation ratios, and event indicators. Each feature needs an economic rationale, an availability timestamp, and a defined lookback window.",
        "A rolling statistic at time t should use only observations available by t. Centered windows, backward filling, global standardization, and target-informed filtering can leak future information. Fit transformations on training data and apply frozen parameters to validation data.",
        "A z-score computed using the full sample embeds future means and variances into earlier observations. In a walk-forward design, calculate the mean and standard deviation from the permitted historical window and update them according to the intended deployment schedule."
      ],
      [
        "Visualization and analytical communication",
        "Visualizations should expose patterns and limitations rather than decorate a report. Time-series plots reveal regime changes, histograms show distribution shape, scatterplots show pairwise structure, and drawdown charts communicate path-dependent losses. Axis scales and sample selection can materially affect interpretation.",
        "Annotate units, frequency, sample dates, and transformations. Avoid misleading dual axes and truncated scales. When plotting many assets, use consistent definitions and explain whether observations are aligned, normalized, or adjusted. Visual evidence should be paired with numerical summaries.",
        "A polished chart cannot establish causality or out-of-sample predictability. State what the figure supports, what it does not establish, and which data-quality checks were performed. Include reproducible code and source metadata so another analyst can recreate the result."
      ]
    ],
    "check": {
      "question": "Why must a historical feature use only data available at the decision timestamp?",
      "choices": [
        "To prevent look-ahead bias.",
        "To guarantee stationarity.",
        "To eliminate transaction costs.",
        "To make all features normally distributed."
      ],
      "answer": 0,
      "explanation": "Using future information creates look-ahead bias and overstates what a strategy could have known at the time of the decision."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "prices=[100,102,99,103]\nreturns=[]\nwealth=1.0",
      "solutionCode": "prices=[100,102,99,103]\nreturns=[prices[i]/prices[i-1]-1 for i in range(1,len(prices))]\nwealth=1.0\nfor r in returns:\n    wealth*=1+r",
      "testCode": "assert len(returns)==3 and abs(wealth-(103/100))<1e-12",
      "hint": "Calculate adjacent simple returns and compound them; the final wealth ratio should telescope to the last price divided by the first."
    }
  },
  {
    "courseId": "transaction-costs",
    "lessonId": "transaction-costs-and-execution-modeling",
    "title": "Transaction Costs and Slippage: From Quotes to Net Returns",
    "summary": "Decompose trading costs into explicit fees, spread, impact, delay, and financing, then build execution-aware estimates of strategy net performance.",
    "objectives": [
      "Distinguish quoted, effective, and realized spreads and explicit fees.",
      "Estimate implementation shortfall and market impact using transparent assumptions.",
      "Incorporate turnover, capacity, and uncertainty into net-of-cost backtests."
    ],
    "terms": [
      "implementation shortfall",
      "quoted spread",
      "effective spread",
      "market impact",
      "slippage",
      "participation rate",
      "turnover",
      "capacity"
    ],
    "sections": [
      [
        "Economic decomposition of trading costs",
        "Trading costs are the difference between a theoretical decision price and the economic outcome of implementing a trade. They include commissions, exchange fees, bid–ask spread, market impact, delay, taxes, borrow, and financing. The relevant components depend on instrument and execution venue.",
        "Implementation shortfall compares the actual portfolio outcome with a specified decision benchmark, including unfilled quantity where relevant. A cost model must define the benchmark timestamp and sign convention. Costs can be measured per share, in currency, or as basis points of traded notional.",
        "A strategy with positive gross alpha may become unprofitable after turnover and execution costs. Cost analysis should be performed at the portfolio and trade level, because average per-trade estimates can conceal concentration in expensive names or stressed periods."
      ],
      [
        "Bid–ask spread and execution benchmarks",
        "The quoted spread is the displayed ask minus bid, while the effective spread measures how far an execution occurs from the midpoint at the decision time. The realized spread compares execution with a later midpoint and reflects subsequent price movement.",
        "For trade direction q∈{−1,+1}, effective spread in currency can be expressed as 2q(P_exec−P_mid). The factor of two reports a round-trip equivalent. The exact convention must be stated, especially for midpoint or auction executions.",
        "A buy at the ask incurs a spread cost relative to midpoint even if the market price does not move. For illiquid assets, displayed quotes may be stale or small, so effective execution data are more informative than quoted spread alone."
      ],
      [
        "Market impact and order size",
        "Market impact is the price movement associated with executing an order. It depends on order size relative to market liquidity, volatility, urgency, information content, and market conditions. Temporary impact may partly reverse, while permanent impact may reflect information or lasting inventory effects.",
        "A simple empirical model may relate impact in basis points to volatility and the square root of participation or order size relative to daily volume. Such relationships are approximations requiring calibration by asset, venue, and execution horizon. Extrapolation beyond observed sizes is risky.",
        "A model calibrated on small orders should not be applied unchanged to a trade that represents a large fraction of daily volume. Capacity analysis asks how net performance changes as capital and order size increase, not merely whether a signal remains statistically significant."
      ],
      [
        "Slippage, latency, and execution uncertainty",
        "Slippage is the difference between an expected execution price and the realized fill price under a stated benchmark. It can arise from price movement, latency, partial fills, queue position, and changes in available liquidity. A backtest should not assume the decision price is always executable.",
        "Separate signal timestamp, order submission, venue arrival, fill, and portfolio marking. Delayed execution can turn a profitable signal into a loss when prices move adversely. Partial fills require explicit treatment of residual quantity and the opportunity cost of non-execution.",
        "A strategy using closing prices to generate a signal after the close cannot generally fill at that same close. Shift execution to a feasible subsequent price or model an auction order with realistic cutoff and fill assumptions."
      ],
      [
        "Fees, taxes, borrow, and financing",
        "Explicit costs include broker commissions, exchange and clearing fees, taxes, and custody charges. Short positions may incur borrow fees and recall risk, while leveraged positions incur financing costs. These costs vary by market, instrument, account, and time.",
        "A per-share fee model differs from a notional-based fee model. For a short position, borrow cost can be approximated as notional × annual borrow rate × days/365, subject to the broker’s accrual convention. Financing rates may reset and collateral terms may change.",
        "A backtest that assumes free shorting can overstate returns, especially for hard-to-borrow securities. Record fee schedules and borrow assumptions by date where possible, and test higher-cost scenarios to understand sensitivity."
      ],
      [
        "Turnover and portfolio-level cost",
        "Turnover measures how much portfolio value is traded over a period, but conventions differ between one-way and two-way turnover. Costs should be applied to traded notional with consistent units and a clear treatment of buys, sells, and rebalancing.",
        "If one-way turnover is 50% and average one-way cost is 10 basis points, a simple approximation is 5 basis points of portfolio value for that rebalance. Do not multiply by two again if the turnover definition already counts both sides.",
        "Portfolio-level cost attribution should identify whether costs arise from strategy design, universe liquidity, rebalance frequency, or execution choices. A low-cost asset mix can still generate high costs when turnover is excessive."
      ],
      [
        "Calibration, stress, and capacity",
        "Cost models should be calibrated against actual fills where available and validated on holdout periods. Compare predicted with realized shortfall by instrument, order size, participation rate, volatility, and time of day. Model error should be reported rather than hidden in a single average.",
        "Stress tests can increase spreads, impact coefficients, borrow rates, and execution delays simultaneously. Capacity is reached when additional capital degrades net returns or violates liquidity constraints. A model should not extrapolate far beyond observed execution data without conservative assumptions.",
        "Report gross alpha, explicit fees, spread, impact, financing, and net alpha separately. This decomposition reveals whether an apparent edge is robust or depends on optimistic assumptions about one uncertain cost component."
      ],
      [
        "Cost-aware research and deployment",
        "Execution assumptions should be integrated into strategy research before selecting a final model. Compare signal horizons, rebalance frequency, order types, and participation limits. A slower strategy may retain more net alpha if it trades less aggressively.",
        "A robust evaluation varies cost parameters and reports a break-even cost level. If expected gross edge is 12 basis points and estimated round-trip cost is 8 basis points, the net edge is 4 basis points before other risks and uncertainty.",
        "Production monitoring should compare realized shortfall with the forecast distribution and investigate persistent deviations. Market structure changes, broker routing, and liquidity regimes can invalidate historical cost estimates, so calibration and governance must continue after launch."
      ]
    ],
    "check": {
      "question": "If a strategy earns 12 bps gross and incurs 8 bps of total trading costs, what is its net return contribution?",
      "choices": [
        "4 bps",
        "20 bps",
        "8 bps",
        "−4 bps"
      ],
      "answer": 0,
      "explanation": "Net performance equals gross performance minus costs: 12−8=4 basis points. The result remains subject to other risks and estimation uncertainty."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "gross_bps=12\ncost_bps=8\nnet_bps=None",
      "solutionCode": "gross_bps=12\ncost_bps=8\nnet_bps=gross_bps-cost_bps",
      "testCode": "assert net_bps==4",
      "hint": "Subtract the total cost estimate from gross performance using the same basis-point units."
    }
  },
  {
    "courseId": "market-risk-foundations",
    "lessonId": "market-risk-measurement-and-limitations",
    "title": "Market Risk Foundations: Sensitivities, VaR, and Stress Testing",
    "summary": "Build a coherent introduction to market-risk measurement, including factor sensitivities, portfolio aggregation, VaR, expected shortfall, and stress testing.",
    "objectives": [
      "Identify market risk factors and measure first-order portfolio sensitivities.",
      "Calculate and interpret volatility, VaR, and expected shortfall under stated assumptions.",
      "Use stress tests and backtesting to assess model limitations and risk controls."
    ],
    "terms": [
      "risk factor",
      "delta",
      "duration",
      "volatility",
      "Value at Risk",
      "Expected Shortfall",
      "backtesting",
      "stress scenario"
    ],
    "sections": [
      [
        "Market risk factors and positions",
        "Market risk is the possibility of loss from changes in traded market variables such as equity prices, interest rates, FX rates, credit spreads, commodity prices, and implied volatility. A position’s sensitivity depends on instrument terms and the relevant factor mapping.",
        "A risk-factor map links positions to shocks used in valuation and reporting. Linear instruments may be approximated by factor exposures, while options and structured products require nonlinear valuation or higher-order sensitivities. Basis risk arises when a hedge factor does not perfectly match the exposure.",
        "A bond portfolio can lose value when yields rise, while an option book may respond to both underlying price and volatility changes. Risk reports should identify the actual drivers rather than rely only on broad asset-class labels."
      ],
      [
        "Sensitivity measures and local approximation",
        "A sensitivity measures the local change in portfolio value for a small change in a risk factor. Delta is the first derivative with respect to an underlying price, while duration approximates bond-price sensitivity to yield. Sensitivities are useful but local.",
        "For a small move, ΔV≈Σᵢ(∂V/∂xᵢ)Δxᵢ. Gamma and cross-gamma terms improve approximations when exposures are nonlinear or factors move together. The accuracy of a Taylor approximation deteriorates for large shocks and near discontinuities.",
        "A delta-neutral options portfolio can still experience material losses when the underlying moves substantially because gamma changes delta. Stress scenarios should revalue nonlinear positions rather than extrapolate a first-order sensitivity indefinitely."
      ],
      [
        "Volatility and covariance",
        "Volatility summarizes dispersion of returns over a specified horizon and convention. Covariance describes joint movement across assets or risk factors. Annualization commonly scales daily volatility by √252 under assumptions that should be stated explicitly.",
        "For independent, identically distributed returns with finite variance, the variance of an n-period sum is n times one-period variance. Serial correlation adds covariance terms, so square-root-of-time scaling may be inaccurate for persistent or mean-reverting processes.",
        "A volatility estimate is not a maximum loss and does not describe all tail behavior. Regime changes, jumps, volatility clustering, and illiquidity can make historical estimates poor guides to future market risk."
      ],
      [
        "Parametric and historical VaR",
        "Value at Risk at confidence level α is a loss quantile over a specified horizon: under the model, losses should exceed VaR with probability approximately 1−α. VaR requires a distribution or empirical sample and a clear loss sign convention.",
        "Under a normal return model, a one-sided VaR can be expressed using the relevant standard-normal quantile, portfolio volatility, and horizon assumptions. Historical VaR instead uses an empirical quantile of past losses and inherits the sample’s regimes and data limitations.",
        "VaR does not describe the severity of losses beyond the threshold. Two portfolios can have the same VaR but very different tail losses. Always report confidence level, horizon, model, sample window, and valuation scope."
      ],
      [
        "Expected Shortfall and tail severity",
        "Expected Shortfall (ES) measures the average loss in the tail beyond the VaR threshold under a specified convention. It provides information about loss severity after the quantile is breached, which VaR alone omits.",
        "For a continuous loss distribution, ES at level α is the conditional expected loss given that loss exceeds VaRα. With finite samples or discrete distributions, quantile mass and averaging conventions matter and should be documented.",
        "ES can be more informative for portfolios with heavy tails, but it remains model- and sample-dependent. Estimation uncertainty is substantial when only a few observations populate the tail, so scenario analysis and confidence intervals are valuable."
      ],
      [
        "Portfolio aggregation and diversification",
        "Portfolio risk depends on weights, volatilities, correlations, nonlinear payoffs, and common risk factors. Diversification can reduce ordinary variation, but correlations and liquidity conditions can change sharply during market stress.",
        "For linear positions, portfolio variance is wᵀΣw. A covariance matrix must be estimated from aligned observations and should be positive semidefinite for standard optimization and simulation methods. Shrinkage can stabilize estimates but introduces its own modeling choices.",
        "A portfolio with many securities may still be concentrated in one macroeconomic factor or crowded trade. Examine factor exposures, marginal risk contributions, and stress losses rather than equating security count with diversification."
      ],
      [
        "Backtesting and stress testing",
        "VaR backtesting compares forecast thresholds with realized losses over matching horizons. Exception frequency and clustering provide evidence about calibration, while stress testing evaluates specified adverse scenarios that may be absent from the historical sample.",
        "A valid backtest aligns forecast time, holding period, valuation, and loss definition. Overlapping horizons complicate exception independence. Stress tests should record factor shocks, revaluation methods, liquidity assumptions, and any management actions.",
        "A model with an acceptable average exception rate can still cluster failures during volatile periods. Investigate exceptions by regime and cause. A stress test is not a forecast; it is a structured question about vulnerability under a defined shock."
      ],
      [
        "Limits, reporting, and model risk",
        "Risk limits translate risk appetite into operating constraints such as notional, sensitivity, VaR, ES, concentration, and stress-loss thresholds. Effective reporting connects breaches to owners, actions, and escalation rather than presenting metrics without decisions.",
        "Model risk arises from incorrect assumptions, data, implementation, calibration, and use. Independent validation, benchmarking, sensitivity analysis, change control, and ongoing performance monitoring provide complementary controls. Overrides should be documented and reviewed.",
        "No single risk number can represent every dimension of market exposure. A sound framework combines sensitivities, distributional measures, stress scenarios, liquidity analysis, and governance, with clear statements about what each tool cannot capture."
      ]
    ],
    "check": {
      "question": "What does a 99% one-day VaR of $1 million mean under its stated model?",
      "choices": [
        "The modeled one-day loss threshold is exceeded with approximately 1% probability.",
        "The maximum possible loss is $1 million.",
        "The portfolio will lose exactly $1 million tomorrow.",
        "The portfolio cannot lose more than $1 million in 99 days."
      ],
      "answer": 0,
      "explanation": "VaR is a quantile, not a maximum loss or a forecast of the exact next-day outcome. Losses can exceed the threshold, with tail severity requiring additional measures such as ES."
    },
    "code": {
      "prompt": "Implement the calculation using the supplied data, then run the assertion to verify the financial or computational result.",
      "starterCode": "losses=[-2.0,-1.0,0.5,1.0,3.0]\nvar_80=None",
      "solutionCode": "losses=[-2.0,-1.0,0.5,1.0,3.0]\nordered=sorted(losses)\nvar_80=ordered[3]",
      "testCode": "assert var_80==1.0",
      "hint": "Sort the loss observations and select the empirical 80th percentile using the specified nearest-rank convention for this small example."
    }
  }
];
const buildLesson = item => ({ minutes: 90, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Core foundations and research practice · Deep dive', title: item.title, minutes: 90, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, ...body]) => ({ heading, body })), knowledgeCheck: { question: item.check.question, choices: item.check.choices, answer: item.check.answer, explanation: item.check.explanation }, codingExercise: item.code }] });
export const phase16DepthExpansionStage1L = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
