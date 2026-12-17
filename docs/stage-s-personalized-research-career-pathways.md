# Stage S — Personalized Research & Career Pathways

## Overview

Stage S adds a local Career Pathways workspace that connects the existing QuantCamp curriculum, learner assessment history, guided quantitative projects, saved research projects, and role-specific interview practice.

The feature is an educational development aid. It does not estimate employability, certify professional competence, or predict hiring outcomes.

## Career roles and pathways

The workspace includes six target roles:

- Quantitative Analyst
- Quantitative Researcher
- Quantitative Developer
- Quantitative Risk Analyst
- Quantitative Trader
- Financial Data Scientist

Each role defines weighted competency domains and links to existing QuantCamp learning paths. The selected target is stored in the additive `careerDevelopment.targetRole` field. Existing `profile.careerGoal` values remain unchanged and are mapped to a Stage S role only when migrating older records that have no Stage S target.

The roadmap selects the next incomplete course inside the relevant learning path. Its lesson link is constrained by the existing sequential-unlock predicate; a locked lesson is never offered as the next lesson. The course overview remains available as a safe fallback.

## Competency evidence calculation

The skill domains reuse the seven domains already present in `src/core/adaptive.js`:

- Mathematics
- Probability & statistics
- Programming
- Financial markets
- Quantitative finance
- Quantitative risk
- Research & data analysis

For each domain, Stage S collects lesson-linked records using the existing `collectLessonEvidence` function. It therefore reuses the same saved source records already used by lesson mastery: knowledge checks, interactive exercises, coding challenges, practice exercises, and linked assessment responses. Source weights match the Stage H evidence weights: 1.00 for knowledge checks, 1.25 for interactive exercises, 1.50 for coding challenges, 1.00 for practice exercises, and 1.15 for course assessment responses.

The domain performance score is the weighted mean of its linked records, converted to a 0–100 scale. At least two linked responses are required for the domain to be labelled **Performance evidence** and included in the role's evidence-backed index. One response is displayed as an **Early performance signal** and is not included in the role index. With no performance records, an existing 1–5 self-rating may be displayed as **Self-reported only**; it is not treated as measured performance. Without either source, the domain remains **Not assessed**.

When at least two performance records and a self-rating both exist, the displayed domain score combines 85% weighted performance evidence and 15% self-rating. The unadjusted performance mean and evidence counts remain available in the data model.

The role competency index is a weighted mean across only the role's domains labelled Performance evidence. The **coverage percentage** separately shows the fraction of the role's total domain weight represented by measured domains. This prevents an unassessed domain from silently becoming a zero or from being mistaken for demonstrated competence. A 70/100 score is used as a development target for prioritization, not as a hiring cutoff.

## Portfolio eligibility

Portfolio items are derived only from existing saved learner work:

- A guided project becomes eligible when a non-empty research submission is saved or all of its defined milestones are complete.
- A saved research project becomes eligible when it has a research question and at least one attached analysis whose dataset verification status is `verified`.
- A course becomes eligible when all lessons in an available course are marked complete.

In-progress work is shown separately and cannot be featured. The featured list stores bounded source identifiers, not copies of entire reports or datasets. A project can stop appearing as eligible if its underlying completion or verification evidence changes.

## Interview practice

Each career role includes six prompts across technical, research-design, case-study, project, and behavioral categories. Each prompt includes an answer framework describing topics a strong response could cover. Learners can save a free-text answer and a 1–5 self-confidence rating.

QuantCamp does not automatically grade free-text answers. The confidence rating is learner-reported practice metadata, not an objective interview score.

## Exports

The Career Pathways workspace exports:

- JSON: selected role, evidence-backed competency summary, coverage, roadmap recommendations, featured portfolio items, and saved interview notes.
- Markdown: a readable career-development profile with competency table, development recommendations, portfolio summaries, and interview notes.

Exports are generated from current local state and are not submitted or published by QuantCamp.

## Persistence, migration, and reset behavior

Stage S adds `careerDevelopment` to the existing `quantcamp.phase1.v1` object. The field is normalized during loading:

- unknown roles fall back to a mapping of the existing `profile.careerGoal` value;
- portfolio pins are de-duplicated and limited to 40 valid source identifiers;
- interview responses are limited to the latest 40, checked against known role/question IDs, and truncated to 4,000 characters;
- confidence values are bounded to 1–5.

No existing course, XP, achievement, exam, research, or profile fields are rewritten by the migration. The existing learning-progress reset keeps the selected target role but clears portfolio pins and saved interview responses because those refer to learning artifacts that the reset may remove. Research projects themselves continue to follow the existing Thesis Studio reset behavior.

All data remains in local browser storage. There is no account service, cloud portfolio, or cross-device synchronization.

## Important limitations

- Role weights are transparent product heuristics, not empirically validated job requirements.
- Competency scores summarize the learner's selected and completed QuantCamp assessment evidence. They do not test every aspect of a real-world skill.
- Completed lessons are displayed separately and do not automatically add points to competency scores.
- Portfolio candidates are local records; they do not host or verify external notebooks, repositories, or deployed applications.
- Interview questions are general practice prompts, not specific to a named employer or current job vacancy.
- No automated answer grading, resume parsing, job-market matching, or employability prediction is included.
