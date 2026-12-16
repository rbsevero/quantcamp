# Stage G – Interactive Lesson Engine

## Implemented
- Added a reusable data-driven lesson exercise renderer and validator.
- Added numerical answers with configurable absolute tolerance and JavaScript numeric parsing (including scientific notation).
- Added formula completion with normalized accepted-answer aliases. This is intentionally a controlled accepted-expression validator, not a full symbolic algebra system.
- Added true/false, matching, ordering, and short-answer exercise formats.
- Added authored examples across multivariable calculus, linear algebra/calculus concepts, probability, and statistical inference lessons.
- Preserved legacy multiple-choice knowledge checks and existing browser-executed Pyodide coding challenges.
- Added persistent interactive exercise attempt history and one-time XP claims through the existing progress store.
- Incorrect interactive exercise attempts consume a heart only when the optional hearts setting is enabled; instructional content remains accessible.

## Files created
- `src/core/lesson-engine.js`
- `src/data/interactive-exercises.js`
- `docs/stage-g-development-log.md`

## Files modified
- `src/pages/course.js`
- `src/app.js`
- `src/core/store.js`
- `styles.css`
- `tests/smoke.test.js`
- `README.md`

## Validation
- JavaScript syntax checks passed.
- Automated suite: 56 tests passed.
- Existing course registry and instructional materials remain present.
- Existing MCQ and coding challenge UI remain in place alongside the new exercise types.

## Limitations / next work
- Formula checking uses normalized accepted answers rather than general symbolic equivalence; mathematically equivalent expressions not listed as accepted variants may be rejected.
- Short-answer checks use required keyword rules, not semantic grading. Feedback states the expected concepts.
- The first release seeds representative exercises in selected lessons; it does not yet author one of every exercise type for all 90 courses.
- Python execution remains in the existing Pyodide browser runtime. It is not a server-side sandbox and should not be moved to the application server.

## Run
```bash
npm install
npm start
```
Open `http://localhost:8000`.
