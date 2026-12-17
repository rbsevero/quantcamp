# QuantCamp — Deep Curriculum Update (v3.2.0)

QuantCamp is a modular, browser-based quantitative finance learning platform. Phases 5–17 expand the course catalog with substantive mathematics, probability, statistics, stochastic modeling, derivatives pricing, financial risk, and systematic strategy research. The platform includes executable Python assessments, structured mock examinations, guided projects, and a course-authoring workflow.

## Stage W — Accounts & Cloud Sync

QuantCamp now includes optional account registration/sign-in and explicit cloud snapshots. Passwords are hashed with scrypt, sessions use HttpOnly cookies, authenticated writes require same-origin and CSRF checks, and cloud writes use revision-based conflict detection. Local learner data remains the working copy; uploading and downloading are deliberate user actions.

See `docs/stage-w-accounts-cloud-sync.md` for deployment configuration, storage/security limits, and production-readiness requirements. This single-process file-backed implementation requires a persistent private server volume and is not intended for horizontal scaling or static-only hosting.

## Stage X — Platform Administration & Learning Analytics

Stage X adds a protected Admin Console for server-configured administrator accounts. Administrators can review aggregate metrics from learners' latest explicitly uploaded cloud snapshots, search read-only learner summaries, inspect the 90-course curriculum and lesson-linked question inventory, view an opt-in alias leaderboard, and save private course-note, knowledge-check, and coding-challenge drafts. Drafts are not published automatically and do not change the version-controlled curriculum or learner assessment bank.

Administrator access is assigned by the server-only `QUANTCAMP_ADMIN_USER_IDS` environment variable, containing immutable account UUIDs. It must never be placed in browser code or committed to GitHub. Because Stage W does not yet verify email addresses, Stage X intentionally does not use email allowlists. Bootstrap the first administrator by creating the account, copying its UUID from the private `accounts.json` file, configuring the server environment variable, and restarting the service. The account store remains private and single-process.

Analytics represent cloud snapshots only: a recent cloud sync is not a page visit or proof of active study, course completion counts are aggregated lesson IDs rather than historical events, and local-only activity is not visible. Learner records are read-only. The learner leaderboard includes only opted-in aliases and does not expose email or account IDs. See [`docs/stage-x-platform-administration-learning-analytics.md`](docs/stage-x-platform-administration-learning-analytics.md) for authorization, metrics, APIs, content drafts, privacy, migration, and deployment instructions.

## Stage Y — Instructor Content Publishing Workflow

Stage Y extends private Stage X instructor drafts with a controlled, two-person publication process. Administrators can submit drafts for review, a different administrator must approve or reject them, and approved course notes and four-choice knowledge checks can be published as immutable lesson supplements. Published material is served through a public lesson-content endpoint without exposing answer indexes or explanations; learner answers are checked on the server and limited to 30 submissions per account per minute. Successful checks enter the existing lesson-evidence pipeline. Published releases can be withdrawn with a required reason. Coding-challenge drafts remain unpublished until an isolated server-side code execution sandbox exists.

Stage Y does not rewrite the static 90-course curriculum or replace its authored checks. It adds a versioned supplement layer in the private account database. Legacy Stage X drafts without author IDs are attributed to the first verified administrator who submits them for review. Administrative writes require the existing server-side administrator UUID allowlist, same-origin checks, and CSRF tokens. Keep the private data directory persistent and outside Git; the current file-backed database is single-process and is not designed for horizontally scaled deployments. See [`docs/stage-y-instructor-content-publishing.md`](docs/stage-y-instructor-content-publishing.md) for lifecycle transitions, routes, security, migration, and limitations.

## Existing platform at a glance (Phases 1–17)

- 7 learning paths and 90 mapped courses are included in the catalog.
- All 90 catalog courses are marked available: 7 original starter courses plus 83 registered course modules.
- The base course registry contains 249 instructional lessons. Phase 16 Stages 1A–1L and Phase 17 Stages A–D add 117 deep-dive lessons across all 90 courses, bringing the catalog to 383 lessons. The current course-linked assessment pool contains 362 conceptual checks and 362 executable coding challenges.
- Phase 10 adds eight systematic research courses: Statistical Arbitrage, Mean Reversion Strategies, Momentum Strategies, Factor Models, Pairs Trading, Portfolio Optimization for Research, Backtesting Strategies, and Transaction Costs and Slippage.
- Phase 11 upgrades Guided Projects with six integrated capstones: end-to-end statistical arbitrage, multi-asset momentum, factor-based portfolio construction, an event-driven backtesting engine, execution-cost simulation, and quantitative strategy evaluation. Each capstone includes a research brief, milestones, research questions, deliverables, a 100-point rubric, and a Python starter template.
- Phase 12 adds three deterministic synthetic CSV datasets (multi-asset prices, factor returns, and execution trades), downloadable from the Guided Projects page. Capstone projects now include local research-submission fields for a written conclusion and artifact reference, plus JSON export with milestone context. These submissions remain in browser storage and are not cloud-synced or automatically graded.
- Phase 13 adds an in-browser Quant Research Lab to Guided Projects. Learners can switch among the three datasets, preview the first eight observations, inspect full-sample descriptive statistics, and view a correlation matrix for up to six numeric columns. Analysis runs locally in JavaScript; it does not upload data or replace a full statistical notebook.
- Phase 14 adds interactive return and risk analytics for the synthetic multi-asset price dataset: simple and log returns, cumulative wealth, annualized arithmetic return and volatility, downside deviation, historical 95% VaR, 95% Expected Shortfall, maximum drawdown, 21-observation rolling volatility, 20-observation moving averages, and JSON report export. It also reports missing cells and duplicate keys without modifying the data.
- The curriculum completion batch adds 31 courses that were previously catalog-only. Each has three lessons, course-specific Python practice, acceptance tests, and reference solutions. The 93 new reference solutions were executed against their tests during this update.

## Phase 15: assessments, mastery, and remediation

- The Assessment Center now builds focused exams from 366 course-linked conceptual questions and 366 executable Python challenges. The count includes newly added deep-dive checks; the mathematics foundations course now uses lesson-linked questions in place of its earlier legacy starter questions. Learners can assess one course, a complete learning path, or the full curriculum; the original mixed mock-exam bank remains available as a separate general examination.
- Practice mode gives feedback after each question; timed mode supports configurable time limits. Coding questions execute in the browser using the existing Pyodide runtime and the lesson challenge assertions.
- Course pages include a Course Mastery Check with the latest course-specific assessment result. An 80% score is presented as a suggested learning target, not a certification threshold.
- Assessment diagnostics identify missed, partially answered, and unanswered lesson-linked questions. The saved attempt contains a personalized remediation queue with direct links to the relevant lessons.
- The original starter courses pre-date the structured lesson knowledge-check and coding-exercise schema. Phase 16 is progressively converting this legacy content to richer lesson modules while preserving original lesson IDs; the remaining starter-course content is still scheduled for a later batch.
- Assessment attempts and remediation history remain in browser localStorage. There is no server-side gradebook, identity verification, proctoring, or cross-device synchronization. Keyword-rubric written answers in the general mock bank remain explicitly heuristic rather than semantic grading.



## Phase 16 · In-depth lessons (Stages 1A–1L)

This stage begins the systematic upgrade of all 90 courses. It preserves existing course IDs and lesson IDs, appends new lessons rather than replacing completed lessons, and displays lesson-specific learning objectives and key terms in the reader. Stage 1A expands Mathematical Foundations, Calculus I and II, Multivariable Calculus, and Linear Algebra. Stage 1B adds two deep-dive lessons each to Ordinary Differential Equations, Partial Differential Equations, Numerical Analysis, Mathematical Optimization, Real Analysis, and Convex Optimization. Stage 1C adds one deep-dive lesson to eight probability and statistics courses. Stage 1D adds one deep-dive lesson to eight programming courses. Stage 1E adds one deep-dive lesson to eight financial markets and instruments courses. Stage 1F adds one deep-dive lesson to eight quantitative finance and asset-pricing courses. Stage 1G adds eight lessons in Bayesian and multivariate statistics, econometric identification, time-series methods, statistical computing, and machine learning for financial data. Stage 1H adds eight lessons in credit risk, liquidity risk, operational risk, VaR, expected shortfall, stress testing, scenario analysis, and credit scoring. Stage 1I adds eight lessons in counterparty exposure, risk-model validation, risk-adjusted performance, market microstructure, credit portfolio modeling, interest-rate models, numerical pricing methods, and Itô’s lemma. Stage 1J adds eight lessons in stochastic processes, Brownian motion, geometric Brownian motion, stochastic calculus, Black–Scholes pricing, Monte Carlo valuation, Value at Risk, and Expected Shortfall. Stage 1K adds eight lessons in statistical arbitrage, mean reversion, momentum, factor models, pairs trading, research portfolio optimization, algorithmic trading, and backtesting. Stage 1L completes first-pass deep-dive coverage with nine lessons in Introduction to Probability, Python Fundamentals, C++ for Quantitative Finance, Git and Software Development, Introduction to Financial Markets, Financial Risk Management, Financial Data Analysis, Transaction Costs and Slippage, and Market Risk Foundations.

Each deep-dive lesson contains eight instructional sections with three explanatory paragraphs per section, explicit objectives, key terms, mathematical relationships, worked numerical and financial examples, model assumptions and limitations, an eight-part progression from foundations to implementation, a four-option knowledge check with an explanation, and a deterministic Python challenge with tests, hint, and reference solution. Stage 1A topics include equivalent interest-rate conventions, dimensional analysis, Taylor approximation and error, continuous cash-flow valuation, multivariable chain rules and Jacobians, second-order sensitivity, least-squares projection geometry, covariance matrices, and principal components. Stage 1B adds first-order ODEs and integrating factors, linear dynamic systems, PDE classification and diffusion, the Black–Scholes PDE derivation, floating-point error and root finding, interpolation and quadrature, constrained optimization, gradient and Newton methods, real-analysis convergence, uniform convergence, convex geometry, and Lagrangian duality.

- Courses expanded so far: 65 of 90
- Stage 1A deep-dive lessons: 8 across 4 courses
- Stage 1B deep-dive lessons: 12 across 6 additional courses
- Stage 1C deep-dive lessons: 8 across 8 probability and statistics courses
- Stage 1D deep-dive lessons: 8 across 8 programming courses
- Stage 1E deep-dive lessons: 8 across 8 financial markets courses
- Stage 1F deep-dive lessons: 8 across 8 quantitative finance and asset-pricing courses
- Stage 1G deep-dive lessons: 8 across 8 course entries (one course receives a second deep dive)
- Stage 1H deep-dive lessons: 8 across 8 quantitative risk courses
- Stage 1I deep-dive lessons: 8 across 8 advanced risk and financial modeling courses
- Total Phase 16 deep-dive lessons: 84
- Total catalog lessons: 346 (249 registered-module lessons, 76 deep dives, and 21 original starter lessons)
- Assessment pool: 335 conceptual checks and 325 executable coding challenges
- Stage 1D coding reference solutions executed successfully: 8 of 8
- Stage 1E coding reference solutions executed successfully: 8 of 8
- Stage 1F coding reference solutions executed successfully: 8 of 8
- Stage 1G coding reference solutions executed successfully: 8 of 8
- Stage 1H coding reference solutions executed successfully: 8 of 8
- Stage 1I coding reference solutions executed successfully: 8 of 8
- Application smoke tests: 38 of 38 passed
- Existing course and lesson identifiers: preserved

The deep-dive batches contain eight instructional sections with three explanatory paragraphs per section. Stage 1I focuses on counterparty exposure profiles, close-out netting, collateral and wrong-way risk; model architecture, uncertainty, validation and aggregation; Sharpe and Sortino ratios, drawdowns, and selection bias; limit order books, market impact and adverse selection; latent-factor credit portfolio losses; short-rate and term-structure models; numerical convergence and pricing methods; and Itô transformations and pricing PDEs. Stage 1H focuses on PD-LGD-EAD expected loss, liquidity ladders and market impact, operational loss and control frameworks, VaR estimation and backtesting, expected shortfall, stress and reverse stress testing, macro-financial scenario construction, and credit-score calibration and monitoring. Stage 1D focuses on reproducible data workflows, array computing, time-series manipulation, visualization, numerical methods, software design, relational querying, and algorithmic efficiency. Stage 1E covers equity claims and trading, bond cash flows and sensitivities, FX forwards and carry, futures margining and hedging, option payoffs and Greeks, swap valuation, interest-rate products, and portfolio construction and performance. Stage 1F covers quantitative-finance workflows, discounting and term structures, portfolio moments, Markowitz optimization, CAPM, APT, binomial option pricing, and financial economics. Stage 1G covers Bayesian posterior updating, multivariate covariance and PCA, econometric identification, ARIMA forecasting, conditional volatility, resampling, leakage-safe machine learning, and deep-learning generalization. The remaining 17 courses have not yet been expanded to this deep-dive standard. They will be upgraded in subsequent batches; course availability and existing content remain intact in the meantime.

## Course modules opened in Phases 5–10

Phase 5 opened 12 priority courses in multivariable calculus, linear algebra, probability distributions, statistical inference, time series, stochastic processes, Brownian motion, stochastic calculus, Black–Scholes, Monte Carlo, VaR, and financial risk management. Phase 6 added eight mathematical and probabilistic prerequisites. Phase 7 added eight statistics and systematic-research courses. Phase 8 added eight applied finance courses. Phase 9 added eight advanced risk and performance courses. Phase 10 adds the eight systematic research and implementation courses listed above. Phase 11 focuses on integrated applied projects rather than inflating the course catalog with overlapping topics.

## Requirements

- Node.js 18 or later (Node 20+ recommended)
- A modern browser
- Internet access for the first Pyodide runtime and scientific-package download
- Optional: an OpenAI API key for live AI Tutor responses (billed separately from ChatGPT subscriptions)

## Run locally

```bash
npm install
npm start
```

Open <http://localhost:8000>.

The Node server serves the application and exposes `/api/status` and `/api/tutor`. The AI Tutor requires a server-side API key. The Python Playground and lesson coding challenges run locally in the browser through Pyodide; they do not require the Node API endpoint.

## Deploy from GitHub

For the complete application, deploy as a Node.js web service (for example, through Render) rather than GitHub Pages alone. GitHub Pages cannot run `server.mjs`, so the `/api/status` and `/api/tutor` endpoints would not be available there.

Typical web-service settings:

- Build command: `npm install`
- Start command: `npm start`
- Environment: `HOST=0.0.0.0`
- Let the host inject its `PORT` environment variable.
- Add `OPENAI_API_KEY` and an `OPENAI_MODEL` identifier enabled for your API account only when enabling live Tutor responses.

Keep `.env` out of Git. Do not expose the development server publicly without production hardening.

## Course authoring and validation

Course content is separated from page components and assessment runners. The registry is `src/data/courses/registry.js`; modules are under `src/data/courses/`.

- `schemas/course-module.schema.json` describes the expected module shape.
- `src/data/courses/course-template.js` is a starter authoring template.
- `docs/course-authoring.md` explains how to author, register, and validate modules.
- `scripts/validate-courses.mjs` checks catalog registration, lesson structure, checks, coding exercises, and reference solutions.

Run:

```bash
npm test
npm run validate:courses
```

All 93 curriculum-completion reference solutions were executed against their matching Python assertions in this update. The broader 249-exercise registry also passes structural validation. Phase 11 adds six capstone project templates and UI workflows; Phase 12 adds synthetic datasets and local project submission/export; Phase 13 adds a browser-based dataset explorer with descriptive statistics and correlations; Phase 14 adds return/risk analytics and report export. These are educational resources, not claims of strategy profitability or production-grade execution models. A full browser end-to-end test with the deployed Pyodide runtime remains a separate release check.

## Phase 14 methodology notes

- Return calculations use adjacent positive prices. Simple return is \(P_t/P_{t-1}-1\); log return is \(\ln(P_t/P_{t-1})\).
- Annualized arithmetic return is mean daily simple return × 252. Annualized volatility and downside deviation use sample standard deviation / downside RMS scaled by \(\sqrt{252}\). The annualization convention treats each row as one observation; the synthetic date labels are calendar-sequential and should not be interpreted as a real exchange trading calendar.
- Historical 95% VaR is the negative 5th percentile of daily simple returns. Expected Shortfall is the negative average of observations at or below that threshold. Both are shown as positive loss magnitudes.
- These are in-sample historical summaries on deterministic synthetic data. They are not forecasts, calibrated market risk estimates, or investment advice.

## Important limitations and future work

- This remains a single-browser learner workspace. It does not yet have authentication, cloud database storage, cross-device sync, or multi-user course administration.
- Browser-based Python execution is a learner-side convenience, not a hardened multi-tenant sandbox. Avoid running untrusted code. A production platform should isolate user code in a separate execution service with strict quotas and network/filesystem controls.
- Written mock-exam responses use a transparent keyword rubric for partial credit; they are not semantically or AI graded.
- The question bank is an authored learning resource, not a validated psychometric assessment. Scores are diagnostics, not professional certification.
- All 90 catalog courses are now marked available. The content-quality upgrade is in progress: 73 courses now have deep-dive additions, while 17 courses remain to be expanded to the same depth standard.
- Study hours remain a profile target, not an automatically measured timer.
- AI Tutor output may contain errors. Verify derivations, code, assumptions, and financial interpretations.
- Production deployment should add authentication, database persistence, backups, monitoring, edge rate limiting, stronger abuse protections, accessibility review, and security review.

## Architecture

- `index.html`, `styles.css`: application shell and design system
- `server.mjs`: Node HTTP server, static files, AI Tutor status and proxy
- `src/app.js`: hash router, delegated interactions, Pyodide execution, mock exam orchestration
- `src/core/store.js`: browser persistence
- `src/core/adaptive.js`: deterministic career-roadmap recommendation and readiness-scoring logic
- `src/core/adaptive-practice.js`: lesson-aware question selection and exam-readiness scoring
- `src/core/research-analytics.js`: pure return, risk, quantile, and data-quality calculations
- `src/data/curriculum.js`: seven learning paths and 90 course catalog entries
- `src/data/courses/`: structured lesson modules, course-specific exercises, the registry, and additive Phase 16 deep-dive lessons (Stages 1A–1J)
- `src/pages/`: dashboard, paths, courses, lessons, Practice Lab, Python Playground, projects, exams, library, profile, progress, roadmap, and Tutor
- `schemas/`, `docs/`, `scripts/`, `tests/`: schema, authoring guide, validation utility, and automated tests


## Curriculum completion update

The curriculum completion batch registers the 31 courses that were previously visible only as planned catalog entries. All seven learning paths now contain 90 available catalog courses. The added modules provide three lessons per course, instructional explanations, knowledge checks, course-specific Python challenges, deterministic acceptance tests, and reference solutions. The challenges include numerical analysis, optimization, probability, data manipulation, fixed-income calculations, derivatives, portfolio analytics, microstructure, and credit-risk calculations. Because the in-browser runtime is Python, the C++ course practices numerical algorithms in Python rather than compiling native C++; SQL and Git lessons use Python exercises that construct or validate query and workflow concepts.

- New course modules: 31
- Registered course modules: 83, plus the seven original starter courses embedded in the curriculum data
- Registered-module lessons, knowledge checks, coding exercises, and reference solutions: 249 each; 270 lessons including the seven starter courses
- Planned courses remaining: 0
- New course-specific exercises: 93, with 93/93 reference solutions passing local execution tests

Run `npm run validate:courses` and `npm test` to validate the curriculum and application.


## Phase 16 · Stage 1C — Probability and statistics depth expansion

Version 1.9.0 adds eight in-depth lessons across Conditional Probability, Probability Distributions, Random Variables, Joint Probability Distributions, Mathematical Expectation, Statistical Inference, Hypothesis Testing, and Regression Analysis. Each lesson has eight instructional sections, three explanatory paragraphs per section, measurable objectives, key terms, a four-option knowledge check, and a deterministic Python exercise with a reference solution.

- Total catalog lessons: 298 (including the original seven starter courses)
- Deep-dive courses at Stage 1C release: 18 of 90
- Deep-dive lessons: 52
- Assessment pool: 289 conceptual checks and 277 executable coding challenges
- Stage 1C reference solutions: 8/8 passed local Python assertion execution

The lesson content is educational and should receive ongoing subject-matter review, especially before use in formal instruction or professional risk decisions.


## Phase 16 · Stage 1D — Programming for quants

Version 2.0.0 adds eight deep-dive lessons across Python for Data Analysis, NumPy, Pandas, Matplotlib and Seaborn, SciPy, Object-Oriented Programming, SQL for Financial Data, and Algorithms and Data Structures. Each lesson includes eight sections, three substantive explanatory paragraphs per section, learning objectives, key terms, a four-choice checkpoint, and a tested coding exercise with a reference solution.

- Total catalog lessons: 306
- Deep-dive courses: 26 of 90
- Deep-dive lessons: 36
- Assessment pool: 319 conceptual checks and 309 executable coding challenges (582 total)
- Stage 1D reference solutions: 8/8 passed local Python assertion execution
- Application smoke tests: 33/33 passed

The coding challenges use standard Python so that their reference solutions can be executed independently of optional numerical packages; the instructional content explains the corresponding library workflows and their practical trade-offs. The tests validate structure and deterministic examples, not full browser/Pyodide end-to-end behavior or expert subject-matter correctness.


## Phase 16 · Stage 1E — Financial markets and instruments

- Version: 2.1.0
- Eight deep-dive lessons across Equity Markets, Bonds and Fixed Income, Foreign Exchange Markets, Futures and Forwards, Options, Swaps, Interest Rate Products, and Portfolio Management.
- Each lesson contains eight instructional sections, three substantial explanatory paragraphs per section, formulas where relevant, learning objectives, key terms, a four-choice knowledge check, and a standard-library Python exercise with assertions and a reference solution.
- Total catalog lessons: 314; 34 courses now include deep-dive additions.
- Assessment pool: 319 conceptual checks and 309 executable coding challenges (598 combined).
- Local course validation and automated application tests are run for this release. Python reference solutions are also executed independently; browser-based Pyodide end-to-end behavior remains a separate check.


## Phase 16 · Stage 1F — Quantitative finance and asset pricing

- Version: 2.2.0 (historical Stage 1F release)
- Eight deep-dive lessons across Introduction to Quantitative Finance, Time Value of Money, Portfolio Theory, Markowitz Optimization, Capital Asset Pricing Model, Arbitrage Pricing Theory, Binomial Option Pricing, and Financial Economics.
- Total catalog lessons at Stage 1F release: 322; 42 courses included deep-dive additions, with 48 courses remaining at that release.
- Each lesson contains eight instructional sections, three explanatory paragraphs per section, learning objectives, key terms, a four-option knowledge check, and a deterministic Python exercise with assertions and a reference solution.
- Stage 1F reference solutions: 8/8 passed local Python assertion execution.
- Validation: 35/35 application tests passed; course validation passed.
- Assessment Center at Stage 1F release: 311 conceptual questions and 301 executable coding questions.

The Stage 1F lessons cover financial claims and quantitative workflows, compounding and discount curves, portfolio covariance and diversification, quadratic optimization and KKT conditions, CAPM beta and alpha, multifactor pricing and APT, binomial replication and risk-neutral valuation, and utility-based financial economics. Local tests validate the application and reference exercises; they do not replace browser-based Pyodide testing or expert review of financial theory and conventions.


## Phase 16 · Stage 1G — Probability, econometrics, time series, and machine learning

- Version: 2.3.0 (historical Stage 1G release)
- Eight new deep-dive lessons across Bayesian Statistics, Multivariate Statistics, Regression Analysis (econometric identification and inference), Time Series Analysis, Financial Time Series, Statistical Computing, Machine Learning for Trading, and Deep Learning in Finance.
- The econometrics material extends the existing Regression Analysis course rather than creating a duplicate catalog course. Machine-learning material is delivered through the existing trading and deep-learning courses.
- Topics include Bayesian updating and decision loss, covariance matrices and PCA, omitted-variable bias and instrumental variables, ARMA/ARIMA dynamics, ARCH/GARCH volatility, bootstrap and Monte Carlo error, leakage-safe financial validation, and sequence-model generalization.
- Total catalog lessons: 330; 49 of 90 courses now have deep-dive additions, with 41 courses remaining.
- Assessment pool: 319 conceptual questions and 309 executable coding challenges.
- Stage 1G Python reference solutions: 8/8 passed local assertion execution.
- Stage 1H Python reference solutions: 8/8 passed local assertion execution.
- Application smoke tests: 38/38 passed; course validation passed.

The Stage 1G lessons add a second deep dive to Regression Analysis and preserve its earlier OLS lesson. Automated checks validate structure and deterministic exercises; they do not replace expert review of econometric identification assumptions, financial time-series conventions, or machine-learning research design.

## Phase 16 · Stage 1I — Advanced risk and financial modeling

- Eight courses expanded: Counterparty Risk, Financial Risk Modeling, Risk-Adjusted Performance, Market Microstructure, Credit Risk Modeling, Interest Rate Modeling, Numerical Methods in Finance, and Itô’s Lemma.
- Eight instructional sections per lesson, each with three explanatory paragraphs, plus objectives, key terms, knowledge checks, and executable Python exercises.
- Stage 1I reference solutions are tested locally; browser-based Pyodide execution and expert review remain separate validation steps.

## Phase 16 · Stage 1H — Quantitative risk management

- Version: 2.4.0 (Stage 1H release)
- Eight deep-dive lessons across Credit Risk, Liquidity Risk, Operational Risk, Value at Risk, Expected Shortfall, Stress Testing, Scenario Analysis, and Credit Scoring.
- Total catalog lessons at the Stage 1H release: 338; 57 of 90 courses included deep-dive additions, with 33 remaining at that stage.
- Assessment pool at the Stage 1H release: 327 conceptual questions and 317 executable coding challenges.
- Stage 1H reference solutions: 8/8 passed local Python assertion execution.
- Validation: 37/37 application tests passed; course validation passed.

The Stage 1H lessons cover PD-LGD-EAD expected loss, rating migration and credit concentration, funding and market liquidity, cash-flow ladders, operational loss events and controls, VaR estimation and backtesting, expected-shortfall tail estimation and allocation, stress and reverse stress testing, macro-financial scenario construction, and credit-score calibration, thresholds, fairness, and drift. The Python exercises use standard-library calculations and do not constitute full production risk models.


## Phase 16 · Stage 1J — Stochastic processes, derivatives pricing, and tail risk

Version 2.6.0 adds eight deep-dive lessons to Stochastic Processes, Brownian Motion, Geometric Brownian Motion, Stochastic Calculus, Black–Scholes Model, Monte Carlo Simulation, Value at Risk, and Expected Shortfall. Each lesson follows the eight-section, three-paragraph structure with objectives, key terms, a four-option knowledge check, and an executable Python exercise. The batch focuses on filtrations and martingales, Brownian scaling, lognormal dynamics, Itô integration, risk-neutral pricing, simulation error, quantile estimation, and tail conditional loss.


## Phase 16 · Stage 1K — Systematic trading and quantitative research

Version 2.7.0 adds eight deep-dive lessons to Statistical Arbitrage, Mean Reversion, Momentum Strategies, Factor Models, Pairs Trading, Research Portfolio Optimization, Algorithmic Trading, and Backtesting Strategies. Lessons cover economic hypotheses, point-in-time data, signal construction, multiple testing, factor and portfolio risk, realistic execution, event-driven order controls, and chronological backtest validation. Each lesson includes eight instructional sections, three explanatory paragraphs per section, objectives, key terms, a four-option knowledge check, and an executable Python exercise.


## Phase 16 · Stage 1L — Completion of first-pass course coverage

Version 2.8.0 adds nine deep-dive lessons to the final nine courses without replacing their existing lesson IDs. The lessons cover probability axioms and Bayes’ theorem; reliable Python numerical workflows; modern C++ compilation, containers, RAII, and concurrency; Git history, review, and reproducible research; market structure and instrument mechanics; integrated risk governance; financial data quality and leakage control; execution costs and capacity; and market-risk sensitivities, VaR, Expected Shortfall, and stress testing. Each lesson contains eight instructional sections with three explanatory paragraphs, learning objectives, key terms, a four-option knowledge check, and an executable Python challenge.

Stage 1L closes the first-pass expansion: all 90 catalog courses now have at least one deep-dive lesson, for 101 deep-dive lessons in total. The full catalog contains 371 lessons. Validation reports 350 knowledge checks and 350 executable coding exercises. Stage 1L reference solutions passed 9/9 local Python assertion runs; the application suite passes 41/41 tests. Browser-based Pyodide end-to-end testing and independent subject-matter review remain separate steps.

## Phase 17 · Stage A — Second-lesson sequence for mathematical core courses

Version 2.9.0 begins the next curriculum cycle by moving beyond first-pass course coverage. Stage A adds a second substantial lesson to Multivariable Calculus, Linear Algebra, Probability Distributions, and Statistical Inference. Topics include multivariable Hessians and constrained optimization; spectral decomposition, PCA, and covariance stability; multivariate distributions, copulas, and tail dependence; and likelihood estimation, Fisher information, and asymptotic inference. Each lesson contains eight instructional sections with three substantive explanatory paragraphs, measurable objectives, key terms, a four-option knowledge check, and a Python coding challenge with assertions and a reference solution.

The catalog now contains 375 lessons, including 105 deep-dive lessons across all 90 courses. The course validator checks 354 registered and deep-dive lesson modules for knowledge checks and coding exercises. This is a staged expansion: the next batches should add second and third lessons to other mathematically demanding courses before broadening into applied projects and assessments. Browser-based Pyodide end-to-end testing and independent subject-matter review remain separate validation tasks.


## Phase 17 · Stage B — Continuous-time mathematical foundations

Version 3.0.0 adds a second substantial lesson to Ordinary Differential Equations, Partial Differential Equations, Stochastic Processes, and Brownian Motion. The ODE lesson develops equilibria, Jacobian eigenvalue stability, phase portraits, forced responses, stiffness, and numerical integration. The PDE lesson covers diffusion classification, terminal and boundary conditions, the Black–Scholes hedging derivation, forward/backward equations, finite differences, and stability. The stochastic-process lesson develops filtrations, adaptedness, Markov transition matrices, stationary distributions, martingales, stopping times, and conditional expectation. The Brownian-motion lesson covers scaling, quadratic variation, path roughness, Brownian bridges, simulation, Monte Carlo error, and variance reduction.

Each lesson contains eight sections with three substantive explanatory paragraphs, objectives, key terms, a four-choice knowledge check, and an assertion-backed Python challenge. The catalog now contains 379 lessons and 109 deep-dive additions across all 90 courses. Validation reports 358 knowledge checks and 358 coding exercises. Stage B reference solutions passed 4/4 local Python executions and the application test suite passes 43/43. Browser-based Pyodide end-to-end testing and independent subject-matter review remain separate validation tasks.


## Phase 17 · Stage C — stochastic finance, derivatives, and simulation

Version 3.1.0 adds a second deep-dive lesson to Geometric Brownian Motion, Stochastic Calculus, Black–Scholes Model, and Monte Carlo Simulation. The GBM lesson derives conditional lognormal dynamics, separates arithmetic drift from log growth, calibrates parameters from discrete log returns, and examines volatility clustering and model diagnostics. The stochastic-calculus lesson develops quadratic variation, Itô isometry and formula, Itô–Stratonovich conversion, Euler–Maruyama and Milstein schemes, and convergence diagnostics. The Black–Scholes lesson covers Greeks, put–call parity, implied-volatility inversion, volatility smiles and surfaces, and discrete hedging limitations. The Monte Carlo lesson develops standard errors and confidence intervals, antithetic and control variates, common random numbers, quasi-Monte Carlo, convergence studies, and reproducible random streams.

Each Stage C lesson contains eight instructional sections with three substantive explanatory paragraphs, objectives, key terms, a four-option knowledge check, and an assertion-backed Python challenge. The catalog now contains 383 lessons, including 113 deep-dive lessons across all 90 courses. Validation reports 362 knowledge checks and 362 executable coding exercises. Stage C reference solutions are locally executed separately; browser-based Pyodide end-to-end testing and independent subject-matter review remain separate validation tasks.

## Phase 17 · Stage D — time series, volatility, inference, and causal regression

QuantCamp v3.2.0 — Phase 17 Stage D adds a second deep-dive lesson to four courses (4 lessons, 4 knowledge checks, 4 Python challenges; catalog now 387 lessons, 366 checks, 366 coding exercises):

- **Time Series Analysis** — `arma-identification-estimation-forecasting`: stationarity, ACF/PACF, AR/MA derivations, identification limits, conditional least squares and ML, AIC/BIC, Ljung–Box, rolling-origin forecasts.
- **Financial Time Series** — `garch-models-volatility-forecasting`: ARCH/GARCH derivations, persistence and long-run variance, GJR-GARCH and EGARCH, variance forecasts, realized volatility, Kupiec VaR backtest.
- **Statistical Inference** — `bootstrap-robust-inference-multiple-testing`: iid and block bootstrap, percentile and basic intervals, likelihood ratios, sandwich/cluster/HAC errors, Bonferroni and Benjamini–Hochberg.
- **Regression Analysis** — `endogeneity-instrumental-variables-causal-inference`: omitted-variable bias, measurement error, simultaneity, IV and 2SLS, weak instruments, fixed effects and first differences, difference-in-differences.

Changelog: new module `src/data/courses/phase17-depth-expansion-stage-d.js` registered in the curriculum merger, validator and smoke tests; smoke-test totals now derive from the Stage D lesson count; new scripts `npm run test:python-stage-d` (CPython check of reference solutions and starters). Existing course/lesson IDs, learning paths, projects, assessments and localStorage keys are unchanged.

Validation: static course validator and Node smoke tests (`npm run validate:courses`, `npm test`); reference solutions executed under CPython 3 (`npm run test:python-stage-d`); a 57-check headless-Chromium run against `node server.mjs` (`scripts/browser-test-stage-d.py`) covering all 12 main pages, the four new lessons (sections, three quiz cards, wrong/right feedback, recorded attempts with `checkIndex`, starter code), Previous/Complete/back navigation, preservation of seeded v3.1.0 progress, and the Assessment Center pool and generator. Not performed: execution of the new Python challenges inside Pyodide (the test environment had no internet, so the runtime could not download; the app showed its own "Could not load Pyodide" message), and expert subject-matter review.

Browser test setup: write `/tmp/meta.json` with, per target course, `{title, first, newId, newTitle, headings, answers, starter, n}` (answers = answer indexes of all three questions) plus `seed: {bs: <first black-scholes lesson id>}`, then run `python3 scripts/browser-test-stage-d.py`. Each Stage D lesson has three four-option knowledge-check questions: the existing `knowledgeCheck` plus an optional `additionalChecks` array (2 per lesson, 8 added). The lesson reader renders every question, the answer handler records `checkIndex` for questions 2 and 3, and the Assessment Center adds them to the question pool (ids `kc:<course>:<lesson>:2` and `:3`). Lessons without `additionalChecks` are unchanged.

Bug fix in v3.2.0: 65 deep-dive lessons (all four new Stage D lessons and 61 earlier Phase 16/17 lessons) stored the knowledge-check text as `question`, while the lesson reader and Assessment Center read `prompt`, so the question text did not render. Both now read `prompt ?? question`, Stage D data uses `prompt`, and a smoke test renders every lesson's question.


## Stage E — Duolingo-inspired learning home

Stage E redesigns the dashboard as a learning-first home while retaining the existing course catalog, lesson renderer, adaptive roadmap, practice, coding, project, and exam routes.

### What's included
- A new responsive Learn Home with a clear continue-learning action and local learning activity summary.
- A selectable pathway map that organizes the existing course catalog into unit cards and individual lesson nodes.
- Distinct visual states for completed, current, available, and planned/locked curriculum content. Planned courses remain visible and are not falsely marked complete.
- A custom QuantCamp mathematical owl mascot illustration made from CSS (no third-party artwork or dependency).
- A weekly activity strip based on the learner's recorded activity dates.
- Selected learning pathway preference persisted with the existing local profile.
- Activity dates now use the browser's local calendar date rather than UTC when a lesson is completed.

### Notes
- This is a front-end learning-home redesign. XP, streak rewards, hearts, achievements, and multiplayer leagues are intentionally not represented as active features in Stage E; those belong to Stage F.
- The existing curriculum registry and instructional lesson data are unchanged.
- User progress remains device-local through the existing browser storage mechanism.

## Stage F — gamification engine

Stage F extends the existing browser progress store (localStorage key remains `quantcamp.phase1.v1`) with an additive `gamification` record. Existing course, lesson, project, practice, and exam histories are retained and older saved records receive default gamification values during load.

### What's included
- Deduplicated XP ledger and daily XP totals. First-time lesson completion, correct practice answers, lesson knowledge checks, successful coding challenges, passed assessments, achievement unlocks, and streak milestones award XP. Claim identifiers prevent repeated completion or resubmission of the same exercise from farming rewards.
- Local-calendar streak calculation, current and best streak counters, and one-time 3-, 7-, 14-, and 30-day milestone bonuses.
- Selectable daily goals of 10, 20, 30, or 50 XP, with a dashboard progress meter.
- Optional practice hearts. Incorrect graded practice answers consume a heart while enabled; instructional content remains available. A correctly answered mistake-review item restores a heart. Hearts can be disabled for unrestricted practice.
- Condition-based achievement catalog covering first lesson, mathematics, calculus, probability, statistics, Python, stochastic processes, derivatives pricing, quantitative risk, and 7-/30-day streaks.
- Weekly XP league preview with Bronze through Diamond tiers and a ranked local demonstration table. The sample competitors are explicitly illustrative; there is no authentication, multiplayer service, or cloud synchronization.
- XP, streak, and heart indicators in the global top navigation; practice review and heart controls in the Practice Lab.

### Persistence and limitations
All gamification information remains on the current device in local storage and is included in the existing JSON export/reset behavior. Weekly XP is calculated from the saved XP ledger for the browser's current Monday-to-Sunday local week. The league is a local comparison demo, not a real shared ranking. Hearts do not restrict lessons, course reading, or completed-lesson review.

### Validation
Stage F regression tests cover one-time lesson XP, practice/coding/check/exam XP deduplication, heart spending and review recovery, daily-goal validation, local-calendar streaks, badge unlocking, legacy-state migration, and dashboard disclosures. Validation for this build: `npm test` passes 52/52; `npm run validate:courses` passes for 90 courses and 387 lessons; `npm run test:python-stage-d` passes all four Stage D reference solutions and confirms their starter code fails its checks; JavaScript syntax checks pass. A generated Chromium render was checked at 420px and 1365px widths with no horizontal overflow. A live browser interaction run could not be completed in this environment because Chromium blocked local-server navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`; interactions are covered by store-level regression tests, but a full live browser test remains outstanding.

## Stage G – Interactive Lesson Engine

Stage G adds reusable numerical, formula-completion, true/false, matching, ordering, and rule-based short-answer exercises to selected lessons, while retaining the existing multiple-choice checks and Pyodide coding challenges. Exercise attempts are stored with the existing local progress data and successful exercise XP is deduplicated. See `docs/stage-g-development-log.md` for scope and limitations.

## Stage H — Learning Progression & Adaptive Mastery

Stage H adds per-course sequential lesson unlocking, course checkpoints (80% default, configurable from 50–100%), evidence-based four-level lesson mastery, a persistent spaced-repetition queue, weak-area detection, and prioritized adaptive recommendations. The dashboard now brings mastery, reviews, skill gaps, the recommended next step, and active-course progression together while retaining the existing mascot and gamification experience.

The implementation reuses the current lesson, practice, coding, exam, adaptive-plan, and localStorage infrastructure. Existing Stage G records remain under `quantcamp.phase1.v1`; missing Stage H fields are supplied during load without resetting saved XP, streaks, achievements, hearts, bookmarks, lesson completions, or assessment history. See [`docs/stage-h-learning-progression.md`](docs/stage-h-learning-progression.md) for the detailed scoring formula, review intervals, recommendation order, migration behavior, and limitations.


## Stage I — Personal Study Planner

Stage I adds a local-first course study plan with a target date, weekly hours, session duration, preferred study weekdays, and a generated calendar. Due and overdue reviews are scheduled before new lessons. Lesson and review tasks are marked complete only when backed by existing saved learning evidence; progression locks remain enforced. See [`docs/stage-i-personal-study-planner.md`](docs/stage-i-personal-study-planner.md) for the scheduling method, persistence, migration behavior, and limitations.

## Stage J — Intelligent Practice & Assessment

Stage J adds adaptive practice sessions using 374 published curriculum MCQs and eight lesson-mapped starter questions, with unlock-aware topic selection, due-review and weak-area prioritization, session resume, and mastery-based challenge preferences. It also adds an exam-readiness indicator based on the five latest dated lesson-mapped assessments (75% recent score and 25% topic coverage); general mock attempts without lesson diagnostics are excluded. Existing free practice, exams, XP, hearts, lesson progression, and the Stage I planner remain integrated. See [`docs/stage-j-intelligent-practice.md`](docs/stage-j-intelligent-practice.md) for the formulas, testable rules, and limitations.

Stage H tests are in `tests/stage-h.test.js` and run with `npm test`. Course data validation remains `npm run validate:courses`.

## Stage I — Personal Study Planner

Stage I adds a persistent Study Planner that converts a learner's course goal, target date, weekly hours, session length, and preferred weekdays into a dated calendar. Saved due/overdue spaced-repetition reviews take priority over new course lessons; remaining lesson sessions follow the existing course order and continue to respect sequential unlocking. Lesson and review tasks are counted as complete only when the corresponding real learner progress is recorded. The dashboard includes a compact plan summary, and the full planner supports weekly calendar navigation, pause/resume, settings changes, refresh from saved progress, and bounded plan history. Stage I adds `studyPlan` and `studyPlanHistory` to `quantcamp.phase1.v1` without changing the storage key or resetting Stage G/H data. See [`docs/stage-i-personal-study-planner.md`](docs/stage-i-personal-study-planner.md) for scheduling rules, local-date handling, migration, and limitations.

Stage I planner tests are in `tests/stage-i.test.js` and run with `npm test`.

## Stage K — AI Learning Coach

The Tutor page now supports lesson-aware coaching. Select an unlocked course lesson to attach its authored explanations, objectives, notation, formulas, knowledge-check solution notes, and selected coding guidance. QuantCamp also attaches a bounded summary of the learner's matching mastery, recent lesson-linked evidence, reviews, and weak-area signals. Coach modes include concept explanation, derivation, Socratic hints, Python debugging, step checking, formative problem generation, progress diagnosis, solution review, and one-question-at-a-time quizzes.

The local progress snapshot remains useful without a configured model API. Live responses continue to require `OPENAI_API_KEY` and `OPENAI_MODEL` in the server environment. The API key is not shipped to the browser. See [Stage K AI Learning Coach documentation](docs/stage-k-ai-learning-coach.md) for context boundaries, data handling, and limitations. AI-generated problems and feedback are formative and do not automatically modify mastery, XP, checkpoint scores, or exam history.

## Stage L — Interactive Mathematical Workspace

Stage L adds a new Math workspace route (`#/mathlab`) and sidebar entry. The workspace provides a safe LaTeX equation editor, a bounded mathematical expression calculator, a central-finite-difference derivative lab, numerical function graphs, a normal-density visualizer, compound-growth and Black–Scholes–Merton calculators, and a 2 × 2 matrix determinant/inverse explorer. Lesson formula fields and tutor messages are also connected to on-demand MathJax rendering when the browser can reach the rendering CDN.

The expression parser does not execute JavaScript and has explicit input/token/result limits. Calculation history is bounded to 40 records and persists additively in the existing `quantcamp.phase1.v1` state; it is not counted as mastery evidence, XP, course completion, or exam performance. Stage L does not replace the existing Pyodide Python playground. See [`docs/stage-l-interactive-mathematical-workspace.md`](docs/stage-l-interactive-mathematical-workspace.md) for methods, formula assumptions, persistence, limitations, and validation steps.

## Stage M — Quantitative Finance Simulation Laboratory

Stage M adds a dedicated **Simulation laboratory** at `#/financelab` with interactive portfolio analytics, seeded Monte Carlo GBM, option expiry payoff strategies and Black–Scholes Greeks, historical/parametric VaR and Expected Shortfall, fixed-income duration/convexity and zero/forward yield curves, Brownian/GBM/Ornstein–Uhlenbeck paths, and a moving-average backtest. The tools use the bundled synthetic market dataset and save only a bounded local history of experiment summaries; simulation runs do not change learning mastery or grades.

See [`docs/stage-m-quantitative-finance-simulation-laboratory.md`](docs/stage-m-quantitative-finance-simulation-laboratory.md) for formulas, assumptions, model limitations, persistence behavior, and testing coverage.

## Stage N · Data Science & Quantitative Research Studio

Stage N adds a dedicated Research Studio route while retaining the earlier Guided Projects dataset explorer. Learners can import CSV, TSV, and modern Excel `.xlsx` data, inspect column types and missingness (including whitespace-only cells), explicitly drop or impute missing numeric values, remove duplicate rows, inspect descriptive statistics and correlations, and export cleaned CSV data. The studio adds chronological holdout evaluation for ordinary least squares and a k-nearest-neighbors regression baseline, an AR(1) one-step-ahead time-series benchmark, and a Welch two-sample t-test. A JSON report records the active dataset profile, cleaning choices, methodology, caveats, and analyses associated with that dataset.

All processing is local to the browser. Uploads are capped at 300 KB, 5,000 data rows, 30 columns, and 900,000 serialized characters to protect local browser storage. XLSX support reads the first worksheet and cached values; it does not recalculate formulas, convert Excel date serials using workbook styles, or navigate multiple sheets. Legacy `.xls`, encrypted files, macros, and external links are not supported. The AR(1) example assumes complete, equally spaced observations in the supplied row order. The Welch test assumes independent observations. OLS and k-NN are educational baselines, not causal estimators or production ML pipelines; automatic cross-validation and hyperparameter tuning are not included. See `docs/stage-n-data-science-research-studio.md` for formulas, assumptions, and limitations.

## Stage O · Advanced Econometrics & Machine Learning Laboratory

Stage O extends the existing Research Studio with HC1 heteroscedasticity-consistent OLS inference, 95% coefficient intervals, VIF, Breusch–Pagan, Durbin–Watson, and Jarque–Bera diagnostics; greedy forward selection by training-sample AIC; deterministic random-forest regression; squared-error gradient boosting; simple and Holt linear exponential smoothing; one-way ANOVA; and Pearson chi-square tests of independence. Predictive methods retain chronological holdouts. The new analyses use the existing bounded Research Studio history and the unchanged `quantcamp.phase1.v1` localStorage key.

Tree models are limited to 2,000 complete rows and eight numeric predictors. They are educational baselines without automatic cross-validation or hyperparameter tuning. HC1 does not correct serial dependence or endogeneity; ANOVA and chi-square results rely on their stated sampling and distributional assumptions; Holt smoothing is non-seasonal and does not provide prediction intervals. See `docs/stage-o-advanced-econometrics-ml.md` for estimator definitions, implementation limits, and test coverage.

## Stage P — Research Project & Thesis Studio

Stage P adds a local-first thesis workspace connected to the existing Research Studio. Learners can organize an academic study into five chapter sections (introduction, literature review, methodology, results/discussion, and conclusions/recommendations), capture the active dataset snapshot, attach saved Research Studio analysis outputs, and export editable Markdown, LaTeX, and JSON reproducibility manifests. Result interpretations are deterministic prompts based on saved computed metrics; references are user-entered and are not independently verified. The dataset fingerprint is a non-cryptographic change detector, and datasets above the snapshot limit require the original source file to be retained separately.

Research projects are stored additively in the existing `quantcamp.phase1.v1` localStorage record; the storage key and existing learner progress remain unchanged. Up to five locally saved research projects are supported. Individual projects remain when course progress is reset and can be deleted explicitly from the Thesis Studio. See [`docs/stage-p-research-project-thesis-studio.md`](docs/stage-p-research-project-thesis-studio.md) for project fields, attachment checks, interpretation rules, export details, persistence, limitations, and test coverage.


## Stage Q — Research Intelligence & Publication Center

Stage Q adds a project-linked Publication Center at `#/publicationcenter`. Learners can search Crossref bibliographic metadata by topic, title, author, or DOI; look up a DOI; save and de-duplicate structured references; format in-text citations and bibliographies in APA 7th, Harvard author–date, or IEEE numbered styles; and export BibTeX and RIS records. The Thesis Studio includes citation insertion controls, and Markdown, LaTeX, and JSON research exports now include the structured bibliography and selected citation/template settings.

The Crossref integration runs through the local Node server, not directly from the browser. It queries the fixed Crossref REST API host, validates and bounds search inputs, applies a timeout, caches successful results for ten minutes, applies per-client and shared public-pool request limits, and does not accept arbitrary upstream URLs. Crossref's public REST API is accessible without registration; the server uses the recommended `query.bibliographic` search parameter and supports optional `CROSSREF_MAILTO` identification. See the [Crossref REST API documentation](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) and [access and authentication notes](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/).

Crossref records are metadata matches, not endorsements or proof of peer review, quality, relevance, or source accuracy. Retrieval provenance and time are stored, but a researcher must compare each record with the publisher or original work before marking it checked. Manually entered references are unverified. Citation output is a practical formatter for common source types, not a fully certified implementation of every edge case in each style manual; institution and publisher requirements take precedence. LaTeX templates are editable starting layouts, not official APA, Harvard, or IEEE class files. The IEEE option is a generic two-column layout rather than an IEEEtran-compliant conference template.

The offline manuscript reviewer flags common wording patterns and is not a plagiarism detector, fact checker, or methodological certification. An optional AI writing review uses the existing Tutor server configuration (`OPENAI_API_KEY` and `OPENAI_MODEL`); it sends only the selected chapter passage and a short label, not the full dataset or entire project. AI output requires human review. Publication records and settings are added to each existing research-project record within `quantcamp.phase1.v1`; legacy Stage P projects receive default citation style/template values and an empty bibliography without losing prior content or learner progress. The optional Crossref contact email is documented in `.env.example` as `CROSSREF_MAILTO`.

See [`docs/stage-q-research-intelligence-publication-center.md`](docs/stage-q-research-intelligence-publication-center.md) for routes, storage, API behavior, export details, limitations, and tests.

## Stage R — Research Intelligence & Learning Integration

Stage R connects each saved Thesis Studio project to the authored QuantCamp curriculum. A bounded lexical index matches project concepts and saved reference titles/notes to real lesson text; learners can confirm up to 30 research-to-lesson links, with access respecting existing lesson prerequisites. A seven-path rule-based methodology advisor presents candidate methods, assumptions, diagnostics, alternatives, and relevant lessons. Project-specific oral-defense questions use the saved study fields and attached numerical outputs; learner notes and self-assessments are persisted without automatic grading. A 19-item research-project completeness checklist checks the presence of key sections, references, data links, and attached analyses.

Stage R adds a `stageR` object inside each existing research project under the unchanged `quantcamp.phase1.v1` storage key. Legacy projects receive defaults without replacing their existing content, datasets, analyses, references, or learner progress. Markdown and LaTeX exports include the saved Stage R outputs, and JSON manifests preserve the complete project record. The previous manifest `stage` field is kept for Stage P compatibility; `latestStage` identifies Stage R.

The lesson mapper uses lexical overlap rather than semantic embeddings; methodology recommendations are decision aids rather than method-selection verdicts; defense responses are learner self-assessments rather than auto-graded answers; and the completeness score does not certify research quality or thesis readiness. See [`docs/stage-r-research-intelligence-learning-integration.md`](docs/stage-r-research-intelligence-learning-integration.md) for routes, scoring, safeguards, persistence, exports, and validation details.

## Stage S — Personalized Research & Career Pathways

Stage S adds a Career Pathways workspace for six quantitative roles. It calculates transparent competency indicators from lesson-linked performance evidence, keeps self-ratings distinct from measured evidence, and reports evidence coverage separately from the weighted role index. Its development roadmap links to existing learning paths and respects current lesson unlocks.

The workspace also builds a local portfolio from actual saved guided-project submissions/milestones, verified research-analysis attachments, and fully completed courses. Role-specific interview prompts support saved practice answers and learner confidence ratings. Career profiles can be exported as JSON or Markdown.

The competency index is a learning diagnostic, not a hiring probability or professional credential. Read `docs/stage-s-personalized-research-career-pathways.md` for the evidence model, portfolio eligibility rules, migration behavior, and limitations.

## Stage T — Professional Development & Employment Preparation

Stage T adds the Career Launchpad. Learners can maintain an evidence-conscious resume profile, attach HTTPS repository/demo links to already eligible portfolio work, complete role-specific timed technical assessments (including browser-side Python coding items), solve quantitative case studies, and track job applications. The workspace builds on Stage S career roles and portfolio eligibility; it does not invent credentials or employment history. Resume exports are Markdown and printable HTML, and professional-development data is persisted additively under the existing `quantcamp.phase1.v1` state structure. See [`docs/stage-t-professional-development-employment-preparation.md`](docs/stage-t-professional-development-employment-preparation.md) for formulas, persistence behavior, and limitations.

## Stage U — Interview Academy & Professional Portfolio

Stage U adds the Interview Academy to the existing Career Launchpad. Learners can run role-aligned mock interviews, practice a 20-question technical bank, solve four executable Python challenges, complete three structured quantitative case projects, export a standalone portfolio website from eligible featured work, and compare saved resume/portfolio evidence against pasted job requirements. Interview readiness displays separate technical, coding, communication, and case-analysis evidence domains; free-text interview answers and case submissions are self-assessed and are not automatically graded. See [`docs/stage-u-interview-academy.md`](docs/stage-u-interview-academy.md) for scoring, persistence, and limitations.

Stage U continues to use the existing `quantcamp.phase1.v1` localStorage key. No new runtime dependencies or separate storage keys are required. Its Python exercises use the existing browser-side Pyodide runtime. Their validation code is part of the client-side application and is not tamper-proof or proctored.

### GitHub-ready release

The Stage U release ZIP is a complete source snapshot containing the cumulative application through Stage U, curriculum data, tests, scripts, documentation, `.env.example`, and a GitHub Actions workflow. It intentionally excludes `.env`, `.git`, and `node_modules`.

To place it in a GitHub repository:

1. Download and extract the ZIP on your computer.
2. Create a new GitHub repository.
3. Upload the **contents of the extracted folder** to the repository root (do not upload only the ZIP as a file).
4. Commit and push. The included `.github/workflows/ci.yml` runs Node tests, course validation, and both CPython reference-solution checks on pushes and pull requests.
5. Keep real API keys in the hosting provider's secret/environment settings. Never commit `.env`.

For the full Node server features (`/api/status` and optional `/api/tutor`), deploy as a Node.js web service rather than GitHub Pages alone. GitHub Pages can host static assets only and will not run `server.mjs`.

Release validation commands:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
```

## Stage V · Offline App Shell & Data Portability

Stage V makes the cumulative QuantCamp application installable as a Progressive Web App and adds the Data & Offline Center. Learners can export an integrity-checked full backup, preview and restore Stage V backups, import older raw Stage A–U JSON exports with a legacy warning, inspect browser storage usage, and request persistent storage where supported.

- The existing `quantcamp.phase1.v1` localStorage key is retained.
- Stage V backups use a versioned JSON envelope and a SHA-256 checksum over canonicalized learner state.
- Restore is replace-only and requires explicit confirmation. A failed validation or storage write does not replace the existing in-memory state.
- Backup imports are limited to 8 MB; normalized restore state is conservatively capped at 2.2 million JavaScript characters to leave room under typical UTF-16 localStorage quotas. Browser quotas vary, so the actual storage write is still checked.
- The offline service worker caches the app shell and same-origin static resources, excludes `/api/` and cross-origin requests, and caps runtime cache entries at 240 while protecting core shell assets.
- The offline cache is not a learner-data backup. Download backups and keep them outside the browser.
- At the Stage V release, the application remained local-first and did not yet have authentication or cloud synchronization. Stage W subsequently added optional accounts and explicit cloud snapshots; Stage X added the protected administration console.

Run `npm run validate:pwa` to validate manifest, icon, offline fallback, and service-worker assets. See `docs/stage-v-offline-data-portability.md` for backup format, restore behavior, offline limitations, and security notes.

## Stage X · Platform Administration & Learning Analytics

Stage X completes the initial multi-learner administration foundation. It adds an Admin Console protected by the server-side `QUANTCAMP_ADMIN_USER_IDS` immutable UUID allowlist, administrator-only overview and learner-summary APIs, cloud-snapshot analytics, course and assessment inventory, private instructor content drafts, and an opt-in alias leaderboard. The account repository adds an `adminDrafts` field additively; existing Stage W account files are migrated in memory without changing their schema version or removing users, sessions, password hashes, or sync snapshots. The browser learner state continues to use `quantcamp.phase1.v1`, with private defaults for leaderboard participation.

Analytics are not event telemetry: they summarize the latest learner snapshot explicitly uploaded to the cloud. Administrator learner rows are read-only; content drafts remain private drafts and require review, source-code changes, validation, and deployment before publication. Admin authorization never relies on an email address or a browser-supplied role flag. The first administrator is bootstrapped by copying the account UUID from the private account database into the hosting provider's environment configuration. See [`docs/stage-x-platform-administration-learning-analytics.md`](docs/stage-x-platform-administration-learning-analytics.md) for operational detail and limitations.

### Current cumulative GitHub-ready release

The Stage Y ZIP contains the complete application through Stage Y, including all earlier curriculum, learner, research, career, portability, account, administration, and reviewed lesson-supplement features. Extract the archive and upload its **contents** to the repository root. Keep `.env`, private account data, uploaded learner backups, and provider secrets out of Git. Deploy the full application as a Node.js service; GitHub Pages cannot execute `server.mjs`.

The CI workflow runs `npm test`, course validation, the Stage D and Stage U Python reference checks, and PWA validation.

## Stage Z · Advanced Course Authoring & Assessment Studio

Stage Z expands the reviewed instructor-supplement workflow with structured lesson blueprints (objectives, advisory same-course prerequisite links, and section-based explanations), numerical assessments with server-side tolerance checking, and rubric-based written prompts. The administrator authoring interface now supports type-specific fields, a safe learner preview, release version history, and revision/rollback drafts. Revisions and rollbacks are new immutable releases after independent review; historical releases are not mutated. Publishing a new version supersedes the previous active release in that series while preserving history.

The learner lesson view renders approved supplements alongside the existing core lesson. MCQ and numerical answers are validated on the server; private answer keys and numerical tolerances are omitted from public lesson payloads. Correct numerical and MCQ answers contribute to the existing lesson-check evidence pipeline. Written responses are bounded and stored locally in the existing `quantcamp.phase1.v1` learner state; they are self-review only, not submitted to instructors, graded, or used as mastery evidence. Recommended prerequisite links are advisory and do not modify the core course unlocking rules. Coding-challenge drafts remain unpublished until a secure isolated server-side execution sandbox is available. See [`docs/stage-z-advanced-course-authoring-assessment-studio.md`](docs/stage-z-advanced-course-authoring-assessment-studio.md) for authoring formats, validation, privacy boundaries, release lifecycle, persistence, routes, and limitations.

The current cumulative GitHub-ready release includes the complete application through Stage Z, all curriculum modules under `src/data`, tests, scripts, documentation, `.env.example`, and GitHub Actions. It excludes `.env`, `.git`, `node_modules`, private account databases, and learner backups. Extract the ZIP and upload its contents to the GitHub repository root. Deploy the complete application as a Node.js service; GitHub Pages cannot execute `server.mjs`.

### Current cumulative GitHub-ready release

The Stage Z release ZIP contains the complete application through Stage Z, including the full curriculum under `src/data`, all previous stage modules, tests, validation scripts, documentation, `.env.example`, and GitHub Actions workflow. It excludes `.env`, `.git`, `node_modules`, private account databases, and learner backups. Extract the archive and upload its **contents** to the repository root. Keep deployment secrets and private account storage outside GitHub. The complete application requires Node.js hosting because `server.mjs` provides accounts, cloud sync, administrator review, and learner assessment endpoints; GitHub Pages alone cannot run these server routes.

Release validation commands:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
npm run validate:pwa
```

## Stage AA · Interactive Course Delivery & Instructor Classroom

Stage AA adds an authenticated classroom workflow on top of Stage W accounts and the Stage X immutable administrator allowlist. After registering an account, add its UUID to `QUANTCAMP_INSTRUCTOR_USER_IDS` in the Node hosting environment to grant instructor access. Administrators in `QUANTCAMP_ADMIN_USER_IDS` also have instructor capability. Access is based on immutable server-side account IDs, never email addresses or learner-controlled profile fields.

Authorized instructors can create course-linked classrooms, share a generated ten-character join code, post announcements, create written assignments, inspect submissions, and manually grade with bounded scores and feedback. Learners can join a classroom, read announcements and assignment rubrics, submit a text response, update it while it is ungraded, and view returned grades. Late submissions are accepted and marked late. A grade locks further learner edits, and regrading is recorded in a bounded history.

Stage AA adds `classrooms`, `classroomMembers`, `classroomAnnouncements`, `classroomAssignments`, and `classroomSubmissions` to the existing private version-1 account database through additive defaults. Existing account records and the local `quantcamp.phase1.v1` learner state are preserved. Join codes are returned once at creation and stored as SHA-256 digests. Mutating endpoints require the existing account session, same-origin validation, and CSRF token; join-code attempts have an additional per-IP rate limit. Learners cannot inspect another learner's response, and instructors can manage only classrooms they own. Administrators inspecting another classroom are read-only observers.

Assignment work is text-only and manually graded. It does not change QuantCamp XP, course mastery, lesson completion, or exam history. Email/push notifications, file attachments, co-instructors, class archival, and automatic grading are not part of this release. The file-backed JSON account database remains a single-process design and should not be shared between multiple Node replicas. See [`docs/stage-aa-interactive-course-delivery-instructor-classroom.md`](docs/stage-aa-interactive-course-delivery-instructor-classroom.md) for routes, permissions, data migration, and operational limits.

Set `QUANTCAMP_INSTRUCTOR_USER_IDS` in the deployment environment after obtaining instructor account UUIDs from the private account database. Keep `.env`, private account data, and learner backups outside GitHub. The complete application requires Node.js hosting; GitHub Pages cannot execute `server.mjs`.

The current cumulative GitHub-ready release is Stage AA and includes the complete application and all curriculum data through Stage AA, tests, scripts, documentation, `.env.example`, and GitHub Actions. It excludes `.env`, `.git`, `node_modules`, private account databases, and learner backups. Extract the ZIP and upload the contents of the folder to the repository root.
