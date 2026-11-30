# QuantCamp — Phase 11 MVP

QuantCamp is a modular, browser-based quantitative finance learning platform. Phases 5–11 expand the course catalog with substantive mathematics, probability, statistics, stochastic modeling, derivatives pricing, financial risk, and systematic strategy research. The platform includes executable Python assessments, structured mock examinations, guided projects, and a course-authoring workflow.

## Phase 11 at a glance

- 7 learning paths and 90 mapped courses remain in the catalog.
- 59 courses now have authored instructional content: the original 7 starter courses plus 52 additional courses across Phases 5–10.
- The new-course registry contains 52 modules, 156 instructional lessons, 156 knowledge checks, 156 executable Python challenges, and 156 reference solutions. Including the original 7 starter courses, the platform now contains 177 lessons.
- Phase 10 adds eight systematic research courses: Statistical Arbitrage, Mean Reversion Strategies, Momentum Strategies, Factor Models, Pairs Trading, Portfolio Optimization for Research, Backtesting Strategies, and Transaction Costs and Slippage.
- Phase 11 upgrades Guided Projects with six integrated capstones: end-to-end statistical arbitrage, multi-asset momentum, factor-based portfolio construction, an event-driven backtesting engine, execution-cost simulation, and quantitative strategy evaluation. Each capstone includes a research brief, milestones, research questions, deliverables, a 100-point rubric, and a Python starter template.
- Each Phase 10 course contains three lessons on research design, model construction, validation, limitations, and implementation, with a knowledge check and executable Python exercise in every lesson.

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

All 156 reference solutions in the new-course registry have been executed against their matching Python assertions (Phase 10: 24/24; Phases 5–9: 132/132 from prior phase validation). Phase 11 adds six capstone project templates and UI workflows; these are project scaffolds, not claims of strategy profitability or production-grade execution models. A full browser end-to-end test with the deployed Pyodide runtime remains a separate release check.

## Important limitations and future work

- This remains a single-browser learner workspace. It does not yet have authentication, cloud database storage, cross-device sync, or multi-user course administration.
- Browser-based Python execution is a learner-side convenience, not a hardened multi-tenant sandbox. Avoid running untrusted code. A production platform should isolate user code in a separate execution service with strict quotas and network/filesystem controls.
- Written mock-exam responses use a transparent keyword rubric for partial credit; they are not semantically or AI graded.
- The question bank is an authored learning resource, not a validated psychometric assessment. Scores are diagnostics, not professional certification.
- Many catalog courses remain mapped but do not yet have full authored lesson sequences. Continue expanding those courses and deepen existing three-lesson modules.
- Study hours remain a profile target, not an automatically measured timer.
- AI Tutor output may contain errors. Verify derivations, code, assumptions, and financial interpretations.
- Production deployment should add authentication, database persistence, backups, monitoring, edge rate limiting, stronger abuse protections, accessibility review, and security review.

## Architecture

- `index.html`, `styles.css`: application shell and design system
- `server.mjs`: Node HTTP server, static files, AI Tutor status and proxy
- `src/app.js`: hash router, delegated interactions, Pyodide execution, mock exam orchestration
- `src/core/store.js`: browser persistence
- `src/core/adaptive.js`: deterministic recommendation and readiness-scoring logic
- `src/data/curriculum.js`: seven learning paths and 90 course catalog entries
- `src/data/courses/`: structured lesson modules and registry
- `src/pages/`: dashboard, paths, courses, lessons, Practice Lab, Python Playground, projects, exams, library, profile, progress, roadmap, and Tutor
- `schemas/`, `docs/`, `scripts/`, `tests/`: schema, authoring guide, validation utility, and automated tests
