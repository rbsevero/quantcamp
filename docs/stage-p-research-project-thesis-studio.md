# Stage P — Research Project & Thesis Studio

## Overview

Stage P adds a local-first research-project workspace on top of the existing Research Studio. It organizes researcher-supplied material into a five-chapter academic outline, captures a dataset snapshot, attaches saved statistical analysis runs, provides deterministic interpretations of stored results, and exports editable Markdown, LaTeX, and JSON reproducibility files.

The feature is integrated into the existing app router and sidebar as `#/thesisstudio`. It does not replace Stage N/O dataset analysis, the Quant Projects route, or the existing Research Studio exports.

## Research project structure

A project stores:

- A title, abstract, and research question.
- Chapter 1: background, problem statement, objectives, hypotheses, and scope.
- Chapter 2: literature synthesis and researcher-supplied source/reference notes.
- Chapter 3: research design, data description, variables/operational definitions, and statistical analysis plan.
- Chapter 4: researcher discussion plus saved analysis snapshots and generated interpretation prompts.
- Chapter 5: conclusion, recommendations, and limitations.
- A dataset snapshot descriptor, optional CSV snapshot, checksum, and attached analysis outputs.

Projects support `Draft`, `In progress`, and `Ready for review` statuses. Up to five projects are retained locally. Each project is bounded by a serialized-size limit; individual free-text fields, dataset snapshots, and attached analysis results are also capped to avoid unbounded localStorage growth.

## Dataset snapshot and reproducibility

When a project is created, QuantCamp records the dataset ID, name, source, file name, row/column counts, schema, cleaning log, capture timestamp, and an FNV-1a 32-bit checksum computed from the column names and row values. A CSV representation is embedded when it is no larger than 120,000 characters. Larger datasets retain schema and checksum metadata but not a full embedded copy; the original file must be kept externally.

The checksum is an accidental-change detector only. It is not cryptographic, tamper-resistant, or proof of provenance. It is not a substitute for retaining an original source file or recording its official checksum.

New Research Studio analyses store the dataset fingerprint. The Thesis Studio only allows analyses from the same dataset ID to be considered for attachment. A mismatch in the fingerprint blocks attachment and prompts the learner to refresh the project snapshot or rerun the analysis. Older Stage N/O history entries without fingerprints may still be attached where dataset IDs match, but they are labelled **unverified** rather than treated as confirmed dataset matches.

Refreshing the project snapshot preserves the attached output records but recalculates their match status. Results from an earlier dataset version become unverified if their saved fingerprint no longer matches.

## Computed result interpretations

The interpretation helper is deterministic JavaScript, not an AI model. It reads fields that already exist in each saved result object:

- Welch, ANOVA, and chi-square tests: p-value wording at the conventional 5% threshold; ANOVA effect size and omnibus interpretation; chi-square Cramér's V and sparse-cell warning.
- Regression and forecasting: holdout RMSE, MAE, and R-squared where present.
- Robust OLS: count of non-intercept coefficient p-values below 0.05, with a reminder to inspect signs, units, intervals, and assumptions.
- Forward AIC: selected predictors and the exploratory nature of the selected specification.
- Tree models: largest reported split-importance shares, with a clear warning that importance is not causality.

The prose is an interpretation prompt, not a claim that assumptions are satisfied or that a result is causal. Users must verify whether a model and test match their design, sampling structure, variables, and hypotheses.

## Exports

Each project can export:

1. **Markdown draft** — editable five-chapter outline, project metadata, attached results, numerical result JSON blocks, generated interpretation prompts, and research-integrity notes.
2. **LaTeX draft** — article-class source with escaped user-entered text and the same chapter outline and attached analysis summaries.
3. **JSON reproducibility manifest** — project fields, dataset snapshot descriptor and optional CSV snapshot, attached analysis snapshots, export time, and stated checksum/interpretation limitations.
4. **Dataset CSV snapshot** — available only when the embedded snapshot limit was met.

These are drafts and reproducibility records, not submission-ready or institutionally formatted theses. The learner must review the exports, check calculations and assumptions, add verified citations, and apply the required institutional style guide.

## Literature and academic-integrity boundaries

Literature notes and references are entered by the learner. QuantCamp does not automatically search for publications, verify DOI metadata, confirm that a cited source exists, or invent bibliographic details. Source entries are labelled researcher-supplied and unverified.

QuantCamp does not auto-write missing research design decisions, make unsupported causal claims, or guarantee academic integrity or compliance with a university's rules. Generated result interpretations are deterministic templates based on saved numerical outputs, not AI-generated academic prose.

## Persistence and migration

The new `researchProjects` array is an additive field in the existing `quantcamp.phase1.v1` localStorage record. The storage key is unchanged. Older Stage O state without this field receives an empty list; existing learner progress, XP, achievements, exams, datasets, and analysis history are retained. New research-project CRUD operations use bounded records and existing persistence. Projects are not deleted by the course-progress reset action; individual projects can be deleted explicitly from the Thesis Studio.

The Research Studio history records a run ID and a dataset fingerprint for new runs. Legacy run entries are assigned stable migration IDs and retain an absent fingerprint as `null`, so they remain visibly unverified when attached.

## Validation

`tests/stage-p.test.js` covers dataset checksum behavior, embedded and oversized snapshots, project creation and field limits, dataset refresh and verification status, matching/mismatching/legacy analysis attachments, duplicate prevention, interpretation templates, Markdown/LaTeX/JSON exports, UI page rendering, Stage O migration, project CRUD, and project-count limits.

Automated tests and syntax validation do not replace visual browser testing, institutional thesis-format review, independent statistical-package benchmarking, or verification of citations and source metadata.
