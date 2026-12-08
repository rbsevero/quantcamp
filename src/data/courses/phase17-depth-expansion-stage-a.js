// Phase 17 · Stage A: second-lesson sequence for four mathematical and statistical core courses.
const content = 
[
  {
    "courseId": "multivariable-calculus",
    "lessonId": "multivariable-optimization-and-sensitivity",
    "title": "Multivariable Optimization and Sensitivity in Finance",
    "summary": "Develop gradients, Hessians, constrained optimization, and second-order sensitivity tools for portfolio choice, calibration, and risk analysis.",
    "objectives": [
      "Compute and interpret gradients and Hessians of multivariable functions.",
      "Classify stationary points using curvature and second-order conditions.",
      "Solve equality-constrained optimization problems with Lagrange multipliers.",
      "Use derivatives to analyze portfolio and model sensitivities."
    ],
    "terms": [
      "gradient",
      "Hessian",
      "stationary point",
      "positive definite",
      "Lagrange multiplier",
      "constraint qualification",
      "implicit function",
      "Taylor approximation"
    ],
    "sections": [
      [
        "From partial derivatives to gradients",
        "A multivariable objective depends on several inputs simultaneously. In finance, portfolio variance depends on weights, an option value depends on several market inputs, and a calibration loss depends on model parameters. Partial derivatives isolate one input while holding the others fixed.",
        "Collecting first partial derivatives produces the gradient, a vector that points in the direction of steepest local increase under the usual Euclidean geometry. The gradient is therefore central to optimization algorithms and to interpreting marginal effects in models with many inputs.",
        "For a scalar function f(x), the differential approximation is df ≈ ∇f(x)ᵀdx. This expression is local: it estimates the effect of a sufficiently small change and becomes less reliable for large shocks or near nonsmooth boundaries."
      ],
      [
        "The Hessian and curvature",
        "The Hessian is the square matrix of second partial derivatives. Its diagonal entries describe curvature along individual coordinate directions, while off-diagonal entries describe interaction curvature between pairs of inputs. Under continuous second derivatives, the Hessian is symmetric.",
        "At a stationary point, a positive-definite Hessian establishes a strict local minimum, while a negative-definite Hessian establishes a strict local maximum. An indefinite Hessian indicates a saddle point, so checking only coordinate-wise second derivatives can be misleading.",
        "Consider f(x,y)=x²+4xy+y². Its Hessian has eigenvalues of opposite signs, so the origin is a saddle even though both pure second derivatives are positive. Cross-effects fundamentally change the geometry of the objective."
      ],
      [
        "Taylor approximation in several variables",
        "A second-order Taylor expansion approximates a smooth function near a reference vector using its value, gradient, and Hessian. The quadratic term captures curvature that a first-order sensitivity omits. This is useful for local valuation and risk approximations.",
        "For a small vector shock h, f(x+h) ≈ f(x)+∇f(x)ᵀh+½hᵀH(x)h. The remainder depends on higher derivatives and the size and direction of the shock, not merely on the magnitude of each coordinate separately.",
        "In option risk, delta provides the first-order underlying-price effect and gamma contributes a second-order correction. For portfolios exposed to several risk factors, cross-gamma terms can matter when factors move together."
      ],
      [
        "Stationary points and second-order tests",
        "An unconstrained interior optimum must satisfy ∇f(x)=0. This first-order condition is necessary under differentiability, but it does not distinguish minima, maxima, and saddle points. Boundary optima require separate treatment.",
        "The second-order test examines the Hessian at a stationary point. Positive semidefiniteness is necessary for a local minimum under standard smoothness assumptions, while positive definiteness is a sufficient condition for a strict local minimum.",
        "Numerical optimizers may stop near a point with a small gradient even when curvature is poor or the point is a saddle. Inspect eigenvalues, constraints, scaling, and objective changes rather than treating solver convergence as proof of global optimality."
      ],
      [
        "Equality constraints and Lagrange multipliers",
        "Many financial decisions are constrained. Portfolio weights may sum to one, factor exposures may be fixed, and calibration parameters may satisfy accounting identities. Equality constraints define a feasible surface rather than the full parameter space.",
        "For minimizing f(x) subject to g(x)=0, form the Lagrangian L(x,λ)=f(x)+λg(x). At a regular constrained optimum, the gradient of the objective is balanced by a linear combination of constraint gradients. The multiplier measures a local shadow value.",
        "For a fully invested two-asset portfolio, w₁+w₂=1. The constraint reduces the feasible choices to a line; the multiplier expresses the marginal change in optimal objective value when the budget constraint is relaxed."
      ],
      [
        "Inequality constraints and KKT intuition",
        "Practical portfolio problems include bounds, leverage limits, turnover caps, and exposure constraints. Inequalities create boundaries where the optimum may occur even though the unconstrained gradient is nonzero.",
        "The Karush–Kuhn–Tucker conditions combine stationarity, primal feasibility, dual feasibility, and complementary slackness. Under suitable convexity and regularity assumptions, these conditions characterize global optima; outside those settings they may identify only candidates.",
        "Complementary slackness says an inactive inequality has a zero multiplier, while a binding constraint may carry a nonzero shadow price. This helps explain which risk or mandate limit is economically costly at the optimum."
      ],
      [
        "Sensitivity of optimal solutions",
        "Comparative statics asks how an optimizer changes when data or model parameters change. The implicit function theorem can establish local differentiability of the solution when the relevant Jacobian is nonsingular and regularity conditions hold.",
        "A portfolio allocation may shift when expected returns, covariance estimates, transaction costs, or risk-aversion parameters change. Sensitivity can be large near nearly redundant constraints or when the objective is weakly curved along some feasible directions.",
        "Report parameter perturbation tests rather than a single optimized weight vector. If small changes in expected returns create extreme allocation changes, the issue may be estimation error or poor conditioning rather than a failure of the numerical solver."
      ],
      [
        "Applications, diagnostics, and limitations",
        "Gradient and Hessian methods appear in portfolio optimization, maximum-likelihood estimation, option calibration, and risk attribution. They offer a common language for local behavior across otherwise different financial models.",
        "Finite-difference derivatives are useful when analytic derivatives are unavailable, but step size creates a bias-roundoff trade-off. Automatic differentiation can improve consistency, although it does not eliminate model misspecification or numerical conditioning problems.",
        "Optimization results should be stress-tested, checked against constraints, and compared with simpler benchmarks. A mathematically precise optimum is only as credible as the objective, input estimates, feasible set, and implementation that produced it."
      ]
    ],
    "check": {
      "question": "At an unconstrained stationary point, what does an indefinite Hessian imply?",
      "choices": [
        "The point is a saddle point.",
        "The point is necessarily a strict minimum.",
        "The point is necessarily a strict maximum.",
        "The objective is constant in every direction."
      ],
      "answer": 0,
      "explanation": "An indefinite Hessian has directions of positive and negative curvature, which is the local signature of a saddle point."
    },
    "code": {
      "prompt": "Use a two-variable quadratic objective to classify its curvature from the Hessian determinant and diagonal entry.",
      "starterCode": "h11=2\nh12=4\nh22=2\ndeterminant=None\nclassification=None",
      "solutionCode": "h11=2\nh12=4\nh22=2\ndeterminant=h11*h22-h12*h12\nclassification=\"indefinite\" if determinant<0 else (\"positive definite\" if h11>0 else \"negative definite\")",
      "testCode": "assert determinant == -12\nassert classification == \"indefinite\"",
      "hint": "For a symmetric 2x2 Hessian, a negative determinant means its eigenvalues have opposite signs."
    }
  },
  {
    "courseId": "linear-algebra",
    "lessonId": "eigenvalues-pca-and-portfolio-risk",
    "title": "Eigenvalues, Principal Components, and Portfolio Risk",
    "summary": "Connect spectral decomposition, positive semidefinite matrices, PCA, covariance geometry, and factor risk decomposition.",
    "objectives": [
      "Interpret eigenvalues and eigenvectors of covariance and correlation matrices.",
      "Apply spectral decomposition to understand portfolio risk directions.",
      "Explain principal component analysis and its limitations in financial data.",
      "Diagnose covariance matrices for optimization and simulation."
    ],
    "terms": [
      "eigenvalue",
      "eigenvector",
      "spectral decomposition",
      "positive semidefinite",
      "principal component",
      "explained variance",
      "condition number",
      "shrinkage"
    ],
    "sections": [
      [
        "Eigenvectors as special directions",
        "For a square matrix A, an eigenvector v is a nonzero direction that is only rescaled by A: Av=λv. The eigenvalue λ measures the scaling along that direction. Eigenvectors reveal structure that is difficult to see from individual matrix entries.",
        "For a symmetric covariance matrix, eigenvectors can be chosen orthonormal and eigenvalues are real and nonnegative. The largest eigenvalue identifies the direction with the greatest variance among unit-length linear combinations of standardized coordinates.",
        "In a portfolio universe, an eigenvector may represent a broad market direction or a relative-value spread. Its economic interpretation requires inspecting loadings, signs, stability, and the assets represented in the estimation sample."
      ],
      [
        "Spectral decomposition of covariance",
        "A real symmetric matrix admits spectral decomposition Σ=QΛQᵀ, where columns of Q are orthonormal eigenvectors and Λ contains eigenvalues. This rotates the coordinate system into uncorrelated principal directions.",
        "If returns have covariance Σ, then the variance of a portfolio w is wᵀΣw. In eigen-coordinates this becomes the sum of eigenvalues multiplied by squared portfolio exposures to their eigenvectors. Risk can therefore be attributed to orthogonal directions.",
        "A portfolio can have small net exposure to many individual assets yet large exposure to one dominant eigenvector. Monitoring spectral exposures can reveal hidden concentration that ordinary name-level weights fail to show."
      ],
      [
        "Positive semidefinite matrices",
        "A covariance matrix must be positive semidefinite because every portfolio variance wᵀΣw must be nonnegative. Equivalently, all eigenvalues must be nonnegative. A negative estimated eigenvalue signals numerical error or an invalid construction.",
        "Pairwise correlation estimates computed from inconsistent samples can produce a matrix that is not positive semidefinite. Missing-data handling, asynchronous observations, rounding, and manual edits can all create incompatibilities among pairwise relationships.",
        "Before using a covariance matrix in optimization or simulation, inspect symmetry, diagonal entries, eigenvalues, and condition number. Nearest-correlation or shrinkage methods can repair or stabilize a matrix, but the chosen adjustment should be documented."
      ],
      [
        "Principal component analysis",
        "Principal component analysis finds orthogonal directions that successively explain the largest possible variance. The first component maximizes projected variance among unit vectors; later components maximize remaining variance subject to orthogonality.",
        "The explained-variance ratio for component j is λj divided by the sum of all eigenvalues. A cumulative ratio helps quantify how much sample variation is retained by a reduced-dimensional representation.",
        "In yield-curve analysis, a few components are often interpreted as level, slope, and curvature movements. Such labels are empirical descriptions, not universal laws; component shapes and stability depend on sample period and preprocessing."
      ],
      [
        "Centering, scaling, and financial interpretation",
        "PCA on a covariance matrix is sensitive to variable units and scales. PCA on a correlation matrix standardizes each variable first, giving equal initial variance to each coordinate. The choice should follow the research question.",
        "For returns with similar units, covariance-based PCA may preserve economically meaningful volatility differences. For variables with very different scales, standardization may be necessary, but it can also amplify noisy low-volatility variables.",
        "A principal component is a statistical direction, not automatically a priced risk factor or causal driver. To claim economic meaning, connect loadings to instruments, macroeconomic shocks, or tradable portfolios and validate the interpretation out of sample."
      ],
      [
        "Conditioning and numerical stability",
        "The condition number compares the largest and smallest singular values and indicates sensitivity of linear-system solutions to perturbations. Covariance matrices with tiny eigenvalues can make optimization weights unstable even when the matrix is technically positive semidefinite.",
        "When assets are highly correlated, the covariance matrix approaches singularity. Small estimation changes can then create large changes in inverse-covariance calculations, including minimum-variance portfolios and mean-variance allocations.",
        "Regularization, factor models, and covariance shrinkage can improve stability by reducing noisy directions. These approaches trade flexibility for robustness; their tuning parameters should be selected using a defensible validation design."
      ],
      [
        "PCA in risk and portfolio construction",
        "PCA can reduce the dimension of scenario generation, compress correlated risk factors, and identify dominant sources of historical variation. It can also support hedging by constructing portfolios aligned with selected principal directions.",
        "A hedge against the first component may reduce broad common movement but leave residual exposure to smaller components. Hedging only high-variance directions can ignore low-variance risks that become important under stress or for specific liabilities.",
        "For risk reporting, combine component-based analysis with instrument-level sensitivities and named economic factors. Re-estimate loadings through time and assess whether components are stable enough to support operational hedging decisions."
      ],
      [
        "Validation and limitations",
        "PCA is unsupervised: it explains variation in the input sample rather than predicting returns or identifying causal mechanisms. A high explained-variance ratio does not guarantee strong forecasting performance or low portfolio losses.",
        "Eigenvectors can rotate substantially when eigenvalues are close, making individual component labels unstable. Bootstrap analysis, rolling-window comparisons, and subperiod diagnostics help quantify this estimation uncertainty.",
        "A robust spectral workflow checks data alignment, scaling, matrix validity, eigenvalue concentration, loading stability, and economic interpretability. Use PCA as one lens on dependence, not as a replacement for scenario analysis or model governance."
      ]
    ],
    "check": {
      "question": "Why must a covariance matrix be positive semidefinite?",
      "choices": [
        "Every portfolio variance computed as wᵀΣw must be nonnegative.",
        "Every pair of assets must have zero correlation.",
        "All eigenvalues must be strictly equal.",
        "The matrix must have a determinant of exactly one."
      ],
      "answer": 0,
      "explanation": "A covariance matrix represents variances of all linear combinations. Nonnegative portfolio variance requires positive semidefiniteness."
    },
    "code": {
      "prompt": "Compute explained-variance ratios from a small set of covariance eigenvalues.",
      "starterCode": "eigenvalues=[4.0,2.0,1.0,1.0]\nratios=None\ncumulative_first_two=None",
      "solutionCode": "eigenvalues=[4.0,2.0,1.0,1.0]\ntotal=sum(eigenvalues)\nratios=[value/total for value in eigenvalues]\ncumulative_first_two=sum(ratios[:2])",
      "testCode": "assert ratios == [0.5,0.25,0.125,0.125]\nassert cumulative_first_two == 0.75",
      "hint": "Divide each eigenvalue by the sum of all eigenvalues, then add the first two ratios."
    }
  },
  {
    "courseId": "probability-distributions",
    "lessonId": "multivariate-distributions-and-tail-dependence",
    "title": "Multivariate Distributions and Tail Dependence",
    "summary": "Study joint distributions, covariance, conditional distributions, Gaussian dependence, copulas, and the limits of correlation for financial tail risk.",
    "objectives": [
      "Construct and interpret joint and conditional distributions.",
      "Distinguish covariance dependence from tail dependence.",
      "Explain Gaussian and t-copula modeling choices.",
      "Assess implications for portfolio aggregation and stress testing."
    ],
    "terms": [
      "joint distribution",
      "marginal distribution",
      "conditional distribution",
      "correlation",
      "copula",
      "tail dependence",
      "Gaussian copula",
      "t-copula"
    ],
    "sections": [
      [
        "Joint distributions and marginal behavior",
        "A joint distribution describes the probability behavior of several random variables together. In finance, these variables may be asset returns, default indicators, exchange rates, or risk-factor changes. Marginal distributions describe each variable separately but omit how outcomes co-occur.",
        "For continuous variables X and Y, a joint density integrates over regions to produce event probabilities. Marginal densities are obtained by integrating out the other variable, while conditional densities rescale the joint density at a fixed conditioning value.",
        "Two assets can have identical marginal return distributions but very different portfolio outcomes because their joint distributions differ. Portfolio risk depends on the co-occurrence of gains and losses, not merely on each asset’s standalone histogram."
      ],
      [
        "Covariance and correlation",
        "Covariance measures the expected product of deviations from means, while correlation standardizes covariance by the product of standard deviations. Correlation lies between minus one and one and is invariant to positive linear rescaling.",
        "Zero covariance implies independence only under special distributional families, such as a jointly Gaussian vector. In general, nonlinear dependence can remain even when linear correlation is zero. This distinction matters for options and nonlinear portfolios.",
        "A U-shaped relationship can have near-zero correlation despite a strong deterministic connection. Financial dependence diagnostics should therefore include scatterplots, conditional quantiles, rank measures, and stress-period behavior rather than relying on one correlation coefficient."
      ],
      [
        "Conditional distributions and stress conditioning",
        "A conditional distribution describes the behavior of one variable given information about another. Conditioning on a market drawdown can reveal how credit spreads, liquidity, and volatility behave specifically during adverse states.",
        "The law of total probability combines conditional distributions across states, while the law of total expectation and variance decomposes unconditional moments into within-state and between-state components. These identities explain why aggregate relationships can hide regime-specific structure.",
        "A portfolio may show modest unconditional dependence but strong dependence during market stress. Estimate conditional behavior with care because tail subsets are small and the selected stress definition can materially influence results."
      ],
      [
        "The copula representation",
        "Sklar’s theorem represents a multivariate joint distribution using its marginal distributions and a copula that captures dependence. For continuous marginals, the copula is unique. This separates marginal tail shape from dependence structure.",
        "Transforming each variable through its marginal cumulative distribution produces uniform variables on the unit interval. A copula then models their joint rank dependence, allowing different marginal distributions to be paired with a common dependence specification.",
        "This separation is useful when asset returns have skewed or heavy-tailed marginals but dependence is modeled through a parametric copula. However, estimating margins and dependence separately can still propagate substantial model uncertainty."
      ],
      [
        "Gaussian copula and its limits",
        "The Gaussian copula is built from a multivariate normal dependence structure transformed through standard normal quantiles. It is mathematically convenient and allows flexible marginal distributions, but its asymptotic tail dependence is zero when correlations are below one.",
        "Zero asymptotic tail dependence means joint extreme events become relatively less likely as thresholds approach the boundary, compared with models that have positive tail dependence. It does not mean extreme events never occur together at finite thresholds.",
        "A Gaussian copula can understate joint downside risk when the true data exhibit stronger co-crashes or default clustering. Convenience and computational tractability should not be mistaken for empirical adequacy."
      ],
      [
        "Student-t copula and tail dependence",
        "The Student-t copula introduces a common scale-mixture mechanism that can generate symmetric upper- and lower-tail dependence. Its degrees of freedom control tail heaviness, while its correlation matrix governs central dependence structure.",
        "Lower degrees of freedom generally imply stronger tail dependence. Unlike the Gaussian copula, the t-copula can assign meaningful probability to joint extreme outcomes even when linear correlation is moderate.",
        "A t-copula may be useful for credit portfolios or multi-asset stress modeling, but symmetric tail dependence may be unrealistic when downside and upside co-movement differ. Model choice should be based on the application and diagnostics."
      ],
      [
        "Portfolio aggregation and simulation",
        "Joint models are used to simulate portfolio outcomes, aggregate credit losses, and construct coherent multi-factor stress scenarios. A simulation must preserve both calibrated marginals and the intended dependence structure.",
        "A practical workflow simulates dependent uniforms from the copula, then applies inverse marginal distribution functions to obtain financial outcomes. Numerical accuracy depends on random-number quality, parameter estimation, and the fidelity of the marginal models.",
        "Backtesting joint exceedances and comparing simulated co-exceedance frequencies with observed data can expose dependence misspecification. Because tail samples are sparse, uncertainty intervals and alternative dependence scenarios should accompany model-based estimates."
      ],
      [
        "Model validation and governance",
        "Dependence models are vulnerable to regime changes, limited tail observations, and unstable correlation estimates. Validation should examine rank dependence, conditional exceedances, stress periods, and sensitivity to the selected copula family.",
        "A model that fits average correlation can still miss clustering in extreme losses. Compare Gaussian, t, and empirical or scenario-based alternatives, while recognizing that more flexible models may overfit scarce observations.",
        "Use copulas as explicit assumptions about dependence, not as automatic corrections for market crises. Document calibration windows, marginal choices, parameter uncertainty, limitations, and the decisions that depend on the modeled joint tail."
      ]
    ],
    "check": {
      "question": "Which statement about zero correlation is generally correct?",
      "choices": [
        "It does not imply independence except under additional distributional assumptions.",
        "It always implies independence.",
        "It guarantees no joint extreme outcomes.",
        "It means the marginal distributions are identical."
      ],
      "answer": 0,
      "explanation": "Correlation captures linear association. Nonlinear dependence can remain when correlation is zero; joint normality is one important special case."
    },
    "code": {
      "prompt": "Calculate empirical joint downside frequency and compare it with the product of marginal frequencies under an independence benchmark.",
      "starterCode": "x=[-0.04,-0.03,0.01,0.02,-0.05,0.00]\ny=[-0.03,0.01,-0.02,0.03,-0.04,0.01]\nthreshold=-0.02\njoint_frequency=None\nindependence_benchmark=None",
      "solutionCode": "x=[-0.04,-0.03,0.01,0.02,-0.05,0.00]\ny=[-0.03,0.01,-0.02,0.03,-0.04,0.01]\nthreshold=-0.02\nn=len(x)\np_x=sum(v<threshold for v in x)/n\np_y=sum(v<threshold for v in y)/n\njoint_frequency=sum(a<threshold and b<threshold for a,b in zip(x,y))/n\nindependence_benchmark=p_x*p_y",
      "testCode": "assert abs(joint_frequency-1/3)<1e-12\nassert abs(independence_benchmark-1/6)<1e-12",
      "hint": "Count observations where both series breach the threshold, then multiply the two separate breach frequencies for the independence benchmark."
    }
  },
  {
    "courseId": "statistical-inference",
    "lessonId": "likelihood-estimation-and-asymptotic-inference",
    "title": "Likelihood Estimation and Asymptotic Inference",
    "summary": "Build likelihood functions, derive maximum-likelihood estimators, interpret score and information, and quantify uncertainty using asymptotic theory.",
    "objectives": [
      "Construct likelihood and log-likelihood functions for common statistical models.",
      "Derive and interpret score and Fisher information.",
      "Explain consistency, asymptotic normality, and standard errors.",
      "Recognize boundary, dependence, and misspecification problems in financial estimation."
    ],
    "terms": [
      "likelihood",
      "log-likelihood",
      "maximum likelihood",
      "score",
      "Fisher information",
      "Hessian",
      "consistency",
      "asymptotic normality"
    ],
    "sections": [
      [
        "Likelihood as a function of parameters",
        "A likelihood evaluates how compatible observed data are with candidate parameter values under a specified probability model. It is not the probability of the parameter itself. The distinction separates frequentist estimation from Bayesian posterior inference.",
        "For independent observations with density f(xᵢ;θ), the likelihood is the product of individual densities. The log-likelihood converts this product into a sum, improving numerical stability and simplifying derivatives.",
        "For financial returns, a Gaussian likelihood can estimate a mean and variance, but its interpretation depends on independent and identically distributed observations and a correctly specified conditional distribution. Volatility clustering violates the simplest version of that model."
      ],
      [
        "Maximum likelihood estimation",
        "The maximum-likelihood estimator selects the parameter value that maximizes the likelihood or log-likelihood. For differentiable interior solutions, the first-order condition sets the score to zero, although global maximization and boundary checks remain necessary.",
        "For normally distributed observations with unknown mean and variance, maximizing the likelihood yields the sample mean and the maximum-likelihood variance with divisor n. The latter differs from the unbiased sample variance using divisor n−1.",
        "Optimization routines may find local maxima or fail near boundaries. Inspect convergence diagnostics, parameter constraints, starting values, and the shape of the objective. A numerical success flag alone does not establish statistical validity."
      ],
      [
        "The score and information",
        "The score is the derivative of the log-likelihood with respect to the parameter vector. It measures local sensitivity of the evidence to parameter changes and has expected value zero under regularity conditions at the true parameter.",
        "Fisher information is the expected negative Hessian of the log-likelihood, or equivalently the score covariance under suitable assumptions. It quantifies how sharply the likelihood identifies parameters and determines asymptotic estimator precision.",
        "Weakly identified parameters correspond to low information and large standard errors. In financial models, near-collinear factors or short samples can make parameters difficult to estimate even when optimization converges cleanly."
      ],
      [
        "Observed information and standard errors",
        "Observed information uses the realized negative Hessian at the fitted parameter, while expected information averages curvature under the model. The inverse information matrix provides an asymptotic covariance estimate under regularity assumptions.",
        "For n independent observations, information typically grows proportionally with n, leading to standard errors that shrink at rate one over the square root of n. Serial dependence or heteroskedasticity changes the appropriate covariance calculation.",
        "Model-based standard errors can be misleading when the likelihood is misspecified. Robust sandwich estimators adjust covariance estimates for certain forms of misspecification, but they do not correct biased coefficients or a poor forecasting model."
      ],
      [
        "Consistency and asymptotic normality",
        "Consistency means an estimator converges in probability to the true parameter as sample size grows. It requires identification and suitable assumptions on the data-generating process and objective, not merely a large dataset.",
        "Asymptotic normality states that a suitably scaled estimation error approaches a normal distribution under regularity conditions. This approximation supports confidence intervals and tests, but finite-sample behavior may be poor for heavy tails or weak identification.",
        "Financial data often exhibit serial dependence, structural breaks, and changing volatility. These features can invalidate textbook independent-sample asymptotics or make convergence to a stable parameter conceptually questionable."
      ],
      [
        "Likelihood-ratio, Wald, and score tests",
        "Likelihood-ratio tests compare maximized log-likelihoods under restricted and unrestricted models. Wald tests scale estimated parameter deviations by their covariance, while score tests evaluate the restricted model’s local slope.",
        "Under standard regularity conditions, these tests share an asymptotic chi-squared reference distribution and are often asymptotically equivalent. In finite samples, they can differ, especially when parameterization or curvature is problematic.",
        "A nested test of whether a risk factor coefficient is zero should state the null, restrictions, degrees of freedom, and covariance estimator. Testing many factors also raises multiple-comparison and selection concerns."
      ],
      [
        "Constraints, boundaries, and nonstandard cases",
        "Parameters such as variances are constrained to be nonnegative, and probabilities must lie between zero and one. If the optimum lies on a boundary, standard score equations and chi-squared approximations may no longer apply directly.",
        "Mixture models, latent-variable models, and variance-component tests can have unidentified nuisance parameters under the null. Their asymptotic distributions may be mixtures or require simulation-based calibration rather than textbook tables.",
        "For a volatility model, a fitted variance close to zero may indicate a boundary problem or a poorly scaled optimization. Parameter transformations can enforce constraints, but the resulting inference must account for the transformation."
      ],
      [
        "Misspecification and practical workflow",
        "Maximum likelihood is conditional on a model family. If the family is wrong, the estimator may converge to a pseudo-true parameter that best approximates the data under the chosen criterion rather than the parameter researchers intended.",
        "A defensible workflow inspects residuals, predictive calibration, parameter stability, alternative distributions, and out-of-sample behavior. Robust covariance estimates address some inference issues but cannot rescue an economically incoherent specification.",
        "Report the likelihood, parameterization, sample construction, convergence checks, uncertainty method, and sensitivity to assumptions. In financial applications, estimation should be treated as one stage in a broader process of validation and model-risk control."
      ]
    ],
    "check": {
      "question": "What does the likelihood function represent in frequentist estimation?",
      "choices": [
        "The compatibility of observed data with candidate parameter values.",
        "The probability that a fixed parameter value is random.",
        "The guaranteed probability that the model is true.",
        "The forecast return of the fitted model."
      ],
      "answer": 0,
      "explanation": "Likelihood is a function of the parameter for the observed data under a specified model; it is not a probability distribution over parameters."
    },
    "code": {
      "prompt": "Compute the Gaussian maximum-likelihood mean and variance for a small return sample, using divisor n for the variance.",
      "starterCode": "returns=[0.01,-0.02,0.03,0.00,0.02]\nmu_hat=None\nvariance_mle=None",
      "solutionCode": "returns=[0.01,-0.02,0.03,0.00,0.02]\nmu_hat=sum(returns)/len(returns)\nvariance_mle=sum((r-mu_hat)**2 for r in returns)/len(returns)",
      "testCode": "assert abs(mu_hat-0.008)<1e-12\nassert abs(variance_mle-0.000296)<1e-12",
      "hint": "The MLE variance divides the sum of squared deviations by n, not n minus one."
    }
  }
]
;
const buildLesson = item => ({ minutes: 90, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Advanced methods and quantitative applications · Stage 17', title: item.title, minutes: 90, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, ...body]) => ({ heading, body })), knowledgeCheck: { question: item.check.question, choices: item.check.choices, answer: item.check.answer, explanation: item.check.explanation }, codingExercise: item.code }] });
export const phase17DepthExpansionStageA = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
