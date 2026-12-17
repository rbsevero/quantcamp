# Stage T — Professional Development & Employment Preparation

## Overview

Stage T adds a locally persisted Career Launchpad to QuantCamp. It builds on the Stage S career pathway and eligible portfolio rather than replacing the existing Career Studio, competency profile, or interview-practice questions.

The new workspace provides:

- A resume profile and Markdown/printable HTML exports.
- Links for existing eligible portfolio items.
- Role-specific timed technical assessments with multiple-choice, numerical, and Python coding questions.
- Numerical quantitative-finance case studies.
- A job-application tracker with dates, status, next steps, notes, and HTTPS job-posting links.

No additional runtime package is required. Python coding questions use the application's existing browser-side Python runtime; the server does not receive submitted code.

## Resume and portfolio

The resume profile contains headline, summary, contact details, education, experience, certifications, and technical skills. The Markdown export is editable. The HTML export can be opened in a browser and printed to PDF.

The portfolio section is sourced from `buildCareerPortfolio`. It only presents items that the existing Stage S portfolio logic marks eligible (saved project submissions, completed courses/milestones, or qualifying research projects). A learner may attach a repository URL from GitHub, GitLab, or Bitbucket and an HTTPS demo/report URL. QuantCamp validates URL format/host where appropriate, but does not verify that a repository exists, that its owner is the learner, or that its contents support the description.

Generated resume and portfolio text is a starting point. Learners should confirm accuracy and remove any information they do not wish to share. QuantCamp does not invent employment, degrees, awards, licenses, or certifications.

## Timed technical assessments

The question bank is authored in `src/core/professional-development.js` and filtered using the six existing career-role IDs. It contains multiple-choice, numerical, and Python coding items. Assessment creation uses a seeded shuffle for reproducible tests, and includes a coding and a numerical question when the selected role's question pool and requested length permit it.

A session stores its start time, fixed deadline, role, question IDs, current question, responses, and final weighted score. Refreshing does not pause the deadline. Unanswered questions count as zero. The score is:

\[
100\times\frac{\sum_i w_i s_i}{\sum_i w_i},
\]

where \(w_i\) is the authored question point value and \(s_i\in[0,1]\) is the recorded response score.

Multiple-choice items use exact option matching; numeric items use an authored absolute tolerance. Coding tasks are evaluated by executing the learner's code followed by the item's validation assertions in the existing browser-based Python runtime. A successful run records the coding item as passed. This is a practice tool, not a secure or proctored examination: client-side state can be edited, question/test code is present in the application bundle, and the local runtime is not a hardened execution sandbox. Timed limits are enforced by the client and local timestamps, not by a trusted assessment server.

## Quantitative case studies

Case studies are filtered by the current target career role. Each task expects a numerical result and documents its formula, tolerance, explanation, and follow-up discussion prompt. The current case bank covers two-asset portfolio volatility, parametric VaR, bond valuation, and simple-return data validation. Numerical scoring checks the answer against the authored absolute tolerance; it does not grade written explanations.

## Application tracker

Application records support these statuses: Saved, Preparing, Applied, Screening, Interview, Offer, Rejected, and Withdrawn. Records include company, role, location, optional HTTPS posting URL, applied date, deadline, next action, and notes. The store enforces a 100-record cap and validates real calendar dates in `YYYY-MM-DD` format. No external job-board integration or automatic application submission is included.

## Persistence and migration

All Stage T data is added under the existing `quantcamp.phase1.v1` state object's `professionalDevelopment` property. The normalizer supplies defaults for old records and bounds history/field lengths. It sanitizes URLs and validates active assessment question IDs against the static question bank for the stored role; saved sessions do not accept arbitrary question or Python test code from localStorage.

The reset-progress action preserves the resume and application tracker. It clears timed-assessment history, active assessment state, case-study attempts, and portfolio links, because those are tied to learning progress or eligible portfolio items. Existing XP, streaks, achievements, learning progress, research projects, and Stage S career data are not replaced by this feature.

## Main files

- `src/core/professional-development.js` — normalization, question bank, scoring, snapshots, and exports.
- `src/pages/employment-studio.js` — Career Launchpad interface.
- `src/core/store.js` — additive storage and validation methods.
- `src/app.js` — route, form actions, local Python validation, and timer.
- `src/components/layout.js` — navigation entry.
- `tests/stage-t.test.js` — Stage T regression tests.

## Limitations

- Resume and application data are stored in this browser's localStorage; there is no account sync, cloud backup, or device-to-device transfer.
- There is no direct PDF renderer; the resume is exported as printable HTML.
- Portfolio links are not externally verified.
- Technical assessments use a small authored question bank per career role and are not equivalent to an employer's validated interview process.
- The timer is browser-side and can be manipulated by a technically capable user. No proctoring or server-side timing is provided.
- Numeric case-study checks do not assess written reasoning, and the technical coding check is a lightweight educational check rather than a secure grading environment.
- The application tracker does not connect to job boards, email, or calendar services.
