# Stage O — Advanced Econometrics & Machine Learning Laboratory

## Overview

Stage O extends the existing Stage N Research Studio inside the same route and dataset workflow. It adds regression inference and diagnostics, greedy forward AIC model selection, random-forest and gradient-boosting regression, simple and Holt exponential smoothing, one-way ANOVA, and Pearson chi-square tests of independence.

The implementation is dependency-free JavaScript and runs locally in the browser. It does not add a new application framework or runtime package. Advanced analyses are saved in the existing `researchStudioHistory` array under the unchanged `quantcamp.phase1.v1` localStorage key. The history remains bounded to the latest 25 analysis records. No new persistence key or learner-data migration is required.

## Regression inference and diagnostics

The robust OLS panel fits a multiple linear model on complete cases for the chosen target and predictors. Predictors are standardized using the training prefix only. Coefficients are transformed back to original measurement units before display.

The chronological split uses the earliest 60–90% of complete rows for training and the latest 10–40% for holdout evaluation. The default test share is 20%. The output reports holdout RMSE, MAE, R-squared, and training-sample R-squared, adjusted R-squared, AIC, BIC, and residual standard error.

Coefficient inference uses the HC1 heteroscedasticity-consistent covariance estimator:

\[
\widehat{V}_{HC1}(\hat\beta)=\frac{n}{n-p}(X'X)^{-1}
\left(\sum_{i=1}^{n}\hat e_i^2 x_i x_i'\right)(X'X)^{-1}.
\]

The interface reports HC1 standard errors, t statistics, two-sided t-reference p-values, and 95% confidence intervals. Conventional OLS standard errors are retained in the result object for comparison. The intercept variance is transformed correctly from the standardized design back to the original-unit intercept.

Training-prefix diagnostics include:

- Variance inflation factors (VIF), obtained from auxiliary regressions of each predictor on the remaining predictors.
- Breusch–Pagan LM screen, using the auxiliary regression of squared OLS residuals on the predictors and a chi-square reference with predictor-count degrees of freedom.
- Durbin–Watson statistic for first-order residual serial dependence, interpreted with the input row order.
- Jarque–Bera statistic and chi-square(2) reference p-value for residual skewness and kurtosis.

Diagnostic thresholds produce review prompts rather than pass/fail judgments. HC1 addresses heteroscedasticity-consistent inference under its standard assumptions; it does not correct arbitrary serial correlation, clustering, endogeneity, measurement error, model misspecification, or data leakage. The Durbin–Watson screen should not be interpreted mechanically for every panel, cross-sectional, or irregularly spaced dataset.

## Forward selection by AIC

The learner may nominate one to ten numeric candidate predictors. The tool uses a greedy forward-selection procedure: at each step, it adds the remaining candidate that most reduces the training-sample AIC, stopping when no remaining candidate improves AIC or the configured maximum predictor count is reached.

All candidate models use the same complete-case sample so their AIC values are comparable. Selection is performed on the chronological training prefix only. The latest observations are reserved for a final holdout report. If no predictor improves the intercept-only model, the output explicitly reports an intercept-only selection.

This is a greedy search, not exhaustive all-subsets selection. It does not include backward elimination, stepwise significance thresholds, cross-validation, post-selection inference, or a guarantee that the selected model is scientifically appropriate. AIC is a model-comparison criterion, not evidence of causality.

## Tree-based regression

### Random forest

Random forest regression fits bootstrap CART regression trees. At each split, a random subset of predictors is considered. The default UI settings are 40 trees and maximum depth 5. The engine accepts 10–100 trees, maximum depth 2–7, minimum leaf size 2–20, and a deterministic seed. It reports chronological holdout RMSE, MAE, R-squared, prediction samples, and normalized split-gain feature importance.

### Gradient boosting

Gradient boosting fits shallow CART trees sequentially to squared-error residuals. The default UI settings are 40 boosting stages, learning rate 0.08, and depth 2. The learner can choose 10–100 stages, learning rate 0.01–0.30, and depth 1–4. Evaluation uses the same chronological holdout convention.

For responsiveness, both tree methods are limited to 2,000 complete observations and eight predictors. The methods do not automatically tune hyperparameters, run k-fold or nested cross-validation, perform early stopping, estimate uncertainty intervals, or handle categorical predictors. Split-gain importance can favor variables with many possible split points and must not be treated as causal importance. These implementations are educational regression baselines, not production model governance pipelines.

## Exponential smoothing

The Stage O forecasting panel retains the Stage N AR(1) benchmark and adds:

- Simple exponential smoothing (SES), controlled by alpha.
- Holt's additive, non-seasonal linear-trend method, controlled by alpha and beta.

Both tools require at least 24 complete, equally spaced numeric observations in their supplied row order. They use the earliest observations for initialization and fitting, then evaluate one-step-ahead forecasts on the chronological holdout. During holdout evaluation, the state is updated with each newly observed value before forecasting the next step. The interface also displays a configurable 1–20 step point-forecast horizon.

The tools do not detect calendar frequency, model seasonality, optimize smoothing parameters automatically, or generate prediction intervals. For nonstationary, seasonal, irregularly spaced, or structurally changing series, inspect the data and use a suitable time-series design before interpreting the outputs.

## Statistical testing

### One-way ANOVA

The one-way ANOVA tool compares the means of two to twenty groups. Each included group must have at least two valid numeric observations. It reports the between- and within-group degrees of freedom, F statistic, p-value from the F distribution, group sizes and descriptive summaries, and eta-squared effect size.

The classical test assumes independent observations, approximately normal within-group errors, and a common within-group variance. A significant omnibus result does not identify which group pairs differ. No post-hoc pairwise procedure or multiplicity adjustment is included.

### Pearson chi-square test of independence

The contingency-table tool uses two categorical columns, each with two to twenty observed levels. It reports observed counts, Pearson's chi-square statistic, degrees of freedom, p-value, Cramér's V, minimum expected count, and a warning when any expected cell count is below five.

It assumes independent observations and an adequate chi-square approximation. Sparse tables may require an exact or Monte Carlo procedure, neither of which is included. The test assesses association, not causation.

## UI and research reports

Stage O panels appear within the existing Research Studio route. Existing upload, cleaning, EDA, OLS, k-NN, AR(1), Welch test, CSV export, and sample-dataset selection remain available. High-cardinality columns are not treated as categorical grouping variables merely because a truncated preview contains twenty values; the selector checks up to 21 distinct values and excludes columns exceeding the 20-level limit.

The existing research-history panel records Stage O runs using the existing store method. Exported JSON reports are labelled Stage O and include the active dataset's Stage N profile and cleaning log, analysis history scoped to that dataset, Stage O methodology descriptions, and explicit limitations. Reports are reproducible records of configuration and output, not signed or independently audited research artifacts.

## Validation

`tests/stage-o.test.js` covers reference coefficient recovery, HC1 versus classical standard errors, confidence intervals, diagnostic availability, collinearity rejection, forward-AIC behavior and intercept-only fallback, seeded random-forest reproducibility, gradient-boosting holdout evaluation, exponential-smoothing holdout behavior, ANOVA and chi-square reference p-values, sparse expected-cell warnings, report metadata, and Research Studio wiring.

Automated numerical tests and server smoke tests do not replace browser interaction QA, expert econometric review, or replication against a trusted statistical package across a broad benchmark suite. Browser automation may be unavailable in constrained build environments.
