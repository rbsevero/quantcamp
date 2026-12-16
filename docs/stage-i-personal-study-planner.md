# Stage I — Personal Study Planner

Stage I adds a dated, local-first study planner to the existing QuantCamp Stage H application. It extends the current hash router, dashboard, curriculum registry, sequential unlocking rules, spaced-repetition queue, and `quantcamp.phase1.v1` storage record. It introduces no runtime dependencies and does not replace the existing adaptive roadmap.

## What learners can configure

A learner can create one active course goal by selecting an available course, choosing a target completion date, entering 1–25 weekly study hours, selecting a 30-, 45-, 60-, or 90-minute session length, and choosing preferred weekdays. The initial defaults use the learner's saved weekly study hours, the course suggested by the existing career/readiness roadmap (or current course where applicable), a 28-day target, and Monday/Wednesday/Friday study days.

The course goal is intentionally limited to one course at a time. This keeps task order aligned with existing per-course prerequisites and avoids inventing dependencies between unrelated courses. A learner can create another plan after changing or completing the current goal; the prior plan is summarized in a bounded history.

## Scheduling calculation

The planner creates date-only tasks using the browser's local calendar. It calculates the weekly number of study blocks as `floor(weeklyHours × 60 / sessionMinutes)`, with at least one block per week, and distributes those blocks across the selected weekdays. The planner caps blocks at six per selected day to avoid creating extremely dense single-day schedules. In the first partial week, the available capacity is allocated from the first selected weekday on or after the plan start date.

Within each available session slot, the planner schedules the earliest due/overdue spaced-repetition review first. Reviews across the learner's unlocked courses are considered first, so a single-course goal does not hide an already-due review elsewhere in the curriculum. Reviews are only scheduled on or after their saved `nextReviewDate`; due dates that fall on a non-study day are moved to the next selected study day. Remaining slots are assigned to incomplete lessons in the selected course's existing curriculum order. Lessons that cannot fit before the target date are counted as unscheduled rather than silently dropped.

Every task is a planned study block, not a synthetic completion event. A lesson task is marked completed only when its lesson ID appears in the existing `completedLessons` record. Review tasks are marked completed only when the saved review record shows a `lastReviewDate` on or after that task's planned date. A later lesson remains locked in the calendar until the previous lesson is actually completed; the planner does not bypass Stage H progression. When no unlocked tasks remain, the dashboard and next-action panel point out the prerequisite dependency instead of incorrectly treating those locked tasks as completed.

## Dashboard and navigation

A Study Planner navigation item opens the full calendar. The dashboard displays the current plan, its scheduled-session completion percentage, and the next task. The calendar provides a Monday-to-Sunday view, weekly navigation, task type, course/lesson title, scheduled duration, and status. Overdue, today, upcoming, completed, locked, and paused tasks have separate visual states.

Learners can pause/resume the current plan, adjust its settings, or refresh it from their latest saved progress. Refreshing rebuilds future tasks from the current mastery/review state and archives a concise summary of the replaced plan. No task is considered learned merely because its planned date has passed.

## Persistence and migration

Stage I adds `studyPlan` and `studyPlanHistory` to the existing state object while keeping the `quantcamp.phase1.v1` key unchanged. Existing Stage G and Stage H records load with `studyPlan: null` and an empty history. Saved planner records are also shape-checked during load; malformed planner-only data is discarded safely without touching existing learning progress. Creating or replacing a plan saves only the new planner fields and retains lesson completion, XP, streaks, achievements, reviews, exam attempts, profile settings, and all other existing progress. The existing explicit Reset Learning Progress action clears the study plan and its history alongside the rest of learning progress.

## Limitations

- The planner currently targets one course at a time rather than a multi-course or full-career pathway.
- Session capacity uses a simple weekly-hours/session-length calculation; it is a transparent planning estimate, not a guarantee of course completion time.
- Reviews added to the spaced-repetition queue after a plan is created are added when the learner refreshes or regenerates the plan.
- The application remains local-first. There are no push/email notifications, background reminders, user accounts, or cross-device synchronization.
- A planned session does not measure actual time spent. Lesson completion and review evidence come from existing QuantCamp learning interactions.
- Browser-level visual QA depends on an environment that permits local browser navigation; automated tests cover scheduling, status, page markup, and persistence.
