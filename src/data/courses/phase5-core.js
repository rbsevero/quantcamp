// Phase 5 course modules. Keep course content data-only so authors can add
// lessons without editing page components or application routing.
const section = (heading, body, formula = '', code = '', note = '') => ({ heading, body, formula, code, note });
const codingSolutions = {
  'partial-derivatives':'partial_x = 2 * x * y', 'gradient-hessian':'df_dx = 2 * x + 3 * y', 'lagrange-optimization':'y_value = 10 - x',
  'vectors-matrices':'portfolio_return = w @ mu', 'systems-least-squares':'x_solution = b / a', 'eigen-covariance':'share1 = lambda1 / (lambda1 + lambda2)',
  'pmf-pdf-cdf':'probability = 2 / 6', 'normal-student-t':'x_value = mu + sigma * z', 'moments-mixtures-tails':'mixture_mean = weight1 * mean1 + weight2 * mean2',
  'sampling-estimators':'standard_error = s / np.sqrt(n)', 'confidence-intervals':'lower = estimate - critical * standard_error', 'hypothesis-testing':'reject_null = p_value <= alpha',
  'stationarity-returns':'first_return = p1 / p0 - 1', 'acf-arima':'persistence = phi', 'volatility-validation':'mae = np.mean(np.abs(actual - predicted))',
  'process-filtration':'is_nested = F0.issubset(F1)', 'markov-martingale':'is_martingale = (conditional_next_mean == current_value)', 'transition-pricing':'row_total = sum(transition_row)',
  'brownian-definition':'dW = math.sqrt(dt) * z', 'quadratic-variation':'qv = sum(value ** 2 for value in increments)', 'gbm-paths':'log_return = (mu - 0.5 * sigma**2) * dt + sigma * math.sqrt(dt) * z',
  'stochastic-integrals':'integral_variance = H**2 * T', 'ito-lemma':'log_drift = mu - 0.5 * sigma**2', 'ito-applications':'cross_rate = sigma_x * sigma_y * rho',
  'bs-setup-pde':'call_payoff = max(S - K, 0)', 'bs-formula-greeks':'discounted_strike = K * math.exp(-r * T)', 'bs-risk-neutral-limits':'pricing_error = abs(model_price - market_price)',
  'mc-estimator':'mc_se = sample_std / np.sqrt(n)', 'variance-reduction':'beta = cov_yc / var_c', 'mc-convergence-diagnostics':'se_ratio = math.sqrt(old_n / new_n)',
  'var-definition':'tail_threshold = max(losses)', 'var-methods':'var_90 = np.quantile(losses, 0.90)', 'expected-shortfall-backtesting':'exception_rate = exceptions / observations',
  'risk-taxonomy':'sensitivity = delta_value / delta_factor', 'stress-scenarios':'stress_loss = base_value - stressed_value', 'aggregation-model-risk':'portfolio_variance = var1 + var2 + 2 * cov12'
};
const lesson = (id, chapter, title, minutes, summary, sections, check, codingExercise) => {
  const solutionLine = codingSolutions[id];
  const solutionBase = codingExercise.starterCode.split('\n').filter(line => !line.trim().startsWith('# TODO') && !/^\s*[A-Za-z_][A-Za-z0-9_]*\s*=\s*None\s*$/.test(line)).join('\n');
  return { id, chapter, title, minutes, summary, sections, knowledgeCheck: check,
    codingExercise: { ...codingExercise, solutionCode: codingExercise.solutionCode || `${solutionBase}\n${solutionLine || ''}` } };
};
const course = (minutes, prerequisites, outcomes, lessons) => ({ minutes, prerequisites, outcomes, lessons });

export const phase5Courses = {
  'multivariable-calculus': course(150, 'Single-variable differentiation and integration; vectors and basic algebra.', [
    'Compute partial derivatives and interpret them as ceteris-paribus sensitivities.',
    'Use gradients, Hessians, and total differentials in local approximations.',
    'Solve constrained optimization problems and interpret Lagrange multipliers.'
  ], [
    lesson('partial-derivatives', 'Partial differentiation', 'Partial derivatives and financial sensitivities', 45,
      'Extend the derivative to functions of several variables and connect partial derivatives to risk sensitivities.', [
        section('A function with several inputs', [
          'A multivariable function maps a vector of inputs to an output. A derivative with respect to one coordinate measures the local effect of changing that coordinate while holding the remaining coordinates fixed.',
          'For a derivative value V = V(S, σ, r, t), the partial derivative with respect to S is the local change in V per unit change in the underlying price, with volatility, rate, and time held fixed. This is the mathematical basis of delta when V is an option price.',
          'The phrase “holding other inputs fixed” is essential. A market move may change several risk factors together; the partial derivative alone does not describe that joint scenario.'
        ], '∂V/∂S = lim(h→0) [V(S+h, σ, r, t) − V(S, σ, r, t)] / h', 'def value(S, sigma):\n    return S**2 * sigma\n\nS, sigma = 100.0, 0.20\npartial_S = 2 * S * sigma\nprint(partial_S)\n# 40.0', 'A partial derivative is a local model sensitivity, not a causal estimate or a forecast.'),
        section('How to differentiate', [
          'When differentiating with respect to x, treat y as a constant. For f(x,y) = x²y + 3y, the partial derivative with respect to x is 2xy, while the partial derivative with respect to y is x² + 3.',
          'Mixed partial derivatives describe how one sensitivity changes as another input changes. Under suitable smoothness conditions, Clairaut’s theorem gives equality of the two mixed partials.',
          'In finance, mixed derivatives can describe cross-sensitivities, such as how delta changes with volatility.'
        ], 'fₓ = 2xy     fᵧ = x² + 3     fₓᵧ = 2x = fᵧₓ', '', 'The theorem requires continuity of the relevant second partial derivatives in a neighborhood.'),
        section('Worked sensitivity example', [
          'Let V(S,σ) = S²σ. At S = 100 and σ = 0.20, delta-like sensitivity is ∂V/∂S = 2Sσ = 40. The volatility sensitivity is ∂V/∂σ = S² = 10,000.',
          'For a small move ΔS = 0.50 and Δσ = 0.01, the first-order approximation is ΔV ≈ 40(0.50) + 10,000(0.01) = 120.',
          'This approximation omits curvature and interaction terms. It becomes less accurate for larger moves or highly nonlinear valuation functions.'
        ], 'ΔV ≈ Vₛ ΔS + Vσ Δσ = 120')
      ],
      { prompt: 'For f(x,y) = x²y + 3y, what is ∂f/∂x at (x,y) = (2,4)?', choices: ['8', '12', '16', '19'], answer: 2, explanation: 'fₓ = 2xy. Substituting x=2 and y=4 gives 2·2·4 = 16.' },
      { prompt: 'Compute the partial derivative of f(x,y)=x²y with respect to x at x=3 and y=2. Store the result in `partial_x`.', starterCode: 'x = 3.0\ny = 2.0\n# TODO: calculate df/dx for f(x, y) = x**2 * y\npartial_x = None', testCode: 'assert abs(partial_x - 12.0) < 1e-9', hint: 'Treat y as a constant and use the power rule: d(x²y)/dx = 2xy.' }
    ),
    lesson('gradient-hessian', 'Local geometry', 'Gradients, Hessians, and total differentials', 50,
      'Use vector derivatives to summarize local direction, curvature, and approximation error.', [
        section('The gradient', [
          'For a scalar-valued function f: Rⁿ → R, the gradient collects all first partial derivatives into a vector. It points in the direction of steepest local increase under the usual Euclidean geometry.',
          'The directional derivative in a unit direction u is ∇f(x)ᵀu. This separates the size of the gradient from the direction in which a portfolio or parameter vector moves.',
          'In optimization, a differentiable unconstrained interior optimum must have zero gradient. This is necessary, but not sufficient: the point could be a minimum, maximum, or saddle point.'
        ], '∇f(x) = [∂f/∂x₁, …, ∂f/∂xₙ]ᵀ'),
        section('The Hessian and curvature', [
          'The Hessian is the matrix of second partial derivatives. Its eigenvalues characterize local curvature for a twice-differentiable function: positive definiteness indicates strict local convexity, while negative definiteness indicates strict local concavity.',
          'For a portfolio objective, the Hessian can reveal whether a stationary allocation is locally minimizing risk or maximizing a concave utility function.',
          'A second-order Taylor approximation uses both the gradient and Hessian. The Hessian term matters when the first-order sensitivity is small or the move is not infinitesimal.'
        ], 'Hf(x) = [∂²f / ∂xᵢ∂xⱼ]ᵢⱼ\n f(x+Δx) ≈ f(x) + ∇f(x)ᵀΔx + ½ ΔxᵀHf(x)Δx'),
        section('Total differential and approximation', [
          'The total differential aggregates the first-order contributions from simultaneous input changes. It is a local linear approximation, not an exact finite-change identity.',
          'For f(x,y)=x²+xy, at (2,1), the gradient is (5,2). A move (Δx,Δy)=(0.01,−0.02) gives Δf≈5(0.01)+2(−0.02)=0.01.',
          'The exact change is 0.0101. The small discrepancy is due to second-order terms, illustrating why approximation quality depends on the scale of the move.'
        ], 'df = fₓ dx + fᵧ dy')
      ],
      { prompt: 'If f(x,y)=x²+3xy, what is the first component of its gradient?', choices: ['2x + 3y', '2x + 3xy', 'x² + 3y', '2x + 3x'], answer: 0, explanation: 'The first component is fₓ = 2x + 3y.' },
      { prompt: 'For f(x,y)=x²+3xy at (x,y)=(2,1), calculate the gradient component `df_dx`.', starterCode: 'x = 2.0\ny = 1.0\n# TODO: f_x = 2x + 3y\ndf_dx = None', testCode: 'assert abs(df_dx - 7.0) < 1e-9', hint: 'Differentiate x² to get 2x and 3xy to get 3y.' }
    ),
    lesson('lagrange-optimization', 'Constrained optimization', 'Lagrange multipliers and constrained choice', 55,
      'Solve equality-constrained optimization problems and interpret the shadow price.', [
        section('Why constraints change the problem', [
          'Many financial decisions optimize an objective subject to constraints. Portfolio weights may sum to one, leverage may be capped, or a hedge may be required to satisfy a factor-exposure target.',
          'An equality constraint g(x)=0 restricts feasible choices to a surface. At a regular constrained optimum, the objective gradient is parallel to the constraint gradient.',
          'This geometric condition motivates the Lagrangian: combine the objective and constraints in one function, then solve the first-order conditions.'
        ], 'ℒ(x, λ) = f(x) − λ g(x)'),
        section('First-order conditions', [
          'For one smooth equality constraint, solve ∇f(x)=λ∇g(x) together with g(x)=0. The multiplier λ measures the marginal change in the optimized objective when the constraint target is relaxed, subject to sign convention.',
          'For multiple constraints, each constraint has a multiplier. The system can be solved analytically in simple cases or numerically for larger models.',
          'First-order conditions generate candidates. You must still check feasibility and whether the candidate is a maximum or minimum.'
        ], '∇ₓℒ = 0,   g(x)=0'),
        section('Worked portfolio-style example', [
          'Maximize f(x,y)=xy subject to x+y=10 with x,y positive. The Lagrangian is xy−λ(x+y−10). The first-order conditions are y=λ, x=λ, and x+y=10.',
          'Thus x=y=5 and the objective equals 25. Because xy is concave only on some regions? More directly, substituting y=10−x gives x(10−x), a concave quadratic with a global maximum at x=5.',
          'The method is a foundation for constrained portfolio choice, although realistic portfolio objectives often use numerical solvers and inequality constraints.'
        ], 'x* = y* = 5;   max xy = 25', 'import numpy as np\nfrom scipy.optimize import minimize\n\ndef objective(w):\n    return -(w[0] * w[1])\nresult = minimize(objective, x0=[4.0, 6.0],\n                  constraints=[{\'type\': \'eq\', \'fun\': lambda w: w.sum()-10}],\n                  bounds=[(0, 10), (0, 10)])\nprint(result.x)')
      ],
      { prompt: 'At an interior optimum with one regular equality constraint, which condition is central?', choices: ['∇f = 0 regardless of constraint', '∇f is parallel to ∇g', 'The Hessian must be zero', 'The constraint is ignored'], answer: 1, explanation: 'At a regular constrained optimum, the objective gradient is a scalar multiple of the constraint gradient.' },
      { prompt: 'For the constraint x+y=10, compute the feasible y when x=4 and store it as `y_value`.', starterCode: 'x = 4.0\n# TODO: satisfy x + y = 10\ny_value = None', testCode: 'assert abs(y_value - 6.0) < 1e-9', hint: 'Rearrange the equality constraint to y = 10 − x.' }
    )
  ]),

  'linear-algebra': course(150, 'Algebra, systems of equations, and basic function notation.', [
    'Represent portfolios and financial systems using vectors and matrices.',
    'Solve linear systems and interpret rank, conditioning, and least squares.',
    'Use eigenvalues and quadratic forms in covariance and risk analysis.'
  ], [
    lesson('vectors-matrices', 'Vector and matrix language', 'Vectors, matrices, and portfolio notation', 45,
      'Translate financial quantities into vectors and matrices and perform core operations.', [
        section('Vectors as collections of exposures', [
          'A vector is an ordered list of numbers. A vector of portfolio weights w records the fraction of wealth allocated to each asset; a vector of expected returns μ records the corresponding expected return inputs.',
          'The dot product wᵀμ is the portfolio expected return when weights and expected returns use consistent units and the weights describe the invested fractions.',
          'Vectors also represent factor exposures, cash flows, and changes in market variables. Their ordering must be consistent: mismatched asset ordering creates silent but serious errors.'
        ], 'E[Rₚ] = wᵀμ'),
        section('Matrices as linear maps', [
          'A matrix transforms an input vector into an output vector. A covariance matrix Σ maps portfolio weights into covariances with the portfolio and defines portfolio variance through a quadratic form.',
          'Matrix multiplication is not generally commutative: AB may differ from BA, and one product may be undefined because dimensions do not align.',
          'A covariance matrix is symmetric and positive semidefinite in exact arithmetic. Small numerical negative eigenvalues can occur because of estimation or rounding and should be diagnosed rather than blindly ignored.'
        ], 'Var(Rₚ) = wᵀΣw'),
        section('Worked portfolio example', [
          'Suppose w=(0.6,0.4) and μ=(0.08,0.05). Expected portfolio return is 0.6(0.08)+0.4(0.05)=0.068, or 6.8%.',
          'A two-asset covariance matrix contains two variances on its diagonal and the covariance in both off-diagonal positions. It is the off-diagonal term that mathematically captures co-movement.',
          'The expected return calculation does not establish whether the portfolio is suitable; that requires risk, horizon, constraints, and investor objectives.'
        ], 'wᵀμ = 0.068', 'import numpy as np\nw = np.array([0.6, 0.4])\nmu = np.array([0.08, 0.05])\nprint(w @ mu)')
      ],
      { prompt: 'If w=(0.6,0.4) and μ=(0.08,0.05), what is wᵀμ?', choices: ['5.0%', '6.0%', '6.8%', '13.0%'], answer: 2, explanation: '0.6×0.08 + 0.4×0.05 = 0.048 + 0.020 = 0.068, or 6.8%.' },
      { prompt: 'Use the given portfolio weights and expected returns to calculate `portfolio_return`.', starterCode: 'import numpy as np\nw = np.array([0.6, 0.4])\nmu = np.array([0.08, 0.05])\n# TODO: use a vector dot product\nportfolio_return = None', testCode: 'assert abs(portfolio_return - 0.068) < 1e-10', hint: 'Use the dot product operator `@` or `np.dot(w, mu)`.' }
    ),
    lesson('systems-least-squares', 'Linear systems', 'Linear systems, rank, and least squares', 50,
      'Understand when a system has a unique solution and how least squares estimates unknown coefficients.', [
        section('Solving Ax=b', [
          'A linear system can be written Ax=b, where A contains known coefficients, x contains unknowns, and b contains observed values. If A is square and nonsingular, the solution is unique.',
          'Rank measures the number of linearly independent rows or columns. A rank-deficient design matrix contains redundant information and cannot identify every coefficient uniquely.',
          'In numerical computing, solve a system with a linear solver rather than explicitly forming A⁻¹. Matrix inversion is often less stable and more expensive.'
        ], 'Ax = b;   if A is nonsingular, x = A⁻¹b'),
        section('Least squares and regression', [
          'When there are more observations than unknown parameters, an exact solution may not exist. Least squares chooses coefficients minimizing the sum of squared residuals.',
          'The normal equations are XᵀXβ = Xᵀy, but direct QR or singular value decomposition methods are generally preferred numerically, especially when predictors are collinear.',
          'OLS estimates conditional mean relationships under assumptions; it does not by itself establish causal effects or guarantee good out-of-sample forecasts.'
        ], 'β̂ = argminβ ||y − Xβ||²'),
        section('Conditioning and numerical stability', [
          'A matrix can be invertible yet ill-conditioned. In that case small input perturbations may cause large solution changes. The condition number quantifies sensitivity of the solution to perturbations.',
          'Financial datasets often contain correlated predictors, such as nearby yield-curve tenors or related valuation ratios. Multicollinearity can inflate coefficient uncertainty.',
          'Regularization, feature redesign, scaling, and more stable numerical solvers can help, but each changes or constrains the estimation problem.'
        ], 'κ(A) = ||A|| · ||A⁻¹||', 'import numpy as np\nX = np.array([[1., 0.], [1., 1.], [1., 2.], [1., 3.]])\ny = np.array([1.0, 2.1, 2.9, 4.2])\nbeta, residuals, rank, singular = np.linalg.lstsq(X, y, rcond=None)\nprint(beta, rank)')
      ],
      { prompt: 'Why is `np.linalg.solve(A, b)` generally preferred to explicitly computing `inv(A) @ b`?', choices: ['It always makes A symmetric', 'It is typically more numerically stable and efficient', 'It removes all model error', 'It works only for rectangular matrices'], answer: 1, explanation: 'A dedicated solver avoids explicitly constructing the inverse and generally offers better numerical stability and efficiency.' },
      { prompt: 'Solve the simple scalar system 2x=7 and store the solution in `x_solution`.', starterCode: 'a = 2.0\nb = 7.0\n# TODO: solve a * x = b\nx_solution = None', testCode: 'assert abs(x_solution - 3.5) < 1e-10', hint: 'Divide both sides by the nonzero coefficient a.' }
    ),
    lesson('eigen-covariance', 'Spectral analysis', 'Eigenvalues, covariance matrices, and PCA', 55,
      'Interpret eigenvectors as directions and eigenvalues as variance along those directions.', [
        section('Eigenvectors and eigenvalues', [
          'For a square matrix A, a nonzero vector v is an eigenvector if Av=λv. The transformation changes its magnitude by λ but does not change its direction, apart from a possible sign reversal.',
          'For a symmetric covariance matrix, eigenvectors can be chosen orthonormal and eigenvalues are real and nonnegative in exact arithmetic.',
          'Large eigenvalues identify directions with substantial variation. In finance, such directions may reflect common market or sector factors.'
        ], 'Σvᵢ = λᵢvᵢ'),
        section('Principal component analysis', [
          'PCA rotates centered data into orthogonal directions ordered by explained variance. The first principal component captures the greatest sample variance among all unit-length linear combinations.',
          'PCA is sensitive to scaling. If variables have different units, decide whether to standardize them; standardization changes the geometry and therefore the principal components.',
          'PCA is descriptive, not automatically predictive or causal. A component that explains historical variance may not remain stable in a new market regime.'
        ], 'Explained variance ratioᵢ = λᵢ / Σⱼ λⱼ'),
        section('Covariance risk example', [
          'For weights w and covariance matrix Σ, variance is wᵀΣw. Decomposing Σ=QΛQᵀ shows how portfolio risk is distributed across orthogonal covariance directions.',
          'A portfolio aligned with an eigenvector associated with a large eigenvalue has high variance per unit of exposure in that direction.',
          'Eigenvectors can change materially when the sample window changes, so risk systems should monitor parameter stability and not rely on a single decomposition.'
        ], 'wᵀΣw = (Qᵀw)ᵀ Λ (Qᵀw)', 'import numpy as np\nSigma = np.array([[0.04, 0.01], [0.01, 0.09]])\nvalues, vectors = np.linalg.eigh(Sigma)\nprint("Eigenvalues:", values)\nprint("Explained shares:", values / values.sum())')
      ],
      { prompt: 'For a symmetric covariance matrix, what does an eigenvalue represent along its eigenvector?', choices: ['A probability of default', 'Variance along that direction', 'The portfolio expected return', 'A sample size'], answer: 1, explanation: 'A covariance matrix is a linear operator; its eigenvalues are variances along the corresponding orthonormal eigenvectors.' },
      { prompt: 'Given the two eigenvalues below, calculate the explained variance share of the first component as `share1`.', starterCode: 'lambda1 = 0.08\nlambda2 = 0.02\n# TODO: calculate lambda1 divided by total variance\nshare1 = None', testCode: 'assert abs(share1 - 0.8) < 1e-10', hint: 'Divide the first eigenvalue by the sum of both eigenvalues.' }
    )
  ]),

  'probability-distributions': course(150, 'Probability axioms, random variables, and basic integration.', [
    'Distinguish probability mass, density, and cumulative distribution functions.',
    'Compute moments and quantiles for common distributions.',
    'Select distributional models carefully and assess tail assumptions.'
  ], [
    lesson('pmf-pdf-cdf', 'Distribution functions', 'PMFs, PDFs, and CDFs', 45,
      'Read probability distributions and convert among their defining representations.', [
        section('Discrete probability mass functions', [
          'A probability mass function assigns probability to each possible value of a discrete random variable. Its values are nonnegative and sum to one.',
          'For a Bernoulli variable with success probability p, P(X=1)=p and P(X=0)=1−p. It is a building block for default indicators, event counts, and binary outcomes.',
          'A PMF assigns positive probability to individual points, unlike a continuous density.'
        ], 'pₓ(x)=P(X=x),   Σₓ pₓ(x)=1'),
        section('Continuous densities', [
          'A probability density function is nonnegative and integrates to one. Probabilities are areas: P(a≤X≤b)=∫ₐᵇ f(x)dx. The density value itself is not generally a probability.',
          'For a continuous variable, P(X=x)=0 at any single point even when f(x) is positive there. This is not a contradiction; probability is assigned to intervals.',
          'A normal density is symmetric and bell-shaped, but financial returns can exhibit skewness, heavy tails, and volatility clustering that a normal model does not represent.'
        ], 'f(x) ≥ 0,   ∫₋∞∞ f(x)dx = 1'),
        section('The cumulative distribution function', [
          'The CDF F(x)=P(X≤x) is nondecreasing, right-continuous, and approaches zero and one at the extremes. It works for discrete, continuous, and mixed distributions.',
          'Quantiles invert the CDF. For a continuous distribution, the α-quantile qα often satisfies F(qα)=α; generalized inverses handle discontinuities and nonunique solutions.',
          'Risk measures such as VaR are quantiles of a specified loss distribution, so the convention and tail direction must be stated clearly.'
        ], 'F(x)=P(X≤x);   qα = inf{x : F(x)≥α}')
      ],
      { prompt: 'For a continuous random variable with density f, what is P(X = c) at a single point c?', choices: ['f(c)', '1', '0', 'It depends on the units'], answer: 2, explanation: 'A point has zero width, so its probability is the integral over a zero-length interval, which is zero.' },
      { prompt: 'A fair six-sided die has six equally likely outcomes. Calculate the probability of rolling at most 2 as `probability`.', starterCode: '# TODO: outcomes 1 and 2 out of 6\nprobability = None', testCode: 'assert abs(probability - (2/6)) < 1e-10', hint: 'There are two favorable outcomes among six equally likely outcomes.' }
    ),
    lesson('normal-student-t', 'Common distributions', 'Normal, Student t, and lognormal models', 50,
      'Compare distributions used for returns, standardized statistics, and positive asset prices.', [
        section('Normal distribution', [
          'A normal random variable is determined by its mean μ and variance σ². Standardization Z=(X−μ)/σ maps it to the standard normal distribution.',
          'The normal distribution is analytically convenient because linear combinations of jointly normal variables remain normal and its CDF is well studied.',
          'Normal tails can understate extreme outcomes when used as a model for many asset returns. Fit and tail diagnostics matter more than convenience.'
        ], 'X ~ N(μ,σ²);   Z=(X−μ)/σ'),
        section('Student t distribution', [
          'The Student t distribution is symmetric with heavier tails than the normal for finite degrees of freedom. As degrees of freedom increase, it approaches the standard normal distribution.',
          'It arises in classical inference when the population variance is unknown and estimated from a normally distributed sample. Its heavier tails can also be used as a stylized return model.',
          'A t model still has assumptions and does not automatically capture volatility clustering, jumps, or changing tail behavior.'
        ], 'T = Z / √(U/ν), where Z~N(0,1), U~χ²ν independently'),
        section('Lognormal variables and positive prices', [
          'If ln(S_T) is normally distributed, then S_T is lognormally distributed and strictly positive. This makes the lognormal model a natural consequence of a normal model for log prices.',
          'For S_T = S₀ exp((μ−½σ²)T + σ√T Z), the expected price is S₀e^(μT), while the median is S₀e^((μ−½σ²)T). Mean and median differ because the distribution is right-skewed.',
          'The lognormal assumption is embedded in geometric Brownian motion and Black–Scholes, but actual market prices need not follow it exactly.'
        ], 'If Y~N(m,v), then X=eʸ is Lognormal(m,v)')
      ],
      { prompt: 'Which distribution is supported only on strictly positive values when defined as the exponential of a normal variable?', choices: ['Normal', 'Student t', 'Lognormal', 'Uniform on the real line'], answer: 2, explanation: 'Exponentiating a real-valued normal variable produces a strictly positive lognormal random variable.' },
      { prompt: 'If a standard-normal value is z=1.5, calculate the standardized original value for μ=0.02 and σ=0.04 as `x_value`.', starterCode: 'mu = 0.02\nsigma = 0.04\nz = 1.5\n# TODO: reverse standardization\nx_value = None', testCode: 'assert abs(x_value - 0.08) < 1e-10', hint: 'Rearrange z=(x−μ)/σ to x=μ+σz.' }
    ),
    lesson('moments-mixtures-tails', 'Moments and tail behavior', 'Moments, mixtures, and heavy tails', 55,
      'Use moments to summarize distributions and recognize where they fail to describe risk.', [
        section('Mean, variance, skewness, and kurtosis', [
          'The mean locates the distribution, variance measures squared dispersion, skewness summarizes asymmetry, and kurtosis relates to tail weight and outlier propensity under a specified convention.',
          'Moment estimates are highly sensitive to extreme observations. Sample kurtosis can be unstable in small samples, which is especially relevant for daily financial returns.',
          'A distribution with the same mean and variance as a normal distribution can still have very different tail probabilities.'
        ], 'Skew(X)=E[(X−μ)³]/σ³;   Kurt(X)=E[(X−μ)⁴]/σ⁴'),
        section('Mixture distributions and regimes', [
          'A mixture model combines component distributions with weights that sum to one. For example, calm and stressed market regimes may have different return means and volatilities.',
          'Even if each component is conditionally normal, the unconditional mixture may be heavy-tailed or multimodal. Regime uncertainty can therefore generate more tail risk than a single normal model suggests.',
          'A mixture interpretation is descriptive unless a regime-switching model and estimation procedure are specified.'
        ], 'f(x)=Σₖ πₖ fₖ(x),   πₖ≥0,   Σₖπₖ=1'),
        section('Tail risk and model choice', [
          'Tail modeling focuses on extreme quantiles and exceedances rather than only central behavior. Peaks-over-threshold methods and generalized Pareto models are one possible approach, with important threshold and sample-size choices.',
          'Backtesting and stress testing complement distribution fitting. A model that fits the center well can still be poor for the tail where capital decisions are sensitive.',
          'Distribution selection should consider the purpose, horizon, data-generating process, estimation uncertainty, and consequences of model misspecification.'
        ], 'P(X>x) = 1−F(x)')
      ],
      { prompt: 'Can two distributions have the same mean and variance but different tail probabilities?', choices: ['No, mean and variance uniquely determine every distribution', 'Yes, higher moments and distribution shape can differ', 'Only if both are discrete', 'Only if their means are zero'], answer: 1, explanation: 'Mean and variance do not uniquely determine a distribution. Skewness, kurtosis, mixtures, and tail shape can differ.' },
      { prompt: 'For a two-component mixture with weights 0.7 and 0.3, compute the mixture mean when component means are 0.01 and -0.02. Store it as `mixture_mean`.', starterCode: 'weight1 = 0.7\nmean1 = 0.01\nweight2 = 0.3\nmean2 = -0.02\n# TODO: weighted component mean\nmixture_mean = None', testCode: 'assert abs(mixture_mean - 0.001) < 1e-10', hint: 'Multiply each component mean by its mixture weight, then add.' }
    )
  ]),

  'statistical-inference': course(165, 'Probability distributions, expectation, variance, and sampling concepts.', [
    'Distinguish population parameters, estimators, and realized estimates.',
    'Construct and interpret confidence intervals and hypothesis tests.',
    'Explain standard errors, power, multiple testing, and practical significance.'
  ], [
    lesson('sampling-estimators', 'Sampling and estimation', 'Sampling distributions and estimator properties', 55,
      'Understand how estimators vary across repeated samples and how to evaluate their properties.', [
        section('Parameter, estimator, and estimate', [
          'A parameter is a fixed but often unknown feature of a population or data-generating process. An estimator is a rule computed from a sample; an estimate is the numerical result in one realized sample.',
          'For iid observations with finite variance, the sample mean is unbiased for the population mean. Its variance decreases at rate 1/n, reflecting the information gained from larger samples.',
          'Financial observations are often dependent and heteroskedastic. The iid variance formula may then be inappropriate, and standard errors must reflect the sampling design or time dependence.'
        ], 'X̄ = (1/n)ΣᵢXᵢ;   Var(X̄)=σ²/n for iid observations'),
        section('Bias, consistency, and efficiency', [
          'Bias is E[θ̂]−θ. An unbiased estimator has zero bias under the assumed model, while consistency concerns convergence toward the true parameter as sample size grows.',
          'Mean squared error decomposes into variance plus squared bias. An estimator with a small bias may have lower MSE if it substantially reduces variance.',
          'Efficiency compares estimator variance within a defined class and set of assumptions. It is not an unconditional label that one estimator is always best.'
        ], 'MSE(θ̂)=Var(θ̂)+Bias(θ̂)²'),
        section('The central limit theorem', [
          'Under common regularity conditions, a suitably standardized sample mean approaches a standard normal distribution as sample size grows, even when the individual observations are not normal.',
          'The theorem is asymptotic. Strong skewness, heavy tails, dependence, and small samples may make the normal approximation inaccurate in practice.',
          'A standard error describes estimated sampling variability of an estimator; it is not the standard deviation of individual observations.'
        ], '√n(X̄−μ)/σ →d N(0,1)', 'import numpy as np\nrng = np.random.default_rng(7)\nsample = rng.exponential(scale=1.0, size=1000)\nprint(sample.mean(), sample.std(ddof=1) / np.sqrt(len(sample)))')
      ],
      { prompt: 'For iid observations with variance σ², what is the variance of the sample mean?', choices: ['σ²', 'σ²/n', 'nσ²', 'σ/n'], answer: 1, explanation: 'Independence makes the variance of the sum nσ²; dividing by n² gives σ²/n.' },
      { prompt: 'For n=100 and sample standard deviation s=0.20, calculate the estimated standard error of the mean as `standard_error`.', starterCode: 'import numpy as np\nn = 100\ns = 0.20\n# TODO: s / sqrt(n)\nstandard_error = None', testCode: 'assert abs(standard_error - 0.02) < 1e-10', hint: 'The estimated standard error is s divided by the square root of n.' }
    ),
    lesson('confidence-intervals', 'Interval estimation', 'Confidence intervals and coverage', 50,
      'Interpret confidence intervals as procedures with repeated-sampling coverage.', [
        section('A confidence interval is a procedure', [
          'A 95% confidence procedure is designed so that, under its assumptions and repeated sampling, 95% of intervals constructed by the procedure contain the fixed parameter.',
          'After one interval is observed, the classical frequentist interpretation does not assign a 95% probability to the fixed parameter being inside that particular interval. The probability statement concerns the procedure before sampling.',
          'A confidence interval communicates both an estimate and its sampling uncertainty; it does not account automatically for model uncertainty, data snooping, or structural breaks.'
        ], 'Estimate ± Critical value × Standard error'),
        section('Interval for a mean', [
          'When observations are iid normal with unknown variance, the standardized sample mean uses a Student t distribution with n−1 degrees of freedom.',
          'For large samples under suitable conditions, a normal critical value may be used as an approximation. The choice should be justified by sample size, distribution shape, and dependence structure.',
          'For time-series means, naive standard errors can be too small when observations are autocorrelated. HAC or model-based inference may be needed.'
        ], 'X̄ ± tₙ₋₁,1−α/2 · s/√n'),
        section('Worked interval and interpretation', [
          'Suppose a sample mean monthly excess return is 0.6%, its estimated standard error is 0.2%, and a suitable critical value is 2. The interval is 0.6% ± 0.4%, or [0.2%,1.0%].',
          'The interval describes uncertainty under the chosen model. It does not imply that future monthly returns must lie in this range, because it estimates a mean rather than predicting an individual outcome.',
          'Always state the estimand, confidence level, standard-error method, and sample period.'
        ], '0.6% ± 2(0.2%) = [0.2%, 1.0%]')
      ],
      { prompt: 'A classical 95% confidence interval procedure means:', choices: ['95% of future observations lie in this interval', 'The fixed parameter has 95% probability of being in the realized interval', 'About 95% of intervals from repeated samples cover the fixed parameter', 'The estimate is 95% accurate'], answer: 2, explanation: 'The coverage statement is about the long-run behavior of the procedure over repeated samples.' },
      { prompt: 'Given estimate 0.06, standard error 0.02, and critical value 1.96, calculate the lower endpoint `lower`.', starterCode: 'estimate = 0.06\nstandard_error = 0.02\ncritical = 1.96\n# TODO: lower confidence endpoint\nlower = None', testCode: 'assert abs(lower - 0.0208) < 1e-10', hint: 'Subtract critical × standard error from the estimate.' }
    ),
    lesson('hypothesis-testing', 'Hypothesis testing', 'Tests, p-values, power, and practical meaning', 60,
      'Build valid tests and distinguish statistical evidence from economic importance.', [
        section('Null and alternative hypotheses', [
          'A test starts with a null hypothesis H₀ and an alternative H₁. The test statistic measures how unusual the observed data are under H₀ and its assumptions.',
          'A p-value is the probability, assuming H₀ and the model are true, of observing a test statistic at least as extreme as the one obtained. It is not the probability that H₀ is true.',
          'A rejection threshold α controls the long-run Type I error rate under the test assumptions. The threshold should be selected before inspecting results when possible.'
        ], 'p-value = P(T at least as extreme as T_obs | H₀)'),
        section('Type I error, Type II error, and power', [
          'A Type I error rejects a true null; a Type II error fails to reject a false null. Power equals one minus the Type II error probability for a specified alternative.',
          'Power increases with sample size, effect magnitude, and lower noise, all else equal. A non-significant result may reflect weak evidence or insufficient power.',
          'In strategy research, repeated testing across many assets, signals, horizons, and parameter choices inflates false discoveries unless multiplicity and selection are addressed.'
        ], 'Power = 1 − β'),
        section('From statistical to economic significance', [
          'A statistically significant return estimate may be too small to survive transaction costs, market impact, financing, borrow fees, or capacity constraints.',
          'Conversely, failure to reject zero does not prove there is no effect. Report estimates and uncertainty, not only a binary significance label.',
          'For empirical finance, combine inference with out-of-sample evaluation, robust diagnostics, economic magnitude, and a transparent research process.'
        ], 'Decision ≠ p-value alone', 'from scipy import stats\nimport numpy as np\nreturns = np.array([0.012, -0.004, 0.009, 0.002, 0.006, -0.001])\ntest = stats.ttest_1samp(returns, popmean=0)\nprint(test.statistic, test.pvalue)')
      ],
      { prompt: 'A p-value of 0.03 means:', choices: ['There is a 3% probability H₀ is true', 'If H₀ and assumptions hold, data at least this extreme have probability 3%', 'The effect is economically large', 'There is a 97% probability H₁ is true'], answer: 1, explanation: 'A p-value is a tail probability calculated under the null and the specified model, not a posterior probability for either hypothesis.' },
      { prompt: 'At significance level 5%, set `reject_null` to True when a p-value of 0.03 is observed.', starterCode: 'p_value = 0.03\nalpha = 0.05\n# TODO: implement the decision rule\nreject_null = None', testCode: 'assert reject_null is True', hint: 'Reject the null when p_value is less than or equal to alpha.' }
    )
  ]),

  'time-series-analysis': course(165, 'Probability, descriptive statistics, covariance, and regression basics.', [
    'Distinguish trend, seasonality, stationarity, and dependence.',
    'Interpret ACF/PACF and fit baseline AR and MA models.',
    'Evaluate forecasts using time-ordered validation and residual diagnostics.'
  ], [
    lesson('stationarity-returns', 'Time-series foundations', 'Financial time series and stationarity', 55,
      'Understand weak stationarity and why price levels and returns behave differently.', [
        section('Time order changes the problem', [
          'A time series is an ordered sequence of observations. Unlike an iid sample, order carries information: serial dependence, seasonality, volatility clustering, and structural change may all matter.',
          'Asset price levels are often highly persistent, while returns are more commonly modeled as stationary around a stable mean for limited periods. This is a modeling approximation, not a universal law.',
          'Plot the series, returns, rolling moments, and missingness before fitting a model. Data frequency, corporate actions, time zones, and stale prices can materially affect conclusions.'
        ], 'Simple return: Rₜ = Pₜ/Pₜ₋₁ − 1;   log return: rₜ = ln(Pₜ/Pₜ₋₁)'),
        section('Weak stationarity', [
          'A weakly stationary series has constant finite mean, constant finite variance, and autocovariance that depends only on the lag rather than calendar time.',
          'If the mean or variance changes over time, standard stationary-model inference may be misleading. Differencing can remove some stochastic trends, but over-differencing can induce unnecessary noise.',
          'A unit-root test is evidence under a specific null and alternative; it is not an automatic classifier of economic truth.'
        ], 'E[Xₜ]=μ; Var(Xₜ)=σ²; Cov(Xₜ,Xₜ₋ₖ)=γ(k)'),
        section('Price levels, returns, and leakage', [
          'A model that uses future-adjusted data, a centered rolling window, or a randomly shuffled train-test split can leak information from the future.',
          'Forecast validation must respect time. Train on earlier observations and evaluate on later data, optionally using rolling or expanding windows.',
          'A stationary return series can still exhibit conditional heteroskedasticity, so mean dynamics and volatility dynamics should be analyzed separately.'
        ], 'Information set at t: 𝓕ₜ = information available no later than t', 'import numpy as np\nprices = np.array([100, 101, 99, 102, 104], dtype=float)\nlog_returns = np.diff(np.log(prices))\nprint(log_returns)')
      ],
      { prompt: 'Weak stationarity requires the autocovariance to depend on:', choices: ['Calendar time only', 'Lag, not calendar time', 'The latest observation only', 'The future sample mean'], answer: 1, explanation: 'For a weakly stationary series, covariance between Xₜ and Xₜ₋ₖ depends on lag k rather than the specific time t.' },
      { prompt: 'Calculate the first simple return from prices 100 and 102. Store it as `first_return`.', starterCode: 'p0 = 100.0\np1 = 102.0\n# TODO: simple return\nfirst_return = None', testCode: 'assert abs(first_return - 0.02) < 1e-10', hint: 'Use p1 divided by p0, then subtract 1.' }
    ),
    lesson('acf-arima', 'Mean dynamics', 'Autocorrelation, AR, MA, and ARMA models', 55,
      'Use autocorrelation and simple dynamic models to describe serial dependence.', [
        section('Autocorrelation function', [
          'The autocorrelation at lag k is the correlation between Xₜ and Xₜ₋ₖ. It summarizes linear dependence at a specified lag.',
          'The sample ACF is useful for exploratory identification, but individual confidence bands are approximate and multiple-lag inspection creates a multiplicity issue.',
          'PACF measures the association at lag k after accounting for intermediate lags in a linear projection. ACF/PACF patterns are heuristics, not proof of a data-generating process.'
        ], 'ρ(k) = γ(k)/γ(0)'),
        section('AR and MA structures', [
          'An AR(1) model expresses the current value as a constant, a fraction φ of the previous value, and an innovation. It is stationary when |φ|<1 under the standard specification.',
          'An MA(1) model expresses the current value as an innovation plus a weighted previous innovation. Invertibility is a separate condition that supports a stable representation.',
          'ARMA combines autoregressive and moving-average terms. ARIMA applies differencing to handle certain nonstationary series, but the model should be justified with diagnostics.'
        ], 'AR(1): Xₜ = c + φXₜ₋₁ + εₜ'),
        section('Forecasting and diagnostics', [
          'A forecast is conditional on information available at the forecast origin. Forecast errors should be evaluated on data not used for model selection or fitting.',
          'Residuals should be checked for remaining serial correlation, changing variance, outliers, and instability. A good in-sample fit does not guarantee useful forecasts.',
          'Compare with simple benchmarks such as a zero-return, historical mean, or random-walk forecast. Complexity should earn its place through reliable out-of-sample improvement.'
        ], 'Forecast error: eₜ₊ₕ = Xₜ₊ₕ − X̂ₜ₊ₕ|ₜ')
      ],
      { prompt: 'For a stationary AR(1) process, the usual condition on φ is:', choices: ['φ=0 only', '|φ|<1', '|φ|>1', 'φ must be positive'], answer: 1, explanation: 'The AR(1) process is covariance-stationary when the absolute value of its autoregressive coefficient is below one.' },
      { prompt: 'For an AR(1) coefficient φ=0.6, calculate the one-step persistence multiplier `persistence`.', starterCode: 'phi = 0.6\n# TODO: one-step persistence multiplier\npersistence = None', testCode: 'assert abs(persistence - 0.6) < 1e-10', hint: 'The one-lag multiplier is the AR coefficient itself.' }
    ),
    lesson('volatility-validation', 'Conditional variance', 'Volatility clustering and time-series validation', 55,
      'Separate conditional mean and variance dynamics and build leakage-aware evaluation.', [
        section('Volatility clustering', [
          'Financial returns often show periods of large absolute moves and periods of small absolute moves. This persistence in magnitude can occur even when raw returns have low linear autocorrelation.',
          'A GARCH model specifies conditional variance as a function of past squared shocks and past conditional variance. It is a model for time-varying uncertainty, not a guarantee of a correct tail distribution.',
          'The simple GARCH(1,1) variance process is covariance-stationary under standard conditions when α+β<1 and other assumptions hold.'
        ], 'σ²ₜ = ω + αε²ₜ₋₁ + βσ²ₜ₋₁'),
        section('Forecast evaluation', [
          'For point forecasts, MAE and RMSE measure different aspects of error. RMSE penalizes large misses more heavily; neither tells the full story about tail loss or trading utility.',
          'Use a chronological split, rolling-origin evaluation, or nested walk-forward procedure. Repeatedly choosing a model using the final test period turns the test set into training information.',
          'For volatility forecasts, evaluate against an appropriate proxy and consider loss functions designed for variance forecasts. Realized volatility is itself measured with error.'
        ], 'MAE = mean(|y−ŷ|);   RMSE = √mean((y−ŷ)²)'),
        section('Research discipline', [
          'Document data cleaning, universe membership, corporate actions, missing-data decisions, and feature construction. Survivorship and look-ahead bias can make a backtest look artificially strong.',
          'A forecast model should be compared to a baseline and assessed across regimes. Confidence intervals or bootstrap procedures may be needed when forecast errors are dependent.',
          'Report both statistical accuracy and the financial objective that matters, including turnover and costs where forecasts drive trades.'
        ], 'Train < validation < final test in chronological order', 'import numpy as np\nactual = np.array([1.0, 2.0, 2.5])\npredicted = np.array([0.8, 2.2, 2.0])\nmae = np.mean(np.abs(actual - predicted))\nrmse = np.sqrt(np.mean((actual - predicted)**2))\nprint(mae, rmse)')
      ],
      { prompt: 'Under standard GARCH(1,1) assumptions, a common covariance-stationarity condition is:', choices: ['α+β<1', 'α−β>1', 'ω=0', 'β=0.5 exactly'], answer: 0, explanation: 'With positive coefficients and the standard specification, α+β<1 ensures a finite unconditional variance.' },
      { prompt: 'Calculate mean absolute error for actual=[1,2,3] and predicted=[0,2,2]. Store it as `mae`.', starterCode: 'import numpy as np\nactual = np.array([1., 2., 3.])\npredicted = np.array([0., 2., 2.])\n# TODO: mean absolute error\nmae = None', testCode: 'assert abs(mae - (2/3)) < 1e-10', hint: 'Take absolute prediction errors, then compute their mean.' }
    )
  ]),

  'stochastic-processes': course(165, 'Probability distributions, conditional probability, expectation, and sequences.', [
    'Define stochastic processes, filtrations, and adapted information.',
    'Distinguish Markov processes, martingales, and independent increments.',
    'Connect conditional expectation and no-arbitrage pricing.'
  ], [
    lesson('process-filtration', 'Process foundations', 'Stochastic processes and information flow', 55,
      'Formalize a time-indexed random system and the information available as it evolves.', [
        section('A random variable at every time', [
          'A stochastic process is a family of random variables indexed by time. Xₜ can represent an asset price, interest rate, credit state, or risk factor at time t.',
          'The state space specifies possible values, while the time index may be discrete or continuous. A model requires a probability space and a rule describing the joint behavior over time.',
          'A path is one realized trajectory. Model statements about a process usually concern distributions across possible paths, not certainty about the realized path.'
        ], 'X = {Xₜ : t ∈ T}'),
        section('Filtrations and adapted processes', [
          'A filtration {𝓕ₜ} is an increasing family of information sets: 𝓕ₛ is contained in 𝓕ₜ when s≤t. It formalizes how information accumulates through time.',
          'A process is adapted if Xₜ is measurable with respect to information available at time t. In financial modeling, a price process should not depend on future information.',
          'The choice of filtration is a substantive model choice: it determines what traders observe and what strategies are admissible.'
        ], '𝓕ₛ ⊆ 𝓕ₜ for s≤t;   Xₜ is 𝓕ₜ-adapted'),
        section('Conditional expectation', [
          'Conditional expectation E[Xₜ₊₁|𝓕ₜ] is the best mean-square forecast of the next value using information currently available, under square-integrability conditions.',
          'It is itself a random variable because the information set varies across states of the world. Conditioning on a coarser information set generally produces a less informed forecast.',
          'This operator is central to martingales, filtering, and risk-neutral valuation.'
        ], 'E[E[X|𝓖]|𝓗] = E[X|𝓗] when 𝓗 ⊆ 𝓖')
      ],
      { prompt: 'A filtration is best described as:', choices: ['A decreasing sequence of asset prices', 'An increasing family of information sets', 'A probability density', 'A trading strategy'], answer: 1, explanation: 'A filtration formalizes information accumulation, with earlier information contained in later information sets.' },
      { prompt: 'If information sets are nested with time, complete `is_nested` for 𝓕₀ ⊆ 𝓕₁.', starterCode: 'F0 = {"price_yesterday"}\nF1 = {"price_yesterday", "price_today"}\n# TODO: test subset relation\nis_nested = None', testCode: 'assert is_nested is True', hint: 'Use Python set subset comparison.' }
    ),
    lesson('markov-martingale', 'Process classes', 'Markov property and martingales', 55,
      'Contrast memoryless conditional dynamics with fair-game processes.', [
        section('The Markov property', [
          'A process is Markov when the conditional distribution of its future, given the full past, depends only on the current state under the chosen filtration.',
          'The Markov property is about conditional distributions, not necessarily independence of successive observations. The current state summarizes the relevant past information for forecasting the future.',
          'Markov models are useful for credit ratings, regime switching, short-rate models, and dynamic programming, but the state must be rich enough to support the property.'
        ], 'P(Xₜ₊₁∈A | 𝓕ₜ) = P(Xₜ₊₁∈A | Xₜ)'),
        section('Martingales', [
          'An integrable adapted process is a martingale if its conditional expected future value equals its current value. It is a mathematical representation of a fair game relative to the information filtration.',
          'A martingale need not be constant or independent. A process can move randomly while having no predictable drift in conditional expectation.',
          'Under a risk-neutral measure, appropriately discounted tradable asset prices are martingales in standard no-arbitrage models, subject to technical assumptions and market completeness details.'
        ], 'E[Mₜ₊₁ | 𝓕ₜ] = Mₜ'),
        section('Submartingales and supermartingales', [
          'For a submartingale, the conditional expected next value is at least the current value; for a supermartingale, it is at most the current value.',
          'These inequalities help formalize favorable or unfavorable conditional drift and appear in stopping-time arguments and risk theory.',
          'The classification depends on the probability measure and filtration. A process may be a martingale under one measure and not another.'
        ], 'Sub: E[Xₜ₊₁|𝓕ₜ] ≥ Xₜ; Super: E[Xₜ₊₁|𝓕ₜ] ≤ Xₜ')
      ],
      { prompt: 'A martingale satisfies which conditional expectation property?', choices: ['E[Mₜ₊₁|𝓕ₜ]=0', 'E[Mₜ₊₁|𝓕ₜ]=Mₜ', 'Mₜ₊₁=Mₜ always', 'Mₜ is independent over time'], answer: 1, explanation: 'The martingale condition is that the conditional expected next value equals the current value.' },
      { prompt: 'Given current value 10 and conditional expected next value 10, store whether the one-step martingale condition holds in `is_martingale`.', starterCode: 'current_value = 10.0\nconditional_next_mean = 10.0\n# TODO: compare conditional mean with current value\nis_martingale = None', testCode: 'assert is_martingale is True', hint: 'Compare the conditional expected next value to the current value.' }
    ),
    lesson('transition-pricing', 'Applications', 'Transition matrices and pricing intuition', 55,
      'Use transition matrices for finite-state models and understand discounted martingale pricing.', [
        section('Finite-state Markov chains', [
          'A transition matrix P contains one-step state transition probabilities. Each entry is nonnegative and each row sums to one when rows represent current states and columns represent next states.',
          'The state distribution evolves by multiplying the current row probability vector by P. Multi-step transition probabilities are given by matrix powers.',
          'Credit rating migration is a standard illustration, but estimates can be unstable for rare transitions and can change across economic regimes.'
        ], 'πₜ₊₁ = πₜP;   P⁽ⁿ⁾ gives n-step transition probabilities'),
        section('Discounted prices and risk-neutral valuation', [
          'In a no-arbitrage framework, a chosen pricing measure can make discounted traded asset prices martingales. This links conditional expectation to derivative valuation.',
          'For a payoff H at maturity T, a basic risk-neutral pricing relation is the discounted conditional expectation under the pricing measure. The discounting convention and numeraire must match the model.',
          'This is not a claim that investors are risk-neutral in real life. The risk-neutral measure is a pricing device derived from no-arbitrage assumptions.'
        ], 'Vₜ = Eᵠ[e⁻ʳ⁽ᵀ⁻ᵗ⁾H | 𝓕ₜ] for constant r'),
        section('Assumptions and model risk', [
          'A Markov chain requires a state definition, time step, transition estimation method, and treatment of states not observed in the historical sample.',
          'Risk-neutral pricing requires a specified model and admissible measure. Market incompleteness can produce multiple equivalent martingale measures and a range of prices without additional preferences or calibration criteria.',
          'Always distinguish a physical forecast model from a pricing model. Their probability measures answer different questions.'
        ], 'Physical measure P ≠ pricing measure Q')
      ],
      { prompt: 'For a row-stochastic transition matrix, what must each row sum to?', choices: ['0', '0.5', '1', 'The number of states'], answer: 2, explanation: 'Each row lists probabilities for all possible next states conditional on the current state, so it must sum to one.' },
      { prompt: 'A two-state transition row is [0.8, 0.2]. Calculate its row sum as `row_total`.', starterCode: 'transition_row = [0.8, 0.2]\n# TODO: sum the transition probabilities\nrow_total = None', testCode: 'assert abs(row_total - 1.0) < 1e-10', hint: 'Add the probabilities in the row.' }
    )
  ]),

  'brownian-motion': course(150, 'Calculus, probability distributions, stochastic processes, and normal random variables.', [
    'State the defining properties of standard Brownian motion.',
    'Derive scaling and quadratic-variation intuition.',
    'Simulate Brownian paths and geometric Brownian motion carefully.'
  ], [
    lesson('brownian-definition', 'Wiener process', 'Definition and independent increments', 50,
      'Understand the defining properties of Brownian motion and how increments behave.', [
        section('Defining properties', [
          'Standard Brownian motion Wₜ starts at zero, has continuous sample paths, independent increments, and normally distributed increments Wₜ−Wₛ ~ N(0,t−s) for 0≤s<t.',
          'The variance of an increment equals the elapsed time. Consequently, the typical magnitude of a short increment scales with the square root of the time step, not linearly with it.',
          'Brownian motion is a mathematical idealization. Observed financial prices have market closures, jumps, discrete ticks, and other features that a continuous Gaussian process omits.'
        ], 'W₀=0;   Wₜ−Wₛ ~ N(0,t−s), independent of 𝓕ₛ'),
        section('Gaussian scaling', [
          'If Δt is a time increment, then ΔW is distributed as √Δt Z where Z is standard normal. This identity is the basis of simple discrete-time simulation.',
          'A tenfold increase in the time interval multiplies the standard deviation by √10, not ten. This scaling is central to continuous-time diffusion models.',
          'The independent-increments condition means non-overlapping increments are independent, not that the Brownian levels Wₛ and Wₜ are independent.'
        ], 'ΔW = √Δt · Z,   Z~N(0,1)'),
        section('Brownian paths', [
          'Brownian paths are continuous but almost surely nowhere differentiable. Their local roughness is why ordinary calculus rules cannot be applied directly to stochastic processes.',
          'A simulated path is one numerical realization on a chosen grid. Refining the grid changes the approximation and can expose discretization effects.',
          'Path plots are illustrative; they do not prove a stochastic process has the defining distributional properties.'
        ], 'Wₜ = Σᵢ₌₁ᵐ √Δt Zᵢ for an equally spaced grid', 'import numpy as np\nrng = np.random.default_rng(12)\nsteps, T = 252, 1.0\ndt = T / steps\nincrements = np.sqrt(dt) * rng.standard_normal(steps)\npath = np.r_[0.0, np.cumsum(increments)]\nprint(path[-1], path.std())')
      ],
      { prompt: 'For standard Brownian motion, the variance of Wₜ−Wₛ is:', choices: ['t+s', 't−s', '(t−s)²', '1'], answer: 1, explanation: 'Brownian increments over an interval of length t−s are normal with variance t−s.' },
      { prompt: 'With Δt=1/252 and Z=2, calculate the increment `dW` using dW=√Δt·Z.', starterCode: 'import math\ndt = 1 / 252\nz = 2.0\n# TODO: Brownian increment\ndW = None', testCode: 'assert abs(dW - 2 * math.sqrt(1/252)) < 1e-10', hint: 'Multiply the standard normal shock by the square root of the time step.' }
    ),
    lesson('quadratic-variation', 'Path properties', 'Quadratic variation and Brownian scaling', 50,
      'See why squared increments accumulate even though individual increments shrink.', [
        section('A surprising limit', [
          'For a partition of [0,T], Brownian increments become small as the mesh shrinks. Yet the sum of squared increments converges in probability to T.',
          'This accumulated squared movement is called quadratic variation. It is a key distinction between ordinary smooth paths and Brownian paths.',
          'The finite-variation intuition from ordinary calculus fails: Brownian motion has infinite total variation on every nontrivial interval almost surely.'
        ], 'Σᵢ (Wₜᵢ₊₁−Wₜᵢ)² → T as mesh → 0'),
        section('Order of infinitesimals', [
          'Stochastic differential notation records the heuristic orders dt and dW. Brownian increments are of order √dt, so (dW)² contributes at order dt.',
          'The mnemonic (dW)²=dt, dt·dW=0, and (dt)²=0 summarizes terms retained in Itô calculus. It is not ordinary algebra on infinitesimal real numbers.',
          'These rules are justified by quadratic variation and limiting arguments, not by assigning a finite value to an infinitesimal.'
        ], '(dW)² ≈ dt'),
        section('Numerical verification', [
          'On an equally spaced grid with m increments over T, the realized quadratic variation is the sum of the squared increments. For standard Brownian motion it tends toward T as the grid is refined, across repeated paths.',
          'One path at a finite number of steps will not equal T exactly. Sampling variability remains, so compare distributions or repeated averages.',
          'Use reproducible random generators and report the grid size and random seed when presenting simulation evidence.'
        ], 'QVₘ = Σᵢ₌₁ᵐ (ΔWᵢ)²', 'import numpy as np\nrng = np.random.default_rng(23)\nT, m = 1.0, 10000\ndt = T / m\ndW = np.sqrt(dt) * rng.standard_normal(m)\nquadratic_variation = np.sum(dW**2)\nprint(quadratic_variation)')
      ],
      { prompt: 'The quadratic variation of standard Brownian motion over [0,T] is:', choices: ['0', 'T', 'T²', 'W_T² always'], answer: 1, explanation: 'The sum of squared Brownian increments converges in probability to the elapsed time T.' },
      { prompt: 'Sum squared increments [0.1, -0.2, 0.1] and store the value as `qv`.', starterCode: 'increments = [0.1, -0.2, 0.1]\n# TODO: sum the squared increments\nqv = None', testCode: 'assert abs(qv - 0.06) < 1e-10', hint: 'Square each increment before summing.' }
    ),
    lesson('gbm-paths', 'Financial diffusion models', 'From Brownian motion to geometric Brownian motion', 50,
      'Translate Brownian shocks into positive asset-price paths and understand model assumptions.', [
        section('Arithmetic Brownian motion', [
          'An arithmetic Brownian motion adds a drift term and scaled Brownian noise: dXₜ=μdt+σdWₜ. It can take negative values, so it may be unsuitable for modeling strictly positive asset prices.',
          'Over a time interval Δt, the exact increment is μΔt+σ√Δt Z. The drift scales linearly with time, while the random standard deviation scales with √Δt.',
          'Units matter: if μ and σ are annualized, Δt must be measured in years.'
        ], 'ΔX = μΔt + σ√Δt Z'),
        section('Geometric Brownian motion', [
          'Geometric Brownian motion models proportional rather than additive changes: dSₜ=μSₜdt+σSₜdWₜ. Its solution is positive when the initial price is positive.',
          'The exact solution contains the correction −½σ²t in log price. This term is not an arbitrary adjustment; it follows from Itô’s lemma.',
          'Under constant parameters, log returns are normally distributed and prices are lognormal. These assumptions are useful but stylized.'
        ], 'Sₜ = S₀ exp[(μ−½σ²)t + σWₜ]'),
        section('Simulation and interpretation', [
          'Simulating log prices with the exact GBM transition avoids some discretization error associated with Euler steps for the log process.',
          'The drift μ is the expected instantaneous proportional growth rate under the physical measure in this specification. It is not automatically the risk-neutral drift used for option valuation.',
          'Use multiple paths to study distributions and uncertainty. A single path is not a forecast of what a specific asset will do.'
        ], 'ln(Sₜ₊Δ/Sₜ) = (μ−½σ²)Δt + σ√Δt Z', 'import numpy as np\nrng = np.random.default_rng(5)\nS0, mu, sigma, T, steps = 100., 0.07, 0.2, 1., 252\ndt = T / steps\nz = rng.standard_normal(steps)\nlog_increments = (mu - 0.5*sigma**2)*dt + sigma*np.sqrt(dt)*z\nprices = S0*np.exp(np.r_[0.0, np.cumsum(log_increments)])\nprint(prices[-1])')
      ],
      { prompt: 'Why is geometric Brownian motion often used instead of arithmetic Brownian motion for stock prices?', choices: ['It guarantees a positive price when S₀>0', 'It has no random component', 'It forces zero volatility', 'It makes returns independent of time units'], answer: 0, explanation: 'The exponential solution remains strictly positive when the initial price is positive.' },
      { prompt: 'For μ=0.08, σ=0.20, Δt=1, and Z=0, calculate the log return increment as `log_return`.', starterCode: 'import math\nmu = 0.08\nsigma = 0.20\ndt = 1.0\nz = 0.0\n# TODO: exact GBM log-return increment\nlog_return = None', testCode: 'assert abs(log_return - 0.06) < 1e-10', hint: 'Use (μ − 0.5σ²)Δt + σ√Δt Z.' }
    )
  ]),

  'stochastic-calculus': course(180, 'Brownian motion, multivariable calculus, probability, and conditional expectation.', [
    'Interpret stochastic differentials and quadratic-variation rules.',
    'Apply Itô’s lemma to one-dimensional diffusion processes.',
    'Connect stochastic integrals, drift adjustments, and finance applications.'
  ], [
    lesson('stochastic-integrals', 'Stochastic integration', 'Stochastic integrals and adapted integrands', 60,
      'Understand the stochastic integral as a limit of adapted weighted Brownian increments.', [
        section('Why ordinary Riemann integration is not enough', [
          'A stochastic integral accumulates an adapted process against Brownian motion. Because Brownian paths have infinite variation, standard pathwise Riemann–Stieltjes intuition does not apply directly.',
          'The Itô construction uses left-endpoint values of the integrand, which ensures the integrand uses only information available before each increment.',
          'The integral is itself a random variable or process. Under square-integrability conditions, it has mean zero when integrated against Brownian motion.'
        ], '∫₀ᵀ Hₜ dWₜ'),
        section('Itô isometry', [
          'The Itô isometry states that the second moment of the stochastic integral equals the expected integral of the squared integrand. This is the stochastic analogue of an L² norm identity.',
          'The isometry is useful for proving convergence of approximations and quantifying the variance of stochastic integrals.',
          'For a deterministic integrand h(t), the integral is normal with mean zero and variance ∫₀ᵀh(t)²dt.'
        ], 'E[(∫₀ᵀ HₜdWₜ)²] = E[∫₀ᵀ Hₜ²dt]'),
        section('Simple adapted integrands', [
          'For a piecewise-constant adapted process, the stochastic integral is approximated by a sum of left-endpoint values multiplied by Brownian increments.',
          'The use of the left endpoint is not cosmetic: using future information can change the integral and lead to a different calculus, such as the Stratonovich convention.',
          'In numerical work, distinguish the mathematical integral convention from the discretization scheme used to approximate it.'
        ], 'Σᵢ Hₜᵢ (Wₜᵢ₊₁−Wₜᵢ)')
      ],
      { prompt: 'The Itô integral uses which convention for simple adapted integrands?', choices: ['Right endpoints using future information', 'Left endpoints using current/past information', 'Midpoints only', 'The maximum value on each interval'], answer: 1, explanation: 'The Itô integral uses predictable/left-endpoint information so the integrand does not look into the future.' },
      { prompt: 'For H=2 over one unit of time, the Itô isometry gives variance 4. Store this value as `integral_variance`.', starterCode: 'H = 2.0\nT = 1.0\n# TODO: integral of H squared over [0,T]\nintegral_variance = None', testCode: 'assert abs(integral_variance - 4.0) < 1e-10', hint: 'For constant H, integrate H² over duration T.' }
    ),
    lesson('ito-lemma', 'Itô formula', 'Itô’s lemma and the second-order correction', 65,
      'Apply the stochastic chain rule and identify the quadratic-variation correction.', [
        section('The stochastic chain rule', [
          'Suppose dXₜ=aₜdt+bₜdWₜ and f(t,x) is sufficiently smooth. Itô’s lemma gives the differential of f(t,Xₜ), including a second-derivative term caused by quadratic variation.',
          'In ordinary calculus, a second-order term may vanish when increments are infinitesimal. Here (dW)² contributes dt, so the curvature term remains at first order in time.',
          'This correction is fundamental in deriving the log-price dynamics of geometric Brownian motion and the Black–Scholes PDE.'
        ], 'df = (fₜ + a fₓ + ½b² fₓₓ)dt + b fₓ dW'),
        section('Deriving the correction', [
          'A second-order Taylor expansion includes fₜdt + fₓdX + ½fₓₓ(dX)². Substituting dX=a dt+b dW and applying the quadratic-variation rules yields (dX)²≈b²dt.',
          'Terms dt² and dt·dW vanish at the relevant order, while (dW)² contributes dt. This produces the one-half b²fₓₓ correction.',
          'This is a local differential identity under stated smoothness and integrability conditions, not an exact finite-step formula.'
        ], '(dX)² ≈ b²(dW)² = b²dt'),
        section('Example: logarithm of GBM', [
          'For dSₜ=μSₜdt+σSₜdWₜ, choose f(S)=ln S. Then fₛ=1/S and fₛₛ=−1/S².',
          'Substitution gives d ln Sₜ=(μ−½σ²)dt+σdWₜ. The negative half-variance term explains the log drift correction.',
          'The expected price growth and expected log-price growth therefore differ. Confusing these quantities is a common modeling error.'
        ], 'd ln Sₜ = (μ−½σ²)dt + σdWₜ')
      ],
      { prompt: 'In Itô’s lemma for dX=a dt+b dW, what coefficient multiplies fₓₓ dt?', choices: ['b', 'b²', '½b²', 'a²'], answer: 2, explanation: 'The second-order contribution is one-half b squared times the second derivative.' },
      { prompt: 'For μ=0.08 and σ=0.20, calculate the log drift μ−σ²/2 as `log_drift`.', starterCode: 'mu = 0.08\nsigma = 0.20\n# TODO: Itô correction to log drift\nlog_drift = None', testCode: 'assert abs(log_drift - 0.06) < 1e-10', hint: 'Subtract half the variance, not half the volatility.' }
    ),
    lesson('ito-applications', 'Finance applications', 'Itô processes, transformations, and model checks', 55,
      'Use Itô’s lemma for transformations and verify the assumptions behind common models.', [
        section('General Itô process', [
          'An Itô process has a drift component integrated over time and a diffusion component integrated against Brownian motion. Its coefficients may depend on time, state, and information.',
          'Transformations such as logarithms, exponentials, and powers can simplify a process or generate a model for a traded quantity.',
          'A transformation is only valid over its domain. For example, ln(X) requires X>0.'
        ], 'dXₜ = a(t,Xₜ)dt + b(t,Xₜ)dWₜ'),
        section('Product and quotient intuition', [
          'Stochastic product rules include a cross-variation term. For two Itô processes, d(XY)=X dY+Y dX+dX dY.',
          'The extra cross term is the source of many differences from ordinary calculus. For correlated diffusions, dX dY includes the product of diffusion coefficients and the instantaneous correlation.',
          'These rules matter in deriving portfolio dynamics, discounted asset prices, and hedging-error equations.'
        ], 'd(XY)=X dY+Y dX+dX dY'),
        section('Assumptions and limitations', [
          'A stochastic differential equation specifies a model, not merely a numerical algorithm. The probability measure, filtration, coefficient regularity, and solution concept matter.',
          'Constant-volatility Brownian models omit jumps, stochastic volatility, liquidity, and parameter uncertainty. More complex models introduce additional estimation and numerical challenges.',
          'Always state whether drift parameters are physical or risk-neutral and whether time is measured in calendar years, business days, or another convention.'
        ], 'Model specification = dynamics + measure + information + parameter assumptions')
      ],
      { prompt: 'For Itô processes X and Y, the product rule includes:', choices: ['No cross term', 'dX dY', 'Only X/Y', 'A deterministic dt² term'], answer: 1, explanation: 'The Itô product rule adds the quadratic covariation term dX dY.' },
      { prompt: 'If diffusion coefficients are σX=0.2 and σY=0.3 with correlation ρ=0.5, calculate the instantaneous cross-variation rate as `cross_rate`.', starterCode: 'sigma_x = 0.2\nsigma_y = 0.3\nrho = 0.5\n# TODO: sigma_x * sigma_y * rho\ncross_rate = None', testCode: 'assert abs(cross_rate - 0.03) < 1e-10', hint: 'For correlated Brownian drivers, the rate is σX σY ρ.' }
    )
  ]),

  'black-scholes': course(165, 'Probability distributions, Brownian motion, stochastic calculus, and basic options.', [
    'Derive the Black–Scholes PDE from a delta-hedged portfolio.',
    'Implement the European option formula and interpret its inputs and Greeks.',
    'Explain risk-neutral valuation assumptions and model limitations.'
  ], [
    lesson('bs-setup-pde', 'Model and derivation', 'Assumptions and the Black–Scholes PDE', 60,
      'Understand the diffusion assumption and no-arbitrage derivation behind the pricing equation.', [
        section('Model assumptions', [
          'The classical Black–Scholes model assumes a frictionless market, continuous trading, no arbitrage, a constant risk-free rate, constant volatility, and an underlying following geometric Brownian motion.',
          'The original framework also assumes the ability to borrow and lend at the risk-free rate and to trade fractional units. Real markets have transaction costs, discrete hedging, jumps, and funding frictions.',
          'Model outputs are conditional on assumptions. A closed-form formula is not evidence that the underlying asset actually follows the assumed process.'
        ], 'dSₜ = μSₜdt + σSₜdWₜ under the physical measure'),
        section('Delta hedging argument', [
          'Let V(S,t) be an option value. A portfolio long one option and short Δ shares has local diffusion exposure proportional to Vₛ−Δ. Choosing Δ=Vₛ removes the Brownian shock in the local model.',
          'Under continuous trading and no arbitrage, the locally riskless portfolio must earn the risk-free rate. Substitution using Itô’s lemma produces a partial differential equation.',
          'This argument is a theoretical replication result. Discrete rebalancing and uncertain volatility create hedging error in practice.'
        ], 'Vₜ + ½σ²S²Vₛₛ + rSVₛ − rV = 0'),
        section('Boundary conditions', [
          'A European call pays max(S_T−K,0) at maturity. The terminal condition is V(S,T)=max(S−K,0). A European put has terminal payoff max(K−S,0).',
          'Boundary conditions describe behavior as the underlying approaches zero or becomes very large. The PDE alone is not enough: it must be paired with payoff and boundary information.',
          'The European exercise restriction matters. American options can be exercised before maturity and generally require a free-boundary or numerical early-exercise treatment.'
        ], 'C(S,T)=(S−K)⁺;   P(S,T)=(K−S)⁺')
      ],
      { prompt: 'Which quantity is removed locally by choosing a delta hedge Δ=Vₛ?', choices: ['The option time value', 'The Brownian diffusion exposure', 'The risk-free rate', 'The strike price'], answer: 1, explanation: 'Matching the hedge ratio to delta removes the local Brownian shock in the idealized continuous-time model.' },
      { prompt: 'For a call with S=105 and K=100, compute the maturity payoff `call_payoff`.', starterCode: 'S = 105.0\nK = 100.0\n# TODO: European call payoff\ncall_payoff = None', testCode: 'assert abs(call_payoff - 5.0) < 1e-10', hint: 'A call payoff is the positive part of S minus K.' }
    ),
    lesson('bs-formula-greeks', 'Closed-form pricing', 'The formula, put–call parity, and Greeks', 60,
      'Compute European option values and interpret the main sensitivity measures.', [
        section('Closed-form European call', [
          'Under the classical assumptions, the European call price is S₀N(d₁)−Ke⁻ʳᵀN(d₂). The terms weight the current asset and discounted strike by normal probabilities under the pricing derivation.',
          'd₁ and d₂ combine moneyness, rate, volatility, and time. All inputs must use consistent annualization and compounding conventions.',
          'The formula is for European exercise and a non-dividend-paying underlying in its basic form. Dividends, currencies, and other carry inputs require adjusted formulas.'
        ], 'd₁=[ln(S₀/K)+(r+σ²/2)T]/(σ√T);   d₂=d₁−σ√T\nC=S₀N(d₁)−Ke⁻ʳᵀN(d₂)'),
        section('Put–call parity', [
          'For European call and put options with the same strike and expiry on a non-dividend-paying underlying, put–call parity follows from comparing two portfolios with identical terminal payoffs.',
          'The relation provides a consistency check and can reveal relative mispricing after accounting for financing, dividends, and market frictions.',
          'Parity is an equality under idealized assumptions; observed deviations may reflect bid–ask spreads, funding, borrow constraints, or contract details.'
        ], 'C − P = S₀ − Ke⁻ʳᵀ'),
        section('Greeks as local sensitivities', [
          'Delta measures sensitivity to the underlying, gamma measures curvature in the underlying, vega measures sensitivity to volatility, theta measures time decay under a convention, and rho measures sensitivity to rates.',
          'Greeks are local and depend on the model and current state. A delta hedge can become inaccurate after a large market move because gamma and other nonlinear effects matter.',
          'Vega is often quoted per one volatility percentage point, but software conventions vary. Always check units before interpreting a risk report.'
        ], 'Δ = ∂V/∂S;   Γ = ∂²V/∂S²;   Vega = ∂V/∂σ')
      ],
      { prompt: 'Put–call parity for a non-dividend-paying underlying is:', choices: ['C+P=S₀+K', 'C−P=S₀−Ke⁻ʳᵀ', 'C−P=Ke⁻ʳᵀ', 'C=P always'], answer: 1, explanation: 'European put–call parity is C−P=S₀−Ke^(−rT) under the stated assumptions.' },
      { prompt: 'Given S₀=100, K=100, r=0, and T=1, calculate the discounted strike as `discounted_strike`.', starterCode: 'K = 100.0\nr = 0.0\nT = 1.0\n# TODO: K * exp(-r*T)\nimport math\ndiscounted_strike = None', testCode: 'assert abs(discounted_strike - 100.0) < 1e-10', hint: 'Use continuous discounting: K multiplied by exp(−rT).' }
    ),
    lesson('bs-risk-neutral-limits', 'Valuation and limitations', 'Risk-neutral valuation and model risk', 45,
      'Separate physical forecasts from pricing probabilities and understand practical model risk.', [
        section('Risk-neutral valuation', [
          'Under an equivalent martingale measure Q and suitable no-arbitrage assumptions, a derivative price equals the discounted expected payoff under Q when the relevant market is complete or a pricing measure is otherwise selected.',
          'The risk-neutral measure is not necessarily a real-world probability forecast. Its drift is adjusted so discounted traded asset prices satisfy the martingale condition.',
          'The expected return μ under the physical measure is therefore not the drift input in the basic risk-neutral option-pricing formula.'
        ], 'V₀ = e⁻ʳᵀ Eᵠ[H(S_T)]'),
        section('Implied volatility and surface', [
          'Implied volatility is the volatility input that makes a chosen pricing model reproduce an observed option price. It is a model-dependent quote, not a direct observation of future realized volatility.',
          'Across strikes and maturities, implied volatilities commonly form a smile or skew and a term structure. This pattern signals that constant-volatility lognormal dynamics are incomplete as a market description.',
          'Calibration fits model parameters to market prices. A good calibration fit does not guarantee accurate hedging or behavior outside the calibration set.'
        ], 'Model price(σ_impl) = observed option price'),
        section('Practical limitations', [
          'Discrete hedging creates residual risk; transaction costs and liquidity make continuous rebalancing impossible. Jumps and stochastic volatility can create risks absent from the base model.',
          'Parameter risk matters: small changes in volatility, rates, dividends, or surface interpolation can change valuations and hedge ratios.',
          'Use stress scenarios, independent valuation checks, model validation, and explicit uncertainty analysis rather than treating one formula as ground truth.'
        ], 'Price risk = market risk + model risk + implementation risk')
      ],
      { prompt: 'Implied volatility is best described as:', choices: ['A guaranteed forecast of realized volatility', 'The volatility input that matches a model price to an observed option price', 'The same as historical volatility', 'A risk-free rate'], answer: 1, explanation: 'Implied volatility is backed out from an option price using a specified pricing model.' },
      { prompt: 'If an option model price is 8.50 and the market price is 9.00, calculate the absolute pricing error as `pricing_error`.', starterCode: 'model_price = 8.50\nmarket_price = 9.00\n# TODO: absolute price difference\npricing_error = None', testCode: 'assert abs(pricing_error - 0.5) < 1e-10', hint: 'Take the absolute difference between market and model prices.' }
    )
  ]),

  'monte-carlo-finance': course(150, 'Probability, random variables, expected values, and basic Python or numerical computing.', [
    'Estimate expectations and option values by simulation.',
    'Quantify Monte Carlo sampling error and convergence.',
    'Apply variance reduction and design reproducible simulations.'
  ], [
    lesson('mc-estimator', 'Simulation fundamentals', 'Monte Carlo estimators and standard errors', 50,
      'Use random samples to estimate expectations and quantify simulation uncertainty.', [
        section('Expectation as an integral', [
          'Many financial quantities can be expressed as an expected payoff under a specified probability measure. When an integral is difficult to evaluate analytically, simulation approximates it with sample averages.',
          'For iid draws Xᵢ from the target distribution, the sample average of g(Xᵢ) estimates E[g(X)]. The law of large numbers gives convergence under integrability conditions.',
          'In derivative pricing, the probability measure must be correct. Simulating under the physical measure when the payoff requires risk-neutral valuation gives the wrong target expectation.'
        ], 'θ = E[g(X)] ≈ θ̂ₙ = (1/n)Σᵢg(Xᵢ)'),
        section('Standard error and confidence interval', [
          'The Monte Carlo standard error is the sample standard deviation of simulated payoffs divided by √n. It measures simulation sampling noise, not model or parameter uncertainty.',
          'A normal confidence interval is an approximation that can be poor for small samples or highly skewed/heavy-tailed payoffs. Batch means or variance estimates may need care for dependent simulations.',
          'The standard error decreases at rate 1/√n. Reducing it by a factor of two requires roughly four times as many independent simulations.'
        ], 'SE(θ̂ₙ) = s_g / √n'),
        section('Worked option-pricing representation', [
          'For a European call under a risk-neutral model, the time-zero value is discounted expected payoff. Simulate terminal prices under Q, compute max(S_T−K,0), and average.',
          'The estimator is unbiased for the modeled price when the payoff draws are correctly generated and the assumptions hold. The finite-sample result remains noisy.',
          'Report the seed, number of paths, time discretization, model parameters, estimator, and standard error so another analyst can reproduce the calculation.'
        ], 'C₀ ≈ e⁻ʳᵀ (1/n)Σᵢ max(Sᵀ⁽ⁱ⁾−K,0)', 'import numpy as np\nrng = np.random.default_rng(10)\nZ = rng.standard_normal(100_000)\nS0, r, sigma, T, K = 100., 0.03, 0.2, 1., 100.\nST = S0*np.exp((r-0.5*sigma**2)*T + sigma*np.sqrt(T)*Z)\npayoffs = np.maximum(ST-K, 0)\nprice = np.exp(-r*T)*payoffs.mean()\nse = np.exp(-r*T)*payoffs.std(ddof=1)/np.sqrt(len(payoffs))\nprint(price, se)')
      ],
      { prompt: 'If payoff standard deviation is 2 and n=400 iid paths, what is its Monte Carlo standard error?', choices: ['0.01', '0.10', '0.20', '4.00'], answer: 1, explanation: 'SE = 2/√400 = 2/20 = 0.10.' },
      { prompt: 'For sample standard deviation 2 and 400 independent paths, calculate `mc_se`.', starterCode: 'import numpy as np\nsample_std = 2.0\nn = 400\n# TODO: Monte Carlo standard error\nmc_se = None', testCode: 'assert abs(mc_se - 0.1) < 1e-10', hint: 'Divide the sample standard deviation by the square root of path count.' }
    ),
    lesson('variance-reduction', 'Variance reduction', 'Antithetic variates and control variates', 50,
      'Reduce estimator variance without changing the target expectation.', [
        section('Antithetic variates', [
          'Antithetic variates pair a random draw Z with its opposite −Z. For monotone payoffs driven by a normal shock, the paired outputs can be negatively correlated and reduce variance.',
          'The estimator averages the pair and treats each pair as one independent unit when calculating standard errors. Counting both dependent values as independent understates uncertainty.',
          'Variance reduction is not guaranteed for every payoff or transformation. Measure the variance empirically and compare against a baseline using the same computational budget.'
        ], 'Y_pair = [g(Z)+g(−Z)]/2'),
        section('Control variates', [
          'A control variate uses a correlated random variable with a known expectation. Subtract a scaled centered control from the target payoff to reduce variance.',
          'The optimal coefficient under a variance criterion is Cov(Y,C)/Var(C). In practice, estimating the coefficient from the same data can introduce small-sample considerations; independent pilot estimation is one option.',
          'The known expectation must be correct under the simulation measure. A mismatched control expectation can bias the estimator.'
        ], 'Y_cv = Y − b(C−E[C]);   b* = Cov(Y,C)/Var(C)'),
        section('Common random numbers', [
          'When comparing two model parameter settings, using the same random draws can reduce the variance of the difference in estimates if outputs move together.',
          'This is useful in sensitivity analysis and model comparison. The variance reduction depends on covariance between the paired outputs.',
          'Variance reduction improves computational efficiency but does not fix a wrong model, bad calibration, or an incorrect measure.'
        ], 'Var(A−B)=Var(A)+Var(B)−2Cov(A,B)')
      ],
      { prompt: 'A control variate is useful when it is:', choices: ['Uncorrelated with the target and has unknown mean', 'Correlated with the target and has a known expectation', 'Always larger than the target', 'A replacement for model validation'], answer: 1, explanation: 'A useful control has known expectation and substantial correlation with the target payoff.' },
      { prompt: 'For Cov(Y,C)=6 and Var(C)=4, calculate the optimal coefficient `beta`.', starterCode: 'cov_yc = 6.0\nvar_c = 4.0\n# TODO: optimal control-variate coefficient\nbeta = None', testCode: 'assert abs(beta - 1.5) < 1e-10', hint: 'The variance-minimizing coefficient is covariance divided by control variance.' }
    ),
    lesson('mc-convergence-diagnostics', 'Convergence and implementation', 'Convergence, confidence intervals, and simulation checks', 50,
      'Diagnose simulation error and avoid implementation mistakes.', [
        section('Convergence rate', [
          'For standard Monte Carlo, root mean square error typically decreases at order n⁻¹ᐟ². This rate is independent of the dimension in a broad sense, one reason Monte Carlo can be attractive for high-dimensional integrals.',
          'Quasi-Monte Carlo methods use low-discrepancy sequences and can improve performance for sufficiently regular integrands, but error assessment differs from iid sampling.',
          'More paths do not solve discretization bias. A simulation may have tiny sampling error around a biased discretized model.'
        ], 'Monte Carlo error scale ∝ 1/√n'),
        section('Bias, variance, and discretization', [
          'Total numerical error can include sampling error, time-discretization bias, approximation error, and implementation bugs. Report them separately where possible.',
          'For diffusion models with exact transitions, use exact sampling when available. For path-dependent derivatives, a time grid is often needed and convergence should be checked as the grid is refined.',
          'A confidence interval based only on path sampling does not incorporate discretization bias unless the design explicitly accounts for it.'
        ], 'MSE = Variance + Bias²'),
        section('Reproducibility and validation', [
          'Set random seeds for reproducible experiments, but do not confuse reproducibility with statistical validity. A single seed can produce an unusually favorable or unfavorable result.',
          'Validate a Monte Carlo price against a closed-form or benchmark case where available. Test limiting cases, dimensions, payoff logic, and discounting.',
          'Record runtime and convergence metrics. Use independent replications or batch estimates to understand variability.'
        ], 'Replicate estimates: θ̂₁,…,θ̂ᴮ', 'import numpy as np\nreplicates = np.array([1.02, 0.98, 1.01, 1.00, 0.99])\nprint("Mean:", replicates.mean())\nprint("Across-run SE:", replicates.std(ddof=1)/np.sqrt(len(replicates)))')
      ],
      { prompt: 'If the number of independent paths increases from n to 4n, the Monte Carlo standard error approximately:', choices: ['Doubles', 'Halves', 'Quadruples', 'Stays unchanged'], answer: 1, explanation: 'SE scales as 1/√n, so multiplying n by four divides the standard error by two.' },
      { prompt: 'If path count grows from 10,000 to 40,000, compute the new-to-old standard-error ratio `se_ratio`.', starterCode: 'import math\nold_n = 10000\nnew_n = 40000\n# TODO: sqrt(old_n / new_n)\nse_ratio = None', testCode: 'assert abs(se_ratio - 0.5) < 1e-10', hint: 'The ratio is the square root of old path count divided by new path count.' }
    )
  ]),

  'value-at-risk': course(150, 'Probability distributions, quantiles, portfolio returns, and basic statistics.', [
    'Define loss-based VaR and make confidence and horizon conventions explicit.',
    'Estimate VaR using historical, parametric, and simulation methods.',
    'Evaluate tail risk using Expected Shortfall and backtesting.'
  ], [
    lesson('var-definition', 'Risk measure foundations', 'Value at Risk as a loss quantile', 45,
      'Define VaR carefully and distinguish it from expected loss and maximum loss.', [
        section('Define the loss variable first', [
          'Let L denote portfolio loss over a stated horizon, with positive values representing losses. VaR at confidence level α is a quantile of the loss distribution under a specified model and data convention.',
          'At 99% confidence, a one-day VaR threshold is exceeded on approximately 1% of outcomes under the model when the distribution is continuous and correctly specified.',
          'A return-based implementation must map returns to losses consistently. Sign mistakes are common: the upper loss quantile corresponds to a lower return quantile.'
        ], 'VaRα(L)=inf{ℓ : P(L≤ℓ)≥α}'),
        section('Quantile conventions', [
          'Quantiles may be defined using left-continuous or generalized inverse conventions, especially for discrete or empirical distributions. This matters when the sample contains ties or probability mass.',
          'Historical VaR is often calculated with a specified interpolation convention. Software packages can produce slightly different estimates for small samples depending on quantile definitions.',
          'State whether the measure is gross or net of costs, which positions and risk factors are included, and whether diversification and liquidity effects are modeled.'
        ], 'qα = F_L⁻¹(α) under a chosen quantile convention'),
        section('Interpretation and limitations', [
          'VaR is not the maximum possible loss and does not describe the average loss after the threshold is crossed. It can also fail subadditivity in some distributions, making it an imperfect standalone portfolio risk measure.',
          'A risk report should state confidence level, holding period, currency, portfolio scope, methodology, and material assumptions.',
          'Use stress testing and Expected Shortfall alongside VaR to understand tail severity and nonlinear behavior.'
        ], 'VaR describes a threshold, not the full tail')
      ],
      { prompt: 'A 99% VaR of $5 million means, under the specified model and horizon:', choices: ['The loss cannot exceed $5m', 'Average loss is $5m', 'Loss exceeds $5m with about 1% probability', 'There is 99% probability of losing exactly $5m'], answer: 2, explanation: 'VaR is a quantile threshold. It does not cap losses or measure the conditional severity of exceedances.' },
      { prompt: 'For a loss sample [1, 2, 3, 4, 10], use the maximum as a simple empirical upper-tail threshold and store it as `tail_threshold`.', starterCode: 'losses = [1, 2, 3, 4, 10]\n# TODO: maximum observed loss\ntail_threshold = None', testCode: 'assert abs(tail_threshold - 10.0) < 1e-10', hint: 'This exercise uses the maximum observation only as a simple threshold proxy, not as a general VaR estimator.' }
    ),
    lesson('var-methods', 'Estimation methods', 'Historical, parametric, and Monte Carlo VaR', 55,
      'Compare methods and identify the assumptions behind each estimator.', [
        section('Historical simulation', [
          'Historical simulation revalues the current portfolio under historical risk-factor changes and takes a chosen empirical loss quantile. It avoids imposing a single parametric return distribution.',
          'Its limitations include dependence on the lookback window, limited extreme observations, changing positions, and the assumption that historical shocks are informative for current exposures.',
          'A simple historical quantile of portfolio returns is only appropriate when the return series represents the portfolio and horizon being analyzed.'
        ], 'VaRα,hist = empirical α-quantile of historical losses'),
        section('Parametric VaR', [
          'Under a normal loss approximation L~N(μL,σL²), VaRα=μL+zα σL. For a return variable, signs and portfolio-value scaling must be handled consistently.',
          'Normal VaR is transparent and computationally convenient, but tail behavior, skewness, fat tails, and nonlinear options can invalidate the approximation.',
          'Covariance-based portfolio VaR inherits the estimation error and stability issues of expected returns and covariance matrices.'
        ], 'VaRα = μL + zα σL for normal L'),
        section('Monte Carlo VaR', [
          'Monte Carlo VaR simulates risk factors or portfolio outcomes from a specified model, revalues positions, constructs losses, and estimates the quantile.',
          'Simulation can accommodate nonlinear payoffs and high-dimensional factors, but model calibration, dependence, discretization, and tail sampling are major challenges.',
          'A large number of paths reduces Monte Carlo sampling noise but does not remove model misspecification or parameter uncertainty.'
        ], 'VaRα,MC = empirical α-quantile of simulated losses', 'import numpy as np\nrng = np.random.default_rng(42)\nlosses = rng.normal(loc=0.0, scale=1.0, size=100_000)\nvar_99 = np.quantile(losses, 0.99)\nprint(var_99)')
      ],
      { prompt: 'Which VaR method applies historical risk-factor changes and revalues the current portfolio?', choices: ['Historical simulation', 'Normal parametric only', 'Duration-only approximation', 'Bayesian prior only'], answer: 0, explanation: 'Historical simulation uses historical market moves as scenarios and revalues the portfolio under each one.' },
      { prompt: 'Compute the 90th percentile of losses [1,2,3,4,10] with NumPy and store it as `var_90`.', starterCode: 'import numpy as np\nlosses = np.array([1., 2., 3., 4., 10.])\n# TODO: empirical 90th percentile\nvar_90 = None', testCode: 'assert abs(var_90 - 7.6) < 1e-9', hint: 'Use `np.quantile(losses, 0.90)`.' }
    ),
    lesson('expected-shortfall-backtesting', 'Tail validation', 'Expected Shortfall and VaR backtesting', 50,
      'Measure tail severity and compare VaR forecasts with realized outcomes.', [
        section('Expected Shortfall', [
          'Expected Shortfall summarizes the average loss in the tail beyond the VaR threshold. For continuous loss distributions it is often expressed as the conditional expectation given that loss is at least VaR.',
          'For distributions with atoms, definitions must handle probability mass at the VaR quantile carefully. A general quantile-integral representation avoids ambiguity.',
          'ES is more sensitive to the magnitude of extreme losses than VaR, but it is statistically difficult to estimate because tail observations are scarce.'
        ], 'ESα = (1/(1−α)) ∫α¹ VaRᵤ(L)du'),
        section('Backtesting VaR', [
          'A VaR exception occurs when realized loss exceeds the forecast VaR. Under a correct α-confidence model, the unconditional exception probability should be approximately 1−α.',
          'Exception frequency alone is not sufficient. Exceptions may cluster, indicating dependence or volatility dynamics not captured by the model.',
          'Formal tests such as unconditional coverage and independence tests require assumptions and adequate samples. A short backtest has low power to distinguish models.'
        ], 'Hitₜ = 1{Lₜ > VaRₜ};   E[Hitₜ] ≈ 1−α'),
        section('Governance and use', [
          'Risk measurement is a model governance process: define scope, data lineage, validation, overrides, limits, escalation, and independent review.',
          'A model should be challenged with stress scenarios that may be absent from the historical sample. Reverse stress tests ask what conditions could cause a specified severe outcome.',
          'No tail measure replaces judgment about liquidity, concentration, wrong-way risk, or model uncertainty.'
        ], 'Risk view = quantile + tail severity + scenarios + governance')
      ],
      { prompt: 'If 5 exceptions occur over 250 days, what is the observed exception rate?', choices: ['0.2%', '1%', '2%', '5%'], answer: 2, explanation: '5/250 = 0.02 = 2%.' },
      { prompt: 'Calculate the exception rate from 5 exceptions over 250 observations as `exception_rate`.', starterCode: 'exceptions = 5\nobservations = 250\n# TODO: exceptions divided by observations\nexception_rate = None', testCode: 'assert abs(exception_rate - 0.02) < 1e-10', hint: 'Divide the number of exceptions by the number of observations.' }
    )
  ]),

  'financial-risk-management': course(150, 'Financial markets, descriptive statistics, probability distributions, and VaR basics.', [
    'Map market, credit, liquidity, and operational risk exposures.',
    'Use scenario analysis, stress testing, and sensitivity measures appropriately.',
    'Explain model governance, aggregation, limits, and risk reporting.'
  ], [
    lesson('risk-taxonomy', 'Risk framework', 'Risk taxonomy and measurement architecture', 50,
      'Organize financial risks and identify what a measure does and does not capture.', [
        section('Risk categories', [
          'Market risk arises from movements in traded risk factors such as equity prices, interest rates, FX rates, credit spreads, and commodities. Credit risk concerns counterparty or issuer failure to meet obligations.',
          'Liquidity risk includes funding liquidity and market liquidity. Operational risk arises from failed processes, people, systems, or external events. These categories interact rather than appearing in isolation.',
          'A risk taxonomy helps ownership and reporting, but a rigid classification can hide cross-risk channels such as margin calls during market stress.'
        ], 'Total exposure is not generally the simple sum of standalone category measures'),
        section('Risk drivers and sensitivities', [
          'A risk driver is an underlying variable that affects value or loss. Sensitivities quantify local value changes for specified driver moves, while scenario analysis evaluates joint changes across drivers.',
          'For a nonlinear position, delta-only approximations may be inadequate. Gamma, vega, basis, and full repricing can be important for options and structured products.',
          'A sensitivity is not a probability. To translate exposure into risk, combine position response with a distribution or scenario model for the risk factors.'
        ], 'ΔV ≈ ∇VᵀΔx + ½ΔxᵀHΔx'),
        section('Risk appetite and limits', [
          'Risk appetite states the types and amounts of risk an organization is willing to take in pursuit of objectives. Limits translate appetite into operational constraints and escalation rules.',
          'Limits may be based on notional, sensitivities, VaR, Expected Shortfall, stress loss, concentration, liquidity, or counterparty exposure.',
          'A limit system requires clear ownership, monitoring frequency, escalation, exception approval, and independent oversight. A limit breach is a governance event, not merely a number.'
        ], 'Risk governance = appetite + limits + monitoring + escalation')
      ],
      { prompt: 'Which statement best distinguishes sensitivity from risk?', choices: ['Sensitivity includes probability automatically', 'Sensitivity measures local response; risk also requires uncertainty about driver moves', 'They are synonyms', 'Sensitivity is always a tail measure'], answer: 1, explanation: 'Sensitivity quantifies value response to a specified move. Risk also depends on the likelihood and joint behavior of risk factors and the horizon.' },
      { prompt: 'A portfolio value changes by 2 units for a 1-unit risk-factor move. Calculate the linear sensitivity as `sensitivity`.', starterCode: 'delta_value = 2.0\ndelta_factor = 1.0\n# TODO: change in value per unit factor change\nsensitivity = None', testCode: 'assert abs(sensitivity - 2.0) < 1e-10', hint: 'Sensitivity is the ratio of value change to factor change for this finite-move illustration.' }
    ),
    lesson('stress-scenarios', 'Scenario analysis', 'Stress testing and scenario analysis', 50,
      'Design coherent scenarios and understand the distinction between stress and forecast.', [
        section('Historical and hypothetical scenarios', [
          'Historical scenarios replay a past market episode using specified risk-factor changes. Hypothetical scenarios define plausible joint shocks even if they have not occurred in the observed dataset.',
          'Scenarios should be coherent: interest rates, spreads, equities, FX, volatility, and liquidity may interact. Independently shocking each variable to its worst historical value can create an implausible combination.',
          'A stress scenario is not a probability forecast. It asks how the portfolio might behave under a severe but relevant state.'
        ], 'Scenario P&L = V(x₀+Δx_s) − V(x₀)'),
        section('Sensitivity and full revaluation', [
          'Linear sensitivity approximations are fast but can understate nonlinear losses. A second-order approximation includes curvature; full repricing applies the valuation model to shocked risk factors.',
          'For derivatives, stress testing should consider volatility surface moves, correlation changes, basis moves, and liquidity effects—not only underlying spot shocks.',
          'For a portfolio with dynamic positions, scenario analysis must specify whether holdings are frozen or rebalanced under the scenario.'
        ], 'ΔV ≈ Δᵀx + ½ΔxᵀHΔx'),
        section('Reverse stress testing', [
          'Reverse stress testing begins with a severe outcome—such as a capital threshold breach or liquidity shortfall—and identifies combinations of conditions that could produce it.',
          'It can expose hidden concentrations and nonlinear dependencies that conventional historical scenarios miss.',
          'Results should feed into contingency plans, limits, liquidity buffers, and management actions; a scenario without an owner or response is only an exercise.'
        ], 'Find x such that Loss(x) ≥ critical threshold')
      ],
      { prompt: 'A hypothetical stress scenario is primarily intended to:', choices: ['Predict the most likely next day', 'Evaluate portfolio behavior under a severe specified condition', 'Replace all model validation', 'Guarantee a maximum loss'], answer: 1, explanation: 'Stress testing evaluates resilience under severe conditions and is not necessarily a probability forecast.' },
      { prompt: 'A position loses 12 under a specified stress scenario. Store the positive loss magnitude in `stress_loss`.', starterCode: 'base_value = 100.0\nstressed_value = 88.0\n# TODO: loss = base value - stressed value\nstress_loss = None', testCode: 'assert abs(stress_loss - 12.0) < 1e-10', hint: 'Loss is base value minus stressed value when a positive number represents a loss.' }
    ),
    lesson('aggregation-model-risk', 'Aggregation and governance', 'Risk aggregation, model risk, and reporting', 50,
      'Understand why portfolio risk is not simply the sum of standalone risks.', [
        section('Aggregation and dependence', [
          'Risk aggregation depends on dependence among positions and risk factors. Summing standalone VaRs generally ignores diversification and may not equal portfolio VaR.',
          'Covariance aggregation is appropriate for variance under its assumptions, but tail dependence and nonlinear payoffs can make covariance insufficient for extreme losses.',
          'Correlation can rise in crises, and historical dependence estimates can be unstable. Stress correlation and tail dependence explicitly where material.'
        ], 'Var(ΣᵢXᵢ)=ΣᵢVar(Xᵢ)+2Σᵢ<ⱼCov(Xᵢ,Xⱼ)'),
        section('Model risk and validation', [
          'Model risk arises from incorrect model specification, implementation defects, inappropriate data, parameter uncertainty, and misuse. It can affect valuation, risk, capital, and business decisions.',
          'Validation examines conceptual soundness, data, implementation, outcomes, limitations, and ongoing monitoring. Independent challenge and reproducibility are important controls.',
          'A model can be implemented correctly and still be unsuitable for its intended use. Fit statistics alone do not establish validity.'
        ], 'Model risk = specification + data + implementation + use'),
        section('Effective risk reporting', [
          'A useful report states portfolio scope, valuation time, horizon, confidence level, currency, methodology, major assumptions, concentrations, and exceptions.',
          'Reports should pair quantitative metrics with drivers, scenario results, and limitations. A single aggregate number can hide offsets, basis risk, or a concentrated exposure.',
          'The purpose is decision support: identify who needs to act, by when, and under what escalation rule.'
        ], 'A risk metric without context is not a complete risk decision')
      ],
      { prompt: 'Why is portfolio VaR generally not the sum of standalone VaRs?', choices: ['Because VaR is always negative', 'Because dependence and diversification affect the portfolio loss distribution', 'Because portfolio positions cannot be valued', 'Because every asset has identical volatility'], answer: 1, explanation: 'The portfolio distribution depends on joint outcomes, including dependence and diversification.' },
      { prompt: 'Two independent positions each have variance 4. Calculate the variance of their sum as `portfolio_variance`.', starterCode: 'var1 = 4.0\nvar2 = 4.0\ncov12 = 0.0\n# TODO: variance sum = var1 + var2 + 2*covariance\nportfolio_variance = None', testCode: 'assert abs(portfolio_variance - 8.0) < 1e-10', hint: 'Add both variances and twice the covariance.' }
    )
  ])
};

export const phase5CourseIds = Object.keys(phase5Courses);
