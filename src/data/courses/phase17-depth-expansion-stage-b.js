// Phase 17 · Stage B: second-lesson sequence for continuous-time mathematical foundations.
const content = [
  {
    "courseId": "ordinary-differential-equations",
    "lessonId": "ode-stability-and-financial-dynamics",
    "title": "Stability, Phase Portraits, and Financial Dynamics",
    "summary": "Analyze equilibria, linear stability, forced systems, and numerical solutions of differential equations used in rates, inventory, and dynamic allocation models.",
    "objectives": [
      "Classify scalar and system equilibria using local stability conditions.",
      "Use eigenvalues and phase portraits to interpret dynamic adjustment.",
      "Solve linear forced ODEs and connect transient and long-run behavior.",
      "Assess numerical ODE solutions for stability, step-size error, and economic plausibility."
    ],
    "terms": [
      "equilibrium",
      "local stability",
      "Jacobian",
      "eigenvalue",
      "phase portrait",
      "particular solution",
      "stiffness",
      "Runge–Kutta method"
    ],
    "sections": [
      [
        "Equilibria as long-run states",
        "An equilibrium is a state at which the derivative of a dynamic variable is zero, so the system has no instantaneous tendency to move. In finance, equilibria can represent a long-run interest-rate spread, target inventory level, or stationary balance between inflows and outflows.",
        "For an autonomous scalar equation x′=f(x), equilibrium points solve f(x*)=0. The equation identifies candidate steady states, but it does not say whether nearby trajectories approach or move away from them; that requires a stability analysis.",
        "Consider x′=κ(θ−x), where κ is positive. The unique equilibrium is θ, and deviations shrink exponentially because the adjustment term points toward θ on either side. The parameter κ controls speed, not the equilibrium level."
      ],
      [
        "Linearization and local stability",
        "For a nonlinear scalar equation, write x=x*+u near an equilibrium and approximate f(x) by f′(x*)u. If f′(x*) is negative, small deviations decay locally; if it is positive, deviations grow and the equilibrium is unstable.",
        "The linearization is a local approximation rather than a global theorem about every possible initial condition. Higher-order terms can create distant equilibria, nonlinear cycles, or boundaries that are invisible in the neighborhood used for the derivative test.",
        "In an interest-rate adjustment model, a negative local derivative means a small rate deviation produces a corrective drift. It does not imply that the model captures policy changes, regime shifts, or the full distribution of future rates."
      ],
      [
        "Systems, Jacobians, and eigenvalues",
        "A vector system x′=F(x) has an equilibrium where every component of F is zero. Near that state, the Jacobian matrix of first partial derivatives governs the first-order evolution of small perturbations from equilibrium.",
        "Eigenvalues of the Jacobian summarize local modes of adjustment. Negative real parts imply local asymptotic stability for a hyperbolic equilibrium, while any positive real part implies instability; complex parts describe oscillatory components.",
        "For two state variables such as a short rate and an inflation gap, eigenvectors describe combinations that move together as dynamic modes. A stable model may still display oscillations when eigenvalues are complex with negative real parts."
      ],
      [
        "Phase portraits and trajectories",
        "A phase portrait displays the direction field or trajectories in state space rather than plotting each variable only against time. It reveals nullclines, equilibria, attracting regions, and whether trajectories spiral, diverge, or approach a boundary.",
        "Nullclines are sets where one component derivative is zero. Their intersections are candidate equilibria, while the signs of derivatives between curves determine the direction of motion. This geometric view is useful before solving a system analytically.",
        "In a two-state financial model, a phase portrait can show whether deviations in rates and credit spreads jointly converge. It can also reveal that a stable fixed point is reached only from a restricted region of economically admissible states."
      ],
      [
        "Forced systems and transient response",
        "Nonhomogeneous equations include external forcing, such as a policy shock, cash-flow injection, or time-varying target. A solution combines the homogeneous response determined by initial conditions with a particular response to the forcing term.",
        "For x′+κx=g(t), the integrating-factor solution weights past forcing by an exponential decay kernel. This makes the state a weighted history of shocks, with recent shocks receiving more weight when the adjustment speed is high.",
        "A constant forcing eventually produces a shifted steady state, while periodic forcing can create a persistent cyclical response. Transient and long-run effects should be separated when interpreting impulse responses or calibrating dynamic models."
      ],
      [
        "Numerical integration and error control",
        "Closed-form solutions are uncommon for nonlinear or high-dimensional systems, so numerical integration approximates the trajectory on a time grid. Euler methods use the current slope, while Runge–Kutta methods evaluate additional slopes within each step.",
        "Numerical accuracy depends on step size, method order, smoothness, and conditioning. A visually smooth curve is not evidence of convergence; compare step refinements, benchmark cases, and conserved or economically meaningful quantities where available.",
        "Financial models may be stiff when some state variables adjust much faster than others. Explicit methods can require very small steps for stability, making implicit solvers preferable even when each implicit step is more computationally expensive."
      ],
      [
        "Calibration and interpretation",
        "Parameters in dynamic models are often estimated from observed time series or chosen to match economically meaningful moments. A good fit does not guarantee stable extrapolation, especially when the sample contains few shocks or a narrow range of states.",
        "Adjustment speeds, persistence, and cross-variable feedbacks should be interpreted jointly. Similar observed paths can arise from different parameter combinations, creating identification problems that make forecasts sensitive to estimation noise.",
        "Use out-of-sample trajectories, shock-response comparisons, parameter uncertainty, and economically plausible bounds. Report whether a stability conclusion is theoretical for the fitted model or empirically supported across plausible parameter values."
      ],
      [
        "Worked example and limitations",
        "For x′=0.4(3−x) with x(0)=1, the solution is x(t)=3−2e^(−0.4t). At t=2, the state is 3−2e^(−0.8), approximately 2.101, illustrating exponential convergence toward three from the initial state of one over the stated continuous-time horizon.",
        "The half-life of a deviation is ln(2)/κ, so with κ=0.4 the half-life is about 1.733 time units. This converts an abstract coefficient into an interpretable measure of how quickly a spread or adjustment gap closes.",
        "The model assumes a constant adjustment speed, continuous time, and no stochastic shocks or parameter breaks. Real financial dynamics may be nonlinear, constrained, and driven by discrete announcements, so the equation is a useful benchmark rather than a complete description."
      ]
    ],
    "check": {
      "question": "For a smooth scalar autonomous ODE, what does f′(x*)<0 imply at an equilibrium x*?",
      "choices": [
        "Nearby deviations decay locally.",
        "Every initial condition converges globally.",
        "The equilibrium is necessarily a maximum.",
        "The solution has no transient component."
      ],
      "answer": 0,
      "explanation": "A negative derivative makes the local linearized deviation equation decay. Global convergence requires additional conditions on the vector field and admissible state space."
    },
    "code": {
      "prompt": "Compute the equilibrium and half-life for x′=κ(θ−x).",
      "starterCode": "kappa=0.4\ntheta=3.0\nequilibrium=None\nhalf_life=None",
      "solutionCode": "kappa=0.4\ntheta=3.0\nequilibrium=theta\nhalf_life=__import__(\"math\").log(2)/kappa",
      "testCode": "assert equilibrium == 3.0\nassert abs(half_life-1.7328679514)<1e-9",
      "hint": "Use the exponential decay solution; solve exp(−κt)=1/2 for the half-life."
    }
  },
  {
    "courseId": "partial-differential-equations",
    "lessonId": "diffusion-equations-and-boundary-value-pricing",
    "title": "Diffusion Equations, Boundary Conditions, and Pricing",
    "summary": "Develop the heat equation, boundary and terminal conditions, finite-difference intuition, and the PDE structure underlying derivative pricing.",
    "objectives": [
      "Classify common second-order PDEs and identify diffusion structure.",
      "Interpret initial, terminal, and boundary conditions in financial valuation.",
      "Derive the Black–Scholes diffusion PDE from a local hedging argument.",
      "Explain finite-difference stability, convergence, and boundary truncation."
    ],
    "terms": [
      "parabolic PDE",
      "diffusion coefficient",
      "initial condition",
      "terminal condition",
      "Dirichlet boundary",
      "Neumann boundary",
      "finite difference",
      "CFL condition"
    ],
    "sections": [
      [
        "Why partial differential equations arise",
        "A partial differential equation describes an unknown function of multiple variables whose derivatives are linked. In finance, a derivative value can depend on time and an underlying price, while a term-structure model may depend on time and a state variable such as the short rate.",
        "Unlike an ordinary differential equation, a PDE requires information across a domain, commonly a terminal or initial profile plus boundary conditions. These conditions select the economically relevant solution from a broad family of mathematical possibilities.",
        "The heat equation is a canonical diffusion PDE: u_t=αu_xx. It describes smoothing over time, and its mathematical structure also appears in option pricing after a suitable change of variables."
      ],
      [
        "Classification and diffusion",
        "For a second-order PDE in two spatial variables, the discriminant of the principal derivative terms distinguishes elliptic, parabolic, and hyperbolic types. The classification predicts qualitative behavior and guides suitable numerical methods.",
        "Parabolic equations combine time evolution with spatial diffusion. Diffusion suppresses sharp local irregularities as time passes, which explains why option values become smoother than the payoff function before expiry under regular conditions.",
        "Classification is based on the highest-order derivative terms, not on every lower-order drift or discount term. Financial PDEs can include drift and reaction terms while retaining a parabolic diffusion structure."
      ],
      [
        "Initial, terminal, and boundary conditions",
        "An initial condition specifies the state at the starting time for a forward evolution problem. A terminal condition specifies value at maturity for a backward valuation problem, such as a derivative payoff known at expiry.",
        "Dirichlet conditions prescribe the function value at a boundary, while Neumann conditions prescribe a derivative or flux. In option pricing, asymptotic behavior at very low or high underlying prices often supplies practical boundary approximations.",
        "Boundary conditions are not decorative implementation details. A computational domain truncates an often unbounded price axis, and inaccurate boundary values can contaminate the solution in the interior, especially near maturity or close to the truncation edge."
      ],
      [
        "From replication to the pricing PDE",
        "For an underlying following geometric Brownian motion, Itô’s lemma expresses the differential of a smooth derivative value in terms of time and price derivatives. The second derivative term appears because the underlying has nonzero instantaneous variance.",
        "A locally delta-hedged portfolio removes the instantaneous Brownian shock by holding an offsetting quantity of the underlying. Under frictionless trading, continuous rebalancing, and no arbitrage, the hedged position earns the risk-free rate.",
        "Equating the hedged portfolio return to the risk-free return yields the Black–Scholes PDE. The derivation depends on idealized assumptions, but the PDE framework remains foundational for understanding valuation and numerical pricing."
      ],
      [
        "Backward and forward equations",
        "A backward pricing equation propagates a payoff at a future horizon into a value today. A forward equation evolves a probability density or state distribution through time, so the two equations answer different questions about the same stochastic dynamics.",
        "The Fokker–Planck equation describes how probability mass moves under drift and diffusion. Its solution can be used to compute expected payoffs by integrating the payoff against the future density, providing a probabilistic counterpart to PDE valuation.",
        "Duality between backward and forward formulations is useful for model checks and numerical design. The backward approach is often convenient for one payoff and many initial states, while the forward approach can help price many payoffs from one density."
      ],
      [
        "Finite differences and grid design",
        "Finite-difference methods replace derivatives with algebraic approximations on a grid of time and state values. Central differences approximate second derivatives, while forward or backward differences are selected according to time direction and stability requirements.",
        "An explicit scheme computes the next time layer directly from the previous one, but diffusion imposes a step-size restriction. Implicit schemes solve a linear system per time step and are often more stable for stiff diffusion problems.",
        "Grid resolution should be concentrated where curvature is high or the payoff changes rapidly. A uniform grid is simple, but nonuniform spacing can allocate more nodes near a strike or barrier where valuation sensitivity is greatest."
      ],
      [
        "Stability, convergence, and consistency",
        "Consistency asks whether the discrete equations approximate the continuous PDE as grid spacing shrinks. Stability asks whether numerical errors remain controlled as the calculation proceeds, and convergence concerns whether the numerical solution approaches the true solution.",
        "For a standard explicit heat-equation scheme, the ratio αΔt/(Δx²) must be sufficiently small for stability. This illustrates why halving the spatial grid interval can require reducing the time step by roughly a factor of four.",
        "Always test grid refinement, compare independent methods where possible, and monitor boundary effects. A solver that returns a smooth surface may still contain systematic bias from an unstable scheme or poorly chosen terminal and boundary conditions."
      ],
      [
        "Financial interpretation and model risk",
        "The PDE solution maps model parameters and market state variables into a value surface. Its derivatives provide risk sensitivities such as delta and gamma, while changes in coefficients can reveal how volatility, carry, or discounting affects valuation.",
        "Local hedging arguments explain the mathematical origin of risk-neutral pricing, but actual markets have jumps, transaction costs, discrete hedging, stochastic volatility, and funding frictions. These features require modified models or additional state variables.",
        "Use PDE prices alongside analytic benchmarks, Monte Carlo estimates, and limiting cases. Agreement across methods is a strong diagnostic, while disagreement can expose discretization errors, inconsistent conventions, or a model assumption that has been implemented incorrectly."
      ]
    ],
    "check": {
      "question": "In a backward option-pricing PDE, what does the terminal condition normally specify?",
      "choices": [
        "The derivative payoff at expiry.",
        "The current market price at every future state.",
        "The probability density of the underlying.",
        "The numerical time-step stability bound."
      ],
      "answer": 0,
      "explanation": "The terminal condition anchors the value function at maturity to the contractual payoff as a function of the underlying state."
    },
    "code": {
      "prompt": "Check the explicit heat-equation stability ratio r=αΔt/(Δx²) against the common one-dimensional bound 1/2.",
      "starterCode": "alpha=0.5\ndx=0.1\ndt=0.005\nr=None\nstable=None",
      "solutionCode": "alpha=0.5\ndx=0.1\ndt=0.005\nr=alpha*dt/(dx**2)\nstable=r<=0.5",
      "testCode": "assert abs(r-0.25)<1e-12\nassert stable is True",
      "hint": "Compute the dimensionless diffusion ratio and compare it with one half."
    }
  },
  {
    "courseId": "stochastic-processes",
    "lessonId": "markov-processes-and-martingale-structure",
    "title": "Markov Processes, Conditional Dynamics, and Martingales",
    "summary": "Study transition kernels, Markov property, stopping times, martingales, and their roles in pricing, forecasting, and risk-neutral valuation.",
    "objectives": [
      "Represent discrete-time Markov dynamics using transition matrices.",
      "Distinguish Markov, martingale, and independent-increment properties.",
      "Interpret filtrations, conditional expectation, and stopping times.",
      "Apply martingale reasoning to pricing and model diagnostics."
    ],
    "terms": [
      "transition kernel",
      "Markov property",
      "filtration",
      "adapted process",
      "martingale",
      "stopping time",
      "Markov chain",
      "optional stopping"
    ],
    "sections": [
      [
        "A stochastic process as a time-indexed model",
        "A stochastic process is a collection of random variables indexed by time. It represents quantities whose future values are uncertain, such as asset prices, credit states, interest rates, or portfolio losses evolving through successive observation dates.",
        "The process definition alone does not specify dependence through time. Two processes can have identical one-period distributions but very different serial dependence, persistence, clustering, and conditional forecast distributions.",
        "A useful model therefore describes not only marginal behavior but also how information available today changes beliefs about tomorrow. Conditional distributions, transition rules, and information sets are central to rigorous dynamic modeling."
      ],
      [
        "Filtrations and information flow",
        "A filtration is an increasing sequence of information sets, commonly represented by sigma-algebras. The condition that information grows over time formalizes the idea that later observations reveal more without allowing future information to be used prematurely.",
        "A process is adapted to a filtration when its value at time t is measurable using information available by t. This formal condition is important for trading strategies, because a position chosen at time t must not depend on future price innovations.",
        "Backtests that use revised fundamentals, future index constituents, or data released after the decision timestamp violate the information structure even if the code runs without error. Filtration language makes look-ahead bias a mathematical violation rather than merely a coding mistake."
      ],
      [
        "Markov property and transition kernels",
        "A process is Markov when the conditional distribution of its next state, given the entire observed past, depends only on its current state. The current state is therefore a sufficient summary of history for forecasting the next step under the model.",
        "For a finite-state Markov chain, transition probabilities form a matrix whose rows sum to one. Multiplying a current row probability vector by the transition matrix produces the next-period state distribution, and matrix powers describe multi-step transitions.",
        "The Markov assumption is a modeling restriction, not a universal property of financial data. If volatility regimes or credit states depend on omitted history, augmenting the state or using a richer model may be necessary."
      ],
      [
        "Stationarity and long-run distributions",
        "A stationary distribution is a probability vector that remains unchanged after applying the transition matrix. It describes long-run state frequencies when the chain satisfies conditions such as irreducibility and aperiodicity.",
        "For a two-state credit regime model, transition probabilities can imply a long-run default or distress-state frequency even when the current state differs. The stationary distribution is a model-implied long-run object, not a forecast that ignores current conditions.",
        "Convergence to stationarity can be slow when transitions are highly persistent. Estimation windows may then contain few regime changes, making transition estimates uncertain and long-run frequencies sensitive to a small number of observations."
      ],
      [
        "Martingales and fair-game dynamics",
        "A process is a martingale when its conditional expected next value equals its current value given the available information. This is a statement about conditional expectation, not a claim that individual outcomes are constant or that the process has zero variance.",
        "Under a risk-neutral pricing measure, suitably discounted asset prices are martingales in an arbitrage-free framework. The property supports pricing by conditional expectation, provided the chosen numeraire, measure, and integrability conditions are appropriate.",
        "A martingale can still exhibit large moves, volatility clustering in increments, and substantial tail risk. It should not be confused with independence, identical distributions, or a guarantee that a realized trading strategy earns zero profit."
      ],
      [
        "Stopping times and optional sampling",
        "A stopping time is a random time whose occurrence can be determined using information available up to that time. First-passage times, barrier hits, and certain exercise rules are natural examples in finance and stochastic modeling.",
        "Optional stopping results relate the expected value of a martingale at a stopping time to its initial value, but only under additional conditions. Bounded stopping times or suitable uniform-integrability assumptions are common sufficient safeguards.",
        "It is incorrect to infer that any rule for stopping a trading strategy preserves expected value. Unbounded horizons, nonintegrable payoffs, and path-dependent selection can invalidate naive optional-stopping arguments."
      ],
      [
        "Conditional expectation as a modeling operator",
        "Conditional expectation summarizes the best mean-square prediction of a random variable using a specified information set. It is linear and obeys the tower property, which allows nested information sets to be handled consistently.",
        "In time-series forecasting, E[X(t+1)|F(t)] is a forecast based on information available at t. Forecast errors have zero conditional mean under a correctly specified conditional-mean model, a useful diagnostic that differs from requiring errors to be independent.",
        "Conditional expectation also underpins dynamic programming and risk-neutral valuation. It converts future uncertain cash flows into present conditional values, while discounting and measure choice determine the economic interpretation of that expectation."
      ],
      [
        "Applications and diagnostics",
        "Markov chains model credit-rating migration, market regimes, operational states, and discrete liquidity conditions. Martingales appear in pricing theory, fair-game benchmarks, and the mathematical foundations of hedging and replication.",
        "Estimate transition matrices with explicit state definitions and out-of-sample checks. Compare empirical transition frequencies across periods, inspect rare transitions, and assess whether the Markov state contains enough information to explain persistence.",
        "For martingale diagnostics, examine conditional predictability after accounting for the model’s information set and risk adjustment. Failure to reject a test is not proof of a martingale, especially when samples are short or tests have low power."
      ]
    ],
    "check": {
      "question": "Which statement defines a martingale with respect to a filtration?",
      "choices": [
        "Its conditional expected future value equals its current value.",
        "Its increments are always independent and identically distributed.",
        "Its realized value never decreases.",
        "Its variance is zero at every date."
      ],
      "answer": 0,
      "explanation": "A martingale is defined by an integrable adapted process whose conditional expectation at a future time equals the current value, under the specified filtration."
    },
    "code": {
      "prompt": "Advance a two-state Markov distribution by one period and verify probability mass is preserved.",
      "starterCode": "p=[0.8,0.2]\nP=[[0.9,0.1],[0.3,0.7]]\nnext_p=None",
      "solutionCode": "p=[0.8,0.2]\nP=[[0.9,0.1],[0.3,0.7]]\nnext_p=[sum(p[i]*P[i][j] for i in range(2)) for j in range(2)]",
      "testCode": "assert abs(next_p[0]-0.78)<1e-12\nassert abs(next_p[1]-0.22)<1e-12\nassert abs(sum(next_p)-1)<1e-12",
      "hint": "Multiply the row probability vector by the transition matrix; sum each destination column."
    }
  },
  {
    "courseId": "brownian-motion",
    "lessonId": "brownian-scaling-bridges-and-simulation",
    "title": "Brownian Scaling, Bridges, and Numerical Simulation",
    "summary": "Develop Brownian scaling, quadratic variation, conditional bridges, discretization error, and simulation methods for continuous-time financial models.",
    "objectives": [
      "Use Brownian increment properties and scaling laws correctly.",
      "Derive conditional Brownian bridge distributions between fixed endpoints.",
      "Explain quadratic variation and why Brownian paths are nowhere differentiable.",
      "Simulate Brownian paths and quantify discretization and Monte Carlo error."
    ],
    "terms": [
      "Wiener process",
      "independent increments",
      "quadratic variation",
      "Brownian scaling",
      "Brownian bridge",
      "nowhere differentiable",
      "time discretization",
      "strong convergence"
    ],
    "sections": [
      [
        "Defining Brownian motion precisely",
        "A standard Brownian motion starts at zero, has continuous paths, independent increments, and normally distributed increments with mean zero and variance equal to elapsed time. These properties jointly define the process rather than merely describing a bell-shaped marginal distribution.",
        "For s<t, the increment W(t)−W(s) is distributed as a normal random variable with variance t−s. The variance therefore grows linearly with time, while the standard deviation grows with the square root of elapsed time.",
        "Independent increments mean non-overlapping future changes are independent, conditional on the process history at the earlier time. This structure is a strong assumption and should not be confused with the empirical behavior of asset returns."
      ],
      [
        "Scaling and time units",
        "Brownian scaling states that W(ct) has the same finite-dimensional distributions as the square-root-of-c times W(t), for positive c. This self-similarity explains why volatility scales with the square root of time under a Brownian model.",
        "If daily Brownian variance is proportional to one day, a horizon of sixteen days has four times the standard deviation of one day, not sixteen times. This familiar annualization rule follows from variance additivity under independent increments.",
        "Time units must be consistent when converting annual volatility to daily or intraday parameters. Trading-day conventions, calendar time, and market closures can create practical differences that a simple square-root rule does not resolve."
      ],
      [
        "Quadratic variation",
        "Brownian paths have infinite total variation over finite intervals but finite quadratic variation equal to elapsed time. The sum of squared increments converges in probability to the interval length as the partition becomes increasingly fine.",
        "This property explains why ordinary calculus rules do not apply directly to stochastic processes. In Itô calculus, squared Brownian increments contribute at first order in the limiting calculation, creating the additional second-derivative term in Itô’s lemma.",
        "Quadratic variation is not the same as realized variance computed from a finite sample without measurement issues. Market microstructure noise, jumps, irregular sampling, and finite resolution affect empirical realized-variance estimators."
      ],
      [
        "Path roughness and nondifferentiability",
        "Brownian paths are continuous but almost surely nowhere differentiable. Over a short interval, a typical increment is of order the square root of the time step, which is too large relative to the step for a finite ordinary derivative to emerge.",
        "This roughness is why stochastic differential equations use differential notation as a compact description of drift and random increments, not as ordinary deterministic derivatives. A Brownian path cannot be treated as a smooth shock curve.",
        "Numerical plots can look smooth because the simulation uses a finite grid and line segments. Increasing the resolution reveals additional roughness rather than convergence to a differentiable path."
      ],
      [
        "Brownian bridges and conditional paths",
        "A Brownian bridge describes Brownian motion conditioned to start and end at specified values over a fixed interval. Given W(0)=0 and W(T)=b, the conditional mean at time t is tb/T and the conditional variance is t(T−t)/T.",
        "The bridge is useful when simulating paths that must hit a known endpoint, such as conditional path generation in barrier-option calculations. It captures the distribution of intermediate values after conditioning on the endpoint rather than simulating an unconstrained path and discarding most draws.",
        "Conditioning changes the dependence structure across intermediate points. A bridge is not simply Brownian motion with a straight line added; its conditional variance shrinks to zero at both endpoints and its drift pulls the path toward the fixed terminal value."
      ],
      [
        "Simulation and discretization",
        "A Brownian path can be simulated on a grid by drawing independent normal increments with variance equal to each time-step length and taking cumulative sums. This construction directly enforces the independent Gaussian increment property at the grid points.",
        "For a fixed horizon T split into n equal intervals, each increment has standard deviation square-root(T/n). The simulated path is exact at the grid points for Brownian motion, although values between grid points remain unresolved unless an interpolation or bridge method is used.",
        "When Brownian motion drives a nonlinear stochastic differential equation, discretization introduces additional approximation error. Euler–Maruyama is simple, but strong and weak convergence rates depend on regularity and the model structure."
      ],
      [
        "Monte Carlo error and variance reduction",
        "A Monte Carlo estimate averages simulated payoffs, and its standard error typically decreases at a rate proportional to one over the square root of the number of independent paths. Reducing error by a factor of ten therefore requires roughly one hundred times as many paths.",
        "Antithetic variates pair normal shocks with their negatives, which can reduce variance when the resulting payoffs are negatively correlated. Control variates use a related payoff with a known expectation to remove predictable simulation noise.",
        "Variance reduction should be measured rather than assumed. Estimate the sample variance of the estimator across independent runs or use a valid standard-error calculation, and ensure that path dependence or conditioning has not invalidated the proposed technique."
      ],
      [
        "Financial uses and limitations",
        "Brownian motion underlies diffusion models for equity prices, interest rates, volatility factors, and continuous-time hedging. Its scaling and quadratic variation properties lead directly to geometric Brownian motion and Itô calculus.",
        "Actual financial prices can display jumps, stochastic volatility, volatility clustering, heavy tails, and trading-time effects. Brownian motion is therefore a tractable building block, not an empirical claim that all financial innovations are Gaussian and independent.",
        "Use Brownian models with clear calibration units, sensitivity analysis, and alternative specifications. For path-dependent derivatives, compare ordinary grid simulation with Brownian bridge corrections and monitor both sampling error and time-discretization error."
      ]
    ],
    "check": {
      "question": "For a Brownian bridge from 0 to b over [0,T], what is the conditional variance at time t?",
      "choices": [
        "t(T−t)/T",
        "t²/T",
        "T−t",
        "T²"
      ],
      "answer": 0,
      "explanation": "Conditioning on both endpoints gives variance t(T−t)/T, which is zero at t=0 and t=T and largest at the midpoint."
    },
    "code": {
      "prompt": "Compute the conditional mean and variance of a Brownian bridge at t=1 for T=4 and endpoint b=2.",
      "starterCode": "t=1.0\nT=4.0\nb=2.0\nmean=None\nvariance=None",
      "solutionCode": "t=1.0\nT=4.0\nb=2.0\nmean=t*b/T\nvariance=t*(T-t)/T",
      "testCode": "assert mean == 0.5\nassert variance == 0.75",
      "hint": "Apply the bridge formulas: mean t times b divided by T, variance t(T−t)/T."
    }
  }
];
const buildLesson = item => ({ minutes: 90, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Advanced methods and quantitative applications · Phase 17 Stage B', title: item.title, minutes: 90, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, ...body]) => ({ heading, body })), knowledgeCheck: { question: item.check.question, choices: item.check.choices, answer: item.check.answer, explanation: item.check.explanation }, codingExercise: item.code }] });
export const phase17DepthExpansionStageB = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));
