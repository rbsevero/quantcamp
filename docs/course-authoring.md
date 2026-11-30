# QuantCamp course authoring guide

QuantCamp course content is data, not page-component code. The rendering and assessment components consume the course-module shape described in `schemas/course-module.schema.json`.

## Add or revise a course

1. Find the course's stable ID in `src/data/curriculum.js`. For a new course, add a catalog entry there. Do not change IDs after learners have started a course, because progress is keyed by course and lesson IDs.
2. Create a new module under `src/data/courses/` for a separate curriculum batch, or revise an existing module there.
3. Import and merge the new module in `src/data/courses/registry.js`. The application imports the registry through `src/data/curriculum.js`; do not add course-specific branches to page components.
4. A course module must include a duration, explicit prerequisites, measurable outcomes, and lessons.
5. Each lesson should include at least two instructional sections. A strong lesson normally has a definition/intuitive explanation, a derivation or worked example, assumptions/limitations, and a financial application.
6. Add a four-option knowledge check with a keyed answer and an explanation that teaches the concept.
7. Add an executable Python challenge. The `testCode` field is appended to learner code and executed by Pyodide; use Python `assert` statements to validate outputs and tolerances. Include a hint and a reference `solutionCode`.
8. Keep code challenges deterministic. Avoid network access, file-system assumptions, hidden data, non-deterministic assertions, and very long-running loops.
9. Use the stable course ID as the registry key. It must exactly match a course ID in the catalog.

## Required lesson shape

- `id`: stable lowercase kebab-case identifier.
- `chapter`, `title`, `minutes`, `summary`.
- `sections`: explanatory text, formulas, optional code, and notes.
- `knowledgeCheck`: prompt, choices, answer index, and explanation.
- `codingExercise`: prompt, starter code, Python assertion tests, hint, and reference solution.

## Validate before committing

```bash
npm test
npm run validate:courses
```

The validator checks catalog registration, stable/unique lesson IDs within a course, minimum instructional structure, valid knowledge-check answer indices, and complete executable challenge metadata. It does not replace subject-matter review: formulas, derivations, numerical examples, and model assumptions still need expert review.

## Instructional quality checklist

- Define symbols before using them.
- State assumptions and units.
- Distinguish theorem conditions from modeling assumptions.
- Show the intermediate algebra in nontrivial derivations.
- Include at least one fully worked numerical example.
- Explain financial relevance and limitations.
- Use numerical tolerances appropriate to the scale and precision of the result.
- Ensure the reference solution passes the same tests as learner submissions.


## Current authored batches

- `phase5-core.js`: 12 priority quantitative-finance courses, including multivariable calculus, linear algebra, probability distributions, inference, time series, stochastic processes, Brownian motion, stochastic calculus, Black–Scholes, Monte Carlo, VaR, and risk management.
- `phase6-foundations.js`: 8 prerequisite courses covering Calculus I–II, ODEs, PDEs, numerical analysis, mathematical optimization, random variables, joint distributions, and mathematical expectation.
- `phase7-statistics-markets.js`: 8 courses covering hypothesis testing, regression, Bayesian and multivariate statistics, financial time series, statistical computing, machine learning for trading, and algorithmic trading.

Both batches are merged by `registry.js`; course modules remain data-only. Run `npm run validate:courses` after authoring and `npm test` before committing.
