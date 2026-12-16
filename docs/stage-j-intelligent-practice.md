# Stage J — Intelligent Practice & Assessment

Stage J adds an adaptive, lesson-linked practice mode and a transparent exam-readiness indicator to the Stage I application. It reuses the published curriculum knowledge checks, existing mastery and review records, exam diagnostics, practice-attempt storage, hearts/XP behavior, and the current Practice Lab and Exams routes. No runtime dependencies or new storage keys are introduced.

## Adaptive question pool

The adaptive session builder uses published multiple-choice knowledge checks with valid answer indices and valid course/lesson references, plus the eight original starter-bank questions. The current pool contains 374 curriculum MCQs and 8 lesson-mapped starter questions (382 unique items before unlock filtering). It does not duplicate or replace questions, and it does not use coding challenges as MCQs.

Questions are only eligible when their course is available, their lesson exists, and the learner has unlocked that lesson under the Stage H sequential progression rules. A course-specific session can optionally limit the pool to one course. Sessions support 3–15 questions, defaulting to five, and prioritize one question from each distinct lesson before reusing a lesson.

## Selection and rationale

The adaptive selector combines saved performance and review status. Its ranking gives a large boost to due/overdue spaced-repetition topics and repeatedly identified weak areas. It also favors lessons without mastery evidence, questions not previously attempted, and questions whose latest answer was wrong. Repeated exposure reduces priority, and questions answered in the preceding seven days receive a small recency penalty. The final ranking includes a small tie-breaking random value.

Each question stores and displays a plain-language reason for its selection, such as an overdue review, weak rolling performance, insufficient mastery evidence, or a need to test a new topic. One item is first selected per distinct lesson; additional items from a lesson are only used after unique lesson coverage is exhausted.

## Difficulty adaptation

The curriculum's course/lesson difficulty is retained as the question's source difficulty. The learner's saved lesson mastery sets a target challenge preference:

- Beginning mastery (below 60%): one level below the source difficulty, bounded at Beginner.
- Developing mastery (60–79%): source difficulty.
- Proficient/Mastered mastery (80% or higher): one level above the source difficulty, bounded at Expert.

The candidate selector slightly favors questions whose source difficulty is close to the target. The interface labels the actual question's curriculum difficulty and, when different, shows the target preference separately so it is not mistaken for a rewritten question. This is a preference over the available authored question pool, not a system that rewrites a question or generates a new harder version. If the curriculum does not contain an appropriate higher/lower item, the closest valid published question may still be selected.

## Session behavior and persistence

A session is stored in `activeAdaptivePracticeSession` with an ordered question ID list, question rationale and difficulty metadata, current index, response list, and counters. A response must match the current expected question ID, which prevents out-of-order or duplicate submission. Progress is persisted after each response, so the learner can navigate away or refresh and resume from the next unanswered question. Completed and abandoned sessions are kept in a bounded 50-record history.

Each adaptive answer is also recorded through the existing `recordPracticeAttempt` method. Consequently, it updates lesson-level evidence and mastery through Stage H, participates in the existing activity/XP/streak logic, and consumes a heart for an incorrect answer when hearts are enabled. The adaptive session summary is a separate record and does not replace the detailed practice-attempt history. Existing free practice, manual mistake review, and bond lab remain available.

If hearts are enabled and the learner has no hearts remaining, adaptive graded submissions are paused until a heart is restored or hearts are turned off. The instruction pages remain accessible.

## Exam readiness

The Exam Readiness panel appears on the Exams page and in the dashboard's adaptive-learning section. It uses the five latest dated, lesson-mapped assessments within the selected scope. General mock attempts without lesson-linked responses are excluded so they cannot inflate lesson-level readiness.

The score is calculated as:

`readiness = 75% × mean assessment score + 25% × diagnostic topic coverage`

Topic coverage is the number of distinct lesson topics represented in those attempts, divided by up to five available lesson topics, capped at 100%. Scope-specific course/path filtering is applied when estimating available topics. An empty assessment history displays `Not assessed` rather than a zero that could be mistaken for evidence of low ability.

The label `Exam ready` requires at least two mapped assessment attempts, an average score of at least 85%, a latest score of at least 80%, and topic coverage of at least 60%. `Nearly ready`, `Developing`, and `Building foundations` are descriptive progress labels, not certifications. The panel also shows weak topics from the mapped response diagnostics and recommends a next action.

This is a transparent practice indicator, not a validated psychometric exam-readiness model. The readiness score is not a probability of passing a professional exam and should not be interpreted as a guarantee.

## State migration and compatibility

Stage J extends the existing `quantcamp.phase1.v1` localStorage record with `adaptivePracticeSessions` and `activeAdaptivePracticeSession`. Missing fields receive defaults during load; malformed active session data is handled safely. No new storage key is created. Existing XP, streaks, achievements, hearts, bookmarks, completed lessons, mastery/review records, study plans, checkpoint results, exam attempts, and profile preferences are retained.

The existing reset-progress operation intentionally clears adaptive session state alongside the rest of learner progress. Session history is capped at 50 records to prevent unbounded growth.

## Added/updated integration points

- `src/core/adaptive-practice.js`: question selection, mastery-based challenge preference, exam readiness calculation, and session statistics.
- `src/core/store.js`: active session lifecycle, validated response order, history persistence, bounded history, and migration defaults.
- `src/pages/practice.js`: adaptive session launcher, resume state, per-question rationale, feedback, and result card; original practice controls remain.
- `src/pages/exams.js`: exam-readiness summary alongside existing exam generation and diagnostics.
- `src/pages/dashboard.js`: dashboard readiness summary and next-step link.
- `src/app.js`: adaptive question-pool assembly, route actions, question submission and integration with existing practice evidence.
- `styles.css`: responsive adaptive session and readiness presentation.
- `tests/stage-j.test.js`: selection, unlock filtering, review/weak-area priorities, mastery challenge preference, readiness, history, persistence, migration, and page integration tests.

## Limitations

- Only published multiple-choice knowledge checks and mapped starter-bank items enter adaptive MCQ sessions. Numeric, written, and coding assessment items remain in the existing exam engine and contribute to readiness when their saved responses are lesson-mapped.
- Difficulty adaptation ranks the existing authored questions; it does not generate novel questions or rewrite existing explanations.
- Readiness uses saved exam results and diagnostic breadth. It does not yet estimate confidence intervals, calibrate item difficulty, or apply psychometric item-response theory.
- Adaptive sessions are local to the current browser profile. There is no account sync, cloud history, remote scheduling, or push notification service.
- Browser automation is not part of the automated test suite. The implementation is validated with unit/integration tests, static checks, curriculum validation, and server/API smoke tests; a manual browser QA pass is still recommended in a normal local browser.
