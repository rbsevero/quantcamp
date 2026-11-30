# QuantCamp — Phase 9 MVP

QuantCamp is a modular, browser-based quantitative finance learning platform. Phases 5–9 expand the course catalog with substantive mathematics, probability, statistics, stochastic modeling, derivatives pricing, simulation, and financial risk content. The platform includes executable Python assessments, richer mock examinations, and a structured course-authoring workflow.

## Phase 9 at a glance

- 7 learning paths and 90 mapped courses remain in the catalog.
- 51 courses now have authored instructional content: the original 7 starter courses plus 44 additional courses across Phases 5–9.
- Phase 5 opened 12 priority quantitative-finance courses; Phase 6 added 8 mathematical and probabilistic prerequisites; Phase 7 added 8 statistics and systematic-research courses; Phase 8 added 8 applied finance courses; Phase 9 adds 8 advanced risk and performance courses. The new-course registry contains 44 modules, 132 instructional lessons, 132 knowledge checks, 132 executable Python challenges, and 132 reference solutions. Including the original 7 starter courses, the platform now contains 153 lessons.
- Mock exams support multiple choice, numeric answers with absolute tolerances, written responses with transparent keyword rubrics, and executable Python questions.
- Timed exams include a countdown and submit a diagnostic report with topic-level scores.
- Lesson completion, knowledge checks, coding attempts, practice attempts, and exam history persist in browser `localStorage`.

## Course modules opened in Phases 5–9

1. Multivariable Calculus
2. Linear Algebra
3. Probability Distributions
4. Statistical Inference
5. Time Series Analysis
6. Stochastic Processes
7. Brownian Motion
8. Stochastic Calculus
9. Black–Scholes Model
10. Monte Carlo Simulation
11. Value at Risk
12. Financial Risk Management

Phase 7 added Hypothesis Testing, Regression Analysis, Bayesian Statistics, Multivariate Statistics, Financial Time Series, Statistical Computing, Machine Learning for Trading, and Algorithmic Trading. Phase 8 added Options, Portfolio Theory, Geometric Brownian Motion, Interest Rate Modeling, Credit Risk Modeling, Numerical Methods in Finance, Value at Risk, and Stress Testing. Phase 9 adds Expected Shortfall, Liquidity Risk, Operational Risk, Scenario Analysis, Credit Scoring, Counterparty Risk, Financial Risk Modeling, and Risk-Adjusted Performance Evaluation. Each newly opened course has three lessons. Lessons include detailed explanations, formulas, worked applications, assumptions or limitations, a concept check, and a Python coding challenge.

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

The repository can be stored and versioned on GitHub. For the complete Phase 9 application, deploy it as a Node.js web service (for example, through Render) rather than GitHub Pages alone. GitHub Pages hosts static files and cannot run `server.mjs`, so the `/api/status` and `/api/tutor` endpoints would not be available there.

Typical web-service settings:

- Build command: `npm install`
- Start command: `npm start`
- Environment: `HOST=0.0.0.0`
- Let the host inject its `PORT` environment variable.
- Add `OPENAI_API_KEY` and an `OPENAI_MODEL` identifier that is actually enabled for your API account only when enabling live Tutor responses. QuantCamp intentionally does not guess a default model ID.

Keep `.env` out of Git. The repository includes `.env.example` as a template. The Node service serves both the browser app and its `/api` endpoints from the same origin.

## Enable the AI Tutor

1. Copy `.env.example` to `.env`.
2. Set `OPENAI_API_KEY` to your API key.
3. Optionally set `OPENAI_MODEL`, `PORT`, and `HOST`.
4. Restart with `npm start`.

Example:

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=your-available-model-id
PORT=8000
HOST=127.0.0.1
```

Do not commit `.env`. For Render or another container host, set `HOST=0.0.0.0` and use the platform-provided `PORT` environment variable. Do not expose the development server publicly without production hardening.

## Course authoring

Course content is separated from the page components and assessment runner. The data registry is `src/data/courses/registry.js`; the priority course modules are under `src/data/courses/`.

- `schemas/course-module.schema.json` describes the expected module shape.
- `src/data/courses/course-template.js` is a starter authoring template.
- `docs/course-authoring.md` explains how to author, register, and validate new modules.
- `scripts/validate-courses.mjs` checks catalog registration, lesson structure, checks, coding tests, and reference solutions.

To add a curriculum batch, create a course-content module under `src/data/courses/`, import it in `registry.js`, and use the stable course ID already defined in `src/data/curriculum.js`. New page-specific code should not be necessary for ordinary course additions.

## Validation commands

```bash
npm test
npm run validate:courses
```

All 132 reference solutions in the new-course registry were executed against their matching Python assertions in a local Python validation run (Phase 9: 24/24; Phase 8: 24/24; Phases 5–7: 84/84). The Node test suite and course validator also pass. A full browser end-to-end test with the deployed Pyodide runtime remains a separate release check. In the browser, learner code executes with Pyodide. First-time runtime setup requires an internet connection.

## Mock examinations

- Randomized question selection by topic and question count.
- Practice mode or timed mode (10, 20, 30, or 45 minutes).
- Multiple-choice grading.
- Numeric answer validation with question-specific absolute tolerance.
- Written-answer partial credit using visible keyword criteria. This is a simple rubric, not semantic or AI grading.
- Python coding submission executed in Pyodide with executable assertions.
- Topic-level diagnostic score and attempt history.

## Architecture

- `index.html`, `styles.css`: application shell and design system
- `server.mjs`: Node HTTP server, static files, AI Tutor status and proxy
- `src/app.js`: hash router, delegated interactions, Pyodide execution, mock exam orchestration
- `src/core/store.js`: browser persistence
- `src/core/adaptive.js`: deterministic recommendation and readiness-scoring logic
- `src/data/curriculum.js`: seven learning paths and 90 course catalog entries
- `src/data/courses/`: structured lesson modules and registry
- `src/pages/`: dashboard, paths, courses, lessons, Practice Lab, Python Playground, projects, exams, library, profile, progress, roadmap, and Tutor
- `schemas/`, `docs/`, `scripts/`: course schema, authoring guide, and validation utility
- `tests/`: automated Node test suite

## Important limitations and future work

- This remains a single-browser learner workspace. It does not yet have authentication, cloud database storage, cross-device sync, or multi-user course administration.
- Browser-based Python execution is a learner-side convenience, not a hardened multi-tenant sandbox. Avoid running untrusted code. A production platform should isolate user code in a separate execution service with strict quotas and network/filesystem controls.
- Written mock-exam responses currently use a transparent keyword rubric for partial credit. They are not reviewed semantically and are not AI graded.
- The question bank is a growing authored set, not a validated psychometric assessment. Scores are learning diagnostics, not professional certification.
- The 20 Phase 5–6 courses are substantive starter modules with three lessons each. The remaining catalog courses still require their own full lesson sequences and assessments.
- Study hours remain a profile target, not an automatically measured timer.
- AI Tutor output may contain errors. Verify derivations, code, assumptions, and financial interpretations.
- Production deployment should add authentication, database persistence, backups, monitoring, rate limiting at the edge, stronger abuse protections, accessibility review, and security review.
