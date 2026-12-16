# Stage H — Learning Progression & Adaptive Mastery

Stage H extends the existing QuantCamp Stage G application. It keeps the vanilla-JavaScript application, hash router, curriculum registry, lesson engine, assessment engine, and `quantcamp.phase1.v1` localStorage key. No framework or runtime dependency was added.

## Lesson unlocking

Each available course progresses independently. The first lesson is available immediately. Every later lesson becomes available when the immediately preceding lesson is in `completedLessons`. A completed lesson remains available for review. The store checks the rule when recording completion, the lesson renderer displays a locked state, and the route renderer redirects direct hash navigation for locked lessons to the course overview. Course lists, lesson sidebars, and learning-map nodes render locked lessons as non-links. No new prerequisite relationship between separate courses was introduced.

## Course checkpoints

Course pages use the existing course assessment pool and exam-attempt history. The default required score is centralized in `LEARNING_CONFIG.checkpoint.defaultPassingScore` (80%). Each course can override its threshold through a 50–100% whole-number control. Per-course values are saved under `checkpointConfig.coursePassingScores`; attempt records are never rewritten when a threshold changes. The page calculates Not attempted, Failed, or Passed from the latest saved course-scoped exam attempt and the current threshold.

## Lesson mastery calculation

Mastery is based only on recorded, lesson-linked assessment evidence. Lesson opens and lesson completion are not evidence. Sources and weights are:

| Evidence source | Weight |
|---|---:|
| Knowledge check | 1.00 |
| Interactive exercise | 1.25 |
| Coding challenge | 1.50 |
| Linked Practice Lab attempt | 1.00 |
| Course-exam lesson diagnostic | 1.15 |

The most recent 12 pieces of evidence are used for the rolling score. Evidence scores are stored as fractions between 0 and 1. A 70% prior with weight 1.5 smooths small samples:

`mastery % = 100 × (Σ(weight × score) + 0.70 × 1.5) / (Σ(weight) + 1.5)`

Bands are Beginning (below 60%), Developing (60–79.9%), Proficient (80–94.9%), and Mastered (95–100%). Mastered additionally requires at least eight recorded attempts, avoiding a Mastered label from a tiny sample. The mastery record exposes total attempts, rolling attempts, source counts, and the latest evidence date. The dashboard counts all available lessons, but labels lessons without evidence as Beginning and clearly reports that they have no evidence.

Lesson evidence is gathered from the existing lesson-check, interactive-exercise, coding, practice, and exam-attempt records. Practice-bank questions are linked to their relevant curriculum lesson; unlinked general practice and general exams are not attributed to a lesson.

## Spaced repetition

When the first linked performance evidence is recorded, a review record is initialized for the following local-calendar day. A local date key (`YYYY-MM-DD` from the browser's local date) is used consistently for due, overdue, last-review, and next-review dates.

A learner starts a review from the dashboard. Finishing it requires at least one new lesson-linked assessment result recorded during that session. The session's weighted performance is calculated from the new evidence. A session scoring at least the centralized review threshold (80%) advances the consecutive-success interval through 1, 3, 7, 14, and 30 days (30 days remains the maximum). A lower result resets the successful-review count and schedules another review one day later. Review records persist course/lesson IDs, last and next dates, interval, success count, latest session performance, and current mastery level. A due record for a still-locked lesson is retained but not shown or actionable until sequential progression unlocks that lesson.

The interval policy, minimum successful-review score, and failure interval are centralized in `LEARNING_CONFIG.spacedRepetition`.

## Weak-area detection

A lesson is listed as a weak area only after at least four lesson-linked evidence attempts and a smoothed rolling score at or below 70%. The evidence is re-evaluated whenever new results are saved, so sustained improvement removes a topic from the weak list. For a locked topic, the dashboard routes the learner to the course overview and explains the preceding lesson must be completed before the topic can be opened.

## Adaptive recommendation priorities

`buildLearningRecommendations` uses the learner's saved evidence and existing profile/adaptive plan in this order:

1. Due-today and overdue, progression-accessible reviews.
2. Evidence-backed weak areas.
3. The next unlocked, incomplete lesson, preferring the last visited or started course where possible.
4. Career-aligned course expansion using the existing career-goal and skill-rating adaptive plan.

A recommendation includes a lesson/course identifier, priority, rationale, evidence summary, route, and action label. Recommendations are deduplicated by lesson so one lesson is not presented simultaneously as both a review and a separate next lesson.

## Dashboard integration

The existing dashboard layout and mascot/gamification sections remain. Stage H adds an adaptive-learning section containing mastery counts, due/overdue review actions, upcoming review dates, weak-area links, a top recommendation with its evidence/rationale, and active-course completion/mastery/checkpoint summaries. The existing Progress & Analytics page also surfaces mastery totals, reviews due, and weak areas. Locked lessons remain non-interactive in the learning map.

## Persistence and migration

The store continues to use `quantcamp.phase1.v1`. Stage H adds `lessonMastery`, `reviewSchedule`, `activeReviewSession`, and `checkpointConfig` to the existing state shape. The loader supplies defaults for older Stage G records and normalizes malformed/missing arrays and objects. Existing profile fields, lesson completion, XP, streak/activity, achievements, hearts, bookmarks, practice, project, and exam history are retained. Resetting the new fields occurs only through the existing explicit reset action. Export continues to include the full saved state.

## Tests and limitations

`tests/stage-h.test.js` adds automated coverage for unlocking, direct lesson-page blocking, checkpoint thresholds, mastery bands and evidence, review advancement/failure, local-date queue classification, migration, weak-area detection, and recommendation priority. The original smoke suite remains in place.

Progress is device-local, not account-synchronized. Mastery depends on lesson-linked records, so content that has no mapped lesson diagnostics does not affect lesson mastery or weak-area classification. Course checkpoint status reflects the most recent recorded course-scope assessment. Review sessions use an 80% success threshold; this review threshold is separate from each course's configurable checkpoint threshold. Browser automation is a separate validation step and is not implied by passing Node tests.
