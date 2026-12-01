// Phase 16 · Stage 1B: rigorous mathematical foundations for quantitative finance.
// Additive lessons preserve all legacy course and lesson identifiers.
const S = (heading, body, formula = '', code = '', note = '') => ({ heading, body, formula, code, note });
const L = ({ id, chapter, title, minutes = 45, summary, objectives, keyTerms, sections, check, codingExercise }) => ({
  id, chapter, title, minutes, summary, objectives, keyTerms, sections,
  knowledgeCheck: check, codingExercise
});

export const phase16DepthExpansionStage1B = {
  'ordinary-differential-equations': {
    minutes: 90,
    outcomes: ['Solve first-order linear differential equations using integrating factors.','Analyze linear dynamic systems through eigenvalues and stability.','Translate continuous-time financial mechanisms into state-space models.'],
    lessons: [
      L({id:'ode-linear-equations-integrating-factors',chapter:'Ordinary differential equations · Deep dive',title:'First-order linear ODEs, integrating factors, and financial dynamics',minutes:45,
        summary:'Derive the integrating-factor method, interpret equilibrium and transient behavior, and apply linear differential equations to continuous-time balances and rates.',
        objectives:['Recognize separable and first-order linear ODEs.','Derive and apply an integrating factor.','Interpret steady states, time constants, and transient responses.'],
        keyTerms:['initial-value problem','linear ODE','integrating factor','equilibrium','homogeneous solution','particular solution'],
        sections:[
          S('From a dynamic mechanism to a differential equation',[
            'An ordinary differential equation describes how a state changes with one independent variable, commonly time. A balance, inventory, short rate, or continuously adjusted position can be modeled by specifying its instantaneous rate of change as a function of the current state and external inputs.',
            'A first-order equation contains the first derivative but no higher derivative. The initial value is essential because many different trajectories can satisfy the same differential equation; the condition x(0)=x₀ selects the trajectory relevant to the modeled starting state.',
            'Before solving, define the state variable, units, time scale, parameters, and sign convention. A rate measured per year must be paired with time in years, while an amount measured in currency should not be confused with a percentage or a rate of change.'
          ],'x′(t)=f(t,x(t));   x(0)=x₀'),
          S('Separable equations and exponential decay',[
            'An equation x′=a x is separable because the state-dependent term can be divided to obtain dx/x=a dt. Integrating both sides gives ln|x|=at+C, and exponentiating produces an exponential trajectory whose constant is determined by the initial condition.',
            'If a is negative, the state decays toward zero; if a is positive, it grows exponentially. The magnitude |a| determines the speed: the characteristic time 1/|a| indicates the scale over which a material fraction of the adjustment occurs.',
            'A mean-reverting state is often written x′=κ(μ−x), with κ positive. The solution approaches μ exponentially, so μ is the long-run equilibrium and κ controls the speed of adjustment rather than the direction of the equilibrium itself.'
          ],'x(t)=x₀e^(at);   x(t)=μ+(x₀−μ)e^(−κt)'),
          S('Linear equations and the integrating factor',[
            'A general first-order linear equation has the form x′+a(t)x=b(t). Multiplying by a carefully chosen function μ(t) makes the left side equal to the derivative of a product, turning the differential equation into an expression that can be integrated directly.',
            'The integrating factor is μ(t)=exp(∫a(t)dt). Since μ′=aμ, the product rule gives (μx)′=μx′+μ′x=μ(x′+ax)=μb. Integrating both sides recovers μx and then x after division by μ. This transforms the original equation into an exact product derivative.',
            'This derivation is preferable to memorizing a formula because it explains why the method works and exposes the role of the coefficient a(t). It also provides a direct implementation path: integrate the coefficient, exponentiate, integrate the transformed forcing term, and apply the initial condition.'
          ],'μ(t)=exp(∫a(t)dt);   x(t)=μ(t)⁻¹[C+∫μ(t)b(t)dt]'),
          S('Worked example: a balance with constant inflow',[
            'Suppose a reserve balance B(t) earns a continuously compounded rate r and receives an external contribution c per year. Its rate of change is B′=rB+c. Rearranging gives B′−rB=c, a first-order linear equation with constant coefficients.',
            'For r not equal to zero, the equilibrium is B*=−c/r when the equation is interpreted as an unrestricted mathematical model. The solution can be written B(t)=B*+[B(0)−B*]e^(rt), which separates the equilibrium component from the transient deviation.',
            'For a more economically familiar accumulation problem with withdrawals q, use B′=rB−q. A positive rate can amplify a deficit or a surplus; the equation alone does not impose a nonnegative balance, so contractual constraints or stopping rules may be needed in an application.'
          ],'B′−rB=c;   B(t)=−c/r+[B(0)+c/r]e^(rt)'),
          S('Homogeneous and particular solutions',[
            'A linear nonhomogeneous equation can be decomposed into a homogeneous solution and one particular solution. The homogeneous part describes how an initial deviation evolves without forcing, while the particular part accounts for the continuing input represented by b(t).',
            'For constant coefficients x′+ax=b with constant b, the homogeneous solution is Ce^(−at), and a constant particular solution is b/a when a is nonzero. Their sum is the general solution, with C chosen to satisfy the initial state.',
            'The decomposition is useful in economics and finance because it distinguishes persistence from forcing. A temporary shock changes the coefficient C, while a permanent change in the input can change the long-run level or steady-state relationship.'
          ],'x(t)=x_h(t)+x_p(t)'),
          S('Time constants, stability, and parameter interpretation',[
            'For the mean-reverting equation x′=κ(μ−x), the deviation y=x−μ satisfies y′=−κy. Its magnitude falls by a factor e^(−κt), so after one time constant 1/κ it has declined to e^(−1), or about 36.8%, of its initial magnitude.',
            'The equilibrium is asymptotically stable when κ is positive because nearby initial states converge toward μ. If κ is negative, deviations grow exponentially and the equilibrium is unstable. The sign of the coefficient therefore has a qualitative implication independent of the initial state.',
            'Estimated adjustment speeds have units of inverse time. A value quoted per month cannot be inserted into a model whose time variable is measured in years without conversion; otherwise the model can imply adjustment that is twelve times too fast or too slow.'
          ],'Half-life = ln(2)/κ for κ>0'),
          S('Numerical solution and diagnostic checks',[
            'When coefficients or forcing terms vary irregularly, a closed-form solution may not exist. Numerical solvers approximate the trajectory by advancing the state across a grid, using methods such as Euler, Runge–Kutta, or adaptive integration with local error controls.',
            'A numerical trajectory should be compared across step sizes and, where possible, against a known analytic solution. If halving the step changes the result materially, the original grid may be too coarse or the problem may be stiff relative to the chosen method.',
            'Check qualitative invariants as well as numerical error. A stable mean-reverting process should approach its equilibrium under the model assumptions; a solution that diverges may signal a sign error, a unit mismatch, unstable parameter values, or an implementation defect.'
          ],'Euler step: xₙ₊₁=xₙ+h f(tₙ,xₙ)'),
          S('Financial interpretation and model limitations',[
            'Linear ODEs appear in deterministic reserve roll-forwards, duration approximations, inventory and execution models, and mean-reverting state variables. They provide transparent benchmarks for understanding how a state reacts to continuous growth, decay, and external forcing.',
            'A deterministic ODE does not represent random shocks unless a stochastic term is added. Market prices and interest rates are uncertain, so deterministic trajectories are often best understood as conditional paths, expected-value approximations, or components of a broader stochastic model.',
            'Linearity can be a useful local approximation, but real systems may include thresholds, regime changes, constraints, feedback, and nonlinear adjustment. Validate the proposed dynamics against data, test parameter sensitivity, and state which mechanisms have deliberately been omitted.'
          ])
        ],
        check:{prompt:'For x′+a x=b with constant a≠0 and constant b, what is a valid integrating factor?',choices:['exp(∫b dt)','exp(a t)','a t + b','exp(−b t)'],answer:1,explanation:'The integrating factor is exp(∫a dt)=exp(at). Multiplication by it turns the left-hand side into the derivative of exp(at)x(t).'},
        codingExercise:{prompt:'For x′=−κ(x−μ), calculate x(t) at a specified horizon using the closed-form solution. Store the result in x_t.',starterCode:`kappa = 0.4
mu = 0.03
x0 = 0.08
time = 2.0
x_t = None`,testCode:`import math
expected = mu + (x0 - mu) * math.exp(-kappa * time)
assert abs(x_t - expected) < 1e-12
assert mu < x_t < x0`,hint:'The deviation from equilibrium decays exponentially: x(t)−μ=(x₀−μ)e^(−κt).',solutionCode:`import math
kappa = 0.4
mu = 0.03
x0 = 0.08
time = 2.0
x_t = mu + (x0 - mu) * math.exp(-kappa * time)`}
      }),
      L({id:'ode-linear-systems-stability-state-space',chapter:'Ordinary differential equations · Deep dive',title:'Linear systems, eigenvalues, stability, and state-space models',minutes:45,
        summary:'Move from one-dimensional dynamics to coupled systems and use eigenstructure to understand adjustment, oscillation, and stability.',
        objectives:['Write coupled dynamics in matrix form.','Relate eigenvalues to growth, decay, and oscillation.','Interpret state-space representations in financial modeling.'],
        keyTerms:['linear system','state vector','system matrix','eigenvalue','eigenvector','stability'],
        sections:[
          S('Why coupled systems require vectors',[
            'Many models contain several interacting state variables. A yield-curve model may track a level and slope factor, while an execution model may track inventory and the rate of order-flow imbalance. Each state can affect the rate of change of the others.',
            'Collecting states into a vector x(t) and coefficients into a matrix A gives the linear system x′=Ax. This notation is compact, makes dependencies explicit, and allows linear algebra to characterize the complete dynamic system.',
            'Initial conditions specify every component of the starting state. A two-dimensional system therefore needs two initial values, and a numerical implementation should preserve the ordering and units of the state vector consistently across every matrix operation.'
          ],'x′(t)=Ax(t),   x(0)=x₀'),
          S('The matrix exponential solution',[
            'The scalar equation x′=ax has solution x(t)=e^(at)x₀. The matrix analogue replaces the scalar exponential with the matrix exponential e^(At), defined by a power series or computed using numerical linear algebra.',
            'The solution x(t)=e^(At)x₀ satisfies the initial condition because e^(A·0) is the identity matrix. Differentiating the series term by term gives A e^(At), which verifies that the expression solves x′=Ax.',
            'For a constant forcing vector b, the system becomes x′=Ax+b. If A is invertible, the equilibrium solves Ax*+b=0, and the trajectory can be expressed as an equilibrium plus a homogeneous deviation from that equilibrium.'
          ],'x(t)=e^(At)x₀;   x*=−A⁻¹b when A is invertible'),
          S('Eigenvalues explain dynamic modes',[
            'An eigenvector v satisfies Av=λv. If the initial state lies exactly in that direction, the trajectory is e^(λt)v, so the eigenvalue describes the growth or decay rate of that mode without changing its direction.',
            'For a diagonalizable matrix, a general initial state can be decomposed into eigenvector directions. Each component evolves according to its own eigenvalue, and the long-run behavior is dominated by the modes with the largest real parts.',
            'A negative real part implies exponential decay, a positive real part implies growth, and a complex conjugate pair introduces oscillation through its imaginary component. The real part determines whether the oscillation’s amplitude decays or expands.'
          ],'Av=λv;   mode(t)∝e^(λt)'),
          S('Worked two-state stability example',[
            'Consider A=[[-2,0],[0,-0.5]]. The system is diagonal, so x₁(t)=x₁(0)e^(−2t) and x₂(t)=x₂(0)e^(−0.5t). Both modes decay, but the first state adjusts four times as fast in terms of its exponential rate.',
            'At t=2, the first mode retains e^(−4), approximately 1.83% of its initial value, while the second retains e^(−1), approximately 36.79%. The slower mode dominates the remaining system state even when it began smaller.',
            'This example illustrates why a single headline adjustment speed can be misleading for a multi-factor system. A model may contain several persistent modes, and estimated factor dynamics should be interpreted jointly rather than one coefficient at a time.'
          ],'x₁(t)=x₁₀e^(−2t);   x₂(t)=x₂₀e^(−0.5t)'),
          S('Complex eigenvalues and damped cycles',[
            'For a real system, complex eigenvalues occur in conjugate pairs. A pair α±iω generates combinations of e^(αt)cos(ωt) and e^(αt)sin(ωt), producing an oscillation with angular frequency |ω| and an envelope determined by α.',
            'If α is negative, the oscillations shrink over time; if α is zero, they persist at constant amplitude in the ideal linear model; if α is positive, they grow. The period associated with a nonzero angular frequency is 2π/|ω|.',
            'Oscillatory modes can arise in feedback systems, inventory-control rules, or simplified macro-financial state models. They should not automatically be interpreted as recurring market cycles because estimated dynamics may be sensitive to sample period and omitted variables.'
          ],'λ=α±iω;   period=2π/|ω|'),
          S('State-space form with inputs and observations',[
            'A state-space model separates latent state dynamics from observed measurements. The transition equation describes how the state evolves, while an observation equation maps the state into prices, spreads, returns, or other data that can be measured.',
            'A common continuous-time representation is x′=Ax+Bu and y=Cx+Du. The matrix B maps external inputs u into state changes, C maps states into observations, and D allows direct effects from inputs to observations.',
            'This separation is useful when a financial model contains latent factors that are not directly observable. It also clarifies what must be estimated, which parameters describe persistence, and which equations connect the hidden state to market data.'
          ],'x′=Ax+Bu;   y=Cx+Du'),
          S('Numerical estimation and stability diagnostics',[
            'When A is estimated from data, small sample changes can materially alter its eigenvalues, particularly when the matrix is nearly defective or the observations are noisy. Report uncertainty and compare estimates across rolling windows rather than treating one fitted matrix as fixed truth.',
            'For a discrete-time system xₜ₊₁=Fxₜ, stability requires every eigenvalue of F to lie inside the unit circle. This condition differs from continuous time, where negative real parts of the eigenvalues of A imply asymptotic stability.',
            'A reliable implementation checks matrix dimensions, eigenvalue calculations, reconstruction error, and the behavior of simulated paths. Compare numerical results with a simple diagonal benchmark before applying the same code to a larger estimated state system.'
          ],'Continuous-time stability: Re(λᵢ)<0; discrete-time stability: |λᵢ|<1'),
          S('Applications and limitations in quantitative finance',[
            'State-space systems support dynamic factor models, term-structure models, inventory control, and signal extraction. They allow multiple state variables to evolve jointly while noisy measurements provide incomplete evidence about the underlying process.',
            'A linear state equation is an approximation when the true system includes nonlinear feedback, constraints, jumps, or regime switches. A stable estimated matrix does not guarantee stable behavior under large shocks or outside the estimation sample.',
            'Use residual diagnostics, out-of-sample forecasts, parameter-stability analysis, and economically meaningful restrictions. State variables should have defensible interpretations, and any transformation or standardization should be documented so that coefficients remain interpretable.'
          ])
        ],
        check:{prompt:'For a continuous-time linear system x′=Ax, which eigenvalue condition implies asymptotic stability?',choices:['Every eigenvalue has positive real part','Every eigenvalue has negative real part','Every eigenvalue has absolute value below one','The trace of A must equal one'],answer:1,explanation:'Every mode decays when the real part of each eigenvalue is negative. The unit-circle criterion applies to discrete-time systems instead.'},
        codingExercise:{prompt:'For diagonal system A=diag(−2,−0.5), compute the state after t=2 from x0=[1,2]. Store the result as state_t.',starterCode:`import math
x0 = [1.0, 2.0]
time = 2.0
state_t = None`,testCode:`expected = [math.exp(-2*time), 2.0*math.exp(-0.5*time)]
assert len(state_t) == 2
assert all(abs(a-b) < 1e-12 for a,b in zip(state_t, expected))`,hint:'For a diagonal system, each coordinate evolves independently as x_i(t)=x_i(0) exp(λ_i t).',solutionCode:`import math
x0 = [1.0, 2.0]
time = 2.0
rates = [-2.0, -0.5]
state_t = [x * math.exp(rate * time) for x, rate in zip(x0, rates)]`}
      })
    ]
  },

  'partial-differential-equations': {
    minutes: 90,
    outcomes: ['Classify second-order PDEs and interpret initial and boundary conditions.','Explain diffusion equations and their finite-difference approximations.','Derive the Black–Scholes PDE from a locally hedged portfolio.'],
    lessons: [
      L({id:'pde-classification-diffusion-boundary-conditions',chapter:'Partial differential equations · Deep dive',title:'PDE classification, diffusion, and boundary-value problems',minutes:45,
        summary:'Understand how partial derivatives describe multidimensional evolution, why boundary conditions matter, and how diffusion equations smooth local disturbances.',
        objectives:['Distinguish elliptic, parabolic, and hyperbolic second-order PDEs.','Interpret initial and boundary conditions.','Explain diffusion and the heat-equation analogy.'],
        keyTerms:['partial derivative','elliptic PDE','parabolic PDE','hyperbolic PDE','initial condition','boundary condition','diffusion'],
        sections:[
          S('From ODEs to partial differential equations',[
            'An ODE describes an unknown function of one independent variable, while a PDE describes a function of two or more independent variables. In finance, an option value may depend simultaneously on time and an underlying asset price.',
            'Partial derivatives measure changes with respect to one input while holding the other inputs fixed. A time derivative describes how the value evolves, while a second derivative with respect to price measures curvature and controls diffusion-like behavior.',
            'A PDE generally requires more information than a single initial value. The domain, terminal or initial data, boundary conditions, coefficient functions, and regularity assumptions together determine the mathematical problem being solved.'
          ],'V=V(t,S);   V_t, V_S, V_SS'),
          S('Second-order classification in two variables',[
            'A general second-order linear PDE in two variables contains terms A u_xx+B u_xy+C u_yy together with lower-order derivatives and a source term. The sign of B²−4AC is used to classify the principal part under standard nondegenerate conditions.',
            'An elliptic equation has B²−4AC below zero, a parabolic equation has it equal to zero, and a hyperbolic equation has it above zero. The classification indicates broad qualitative behavior, although variable coefficients and degeneracy require more careful analysis.',
            'The Laplace equation is a canonical elliptic example, the heat equation is parabolic, and the wave equation is hyperbolic. These categories connect mathematical structure to equilibrium smoothing, diffusion over time, and propagation of disturbances.'
          ],'B²−4AC < 0: elliptic; =0: parabolic; >0: hyperbolic'),
          S('The heat equation as a diffusion model',[
            'The one-dimensional heat equation u_t=αu_xx describes how temperature spreads along a material. The coefficient α is diffusivity and determines the speed of smoothing; the same mathematical form appears in probability densities, filtering, and option-pricing equations.',
            'The second spatial derivative is positive at a local minimum and negative at a local maximum. Consequently, diffusion tends to flatten peaks and fill troughs, transferring influence from neighboring locations rather than preserving sharp isolated features.',
            'Diffusion is not a claim that asset prices literally behave like heat. The analogy concerns the form of the mathematical operator; the interpretation of the state variable, boundary conditions, and coefficient must come from the specific financial model.'
          ],'u_t=αu_xx,   α>0'),
          S('Initial conditions and boundary conditions',[
            'An initial condition specifies the entire spatial profile at a starting time, such as u(0,x)=g(x). A boundary condition specifies how the solution behaves at the edges of the spatial domain, for example a fixed value or a fixed spatial derivative.',
            'Dirichlet conditions prescribe the value of the solution, while Neumann conditions prescribe a normal derivative or flux. Robin conditions combine value and derivative. The choice reflects the physical or financial structure and can materially change the resulting solution.',
            'For an option-pricing PDE, the terminal payoff is typically known at maturity, while boundary conditions describe limiting option values as the underlying price becomes very small or very large. Omitting or misplacing these conditions can produce a numerically plausible but economically incorrect price.'
          ],'Initial/terminal data: u(T,x)=g(x); boundary data constrain u or its derivative'),
          S('Separation of variables and modal decay',[
            'For simple domains and linear PDEs, separation of variables assumes a product form such as u(t,x)=T(t)X(x). Substitution and division separate the time and space dependence, introducing a constant that leads to eigenvalue problems for the spatial component.',
            'Each spatial eigenfunction evolves with its own time coefficient. In the heat equation, higher-frequency spatial modes typically decay faster because their second derivatives have larger magnitudes, explaining why sharp irregularities smooth out rapidly.',
            'The full solution is assembled from modes whose coefficients are determined by the initial profile. This method provides analytical insight and benchmarks, even when practical financial PDEs require numerical methods because of variable coefficients or complex payoff boundaries.'
          ],'u(t,x)=Σₙ cₙ e^(−α λₙ²t)Xₙ(x) in a suitable eigenfunction basis'),
          S('Finite-difference discretization',[
            'A finite-difference method replaces derivatives with algebraic approximations on a grid. A central second difference approximates curvature, while a forward or backward difference approximates a time derivative depending on the direction of the time-stepping scheme.',
            'For the heat equation on a uniform grid, the explicit update combines the current value with neighboring spatial values. The ratio αΔt/(Δx)² controls the weight placed on neighboring nodes and is central to stability for the standard explicit scheme.',
            'Grid refinement should be performed in both time and space. A small time step cannot fully compensate for a coarse spatial grid, and a fine spatial grid can make the explicit method require very small time steps for stability.'
          ],'uᵢⁿ⁺¹=uᵢⁿ+r(uᵢ₊₁ⁿ−2uᵢⁿ+uᵢ₋₁ⁿ),   r=αΔt/(Δx)²'),
          S('Stability, convergence, and the CFL restriction',[
            'A numerical scheme is stable when small perturbations in the computed values do not grow uncontrollably as the algorithm advances. Stability is a property of the discretization and its parameters, not simply a matter of using more decimal places.',
            'For the standard one-dimensional explicit heat-equation scheme, a common stability condition is r≤1/2. If the grid violates this restriction, numerical oscillations or explosive values can appear even though the continuous heat equation is well behaved.',
            'Consistency means the discrete equation approximates the differential equation as the grid is refined. Convergence means the numerical solution approaches the exact solution under refinement; stability, consistency, regularity, and boundary implementation all contribute to trustworthy results.'
          ],'Explicit heat scheme: αΔt/(Δx)² ≤ 1/2 is a standard sufficient restriction'),
          S('Applications and modeling judgment',[
            'Diffusion-type PDEs appear in option pricing, filtering, term-structure models, and certain risk-factor dynamics. They connect local curvature with time evolution and provide a framework for deriving or numerically solving values over a multidimensional domain.',
            'The PDE alone does not determine the correct financial model. One must specify the stochastic dynamics, pricing measure, instrument payoff, exercise rights, transaction costs, and boundary behavior; different assumptions can lead to different equations and numerical solutions.',
            'Use analytical benchmarks where possible, test limiting cases, report grid and boundary choices, and compare multiple discretizations. Numerical stability is necessary but not sufficient: the model inputs and financial assumptions must also be defensible.'
          ])
        ],
        check:{prompt:'Which classification applies to the standard heat equation u_t=αu_xx?',choices:['Elliptic','Parabolic','Hyperbolic','It is not a second-order PDE'],answer:1,explanation:'The heat equation is parabolic. Its second spatial derivative governs diffusion over time.'},
        codingExercise:{prompt:'Compute one explicit heat-equation update at an interior node using r=0.2 and neighboring values [1.0, 2.0, 1.0]. Store the updated center value as center_next.',starterCode:`r = 0.2
left = 1.0
center = 2.0
right = 1.0
center_next = None`,testCode:`expected = center + r * (left - 2*center + right)
assert abs(center_next - expected) < 1e-12
assert abs(center_next - 1.6) < 1e-12`,hint:'Use u_new = u_center + r × (u_left − 2u_center + u_right).',solutionCode:`r = 0.2
left = 1.0
center = 2.0
right = 1.0
center_next = center + r * (left - 2*center + right)`}
      }),
      L({id:'pde-black-scholes-derivation',chapter:'Partial differential equations · Deep dive',title:'Deriving the Black–Scholes PDE and its financial boundary conditions',minutes:45,
        summary:'Derive the pricing equation from geometric Brownian motion and dynamic replication, then connect the PDE to terminal payoffs and numerical valuation.',
        objectives:['Apply Itô’s lemma to an option value under geometric Brownian motion.','Construct a delta-hedged portfolio and eliminate the local diffusion term.','State terminal and boundary conditions for European options.'],
        keyTerms:['geometric Brownian motion','Itô’s lemma','delta hedge','risk-neutral rate','terminal condition','Black–Scholes PDE'],
        sections:[
          S('Specify the underlying process and pricing object',[
            'The classical Black–Scholes framework assumes the underlying asset follows geometric Brownian motion under the real-world measure, with constant drift μ and volatility σ. The asset price remains positive in the continuous model and has lognormal distributions over fixed horizons.',
            'A derivative value V(t,S) depends on time and the underlying price. The objective is to determine a no-arbitrage value under assumptions that permit continuous trading, frictionless hedging, and a constant risk-free rate over the modeled horizon.',
            'The PDE derivation uses local replication rather than simply replacing the expected return μ with the risk-free rate. The drift disappears because a hedge is constructed that removes the instantaneous random component from the portfolio.'
          ],'dS=μSdt+σS dW'),
          S('Apply Itô’s lemma to the derivative value',[
            'Itô’s lemma extends the chain rule to functions of stochastic processes. For V(t,S), the differential contains a time term, a first derivative with respect to S, and a second derivative term arising from the quadratic variation of the Brownian component.',
            'The second-order contribution is one half σ²S²V_SS dt. It is not an optional correction: Brownian increments have variance proportional to dt, so their squared increments contribute at the same order as ordinary time increments in the stochastic calculus limit.',
            'The resulting expression separates predictable terms from the random dW term. That decomposition identifies the number of units of the underlying needed to offset the local randomness of the derivative position.'
          ],'dV=[V_t+μS V_S+½σ²S²V_SS]dt+σS V_S dW'),
          S('Construct the delta-hedged portfolio',[
            'Consider a portfolio that is short one derivative and long Δ units of the underlying. Its value is Π=−V+ΔS. Choosing Δ=V_S removes the dW term because the derivative exposure to the Brownian shock is locally matched by the underlying position.',
            'After cancellation, the portfolio has no instantaneous diffusion risk under the model. Its local change is determined by time decay and curvature terms, together with the financing effect from the underlying holding.',
            'The hedge is local and continuous-time. In practice, hedges are discrete, trading costs and market impact exist, volatility is uncertain, and the portfolio can become exposed between rebalancing times. The idealized construction is a pricing benchmark, not a guarantee of riskless real-world execution.'
          ],'Δ=V_S;   dΠ=[−V_t−½σ²S²V_SS]dt'),
          S('Impose no-arbitrage financing',[
            'Under the frictionless assumptions, a locally riskless portfolio must earn the risk-free rate. Equating the portfolio change to rΠdt links the derivative’s time decay and curvature to its value and delta exposure.',
            'Substituting Π=−V+SV_S gives −V_t−½σ²S²V_SS=r(−V+SV_S). Rearranging produces the Black–Scholes partial differential equation with the risk-free rate multiplying the first derivative and the value term. Every term has units of value per unit time.',
            'The real-world drift μ has disappeared from the final pricing equation. This is a consequence of the replicating argument and no-arbitrage assumptions; it does not mean the asset’s expected return is irrelevant to every investment or forecasting problem.'
          ],'V_t+½σ²S²V_SS+rS V_S−rV=0'),
          S('Terminal payoff and backward solution',[
            'A European call with strike K and maturity T has terminal value max(S−K,0). This terminal payoff provides the condition at t=T, and the PDE is solved backward in time to find the value at earlier dates.',
            'The derivative value is not determined by the PDE alone. The payoff, maturity, model parameters, and boundary behavior together define the pricing problem, just as a heat equation needs initial and boundary conditions.',
            'For a put, the terminal payoff is max(K−S,0). Put-call relationships can provide independent checks on numerical or closed-form calculations when the assumptions and discounting conventions are consistent.'
          ],'V(T,S)=max(S−K,0) for a European call'),
          S('Boundary behavior and limiting checks',[
            'As the underlying price approaches zero, a European call approaches zero under the classical model, while a European put approaches the discounted strike for positive rates and no dividends. These limits guide numerical boundary conditions at the low-price edge.',
            'For a call with a very large underlying price, the option behaves approximately like the asset minus the present value of the strike. The corresponding put approaches zero. These asymptotic conditions help determine the far-field boundary used in a finite computational domain.',
            'Boundary choices should be tested by expanding the domain and checking whether the value near the region of interest changes materially. A boundary that is too close can contaminate the interior solution even when the numerical scheme itself is stable.'
          ]),
          S('Dividends, extensions, and model changes',[
            'For a continuous dividend yield q, the underlying’s expected growth under the pricing measure changes and the PDE includes a term involving (r−q)S V_S. The dividend convention must match the instrument and the model’s treatment of cash distributions.',
            'American exercise introduces an inequality and an optimal stopping feature, generally producing a free-boundary problem rather than the same European terminal-value problem. Early exercise decisions depend on payoff, rates, dividends, and the state of the underlying.',
            'Local volatility, stochastic volatility, jumps, transaction costs, and discrete hedging each alter assumptions and often the resulting pricing equation. One should not apply the classical Black–Scholes formula mechanically when the instrument or market structure violates material assumptions.'
          ],'With continuous yield q: V_t+½σ²S²V_SS+(r−q)S V_S−rV=0'),
          S('Numerical valuation and verification',[
            'A finite-difference solver maps time and asset price onto a grid and approximates the PDE derivatives. Explicit, implicit, and Crank–Nicolson schemes differ in stability, accuracy, and computational cost, so the choice should be justified by payoff smoothness and grid requirements.',
            'The terminal payoff has a kink at the strike, which can reduce the observed convergence order near maturity. Grid alignment, smoothing techniques, and adequate resolution around the strike may be important for accurate prices and Greeks.',
            'Verify the solver against the analytical European price, put-call parity, monotonicity, limiting values, and grid refinement. A matching price at one point is not sufficient: test a range of strikes, maturities, volatilities, and underlying values.'
          ])
        ],
        check:{prompt:'Why does the real-world drift μ disappear from the classical Black–Scholes PDE?',choices:['It is assumed to be zero in the asset process','The delta hedge removes the instantaneous diffusion exposure, and no-arbitrage financing determines the drift of the hedged portfolio','The derivative has no exposure to the underlying','Volatility replaces every drift term algebraically'],answer:1,explanation:'The replicating portfolio eliminates the local Brownian risk. Under no arbitrage, the locally riskless portfolio must earn the risk-free rate, which removes μ from the PDE.'},
        codingExercise:{prompt:'Evaluate the Black–Scholes PDE residual for a supplied set of derivatives and parameters. Store it as residual; an exact solution should produce zero within tolerance.',starterCode:`S = 100.0
r = 0.05
sigma = 0.20
V = 10.0
V_t = -5.0
V_S = 0.6
V_SS = 0.02
residual = None`,testCode:`expected = V_t + 0.5*sigma**2*S**2*V_SS + r*S*V_S - r*V
assert abs(residual - expected) < 1e-12
assert abs(residual - 1.5) < 1e-12`,hint:'Substitute the derivatives into V_t + 0.5 σ² S² V_SS + r S V_S − r V.',solutionCode:`S = 100.0
r = 0.05
sigma = 0.20
V = 10.0
V_t = -5.0
V_S = 0.6
V_SS = 0.02
residual = V_t + 0.5*sigma**2*S**2*V_SS + r*S*V_S - r*V`}
      })
    ]
  },

  'numerical-analysis': {
    minutes: 90,
    outcomes: ['Distinguish conditioning, stability, truncation error, and round-off error.','Apply and assess root-finding, interpolation, and quadrature methods.','Use convergence checks when implementing numerical models.'],
    lessons: [
      L({id:'numerical-error-conditioning-root-finding',chapter:'Numerical analysis · Deep dive',title:'Floating-point error, conditioning, and root-finding algorithms',minutes:45,
        summary:'Understand why numerical answers can be inaccurate even when code runs correctly, and select root solvers based on conditioning and convergence behavior.',
        objectives:['Distinguish truncation and floating-point round-off error.','Interpret condition numbers and algorithmic stability.','Compare bisection and Newton methods.'],
        keyTerms:['floating-point arithmetic','round-off error','truncation error','conditioning','stability','bisection','Newton method'],
        sections:[
          S('Numerical analysis is part of model design',[
            'A mathematical model may be well defined while its numerical implementation is inaccurate. Computers store finite representations of real numbers, approximate derivatives and integrals, and solve equations with algorithms that have finite tolerances and finite computational resources.',
            'The numerical analyst asks several different questions: is the mathematical problem sensitive to input changes, does the algorithm amplify computational error, and is the discretization accurate enough for the intended use? These questions cannot be answered by checking whether the program executes without exceptions.',
            'Financial calculations can magnify small errors through repeated compounding, matrix inversion, calibration, or optimization. A tiny error in an intermediate variable may create a meaningful valuation or risk difference when the model is poorly conditioned.'
          ]),
          S('Floating-point representation and round-off',[
            'Most decimal fractions cannot be represented exactly in binary floating-point. A stored number is therefore a nearby representable value, and arithmetic operations introduce rounding. Repeating operations can accumulate error or cancel significant digits.',
            'Subtractive cancellation occurs when nearly equal numbers are subtracted. For example, calculating a small difference between two large present values can lose precision because leading digits cancel, leaving a result dominated by representation error.',
            'A robust implementation avoids unnecessary cancellation, uses numerically stable formulas, and does not compare floating-point results with exact equality unless the values are known to be exactly representable. Tolerances should reflect scale and the purpose of the calculation.'
          ],'Floating-point model: fl(a ∘ b)=(a ∘ b)(1+δ), with |δ| bounded by unit round-off under standard assumptions'),
          S('Truncation error from approximate methods',[
            'Truncation error arises when an infinite process or continuous object is replaced by a finite approximation. A finite-difference derivative replaces a limit with a nonzero step, while numerical integration replaces a continuum of values with a finite weighted sum.',
            'For a smooth function, the forward difference has first-order error in the step size, while a central difference generally has second-order truncation error. A smaller step often improves the approximation initially, but eventually round-off can dominate.',
            'The best step size is therefore not always the smallest possible value. Choose a scale appropriate to the function, compare multiple step sizes, and use analytic derivatives or high-precision benchmarks when available.'
          ],'Forward difference: O(h); central difference: O(h²) for sufficiently smooth functions'),
          S('Conditioning: sensitivity of the mathematical problem',[
            'Conditioning describes how much the exact solution can change when the input data changes slightly. A well-conditioned problem has a modest response to small perturbations, whereas an ill-conditioned problem can be extremely sensitive even if solved with a stable algorithm.',
            'For a differentiable scalar function, relative condition can be approximated by |x f′(x)/f(x)| when the quantities are nonzero. For a nonsingular matrix, the condition number κ(A)=||A|| ||A⁻¹|| measures sensitivity of linear-system solutions to perturbations.',
            'An algorithm cannot generally repair a fundamentally ill-conditioned problem. Regularization, reparameterization, additional data, or a different formulation may be needed; reporting many decimal places does not remove uncertainty embedded in the problem.'
          ],'κ(A)=||A||·||A⁻¹||'),
          S('Algorithmic stability and backward error',[
            'Stability concerns how an algorithm handles perturbations introduced during computation. A backward-stable algorithm produces a computed answer that is the exact solution to a nearby problem, even if the nearby input differs slightly from the original data.',
            'Backward error is often more informative than raw forward error because it asks how much the input would need to change to explain the computed answer exactly. Forward error measures the difference between computed and true outputs, and conditioning connects the two concepts.',
            'For linear systems, QR or singular-value methods are generally preferable to explicitly computing an inverse and multiplying it by the response vector. The choice of algorithm should reflect conditioning, dimension, sparsity, and the required accuracy.'
          ],'Forward error ≈ condition number × backward error, under suitable local assumptions'),
          S('Bisection: guaranteed progress with a bracket',[
            'Bisection begins with an interval [a,b] where a continuous function has opposite signs at the endpoints. The intermediate value theorem guarantees at least one root within the interval, and evaluating the midpoint identifies a half-interval that retains a sign change.',
            'After n iterations, the interval width is (b−a)/2ⁿ. This gives a transparent error bound for the midpoint estimate and makes bisection reliable when a valid bracket exists, even if the function is not differentiable.',
            'The method is usually slower than Newton’s method near a simple root, but its dependable contraction makes it valuable as a fallback or safeguard in calibration routines where a failed solver could compromise an entire valuation batch.'
          ],'Interval width after n iterations: (b−a)/2ⁿ'),
          S('Newton’s method and convergence risk',[
            'Newton’s method uses a local linear approximation to find a root. At each iteration it moves from the current guess by subtracting the ratio of the function value to its derivative, which can converge rapidly near a simple root.',
            'Quadratic convergence requires suitable smoothness and a sufficiently close starting point. A zero or tiny derivative, a poor initial guess, or a discontinuity can produce enormous steps, oscillation, or divergence rather than a solution.',
            'A safeguarded Newton method can maintain a valid bracket and reject steps that leave it or fail to improve the residual. This combines local speed with the global reliability of an interval-based method.'
          ],'xₙ₊₁=xₙ−f(xₙ)/f′(xₙ)'),
          S('A disciplined numerical workflow',[
            'Start by identifying the mathematical problem and the accuracy required by the downstream decision. Determine whether an exact benchmark exists, inspect scale and units, and check whether the problem is sensitive to plausible input perturbations.',
            'Select an algorithm with known convergence and stability properties, record tolerances and iteration limits, and verify the result using residuals or independent methods. A solver returning a success flag is useful evidence, but it is not a substitute for an independent check.',
            'For financial calibration, retain diagnostics such as residual norms, bracket widths, iteration counts, condition estimates, and failed starting points. These diagnostics make the calculation auditable and help distinguish market-data problems from numerical-method problems.'
          ])
        ],
        check:{prompt:'Which statement best distinguishes conditioning from algorithmic stability?',choices:['Conditioning describes the input problem; stability describes how the algorithm handles computational perturbations','Conditioning and stability are synonyms','Stability depends only on decimal display precision','Conditioning is relevant only to differential equations'],answer:0,explanation:'Conditioning is an intrinsic sensitivity of the mathematical problem. Stability concerns whether an algorithm amplifies or controls computational errors.'},
        codingExercise:{prompt:'Use bisection to approximate the positive root of f(x)=x²−2 on [1,2] after 40 iterations. Store the midpoint as root.',starterCode:`a = 1.0
b = 2.0
iterations = 40
root = None`,testCode:`assert abs(root - 2**0.5) < 1e-10
assert a <= root <= b`,hint:'At each iteration, evaluate the midpoint. Keep the half-interval whose endpoints have opposite signs.',solutionCode:`a = 1.0
b = 2.0
iterations = 40
for _ in range(iterations):
    mid = (a + b) / 2
    if (a*a - 2) * (mid*mid - 2) <= 0:
        b = mid
    else:
        a = mid
root = (a + b) / 2`}
      }),
      L({id:'numerical-interpolation-quadrature-finite-differences',chapter:'Numerical analysis · Deep dive',title:'Interpolation, numerical integration, and convergence studies',minutes:45,
        summary:'Build numerical approximations for curves, derivatives, and integrals, then evaluate their accuracy through refinement and error analysis.',
        objectives:['Construct linear interpolation and interpret its approximation error.','Apply trapezoidal and Simpson quadrature.','Estimate convergence through grid refinement.'],
        keyTerms:['interpolation','extrapolation','trapezoidal rule','Simpson’s rule','finite difference','grid refinement','convergence order'],
        sections:[
          S('Interpolation is a model between observed points',[
            'Interpolation estimates a value between known observations. In a financial curve, observed maturities may be sparse while valuation requires discount factors at many cash-flow dates, so a rule is needed to map market quotes into a continuous or sufficiently dense term structure.',
            'Linear interpolation joins adjacent data points with a straight line. It is easy to explain and local, but its derivative changes abruptly at nodes and it may not preserve positivity, monotonicity, or financial relationships unless these properties are checked.',
            'Extrapolation estimates beyond the observed range and is materially different from interpolation. A curve can behave plausibly inside the quoted maturities but become unrealistic beyond them, so extrapolation policy should be explicit and stress-tested.'
          ]),
          S('Derive the linear interpolation formula',[
            'Given points (x₀,y₀) and (x₁,y₁), linear interpolation assumes the approximating function has constant slope between the points. The slope is (y₁−y₀)/(x₁−x₀), and the value at x is obtained by advancing from y₀ by that slope times x−x₀.',
            'The normalized coordinate θ=(x−x₀)/(x₁−x₀) gives y(x)=(1−θ)y₀+θy₁. If x lies between the endpoints, θ lies between zero and one and the interpolated value is a convex combination of the endpoint values.',
            'Linear interpolation is exact for linear functions. For curved functions, the error depends on the second derivative and the square of the interval width, so narrower intervals usually improve approximation when the function is sufficiently smooth.'
          ],'y(x)=y₀+(y₁−y₀)(x−x₀)/(x₁−x₀)'),
          S('Interpolation choices for financial curves',[
            'A zero-rate curve, a discount-factor curve, and a forward-rate curve are not interchangeable interpolation targets. Interpolating one object and deriving another can produce different results, even when the market nodes are identical.',
            'Some interpolation methods preserve monotonicity or avoid overshooting, while high-degree global polynomials can oscillate near endpoints. Shape-preserving piecewise methods can be useful, but their smoothness and implications for derived forwards should be examined.',
            'Document the interpolated variable, compounding convention, extrapolation rule, node set, and date basis. A model that silently changes interpolation between valuation runs can create unexplained price and risk differences.'
          ]),
          S('Trapezoidal integration from geometric areas',[
            'The trapezoidal rule approximates the area under a function by joining adjacent observations with straight segments. Each subinterval contributes the average of its endpoint heights multiplied by the interval width, which produces a simple composite integration formula.',
            'For a smooth function, the composite trapezoidal error typically decreases proportionally to the square of the grid spacing. The rule is robust and easy to implement, although it may require a fine grid for sharply curved integrands.',
            'When integrating discounted cash-flow rates, the grid should represent the timing of actual payment or accrual changes. A mathematically fine grid cannot compensate for missing contractual cash flows or an incorrect discount curve.'
          ],'∫ₐᵇf(x)dx ≈ h[½f(x₀)+Σᵢ₌₁ⁿ⁻¹f(xᵢ)+½f(xₙ)]'),
          S('Simpson’s rule and its conditions',[
            'Simpson’s one-third rule approximates the integrand by quadratic polynomials over pairs of equal-width subintervals. It combines endpoint values with alternating weights on interior nodes and can be more accurate than the trapezoidal rule for sufficiently smooth functions.',
            'The standard composite Simpson formula requires an even number of subintervals and equally spaced nodes. Its high nominal accuracy depends on smoothness; discontinuities, payoff kinks, and irregular grids can reduce the advantage.',
            'A numerical method should be chosen for the function actually being integrated. Test whether the integrand is smooth, split the interval at known discontinuities, and compare with a simpler method or analytic solution before relying on a high-order formula.'
          ],'Composite Simpson: (h/3)[f₀+fₙ+4Σ odd fᵢ+2Σ even interior fᵢ]'),
          S('Finite differences for derivatives',[
            'Finite differences estimate derivatives from nearby function evaluations. Forward and backward formulas use one-sided points, while the central formula uses observations on both sides and cancels the leading first-order error for a smooth function.',
            'For a second derivative, a central three-point formula combines f(x+h), f(x), and f(x−h). This is widely used in PDE solvers and numerical Greeks, but it can be sensitive to grid size and function smoothness.',
            'A derivative estimate should be tested over several step sizes. If the result changes dramatically, the function may be nonsmooth, the step may be poorly scaled, or round-off error may be competing with truncation error.'
          ],'f′(x)≈[f(x+h)−f(x−h)]/(2h);   f″(x)≈[f(x+h)−2f(x)+f(x−h)]/h²'),
          S('Grid refinement and observed convergence order',[
            'Grid refinement repeats a calculation at successively smaller mesh widths. If an error behaves like C hᵖ, halving h should reduce the error by approximately 2ᵖ once the asymptotic regime has been reached and other error sources remain controlled.',
            'Observed order can be estimated from the ratio of errors across two grid sizes. A ratio near four when h is halved suggests second-order convergence, while a ratio near two suggests first-order behavior, provided the reference solution is sufficiently accurate.',
            'Refinement studies should vary one source of discretization at a time. If both time and space grids change simultaneously, it becomes difficult to identify which component controls the observed error or whether a stability restriction has been violated.'
          ],'p≈log₂(E(h)/E(h/2))'),
          S('Financial examples, checks, and error budgets',[
            'Interpolation supports yield curves and volatility surfaces, quadrature supports present values and probability calculations, and finite differences support sensitivities and PDE pricing. Each task uses numerical approximation but has different structural constraints and accuracy requirements.',
            'A useful error budget separates market-data uncertainty, calibration error, interpolation error, discretization error, solver tolerance, and floating-point effects. Improving one numerical component may have little practical impact when another uncertainty dominates the final price.',
            'Use limiting checks and independent benchmarks: zero volatility, zero rates, simple polynomial integrands, known analytic derivatives, and refined grids. Record method choices and tolerances so results can be reproduced and explained during model review.'
          ])
        ],
        check:{prompt:'For a smooth function in its asymptotic regime, what is the expected error reduction when a second-order method halves its grid spacing?',choices:['Approximately one half','Approximately one quarter','Approximately one eighth','No predictable change'],answer:1,explanation:'If error is proportional to h², replacing h by h/2 multiplies the error by (1/2)²=1/4.'},
        codingExercise:{prompt:'Approximate the integral of f(x)=x² from 0 to 1 using the composite trapezoidal rule with n=100 intervals. Store it as integral_estimate.',starterCode:`n = 100
integral_estimate = None`,testCode:`assert abs(integral_estimate - 1/3) < 5e-5
assert integral_estimate > 1/3`,hint:'Use h=1/n and sum half-weighted endpoints plus all interior function values.',solutionCode:`n = 100
h = 1.0 / n
values = [(i*h)**2 for i in range(n+1)]
integral_estimate = h * (0.5*values[0] + sum(values[1:-1]) + 0.5*values[-1])`}
      })
    ]
  },

  'mathematical-optimization': {
    minutes: 90,
    outcomes: ['Formulate optimization problems with objectives, constraints, and decision variables.','Use gradients, Hessians, and Lagrange multipliers to characterize optima.','Select numerical optimization methods based on problem structure.'],
    lessons: [
      L({id:'optimization-calculus-constraints-lagrange',chapter:'Mathematical optimization · Deep dive',title:'First- and second-order conditions, constraints, and Lagrange multipliers',minutes:45,
        summary:'Translate decision problems into mathematical optimization and use derivatives to characterize local and constrained solutions.',
        objectives:['Classify local minima and maxima using gradients and Hessians.','Derive first-order conditions for equality-constrained optimization.','Interpret multipliers as marginal values of constraints.'],
        keyTerms:['decision variable','objective function','feasible set','gradient','Hessian','Lagrangian','Lagrange multiplier'],
        sections:[
          S('Formulate the decision problem',[
            'An optimization problem chooses decision variables to minimize or maximize an objective subject to constraints. In portfolio construction, the variables may be portfolio weights, the objective may be variance or expected utility, and constraints may represent budget, leverage, turnover, or exposure limits.',
            'A mathematical formulation must specify the feasible set, units, sign conventions, and whether variables are continuous, discrete, or mixed. Ambiguity at this stage leads to solvers that return numerically valid answers to the wrong economic problem.',
            'Optimization is not the same as forecasting. An optimizer takes a specified objective and estimated inputs and returns a decision that is best under those assumptions; it cannot guarantee that expected returns, covariances, or constraints are accurate.'
          ],'minimize or maximize f(x) subject to gᵢ(x)≤0 and hⱼ(x)=0'),
          S('Unconstrained first-order conditions',[
            'For a differentiable scalar objective f(x), an interior local optimum must have zero gradient. This condition identifies stationary points, but it does not distinguish a minimum from a maximum or saddle point.',
            'In one dimension, the second derivative provides a local curvature test: a positive second derivative at a stationary point indicates a strict local minimum, while a negative second derivative indicates a strict local maximum when the usual regularity conditions hold.',
            'In several dimensions, the Hessian matrix contains all second partial derivatives. Positive definiteness at a stationary point gives a strict local minimum, negative definiteness gives a strict local maximum, and an indefinite Hessian indicates saddle curvature.'
          ],'∇f(x*)=0;   H_f(x*)≻0 for a strict local minimum'),
          S('Worked example: quadratic minimization',[
            'Consider f(x)=½(x−3)²+2. Its derivative is x−3, so the stationary point is x*=3. The second derivative is 1, which is positive, confirming a strict minimum; the objective value there is 2.',
            'The same reasoning extends to f(x)=½(x−a)ᵀQ(x−a), where Q is symmetric positive definite. The gradient is Q(x−a), and the unique stationary point is x=a because positive definiteness ensures positive curvature in every nonzero direction.',
            'This structure appears in least-squares estimation and quadratic risk penalties. The location a represents the preferred target, while Q determines how heavily deviations are penalized in different directions.'
          ],'∇f(x)=Q(x−a);   H_f(x)=Q'),
          S('Equality constraints and the Lagrangian',[
            'Suppose a differentiable objective f(x) is optimized subject to h(x)=0. The Lagrangian combines the objective with the constraint multiplied by a scalar λ, allowing the constrained problem to be studied through derivatives of one expression.',
            'For a minimization problem with one regular equality constraint, the first-order conditions are ∇f(x*)+λ∇h(x*)=0 and h(x*)=0. The objective gradient is therefore parallel to the constraint gradient at a regular constrained optimum.',
            'The multiplier λ measures the local sensitivity of the optimal value to a change in the constraint right-hand side, under regularity and differentiability assumptions. Its sign and interpretation depend on the exact Lagrangian convention used in the formulation.'
          ],'L(x,λ)=f(x)+λh(x);   ∇ₓL=0,   h(x)=0'),
          S('Worked portfolio budget constraint',[
            'Consider minimizing w₁²+w₂² subject to w₁+w₂=1. The Lagrangian is w₁²+w₂²+λ(w₁+w₂−1). Differentiating gives 2w₁+λ=0 and 2w₂+λ=0, so the two weights must be equal. The symmetry of the problem is reflected directly in the first-order conditions.',
            'The budget constraint then gives w₁=w₂=0.5. The Hessian of the objective is 2I, which is positive definite, so the candidate is a strict minimum on the feasible line.',
            'The example is deliberately simple, but it illustrates the geometry: the objective’s level sets are circles and the feasible set is a line. At the solution, the lowest reachable circle is tangent to the feasible line, so their gradients are parallel.'
          ],'w₁*=w₂*=1/2'),
          S('Inequality constraints and active boundaries',[
            'A constraint g(x)≤0 may be inactive when the optimum lies strictly inside the feasible region, or active when it holds with equality. Active constraints can prevent the unconstrained optimum from being feasible and change the relevant first-order conditions.',
            'For a differentiable minimization problem with suitable constraint qualifications, Karush–Kuhn–Tucker conditions combine stationarity, primal feasibility, dual feasibility, and complementary slackness. Multipliers associated with inactive inequality constraints are zero under the standard formulation.',
            'Constraints should reflect genuine economic or operational requirements. Adding arbitrary bounds can stabilize a numerical result but may also conceal poor estimates or materially change the investment decision; every restriction should have a documented rationale.'
          ],'gᵢ(x)≤0;   λᵢ≥0;   λᵢgᵢ(x)=0 under the standard minimization convention'),
          S('Second-order conditions and local geometry',[
            'First-order conditions identify candidates, while second-order conditions examine curvature along feasible directions. Under constraints, the relevant curvature is associated with the Lagrangian Hessian restricted to directions that preserve active constraints to first order.',
            'A positive-definite Hessian in every feasible direction supports a strict local minimum. If curvature is flat or indefinite along feasible directions, first-order stationarity alone does not establish a local minimum.',
            'Numerically, Hessians can be estimated inaccurately when objectives are noisy or computed through simulation. Use analytic derivatives or automatic differentiation when available, and validate derivative calculations with finite differences over multiple step sizes.'
          ]),
          S('Optimization workflow and model risk',[
            'A robust workflow separates model specification, input estimation, solver configuration, and post-solution diagnostics. Check feasibility independently, recompute the objective, and verify that reported multipliers and constraints satisfy the stated tolerance.',
            'Different starting values can lead to different local solutions in nonconvex problems. Use multiple starts, benchmark heuristics, and out-of-sample evaluation where appropriate; a solver’s success flag does not prove global optimality.',
            'In finance, optimal allocations are sensitive to noisy expected returns and covariance estimates. Compare the optimized decision with simple baselines, perturb inputs, impose defensible constraints, and report turnover and transaction costs before interpreting a mathematical optimum as an implementable portfolio.'
          ])
        ],
        check:{prompt:'For an interior differentiable local minimum of an unconstrained function, which condition is necessary?',choices:['The gradient equals zero','The Hessian must be the identity matrix','The objective must equal zero','Every second derivative must equal one'],answer:0,explanation:'At an interior differentiable optimum, the gradient must vanish. Additional curvature conditions are needed to classify the stationary point.'},
        codingExercise:{prompt:'Solve the simple equality-constrained problem min(w1²+w2²) subject to w1+w2=1. Store the solution in weights.',starterCode:`weights = None`,testCode:`assert len(weights) == 2
assert abs(weights[0] + weights[1] - 1.0) < 1e-12
assert abs(weights[0] - 0.5) < 1e-12
assert abs(weights[1] - 0.5) < 1e-12`,hint:'The symmetric objective and symmetric budget imply equal weights. Verify feasibility and the first-order conditions.',solutionCode:`weights = [0.5, 0.5]`}
      }),
      L({id:'optimization-gradient-newton-portfolio',chapter:'Mathematical optimization · Deep dive',title:'Gradient methods, Newton methods, and portfolio optimization',minutes:45,
        summary:'Compare practical numerical optimizers and connect quadratic optimization to mean–variance portfolio decisions.',
        objectives:['Explain gradient descent and Newton updates.','Interpret step size, curvature, and stopping criteria.','Formulate a mean–variance portfolio objective.'],
        keyTerms:['gradient descent','learning rate','Newton step','line search','mean–variance optimization','turnover constraint'],
        sections:[
          S('Why numerical optimization is needed',[
            'Many practical objectives have no closed-form optimizer once realistic constraints, nonlinear costs, or high-dimensional parameterizations are included. Numerical optimization generates a sequence of candidate decisions that improves the objective according to a chosen update rule.',
            'A numerical solver needs a starting point, a way to evaluate the objective, and often derivatives or approximate curvature. Its behavior depends on scaling, constraints, stopping criteria, and numerical tolerances as much as on the headline algorithm.',
            'Before selecting a solver, determine whether the objective is convex, whether constraints are linear or nonlinear, and whether derivatives are available. Convexity can provide global guarantees that are unavailable for general nonconvex problems.'
          ]),
          S('Gradient descent from local linearization',[
            'The gradient points in the direction of greatest local increase for a differentiable function under the Euclidean norm. For minimization, a basic gradient-descent step moves in the negative-gradient direction to reduce the objective locally.',
            'The update xₙ₊₁=xₙ−η∇f(xₙ) uses a learning rate η. A small step can require many iterations, while a large step can overshoot a minimum or cause the objective to diverge.',
            'Line-search methods choose a step length based on sufficient decrease or another criterion. Adaptive methods can improve scaling across coordinates, but their behavior and convergence guarantees depend on the objective and algorithmic assumptions.'
          ],'xₙ₊₁=xₙ−η∇f(xₙ)'),
          S('Newton’s method uses curvature information',[
            'Newton’s method approximates the objective locally by a quadratic model. Setting the gradient of that quadratic approximation to zero gives a step obtained by solving a linear system involving the Hessian and gradient.',
            'When the Hessian is positive definite and the current point is sufficiently close to a well-behaved minimizer, Newton steps can converge rapidly. Far from the optimum, an indefinite Hessian can point toward a direction that does not decrease the objective.',
            'Damped Newton methods and trust-region methods limit the step when the local quadratic approximation is unreliable. In large problems, quasi-Newton methods approximate curvature using gradient information without explicitly storing a full Hessian.'
          ],'xₙ₊₁=xₙ−H(xₙ)⁻¹∇f(xₙ), when the Hessian is nonsingular'),
          S('Scaling, tolerances, and stopping rules',[
            'Poor scaling occurs when decision variables or objective components have very different magnitudes. Gradient-based algorithms can then move efficiently in one coordinate and slowly in another, even if the mathematical problem is otherwise well behaved.',
            'Common stopping rules include a small gradient norm, small change in objective, small step norm, or a maximum iteration count. Each rule captures a different notion of convergence and should be combined with feasibility and residual checks.',
            'A solver should report whether it stopped because it met a tolerance, reached an iteration limit, or encountered numerical difficulty. Silent termination can create a false impression of optimality, especially when a downstream workflow automatically consumes the returned weights.'
          ]),
          S('Mean–variance portfolio formulation',[
            'Let μ be the vector of expected asset returns, Σ the covariance matrix, and w the portfolio weights. A mean–variance investor can maximize expected return minus a risk penalty, with the risk-aversion parameter controlling the trade-off between the two objectives.',
            'The objective  μᵀw−(γ/2)wᵀΣw is concave in w when Σ is positive semidefinite and γ is positive. Maximizing it under linear constraints is therefore a convex optimization problem when expressed equivalently as minimizing its negative.',
            'The expected-return vector and covariance matrix are estimates, not known constants. Their uncertainty can dominate numerical solver error, so an allocation should be evaluated under alternative samples, shrinkage estimates, and simple benchmark portfolios.'
          ],'maximize μᵀw−(γ/2)wᵀΣw subject to 1ᵀw=1 and chosen position constraints'),
          S('Analytical solution in an unconstrained special case',[
            'Ignoring the budget and position constraints, the first-order condition for the negative mean–variance objective gives γΣw−μ=0. If Σ is positive definite, the solution is w=(1/γ)Σ⁻¹μ, showing why covariance inversion plays a central role.',
            'The formula is a benchmark rather than a complete portfolio policy. It can generate extreme long and short positions when expected-return estimates are noisy, and it does not incorporate turnover, liquidity, transaction costs, leverage, or regulatory restrictions.',
            'Near-singular covariance matrices make the inverse unstable. Regularization, constraints, and robust optimization can improve behavior, but each changes the decision problem and should be assessed with an explicit out-of-sample objective.'
          ],'w*=(1/γ)Σ⁻¹μ for the unconstrained positive-definite case'),
          S('Constraints, turnover, and implementation',[
            'Common constraints include full investment, long-only weights, sector exposure, leverage, and maximum position sizes. These conditions define the feasible set and can transform an unstable unconstrained solution into a more implementable allocation.',
            'Turnover penalties discourage large changes from existing weights. A term proportional to the absolute difference between new and current weights can represent linear trading costs, while quadratic penalties can approximate market impact over a limited range.',
            'Transaction costs can change the optimal decision materially. A portfolio that looks attractive before costs may have high turnover and low net performance, so optimize or evaluate net returns and examine sensitivity to cost assumptions.'
          ],'Turnover = Σᵢ |wᵢ,new−wᵢ,old|'),
          S('Out-of-sample validation and decision governance',[
            'Optimization is vulnerable to backtest overfitting because many candidate objectives, constraints, and input windows can be tried until an attractive historical result appears. The selected method should be evaluated on later data not used during development.',
            'Monitor weight concentration, turnover, realized volatility, drawdowns, constraint violations, and sensitivity to estimation windows. A low objective value in the training sample does not establish robust performance or operational suitability.',
            'Keep a record of data timestamps, model versions, input estimates, solver settings, and manual overrides. This makes it possible to reproduce a decision and determine whether a change came from new data, revised assumptions, or a different optimization method.'
          ])
        ],
        check:{prompt:'When is the unconstrained mean–variance objective concave in portfolio weights?',choices:['Whenever expected returns are positive','When γ>0 and the covariance matrix is positive semidefinite','Only when all covariances equal zero','When γ is negative'],answer:1,explanation:'The Hessian of the maximization objective is −γΣ. It is negative semidefinite when γ is positive and Σ is positive semidefinite.'},
        codingExercise:{prompt:'Calculate the mean–variance objective for weights [0.6,0.4], expected returns [0.08,0.05], covariance [[0.04,0.01],[0.01,0.09]], and gamma=3. Store it as objective.',starterCode:`weights = [0.6, 0.4]
mu = [0.08, 0.05]
cov = [[0.04, 0.01], [0.01, 0.09]]
gamma = 3.0
objective = None`,testCode:`expected_return = sum(w*m for w,m in zip(weights,mu))
variance = sum(weights[i]*cov[i][j]*weights[j] for i in range(2) for j in range(2))
expected = expected_return - 0.5*gamma*variance
assert abs(objective - expected) < 1e-12`,hint:'Compute μᵀw and wᵀΣw separately, then subtract one half gamma times the variance.',solutionCode:`weights = [0.6, 0.4]
mu = [0.08, 0.05]
cov = [[0.04, 0.01], [0.01, 0.09]]
gamma = 3.0
expected_return = sum(w*m for w,m in zip(weights,mu))
variance = sum(weights[i]*cov[i][j]*weights[j] for i in range(2) for j in range(2))
objective = expected_return - 0.5*gamma*variance`}
      })
    ]
  },

  'real-analysis': {
    minutes: 90,
    outcomes: ['Use completeness and supremum arguments to reason about convergence.','Prove continuity and differentiability claims from definitions.','Distinguish pointwise and uniform convergence and explain their consequences.'],
    lessons: [
      L({id:'real-analysis-sequences-completeness-limits',chapter:'Real analysis · Deep dive',title:'Sequences, completeness, suprema, and rigorous limits',minutes:45,
        summary:'Build the logical foundations of real analysis and understand why completeness is essential to convergence and mathematical modeling.',
        objectives:['State the epsilon definition of sequence convergence.','Explain supremum and completeness of the real numbers.','Use monotone bounded convergence and Cauchy criteria.'],
        keyTerms:['sequence','convergence','epsilon-N definition','Cauchy sequence','supremum','completeness','monotone convergence'],
        sections:[
          S('Why rigorous limits matter',[
            'Calculus often uses the language of values becoming arbitrarily close, but informal pictures do not establish whether a limit exists. Real analysis replaces intuition with definitions that quantify precisely how close terms or function values must be.',
            'A sequence is a function from the positive integers into the real numbers. Its limiting behavior depends on all sufficiently large indices, not on a finite collection of early values or on whether the sequence appears to settle numerically.',
            'This rigor matters in numerical finance because convergence assumptions underpin infinite series, discretization limits, expected values, and continuous-time models. A calculation may look stable over a finite grid while failing to converge mathematically.'
          ]),
          S('The epsilon-N definition of sequence convergence',[
            'A sequence aₙ converges to L when, for every ε>0, there exists an integer N such that n≥N implies |aₙ−L|<ε. The definition requires eventual closeness for every positive tolerance, however small.',
            'The order of quantifiers is important: choose the tolerance first, then find a threshold that works for every later term. A different N may be needed for a smaller ε, and the definition does not require monotonicity.',
            'For aₙ=1/n, choose N greater than 1/ε. Then n≥N implies 1/n≤1/N<ε, proving convergence to zero. The proof demonstrates how an explicit bound translates a visual intuition into a logical argument.'
          ],'aₙ→L ⇔ ∀ε>0, ∃N such that n≥N ⇒ |aₙ−L|<ε'),
          S('Cauchy sequences and completeness',[
            'A sequence is Cauchy when its terms eventually become arbitrarily close to one another: for every ε>0, there exists N such that m,n≥N implies |aₘ−aₙ|<ε. The definition does not name a proposed limit.',
            'In the real numbers, every Cauchy sequence converges to a real limit. This property is completeness. It distinguishes the real line from the rational numbers, where rational Cauchy sequences can converge to irrational limits that are absent from the rational system.',
            'Completeness is foundational for many existence arguments. It supports convergence of bounded monotone sequences and provides a setting in which limits of approximations remain within the number system used by the model.'
          ],'In ℝ: every Cauchy sequence converges in ℝ'),
          S('Suprema, infima, and the least-upper-bound property',[
            'An upper bound of a set is a number at least as large as every member. The supremum is the least upper bound, while the maximum is an element of the set that is at least as large as every other element; a supremum need not belong to the set.',
            'For the interval (0,1), the supremum is 1 but there is no maximum because 1 is excluded. This distinction is important in optimization, where a sequence of feasible values may approach a best limiting value without attaining it.',
            'The least-upper-bound property of the real numbers is equivalent to completeness. It is used in proofs of convergence and existence, including arguments that continuous functions attain extrema on compact intervals.'
          ],'sup A = least u such that a≤u for every a∈A'),
          S('Monotone convergence for real sequences',[
            'A sequence is monotone increasing when aₙ₊₁≥aₙ for all n, and bounded above when some real number is at least every term. The monotone convergence theorem states that an increasing sequence bounded above converges to its supremum.',
            'The theorem does not require an explicit formula for the limit. It establishes existence from order structure and completeness, which is useful when an iterative numerical process produces increasingly improved bounds.',
            'A decreasing sequence bounded below converges to its infimum. However, monotonicity alone is not sufficient: the sequence n is increasing but unbounded and therefore does not converge to a finite real limit.'
          ]),
          S('Limit laws and common proof techniques',[
            'If aₙ→a and bₙ→b, then sums and products converge to the corresponding sums and products. Quotients also converge when the limiting denominator is nonzero, and these rules allow complicated limits to be decomposed into simpler components.',
            'The squeeze theorem proves convergence when a sequence lies between two sequences with the same limit. It is especially useful when direct evaluation is difficult but a simple upper and lower bound is available.',
            'A proof should state why each theorem applies, including boundedness and denominator conditions. Algebraic manipulation without these checks can hide invalid steps, particularly when a sequence crosses zero or a limit involves division.'
          ]),
          S('Subsequences and compactness intuition',[
            'A subsequence retains selected terms of an original sequence in increasing index order. If the original sequence converges, every subsequence converges to the same limit; if two subsequences have different limits, the original sequence cannot converge.',
            'The Bolzano–Weierstrass theorem states that every bounded sequence in the real numbers has a convergent subsequence. This is a key bridge between boundedness and existence of limiting behavior.',
            'Compactness in Euclidean spaces can be characterized by closedness and boundedness. It underpins existence of maxima and minima for continuous functions, a useful theoretical guarantee before a numerical optimization routine is applied.'
          ]),
          S('Applications to numerical and financial models',[
            'Convergence arguments explain when iterative methods, discretized approximations, and infinite series approach a mathematically defined object. Without a convergence result, a sequence of increasingly refined calculations is only an empirical pattern.',
            'A model may use limiting operations to define continuous compounding, expected present values, stochastic processes, or numerical approximations. The relevant theorem must match the type of convergence and the assumptions on the sequence or function.',
            'In practical work, distinguish mathematical convergence from numerical stability and empirical reliability. A sequence may converge to a value that is based on misspecified assumptions or inaccurate data; mathematical correctness does not validate the economic model.'
          ])
        ],
        check:{prompt:'What additional property of the real numbers guarantees that every Cauchy sequence converges to a real limit?',choices:['Countability','Completeness','Periodicity','Differentiability'],answer:1,explanation:'Completeness means that real Cauchy sequences have limits in the real numbers. This property is essential to the standard construction and analysis of ℝ.'},
        codingExercise:{prompt:'Construct the partial sums of the geometric series 1 + 1/2 + 1/4 + … through 20 terms. Store the final partial sum as partial_sum.',starterCode:`terms = 20
partial_sum = None`,testCode:`expected = 2.0 * (1 - 0.5**terms)
assert abs(partial_sum - expected) < 1e-12
assert partial_sum < 2.0`,hint:'Use the finite geometric-series formula or accumulate powers of one half.',solutionCode:`terms = 20
partial_sum = sum(0.5**k for k in range(terms))`}
      }),
      L({id:'real-analysis-continuity-differentiation-uniform-convergence',chapter:'Real analysis · Deep dive',title:'Continuity, differentiation, integration, and uniform convergence',minutes:45,
        summary:'Study the precise conditions behind continuity, differentiability, integration, and exchanging limits with other mathematical operations.',
        objectives:['Use epsilon-delta reasoning to interpret continuity.','Distinguish differentiability from continuity.','Explain why uniform convergence supports stronger limit-interchange results.'],
        keyTerms:['continuity','epsilon-delta definition','differentiability','Riemann integrability','pointwise convergence','uniform convergence'],
        sections:[
          S('Continuity as a quantified local property',[
            'A function f is continuous at a when, for every ε>0, there exists δ>0 such that |x−a|<δ implies |f(x)−f(a)|<ε. The input tolerance δ may depend on ε and on the point a.',
            'The definition says that sufficiently small input changes force output changes to remain within any prescribed tolerance. It excludes jumps and removable holes at the point, but it does not require the function to have a derivative.',
            'Continuity is preserved under sums, products, and suitable compositions. These closure properties allow complex functions to be built from simpler continuous functions, provided domains and denominator restrictions are respected.'
          ],'∀ε>0, ∃δ>0: |x−a|<δ ⇒ |f(x)−f(a)|<ε'),
          S('Differentiability is a stronger condition',[
            'Differentiability at a means the difference quotient has a finite limit as the increment approaches zero. The derivative is a local linear approximation to the function, with a remainder that becomes small relative to the input change.',
            'Differentiability implies continuity, but continuity does not imply differentiability. The absolute-value function is continuous at zero but has different left and right slopes, so its derivative does not exist there.',
            'Financial payoffs often contain kinks at strikes or barriers. Their values may be continuous while local sensitivities are discontinuous or undefined at specific points, which matters for numerical Greeks and hedging around exercise boundaries.'
          ],'f′(a)=limₕ→₀ [f(a+h)−f(a)]/h'),
          S('The mean value theorem and error bounds',[
            'If a function is continuous on a closed interval and differentiable on its interior, the mean value theorem guarantees a point where the derivative equals the secant slope across the interval. It formalizes the relationship between average and instantaneous rates of change.',
            'If the absolute derivative is bounded by M on an interval, the function is Lipschitz there with constant M under the usual conditions. This provides a quantitative error bound when an input is perturbed by a small amount.',
            'Lipschitz bounds are useful in numerical analysis and calibration because they limit how much an output can change under a given input error. The bound may be conservative, but it is more informative than an unsupported claim that a function is “smooth.”'
          ],'|f(x)−f(y)|≤M|x−y| when |f′|≤M on the interval'),
          S('Riemann integration and accumulated quantities',[
            'The Riemann integral is defined through limits of finite sums that approximate signed area. A partition divides the interval into subintervals, and sample values are multiplied by widths to create lower, upper, or tagged sums.',
            'A bounded function on a closed interval is Riemann integrable when its discontinuities are sufficiently limited; in particular, continuity guarantees Riemann integrability. This links local regularity to the existence of an accumulated quantity.',
            'For a continuous cash-flow rate, the integral over time represents total undiscounted cash flow. Discounting adds a time-varying weight, and the present-value integral is meaningful only when the integrand is integrable under the stated assumptions.'
          ],'∫ₐᵇf(x)dx = lim_{||P||→0} Σ f(ξᵢ)Δxᵢ'),
          S('Pointwise convergence of functions',[
            'A sequence of functions fₙ converges pointwise to f when, for each fixed x, the numeric sequence fₙ(x) converges to f(x). The convergence threshold may depend on the chosen x, so different points can converge at very different speeds.',
            'Pointwise convergence alone does not guarantee continuity of the limiting function, nor does it generally allow limits to pass through integrals or derivatives. Each exchange requires additional assumptions or a theorem suited to the structure of the sequence.',
            'A familiar example is fₙ(x)=xⁿ on [0,1]. At every x below one the limit is zero, while at x=1 the limit is one, so the pointwise limit is discontinuous despite every fₙ being continuous.'
          ],'For each fixed x: limₙ→∞fₙ(x)=f(x)'),
          S('Uniform convergence controls all points together',[
            'Uniform convergence requires that for every ε>0, one index N works for all x in the domain: n≥N implies |fₙ(x)−f(x)|<ε. The threshold no longer depends on the location x.',
            'The sequence xⁿ on [0,1] is not uniformly convergent to its pointwise limit because values near one remain close to one for arbitrarily large n while the limiting function is zero below one. Restricting the domain to [0,c] with c<1 changes the result.',
            'Uniform convergence preserves continuity when each function in the sequence is continuous and the limit is finite-valued on the domain. This theorem explains why the stronger form of convergence supports safer limit operations.'
          ],'supₓ |fₙ(x)−f(x)|→0'),
          S('When can limits pass through integrals or derivatives?',[
            'Uniform convergence of continuous functions on a closed bounded interval is sufficient to pass the limit through the integral under standard conditions. Pointwise convergence by itself is not enough, as narrow spikes can retain nontrivial area even while their pointwise limits vanish.',
            'Interchanging a limit and derivative is more delicate. Uniform convergence of functions alone is generally insufficient; one common theorem uses uniform convergence of derivative sequences together with convergence at one point to establish differentiability of the limit.',
            'In stochastic and financial modeling, dominated convergence and related integration theorems often provide the needed conditions for exchanging limits and expectations. The domination or integrability assumptions should be checked rather than inferred from numerical convergence.'
          ]),
          S('Why analysis matters for computational finance',[
            'Continuity and differentiability support sensitivity calculations, while integrability and convergence justify present-value formulas, expected values, and limiting approximations. These properties determine when a mathematical operation is valid, not merely whether software can return a number.',
            'Numerical models operate with finite samples and grids, so theoretical convergence results explain whether refinement should approach a target and what assumptions are required. A stable sequence of outputs does not by itself prove the underlying method is convergent.',
            'When implementing a model, identify the relevant theorem, verify its assumptions, and explain which conditions are approximations. This habit prevents inappropriate limit exchanges and helps distinguish a computational artifact from a genuine mathematical property.'
          ])
        ],
        check:{prompt:'Which statement about uniform convergence is correct?',choices:['The convergence threshold may depend on x','One index N works for every x in the domain for a given ε','Uniform convergence is weaker than pointwise convergence','It guarantees that every derivative sequence converges uniformly'],answer:1,explanation:'Uniform convergence requires a single N for all points in the domain. It does not automatically justify interchanging derivatives without additional assumptions.'},
        codingExercise:{prompt:'For f_n(x)=x^n on [0,0.5], compute the maximum absolute difference from the zero limit on a 101-point grid for n=20. Store it as max_error.',starterCode:`n = 20
max_error = None`,testCode:`expected = 0.5**20
assert abs(max_error - expected) < 1e-14
assert max_error < 1e-5`,hint:'On this interval x^n is increasing and nonnegative, so the grid maximum occurs at x=0.5.',solutionCode:`n = 20
xs = [0.5*i/100 for i in range(101)]
max_error = max(x**n for x in xs)`}
      })
    ]
  },

  'convex-optimization': {
    minutes: 90,
    outcomes: ['Identify convex sets and convex functions from definitions and Hessian tests.','Derive Lagrangian dual problems and interpret weak and strong duality.','Apply KKT conditions to constrained portfolio problems.'],
    lessons: [
      L({id:'convex-sets-functions-hessian-epigraph',chapter:'Convex optimization · Deep dive',title:'Convex sets, convex functions, Hessians, and epigraphs',minutes:45,
        summary:'Develop the geometry of convex optimization and understand why convexity creates strong guarantees for global optimality.',
        objectives:['Apply the definition of a convex set.','Test differentiable functions for convexity using curvature.','Use epigraphs to reformulate optimization constraints.'],
        keyTerms:['convex set','convex combination','convex function','Hessian','epigraph','global optimum'],
        sections:[
          S('Convexity is a geometric property',[
            'A set is convex if the line segment between any two points in the set remains entirely inside the set. This property means that averaging feasible decisions preserves feasibility, a useful feature when decisions represent portfolio weights or resource allocations.',
            'The interval [0,1], a Euclidean ball, and the set of nonnegative vectors are convex. A set with a hole or a disconnected union is generally not convex because some connecting line segments leave the set.',
            'Convexity of the feasible set is separate from convexity of the objective. Global optimization guarantees depend on the combination of objective direction and feasible-set geometry, not on a solver label or an appealing visualization.'
          ],'x,y∈C and θ∈[0,1] ⇒ θx+(1−θ)y∈C'),
          S('Convex functions and the chord inequality',[
            'A function f is convex on a convex domain when its value at a convex combination is no greater than the same combination of endpoint values. Geometrically, the graph lies below each chord connecting two points on the graph.',
            'For minimization, convexity prevents a local minimum from being worse than another isolated basin: every local minimum is global. Strict convexity, under suitable conditions, gives a unique minimizer when one exists.',
            'Concave functions reverse the inequality and are natural objectives for maximization. A concave expected-utility or mean–variance objective can be maximized over a convex feasible set with global optimality guarantees.'
          ],'f(θx+(1−θ)y)≤θf(x)+(1−θ)f(y)'),
          S('First- and second-order convexity tests',[
            'For a differentiable function on a convex domain, convexity is equivalent to the supporting-hyperplane inequality f(y)≥f(x)+∇f(x)ᵀ(y−x) for all x and y in the domain. The tangent plane is a global underestimator.',
            'For a twice continuously differentiable function on an open convex domain, a positive semidefinite Hessian everywhere is sufficient and, under the standard conditions, necessary for convexity. Positive definiteness yields strict local curvature but strict convexity requires care beyond a pointwise test.',
            'Quadratic functions provide an immediate example: f(x)=½xᵀQx is convex when the symmetric matrix Q is positive semidefinite. This is why positive semidefinite covariance matrices produce convex portfolio-variance objectives.'
          ],'H_f(x)≽0 for all x in the domain'),
          S('Epigraphs turn function shape into set geometry',[
            'The epigraph of a function is the set of points lying on or above its graph. A function is convex exactly when its epigraph is a convex set, providing a bridge between function curvature and feasible-set geometry.',
            'An inequality f(x)≤t can be represented as membership of (x,t) in the epigraph. This representation is useful in optimization because certain nonlinear objectives can be converted into constraints while retaining convex structure.',
            'For absolute-value penalties, an auxiliary variable u can satisfy u≥x and u≥−x, allowing the condition u≥|x| to be expressed linearly. Such reformulations make transaction-cost and regularization models compatible with standard convex solvers.'
          ],'epi(f)={(x,t): f(x)≤t}'),
          S('Convex constraints and common feasible regions',[
            'Affine equalities define hyperplanes, and affine inequalities define half-spaces; both are convex. Intersections of convex sets remain convex, so a portfolio feasible set defined by a budget equality, linear exposures, and box constraints is convex.',
            'A norm constraint such as ||w||₂≤c defines a convex ball, while a quadratic constraint wᵀQw≤c is convex when Q is positive semidefinite and c is nonnegative. These sets represent leverage or risk limits in many portfolio formulations.',
            'A cardinality constraint that limits the number of nonzero positions is generally nonconvex. It can make an otherwise simple allocation problem computationally difficult, so practitioners sometimes use convex relaxations or heuristic methods and then evaluate the resulting implementation.'
          ]),
          S('Global optimality and local tests',[
            'For a convex minimization problem over a convex feasible set, any feasible point satisfying the first-order optimality inequality is a global minimum. If the objective is strictly convex, the global minimizer is unique when it exists.',
            'The first-order condition for constrained convex minimization can be expressed as ∇f(x*)ᵀ(x−x*)≥0 for every feasible x. This condition says that no feasible direction gives a first-order decrease in the objective.',
            'Convexity does not guarantee that an optimum exists. A feasible set may be unbounded or not closed, and the objective may approach an infimum without attaining it. Existence conditions should be checked separately from uniqueness and optimality.'
          ]),
          S('Portfolio example: variance minimization',[
            'Portfolio variance is wᵀΣw. If the covariance matrix Σ is positive semidefinite, this quadratic function is convex, and minimizing it over a convex set of weights is a convex optimization problem.',
            'A full-investment long-only feasible set satisfies 1ᵀw=1 and w≥0. It is a simplex, hence convex and compact; continuity of portfolio variance then guarantees that a minimum exists on this set.',
            'The result is a mathematical guarantee for the estimated covariance matrix and stated constraints. It does not imply that minimum-variance weights will outperform, remain low-risk out of sample, or withstand changes in correlations and volatility.'
          ],'minimize wᵀΣw subject to 1ᵀw=1 and w≥0'),
          S('Recognizing and handling nonconvexity',[
            'Nonconvexity can arise from fixed transaction costs, cardinality restrictions, discrete lot sizes, nonlinear market impact, or objective functions with multiple local basins. These features may be economically important even though they remove simple global guarantees.',
            'A convex relaxation replaces a difficult feasible set with a convex superset or approximates a nonconvex penalty by a convex function. The relaxed problem can provide a bound or candidate solution, but the result may not satisfy the original discrete restrictions.',
            'Use convex formulations when they preserve the economic question, and report when a relaxation changes the feasible decisions. For nonconvex problems, compare multiple starts, bounds, and heuristic solutions rather than presenting one local result as globally optimal.'
          ])
        ],
        check:{prompt:'Why does a positive semidefinite covariance matrix make portfolio variance a convex function of weights?',choices:['Its quadratic-form Hessian is positive semidefinite','It forces all returns to be positive','It makes all portfolio weights equal','It eliminates estimation error'],answer:0,explanation:'The Hessian of wᵀΣw is 2Σ. If Σ is positive semidefinite, the objective is convex in w.'},
        codingExercise:{prompt:'Given the covariance matrix [[0.04,0.01],[0.01,0.09]], calculate portfolio variance for weights [0.6,0.4]. Store it as variance.',starterCode:`weights = [0.6, 0.4]
cov = [[0.04, 0.01], [0.01, 0.09]]
variance = None`,testCode:`expected = 0.6**2*0.04 + 2*0.6*0.4*0.01 + 0.4**2*0.09
assert abs(variance - expected) < 1e-12
assert variance >= 0`,hint:'Evaluate the quadratic form wᵀΣw, including both off-diagonal covariance contributions.',solutionCode:`weights = [0.6, 0.4]
cov = [[0.04, 0.01], [0.01, 0.09]]
variance = sum(weights[i]*cov[i][j]*weights[j] for i in range(2) for j in range(2))`}
      }),
      L({id:'convex-optimization-lagrange-duality-kkt',chapter:'Convex optimization · Deep dive',title:'Lagrangian duality, KKT conditions, and portfolio constraints',minutes:45,
        summary:'Derive the Lagrangian dual, interpret dual bounds and shadow prices, and apply KKT conditions to convex portfolio allocation.',
        objectives:['Construct a Lagrangian for inequality and equality constraints.','Explain weak duality and the role of strong duality.','Interpret complementary slackness and shadow prices.'],
        keyTerms:['Lagrangian','dual function','dual problem','weak duality','strong duality','Slater condition','KKT conditions','shadow price'],
        sections:[
          S('Primal problem and the Lagrangian',[
            'The primal problem describes the decision variables and their objective and constraints. For a minimization problem with inequalities gᵢ(x)≤0 and equalities hⱼ(x)=0, the Lagrangian adds each constraint multiplied by a corresponding multiplier.',
            'Under the standard sign convention, inequality multipliers are nonnegative while equality multipliers are unrestricted in sign. These multipliers allow constraints to influence stationarity and provide information about the value of relaxing restrictions.',
            'The Lagrangian is not merely an algebraic trick. It connects feasible decisions, marginal trade-offs, optimality conditions, and a companion optimization problem whose value bounds the primal optimum.'
          ],'L(x,λ,ν)=f(x)+Σᵢλᵢgᵢ(x)+Σⱼνⱼhⱼ(x),   λᵢ≥0'),
          S('The dual function and weak duality',[
            'The dual function is the infimum of the Lagrangian over the primal decision variable for fixed multipliers. It is concave even when the primal problem is not convex, because it is an infimum of affine functions of the multipliers.',
            'For every primal-feasible x and dual-feasible nonnegative multiplier vector, the dual function provides a lower bound on the primal objective in a minimization problem. This is weak duality and does not require convexity.',
            'The dual problem maximizes the dual function over admissible multipliers. Its optimal value cannot exceed the primal optimum under the standard formulation, so the difference between them is called the duality gap.'
          ],'q(λ,ν)=infₓ L(x,λ,ν);   d*≤p*'),
          S('Strong duality and regularity conditions',[
            'Strong duality means the primal and dual optimal values are equal, so the duality gap is zero. Convexity of the objective and constraints together with a suitable constraint qualification can establish strong duality for common optimization problems.',
            'Slater’s condition is a widely used sufficient condition for strong duality in convex problems with inequality constraints: there must exist a point satisfying the equality constraints and strictly satisfying the convex inequalities, subject to the problem’s standard assumptions.',
            'If strong duality fails, dual variables may still provide valid bounds but may not identify the exact primal value. A practitioner should not assume equality simply because a numerical solver reports primal and dual quantities.'
          ]),
          S('KKT conditions in a convex minimization problem',[
            'The Karush–Kuhn–Tucker conditions combine stationarity, primal feasibility, dual feasibility, and complementary slackness. Under convexity and regularity conditions, they are sufficient for global optimality; in broader settings they are often necessary under constraint qualifications.',
            'Stationarity requires the gradient of the Lagrangian with respect to the decision variable to vanish. Primal feasibility enforces the original constraints, while dual feasibility requires nonnegative multipliers for inequality constraints under the chosen convention.',
            'Complementary slackness states that each inequality multiplier times its constraint value is zero. An inactive constraint has zero multiplier, while an active constraint can have a positive multiplier and affect the optimal decision.'
          ],'∇ₓL=0;   gᵢ(x)≤0;   hⱼ(x)=0;   λᵢ≥0;   λᵢgᵢ(x)=0'),
          S('Shadow prices and economic interpretation',[
            'An optimal multiplier can be interpreted as the marginal change in the optimal objective value when the corresponding constraint bound is relaxed, provided differentiability and regularity conditions hold. It is often called a shadow price.',
            'For a portfolio risk limit, a large positive multiplier indicates that a small relaxation could materially improve the objective under the current model. A zero multiplier suggests the limit is not locally restricting the optimized solution.',
            'Shadow prices are local and conditional on the model, estimates, and active set. They should not be interpreted as universal economic values, and their units depend on how the objective and constraint are scaled.'
          ]),
          S('Worked budget-constrained quadratic example',[
            'Consider minimizing ½wᵀQw subject to 1ᵀw=1, with Q positive definite. The Lagrangian is ½wᵀQw+ν(1ᵀw−1), and stationarity gives Qw+ν1=0. The multiplier is unrestricted in sign because the budget condition is an equality constraint.',
            'Solving gives w=−νQ⁻¹1. Applying the budget constraint yields ν=−1/(1ᵀQ⁻¹1), so the unique minimum-variance fully invested portfolio is proportional to Q⁻¹1. The denominator normalizes the vector so that the weights sum to one.',
            'This analytical result assumes no lower or upper position bounds and a positive-definite covariance matrix. Real allocations often require long-only, leverage, sector, and liquidity constraints, which change the active set and require a constrained solver.'
          ],'w*=Q⁻¹1/(1ᵀQ⁻¹1)'),
          S('Numerical verification of KKT conditions',[
            'After solving a constrained problem, inspect the primal residuals, multiplier signs, stationarity residual, and complementary-slackness products. A small objective change between iterations does not prove that all optimality conditions are satisfied.',
            'Constraint scaling matters because multipliers are sensitive to the units in which constraints are expressed. Expressing a risk limit as a decimal variance or a percentage can change the numerical size of its multiplier without changing the underlying economic problem.',
            'For an independent check, recompute gradients and constraints outside the solver, use tighter tolerances, and perturb active bounds slightly to see whether the objective responds in a manner consistent with the reported shadow prices.'
          ]),
          S('When duality is useful in quantitative finance',[
            'Duality provides bounds, decomposition methods, sensitivity information, and certificates of optimality. Large portfolio problems can sometimes be separated into smaller subproblems coordinated by multipliers associated with shared risk or budget constraints.',
            'The dual formulation can be numerically better behaved than the primal in some settings, but it can also be harder to evaluate or may contain nonsmooth terms. Choose the formulation according to the mathematical structure and solver capabilities.',
            'Document the constraint convention, regularity assumptions, primal and dual values, and residuals. This makes duality a practical model-control tool rather than a purely theoretical appendix to an optimization result.'
          ])
        ],
        check:{prompt:'Which KKT condition states that an inactive inequality constraint must have a zero multiplier under the standard formulation?',choices:['Stationarity','Primal feasibility','Dual feasibility','Complementary slackness'],answer:3,explanation:'Complementary slackness requires λᵢgᵢ(x)=0. If gᵢ(x)<0, then λᵢ must be zero.'},
        codingExercise:{prompt:'For constraints g(x)=x−2≤0 with multiplier λ=0.5 and x=2, calculate the complementary-slackness product. Store it as slackness.',starterCode:`x = 2.0
limit = 2.0
multiplier = 0.5
slackness = None`,testCode:`assert abs(slackness) < 1e-12
assert multiplier * (x - limit) == slackness`,hint:'Evaluate λ(x−limit). At an active constraint, x−limit equals zero.',solutionCode:`x = 2.0
limit = 2.0
multiplier = 0.5
slackness = multiplier * (x - limit)`}
      })
    ]
  }
};
