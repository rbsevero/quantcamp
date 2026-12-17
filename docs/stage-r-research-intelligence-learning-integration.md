# Stage R — Research Intelligence & Learning Integration

## Overview

Stage R connects existing Thesis Studio and Publication Center projects with the authored QuantCamp curriculum. It adds a deterministic lesson-discovery index, confirmed research-to-lesson links, a methodology decision aid, project-specific oral-defense practice, and a transparent project-completeness checklist. It does not replace the course lesson engine, Research Studio, AI Tutor, or Publication Center.

## Routes and navigation

- `#/researchintelligence` opens the Stage R project index.
- `#/researchintelligence/:projectId` opens the intelligence workspace for one saved research project.
- The main navigation includes **Research Intelligence** in the Research section.
- Thesis Studio adds a direct link to the selected project's Stage R workspace.

The page can open authored lessons only when they are available under the existing sequential-unlock rules. A locked lesson is linked to its course overview, not to the locked lesson route. The AI Tutor action repeats the unlock check before setting lesson context.

## Lesson discovery and literature mapping

The lesson index is generated from `courseCatalog` at runtime. It indexes course titles/descriptions, learning-path identifiers, lesson titles/summaries, and authored lesson section headings, body text, formulas, and notes.

Matching is a deterministic lexical-overlap ranker:

1. Text is normalized to lower case and tokenized into alphanumeric words.
2. A small general-language and academic stopword set is removed.
3. Simple plural normalization is applied.
4. Each match receives a score based on query-token coverage (82%) and capped document-token coverage (18%).
5. A bounded list of matching lesson records is returned with the matched terms shown to the learner.

Reference matching uses the reference title, notes, journal, and type. Project matching uses the title, research question, objectives, variable definitions, analysis plan, literature synthesis, and reference titles. Suggestions are explicitly labelled keyword-based. They are not semantic embeddings, evidence that a paper discusses the lesson's subject, a verified literature review, or a judgement that the lesson is methodologically sufficient.

Learners can save up to 30 confirmed links per project. A link records its optional reference ID, course ID, lesson ID, note, and creation time. The storage layer validates that the referenced course and lesson exist and that a cited reference belongs to the same project. Duplicate links are rejected. Learners can remove links at any time.

## Methodology decision aid

The advisor offers seven research-goal pathways:

- explain a continuous outcome — multiple linear regression (OLS);
- predict a continuous outcome — chronological comparison of regression and machine-learning baselines;
- compare two independent means — Welch two-sample t-test;
- compare three or more independent means — one-way ANOVA;
- test association between categorical variables — Pearson chi-square;
- forecast a single time series — AR(1) and smoothing baselines, with ARIMA/GARCH noted as alternatives;
- explain a time-series outcome using predictors — time-aware regression and dependence diagnostics.

The advisor reads the project dataset's column names and row count. Variable selectors are saved only when their names exist in the project's saved dataset schema. It warns when key variable roles are not selected, when the dataset has fewer than 30 rows, and when the stated design requires additional checks such as independent groups, category counts, or timestamp frequency.

Each recommendation provides a primary candidate, rationale, assumptions to inspect, diagnostics/reporting suggestions, alternatives, related QuantCamp lessons, and a disclaimer. This rule-based decision aid does not estimate a model, infer the research design from the dataset, validate causal identification, or replace supervisor/statistician judgement. The 30-row notice is a caution, not a universal sample-size rule.

## Research defense simulator

Questions are generated from saved project fields: research question, design, sample metadata, variables, analysis plan, literature synthesis, references, limitations, and the latest attached analysis. When numerical result fields are present, the question may quote those saved metrics and the analysis's dataset-match status. Result questions are omitted when there is no attached analysis.

The learner can save up to 24 responses, each capped at 2,400 characters, with one of three self-assessments (`strong`, `partial`, or `revisit`). This is a rehearsal notebook only. It does not grade the substance, evaluate spoken delivery, or infer readiness for a real oral defense. The prompts shown under each question are guidance for what a strong response should discuss.

## Project completeness checklist

The checklist checks 19 saved-project components, including the research question, objectives, problem statement, literature synthesis, structured references, learner source-check attestations, design, data description, variable definitions, analysis plan, methodology-advisor output, dataset fingerprint, attached analyses, dataset-match status, discussion, conclusion/recommendations, limitations, hypotheses, and lesson links.

Each item is marked complete, review, or missing. The reported percentage assigns one point to complete, half a point to review, and zero to missing, divided by the number of checks. The report is saved to the project. It measures documentation/link completeness only; it does not certify source quality, originality, scientific validity, statistical correctness, causal identification, academic integrity, or submission readiness.

## Persistence and migration

Stage R is additive within each existing item in the `researchProjects` array under the unchanged `quantcamp.phase1.v1` localStorage key. The `stageR` object contains:

- `lessonMappings`: up to 30 validated lesson links;
- `methodologyPlan`: the latest saved decision-aid result or `null`;
- `defenseResponses`: up to 24 bounded answers;
- `qualityReport`: the latest saved checklist or `null`.

Legacy Stage P/Q projects without `stageR` receive empty/default Stage R fields during load. Invalid course/lesson links are dropped during migration, responses are bounded, and existing project fields, analyses, references, dataset snapshots, and learner progress are retained. No new browser-storage key is introduced. Project size remains subject to the existing research-project validation cap.

## Export behavior

Markdown and LaTeX thesis exports include confirmed lesson links, the saved methodology plan, a defense-practice response summary, and the saved checklist score. JSON manifests preserve the complete Stage R object as part of the project record. The manifest retains the earlier `stage` compatibility marker for Stage P and includes a separate `latestStage` value identifying Stage R.

Export notes disclose that lesson matching is lexical, methodology guidance is not a verdict, defense responses are not automatically graded, and the completeness score is not certification.

## Validation

Stage R tests cover full curriculum indexing, lexical matching and bounds, actual authored lesson source extraction, methodology decision branches and warnings, time-series evaluation guidance, project-derived defense questions, metric-aware defense prompts, checklist scoring and limitations, schema migration, mapping validation/removal, bounded response persistence, store integration, export integration, rendered page output, HTML escaping, and locked-lesson navigation.

Release validation includes `npm test`, `npm run validate:courses`, `npm run test:python-stage-d`, syntax checks for modified JavaScript modules, HTTP smoke checks, LaTeX compilation (when `pdflatex` is available), ZIP integrity validation, and a clean-extraction test run.

## Limitations

- Lesson mapping uses term overlap, not semantic search or an external embedding model.
- The methodology advisor gives rule-based suggestions and does not inspect raw observations or estimate models.
- Defense practice stores written notes and self-assessments; it does not score a defense response.
- The completeness checklist assesses documentation presence, not academic or statistical quality.
- Projects remain local to the browser and are not synchronized between devices.
