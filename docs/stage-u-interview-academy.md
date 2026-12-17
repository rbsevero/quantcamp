# Stage U — Interview Academy & Professional Portfolio

Stage U extends the Stage T Career Launchpad. It adds role-aligned mock interviews, a technical question bank, executable Python challenges, applied case projects, a standalone portfolio website export, a resume-to-job keyword comparison, and an evidence-based interview preparation snapshot.

## Features

### Role-aligned mock interviews

- Uses the six existing career pathways from Stage S/T.
- Selects 3–8 unique questions from a 20-question bank using a reproducible seeded shuffle.
- Supports 5–60 minute deadlines. The deadline is saved with the active session, so refreshing does not reset the clock.
- Saves each answer locally with a learner-selected 1–5 self-review rating and optional improvement note.
- Answers must contain at least 20 characters. A completed or timed-out session only retains responses already submitted.
- Free-text responses are not automatically graded. The stored average is a self-assessment, not an AI score or employer rating.

### Technical question bank

The authored prompts cover probability, statistics, Python, SQL, quantitative finance, risk, research design, behavioral examples, and technical communication. Each question includes an answer framework intended for learner self-review. The framework is visible in the client application and should not be treated as a secure exam key.

### Python coding challenges

Four executable challenges cover:

1. Simple-return series construction.
2. Maximum drawdown.
3. Nearest-rank empirical Value at Risk.
4. Coupon-bond pricing under nominal annual rates compounded at coupon frequency.

The existing Pyodide runtime executes learner code in the browser. Local validation cases check common outputs and edge conditions. The source and tests are delivered to the browser, so this is an educational coding exercise—not a secure or proctored assessment. A successful local run is recorded as a passed coding attempt; failures are also retained for diagnostic history.

`npm run test:python-stage-u` executes each reference solution under local CPython and confirms that each starter template fails the corresponding tests. This complements, but does not replace, a browser/Pyodide runtime test.

### Applied case projects

Three structured case projects cover portfolio risk review, derivative pricing model validation, and financial forecasting research. Learners save an approach, findings, limitations, and self-review rating. Submission requires at least 40 characters in approach, 40 in findings, 30 in limitations, and a 1–5 self-rating. Submission status is not an automatic correctness grade.

### Portfolio website export

The page export is a standalone HTML file. It includes eligible featured QuantCamp work and saved external links, with user-provided profile text HTML-escaped. It does not fabricate project entries, credentials, or employment history. External repository/demo URLs are not independently verified; inspect the export before publishing.

### Resume-to-job comparison

The matcher recognizes terms from a fixed 13-skill taxonomy. It compares those terms against:

- The saved resume summary and technical-skills section.
- Eligible featured portfolio item titles, summaries, and skills.
- Competency labels with measured evidence in QuantCamp.

The result cards retain the source section used for each matched skill, and each saved comparison can be exported as a Markdown evidence report. Keyword evidence coverage is:

\[
100\times\frac{\text{recognized requirements matched by saved evidence}}
{\text{recognized requirements in the pasted description}}.
\]

This is transparent keyword matching, not semantic understanding, ATS scoring, or a hiring prediction. The tool only evaluates supported taxonomy terms and may miss synonyms or context.

## Interview readiness calculation

Four domains are shown independently:

- **Technical knowledge:** mean score of the three most recent saved Stage T timed technical assessments.
- **Python coding:** mean of the eight most recent Stage U coding attempts, where a pass is 100 and a failed attempt is 0.
- **Interview communication:** mean self-rating across the five most recent completed mock interviews, transformed from 1–5 to 0–100 using \(25(r-1)\).
- **Case-study analysis:** mean self-rating on submitted Stage U case projects, using the same 1–5 to 0–100 transformation.

The overall preparation index is the unweighted mean of available domain scores, displayed only when at least two domains have evidence. Coverage is the share of the four domains with an available score. The interface identifies self-assessed domains and displays evidence counts. The index is a preparation snapshot, not an employment probability, professional certification, or employer evaluation.

## Persistence and migration

Stage U is stored under `professionalDevelopment.stageU` within the existing `quantcamp.phase1.v1` localStorage object. It does not create a new storage key. Stage T records are migrated additively, and the normalizer bounds history sizes and accepts only known role, question, challenge, case-project, and skill identifiers.

Bounded histories:

- 30 mock interview records.
- 60 coding attempts.
- 30 case-project records.
- 20 job-description comparisons.

A learning-progress reset clears active/completed mock interviews, coding attempts, and case-project submissions because they are learning-derived evidence. Resume details, job applications, saved job-match comparisons, and portfolio introduction preferences are preserved by Stage U's reset behavior.

## Files

- `src/core/career-academy.js` — question bank, challenge bank, case projects, readiness and matching calculations, portfolio HTML export.
- `src/core/career-academy-state.js` — additive state normalization and bounds.
- `src/pages/interview-academy.js` — Career Academy interface.
- `src/core/store.js` — local persistence methods.
- `src/app.js` — route, timer, actions, and Python challenge execution.
- `tests/stage-u.test.js` — Stage U regression tests.
- `scripts/run-stage-u-python.mjs` — local CPython reference-solution check.

## Validation commands

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
```

The Python challenge script checks reference solutions with CPython. The interactive browser runtime still depends on the existing Pyodide CDN/package download and should be manually tested in a browser with internet access.
