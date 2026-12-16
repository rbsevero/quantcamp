# QuantCamp Stage F Development Log

## Scope
Implement the gamification layer on top of the Stage E Learn Home without replacing the course registry, lesson renderer, or local progress store.

## Implemented
- Added an additive `gamification` state object with total XP, daily XP, daily target, hearts, reward claim IDs, XP ledger, achievement IDs, and best streak.
- Added backward-compatible state loading. Legacy state without a `gamification` object keeps its completed lessons, profile, activity, practice history, projects, and exam records and receives Stage F defaults.
- Added one-time XP rewards for lesson completion, correct practice answers, correct lesson checks, successful coding challenges, first pass per assessment scope, achievement unlocks, review sessions, and streak milestones.
- Added duplicate claim protection for repeated submissions and completed activities.
- Added local-calendar streak calculations, best streak tracking, and 3/7/14/30-day milestone rewards.
- Added configurable daily XP targets (10, 20, 30, 50).
- Added optional graded-practice hearts, zero-heart practice messaging, hearts-off practice, and heart recovery through correct mistake reviews.
- Added eleven condition-based achievements.
- Added a weekly XP rank preview with Bronze/Silver/Gold/Platinum/Diamond thresholds and explicitly fictional local demo benchmarks. No multiplayer or cloud sync is claimed.
- Added global topbar counters, dashboard gamification cards, and Practice Lab review/hearts controls.
- Updated reset confirmation and this project log.

## Files changed
- `src/core/store.js`
- `src/components/layout.js`
- `src/pages/dashboard.js`
- `src/pages/practice.js`
- `src/app.js`
- `styles.css`
- `tests/smoke.test.js`
- `README.md`
- `docs/stage-f-development-log.md`

## Tests performed
- `npm test`: 52/52 passing.
- `npm run validate:courses`: passed; 83 registered modules, 90 expanded courses, 387 lessons, 366 knowledge checks, and 366 coding exercises.
- `npm run test:python-stage-d`: all four solution scripts passed and each starter failed as expected.
- `node --check` across application and test JavaScript: passed.
- Legacy localStorage migration check: passed; pre-existing completion data was retained while default gamification state was added.
- Dashboard render snapshot at 420px and 1365px: no horizontal page overflow.

## Known limitations
- Persistence is browser-local only; there is no user authentication, server-side profile, cross-device sync, or real multiplayer league.
- League peer labels and reference XP totals are illustrative and disclosed as simulated.
- Hearts are a practice-only mechanic and do not lock instructional content, courses, or review of completed lessons.
- Live browser interaction testing could not run here because Chromium blocked navigation to the local development server (`ERR_BLOCKED_BY_ADMINISTRATOR`). Store-level regression tests passed, but this does not replace a full interactive browser QA pass on the user's machine.

## Run
From the extracted `quantcamp-stage1j` folder:

```bash
npm install
npm start
```

Then open `http://localhost:8000`.
