# Stage L — Interactive Mathematical Workspace

Stage L adds a quantitative computing workspace to QuantCamp without replacing the existing Python playground, lesson engine, course content, AI coach, practice system, or study progression features.

## Features

The new **Math workspace** route (`#/mathlab`) is available from the Practice section in the sidebar. It contains eight integrated tools:

1. **LaTeX equation editor** — learner-entered equations can be previewed using a safe subset of LaTeX math commands. Source is assigned with `textContent`, not inserted as HTML. Input is limited to 1,000 characters, checks balanced braces, rejects HTML angle brackets, and rejects commands outside an explicit allowlist.
2. **Expression calculator** — evaluates arithmetic using a bounded parser. Supported operators are `+`, `-`, `*`, `/`, and `^`; parentheses; constants `pi`, `e`, and `tau`; the graph variable `x`; and functions `abs`, `acos`, `asin`, `atan`, `ceil`, `cos`, `exp`, `floor`, `ln`, `log`, `max`, `min`, `round`, `sin`, `sqrt`, `tan`, and `pow`.
3. **Numerical derivative lab** — estimates first and second derivatives at a point using central finite differences. It displays the function value, first derivative, second derivative, and step size. This is a numerical approximation, not symbolic differentiation.
4. **Function graphing** — samples a learner-supplied function over a selected x-range and renders an accessible SVG plot. Discontinuous or invalid sample locations are left as gaps. Sample counts are bounded from 21 to 401 (the interface uses 121).
5. **Normal distribution explorer** — visualizes the normal probability density over the interval `μ ± 4σ` using the selected mean and positive standard deviation.
6. **Compound growth calculator** — computes future value for a nominal annual rate compounded `m` times per year: `FV = PV(1 + j/m)^(mT)`.
7. **Black–Scholes–Merton calculator** — calculates European call or put values with continuous dividend yield, `d1`, `d2`, delta, and vega. The normal CDF uses the Abramowitz–Stegun 7.1.26 approximation.
8. **2 × 2 matrix explorer** — calculates the determinant and inverse when the determinant is non-zero; singular matrices are explicitly identified.

## LaTeX rendering

The application supports TeX inline delimiters `\(...\)` and display delimiters `\[...\]`. Authored lesson formula fields are rendered in display math when possible, and tutor message bodies are typeset when they contain TeX delimiters. The renderer is loaded on demand from MathJax 3 via jsDelivr; no npm runtime dependency or API key is added.

If the CDN cannot be reached, QuantCamp leaves the formula source visible and changes the status label to explain that the renderer is unavailable. Thus the rendered-math experience requires browser access to the CDN; the rest of the workspace calculations run locally.

Legacy lesson formulas are authored primarily as Unicode mathematical notation rather than LaTeX. The lesson reader wraps these formula strings in math delimiters and escapes selected TeX special characters. Existing lesson explanations and formulas are not rewritten or replaced.

## Numerical methods and boundaries

- The expression engine uses tokenization and a Pratt parser. It never calls `eval`, `Function`, or executes learner input as JavaScript.
- Expressions are limited to 180 characters and 100 tokens; numerical results are bounded to `1e100` in absolute magnitude.
- The parser intentionally does not support implicit multiplication. Write `2*pi`, not `2pi`.
- Function plotting is numerical sampling, not symbolic plotting. A feature narrower than the sample spacing may not be visible, and asymptotes are represented by gaps when sample values are invalid or out of bounds.
- Numerical derivatives depend on step size. Very small values may amplify floating-point cancellation; larger values increase finite-difference truncation error.
- The normal tool displays a density function, not a cumulative probability or an automatically calculated tail probability.
- Black–Scholes is a model calculator, not an implied-volatility solver or American-option engine. It assumes European exercise and the model's continuous-time assumptions. Model values should not be treated as trading instructions.
- Matrix support is limited to 2 × 2 determinant and inverse operations in this stage.
- The existing Python playground remains separate and continues to use the browser-based Pyodide runtime and its existing network/runtime limitations.

## Persistence and migration

Stage L extends the existing state under `quantcamp.phase1.v1` with `mathWorkspaceHistory`. The key is unchanged. Older Stage G–K saved records receive an empty history by default while their existing profile, lessons, mastery, reviews, plans, XP, achievements, exams, and tutor messages remain intact.

The history is bounded to the latest 40 calculation records. Each record includes a calculation kind, label, short expression/assumption summary, result, and timestamp. Calculation history is not learning evidence: it does not award XP, complete lessons, affect mastery, update spaced repetition, or change exam readiness. The application's explicit learning-progress reset also clears this workspace history; the separate “Clear history” control only clears calculation records.

## Files

- `src/core/math-workspace.js` — parser, numerical evaluation, plotting data/SVG, normal density, derivatives, finance models, matrix operations, and LaTeX input validation.
- `src/core/math-renderer.js` — lazy MathJax loader and safe typesetting integration.
- `src/pages/math-workspace.js` — workspace interface.
- `src/app.js` — route and interactions.
- `src/components/layout.js` — sidebar navigation entry.
- `src/pages/course.js` — lesson formula typesetting.
- `src/pages/tutor.js` — typesetting hooks for tutor messages.
- `src/core/store.js` — backward-compatible calculation-history persistence.
- `tests/stage-l.test.js` — Stage L numerical, validation, persistence, and interface tests.

## Validation

Run:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
```

All modified JavaScript modules should also pass `node --check`. Browser-level visual inspection is separate from unit, static, course, and HTTP checks. The MathJax CDN path is not considered verified when offline or network-restricted.
