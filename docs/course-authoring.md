# QuantCamp course authoring guide

QuantCamp course content is data, not page-component code. The rendering and assessment components consume the course-module shape described in `schemas/course-module.schema.json`.

## Add or revise a course

1. Find the course's stable ID in `src/data/curriculum.js`. For a new course, add a catalog entry there. Do not change IDs after learners have started a course, because progress is keyed by course and lesson IDs.
2. Create a new module under `src/data/courses/` for a separate curriculum batch, or revise an existing module there.
3. Import and merge the new module in `src/data/courses/registry.js`. The application imports the registry through `src/data/curriculum.js`; do not add course-specific branches to page components.
4. A course module must include a duration, explicit prerequisites, measurable outcomes, and lessons.
5. A deep-dive lesson should include at least eight instructional sections, normally with three substantial explanatory paragraphs per section. Move from intuition and definitions to derivation, worked numerical examples, assumptions and limitations, and a financial application. Do not pad lessons with repeated generalities.
6. Add a four-option knowledge check with a keyed answer and an explanation that teaches the concept.
7. Add an executable Python challenge. The `testCode` field is appended to learner code and executed by Pyodide; use Python `assert` statements to validate outputs and tolerances. Include a hint and a reference `solutionCode`.
8. Keep code challenges deterministic. Avoid network access, file-system assumptions, hidden data, non-deterministic assertions, and very long-running loops.
9. Use the stable course ID as the registry key. It must exactly match a course ID in the catalog.

## Required lesson shape

- `id`: stable lowercase kebab-case identifier.
- `chapter`, `title`, `minutes`, `summary`.
- `objectives`: three or more measurable learning outcomes for a deep-dive lesson.
- `keyTerms`: the central vocabulary introduced in the lesson.
- `sections`: at least eight sections for a deep dive, with explanatory text, formulas, optional code, and notes.
- `knowledgeCheck`: prompt, choices, answer index, and explanation.
- `codingExercise`: prompt, starter code, Python assertion tests, hint, and reference solution.

## Validate before committing

```bash
npm test
npm run validate:courses
```

The validator checks catalog registration, stable/unique lesson IDs within a course, eight-section deep-dive structure with substantive paragraphs, objectives and key terms, valid knowledge-check answer indices, and complete executable challenge metadata. It does not replace subject-matter review: formulas, derivations, numerical examples, and model assumptions still need expert review.

## Instructional quality checklist

- Define symbols before using them.
- State assumptions and units.
- Distinguish theorem conditions from modeling assumptions.
- Show the intermediate algebra in nontrivial derivations.
- Include at least one fully worked numerical example.
- Explain financial relevance and limitations.
- Include multiple worked steps, not just a final formula or numerical result.
- Explain how to interpret computed values and what assumptions are needed for the conclusion.
- Add objectives and key terms so learners can preview and review the lesson.
- Use numerical tolerances appropriate to the scale and precision of the result.
- Ensure the reference solution passes the same tests as learner submissions.


## Current authored batches

- `phase5-core.js`: 12 priority quantitative-finance courses, including multivariable calculus, linear algebra, probability distributions, inference, time series, stochastic processes, Brownian motion, stochastic calculus, Black–Scholes, Monte Carlo, VaR, and risk management.
- `phase6-foundations.js`: 8 prerequisite courses covering Calculus I–II, ODEs, PDEs, numerical analysis, mathematical optimization, random variables, joint distributions, and mathematical expectation.
- `phase7-statistics-markets.js`: 8 courses covering hypothesis testing, regression, Bayesian and multivariate statistics, financial time series, statistical computing, machine learning for trading, and algorithmic trading.

These batches are merged by `registry.js`; course modules remain data-only. `phase16-depth-expansion.js` and the Stage 1B–1L modules are additive lesson layers merged by `curriculum.js`, allowing a course to receive new lessons without changing existing lesson IDs or resetting saved progress. Keep each batch in a separate data module and register the combined additions in the curriculum merger and validator. The Phase 16 deep-dive standard is eight sections, three explanatory paragraphs per section, at least three measurable objectives, key terms, a knowledge check, and a tested coding exercise. Run `npm run validate:courses` after authoring and `npm test` before committing.

- `phase16-depth-expansion-stage1c.js`: probability and statistics deep dives covering conditional probability, distributions, random variables, joint distributions, expectation, inference, hypothesis testing, and regression.
- `phase16-depth-expansion-stage1d.js`: programming deep dives covering Python data workflows, NumPy concepts, pandas, visualization, SciPy methods, object-oriented design, SQL, and algorithms/data structures.

- `phase16-depth-expansion-stage1g.js`: Bayesian and multivariate statistics, econometric identification, time-series analysis, financial volatility, statistical computing, and financial machine-learning deep dives. The merger combines lessons when a course receives multiple deep-dive batches; do not overwrite an earlier course module when adding a later lesson.

- `phase16-depth-expansion-stage1k.js`: systematic trading deep dives covering statistical arbitrage, mean reversion, momentum, factor models, pairs trading, robust portfolio optimization, algorithmic trading controls, and realistic backtesting.
- `phase16-depth-expansion-stage1l.js`: final first-pass coverage for probability foundations, Python, C++, Git, financial markets, integrated risk management, financial data analysis, transaction costs, and market risk. The Stage 1L merge completes deep-dive coverage across all 90 catalog courses.

## Phase 17 · Stage A

`phase17-depth-expansion-stage-a.js` begins the second-lesson sequence for four core mathematical and statistical courses: Multivariable Calculus, Linear Algebra, Probability Distributions, and Statistical Inference. These lessons extend first-pass introductions with optimization curvature and KKT conditions, spectral methods and PCA, copula dependence and tail risk, and likelihood-based estimation and asymptotic inference. Preserve the eight-section standard, three substantive paragraphs per section, measurable objectives, key terms, a four-option explained knowledge check, and an executable assertion-backed Python exercise.


## Phase 17 · Stage B

`phase17-depth-expansion-stage-b.js` adds second lessons to Ordinary Differential Equations, Partial Differential Equations, Stochastic Processes, and Brownian Motion. The sequence moves from deterministic dynamic stability and diffusion PDEs to information filtrations, Markov and martingale structure, and Brownian scaling and bridge simulation. Maintain the same eight-section, three-paragraph standard and include assumptions, financial interpretation, numerical limitations, a four-option explained checkpoint, and an executable Python reference solution. Register the batch in the curriculum merger, course validator, and smoke tests; do not alter existing lesson identifiers.


## Phase 17 · Stage C — stochastic finance, derivatives, and simulation

Stage C adds second lessons to Geometric Brownian Motion, Stochastic Calculus, Black–Scholes Model, and Monte Carlo Simulation. The sequence connects Itô derivations to lognormal calibration, stochastic numerical schemes, option Greeks and implied volatility, and variance-reduced Monte Carlo estimators. Each lesson uses eight sections with three substantive paragraphs, measurable objectives, key terms, a four-choice knowledge check, and an executable assertion-backed Python challenge.


## Phase 17 · Stage D — time series, volatility, inference, and causal regression

Stage D adds second lessons to Time Series Analysis (ARMA workflow), Financial Time Series (GARCH volatility), Statistical Inference (bootstrap, robust inference, multiple testing), and Regression Analysis (endogeneity, IV, difference-in-differences). The module keeps its lessons in a `content` array of items (`courseId`, `lessonId`, objectives, terms, sections, one check plus `extra` checks, one coding exercise); code fields are template literals. Run `npm run test:python-stage-d` to execute every reference solution and confirm each starter fails, then `npm run validate:courses` and `npm test`.

Optional `additionalChecks` (array of `{prompt, choices, answer, explanation}`) adds questions after `knowledgeCheck`; the validator requires four choices, a valid answer index, and an explanation for each.
