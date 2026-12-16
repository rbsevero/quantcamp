# Stage N — Data Science & Quantitative Research Studio

## Overview

Stage N adds a dedicated Research Studio route to the existing QuantCamp application. It extends the earlier Guided Projects dataset explorer rather than replacing it. The studio supports local file import, explicit data cleaning, exploratory profiling, correlation analysis, regression and time-series baselines, a nearest-neighbor machine-learning example, a two-sample inference tool, and reproducible exports.

The implementation is dependency-free and runs in the browser. Imported datasets and a bounded analysis history are persisted in the existing `quantcamp.phase1.v1` localStorage record. Existing course, lesson, XP, streak, mastery, exam, project, math-workspace, finance-lab, and tutor state fields are retained during migration.

## Data import

Supported formats:

- CSV, including quoted delimiters, escaped quotes, embedded line breaks, UTF-8 BOM, and comma/tab/semicolon delimiters.
- TSV and delimited text using the same parser.
- Modern Excel `.xlsx` workbooks using the first worksheet. The reader handles stored and deflated ZIP entries, shared strings, inline strings, Boolean cells, and cached cell values.

Limits are deliberate because the file is stored locally in the browser: 300 KB per selected file, 5,000 data rows, 30 columns, and a 900,000-character serialized dataset cap. A single XLSX XML part is limited to 5 MB. The parser does not run workbook formulas; it reads cached formula values where present. Excel date serials are not style-converted and remain numeric. Legacy `.xls`, encrypted workbooks, macros, external links, and multi-sheet workbook navigation are not supported. Export unsupported workbooks as `.xlsx` or CSV.

Imported data is not uploaded to a server. It is stored locally in this browser. Clearing browser storage or using another device does not synchronize the dataset.

## Data cleaning

The profile reports row/column counts, complete rows, duplicate full rows, missing cells, inferred types, and numeric summaries (count, mean, sample standard deviation using `n - 1`, quartiles, median, minimum, and maximum).

Cleaning is never applied silently. Empty strings, nulls, and cells containing only whitespace are treated as missing. The learner must select:

- `Drop rows with missing cells`: removes any row with at least one blank cell.
- `Mean` or `median` imputation: fills blanks in columns whose available values are numeric. Text/categorical blanks are retained and remain visible in the profile.
- `Keep missing values`: leaves blank cells unchanged for inspection.
- Exact duplicate removal or retention.

The imported `originalRows` are retained so the learner can restore the original file content. Each applied cleaning action is appended to a short cleaning log.

## Exploratory analysis

The studio displays a ten-row preview, per-column profile, and a Pearson correlation matrix for up to eight numeric columns. Correlations use pairwise complete numeric observations. Constant columns produce an undefined correlation. Correlation is an association measure and is not interpreted as causation.

## Regression models

### Ordinary least squares

The OLS implementation accepts one numeric target and between one and ten numeric predictors. It removes incomplete rows for the selected model variables, preserves their original order, and splits them chronologically: the earliest 60–90% is the training sample and the latest 10–40% is the holdout sample. Predictor standardization is estimated from training observations only; the reported coefficients are transformed back to original units. The solver detects singular or nearly redundant predictor sets and asks the learner to remove redundant variables.

The tool reports training and holdout RMSE, MAE, R-squared, intercept, and coefficients. It does not report coefficient p-values, robust standard errors, confidence intervals, or causal effects. No automatic feature selection is performed.

### K-nearest-neighbors regression

The k-NN baseline uses numeric predictors standardized with training-set means and standard deviations. It predicts each holdout target as the unweighted mean of the selected `k` nearest training observations, with `k` between one and fifteen. It uses the same chronological holdout convention and reports RMSE, MAE, and R-squared. It does not automatically tune `k`, run cross-validation, or search hyperparameters; this is a transparent introductory ML example rather than a production model-selection system.

## Time-series baseline

The AR(1) tool estimates `y_t = alpha + phi y_(t-1) + error_t` on the training prefix and evaluates one-step-ahead predictions over the chronological holdout. Each test forecast uses the immediately preceding observed value. It refuses missing/non-numeric observations rather than silently compressing the time axis.

The method assumes rows are ordered and equally spaced. The app does not infer calendar frequencies from date columns, test stationarity, select lag order, model seasonality, or provide prediction intervals. The reported half-life is only defined when `0 < |phi| < 1` and should not be treated as a complete persistence analysis.

## Hypothesis testing

The inference tool performs a two-sided Welch independent two-sample t-test. It reports group sample sizes, group means, the mean difference, t statistic, Welch-Satterthwaite degrees of freedom, and p-value using the regularized incomplete beta function.

The test does not assume equal variances, but it does assume independent observations. Serial dependence, paired designs, clustered samples, non-random sampling, and multiple-testing adjustments are not handled. In particular, using a time-ordered dataset with dependent observations may invalidate the nominal p-value. Statistical significance does not establish causality or practical importance.

## Reports and persistence

The learner can download the current cleaned dataset as CSV or export a JSON research report. The report records dataset identity and source, row/column counts, column names, profile, cleaning log, saved analyses performed on that dataset, method conventions, and limitations. Analysis history is bounded to the latest 25 records and each record is associated with the dataset that was active when it was run, so a report does not mix analyses from different datasets.

The store continues to use `quantcamp.phase1.v1`; new properties are additive. Old saved records without Stage N fields receive defaults. The standard Reset Progress action clears the Research Studio dataset and history along with the app's other local progress fields.

## Validation

Automated Stage N tests cover CSV edge cases, XLSX ZIP/XML parsing using an in-memory workbook fixture, type profiling, whitespace-aware missing-value and duplicate handling, pairwise correlations, OLS parameter recovery and failure cases, k-NN holdout evaluation, AR(1) chronological handling, Welch test reference values and missing-cell handling, CSV round-trip export, report metadata, page integration, bounded localStorage persistence, and reset behavior.

Browser-level interaction testing must still be performed in a normal browser session. Unit tests verify the model and rendering functions but cannot fully establish behavior for every real-world Excel workbook or browser storage quota.
