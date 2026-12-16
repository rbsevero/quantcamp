// Authored, data-only examples for the reusable Stage G exercise engine.
// Existing course knowledge checks and coding challenges remain unchanged.
export const interactiveExercises = {
  'partial-derivatives': [
    { id:'partial-numeric-1', type:'numeric', title:'Numerical sensitivity', prompt:'For f(x,y)=x²y, calculate ∂f/∂x at x=3 and y=2.', answer:12, tolerance:1e-6, explanation:'Treat y as constant: ∂f/∂x = 2xy = 2(3)(2) = 12.' },
    { id:'partial-formula-1', type:'formula', title:'Complete the derivative', prompt:'Complete the partial derivative: ∂(x²y)/∂x = ____', accepted:['2xy','2*x*y','2 x y'], explanation:'The power rule gives 2x, while y is treated as a constant multiplier.' }
  ],
  'gradient-hessian': [
    { id:'gradient-match-1', type:'matching', title:'Match the concepts', prompt:'Match each mathematical object to its interpretation.', pairs:[['Gradient','Vector of first partial derivatives'],['Hessian','Matrix of second partial derivatives'],['Directional derivative','Rate of change along a specified direction']], explanation:'The gradient collects first-order sensitivities, the Hessian describes curvature, and a directional derivative evaluates local change along one direction.' },
    { id:'gradient-order-1', type:'ordering', title:'Order the calculation', prompt:'Arrange the steps for evaluating a directional derivative.', steps:['Find the gradient ∇f(x).','Specify the direction vector u and normalize it if required.','Compute the dot product ∇f(x)ᵀu.'], explanation:'The directional derivative in a unit direction u is the dot product of the gradient and u.' }
  ],
  'lagrange-optimization': [
    { id:'lagrange-tf-1', type:'truefalse', title:'Constrained optimization concept', prompt:'At a regular constrained optimum with one equality constraint, the objective gradient is parallel to the constraint gradient.', answer:true, explanation:'The Lagrange first-order condition is ∇f = λ∇g, so the two gradients are parallel.' },
    { id:'lagrange-short-1', type:'short-answer', title:'Interpret the multiplier', prompt:'In one or two sentences, explain what the Lagrange multiplier represents in a constrained optimization problem.', requiredKeywords:['marginal','constraint'], explanation:'The multiplier represents the marginal change in the optimized objective associated with a marginal relaxation of the constraint, subject to the chosen sign convention.' }
  ],
  'pmf-pdf-cdf': [
    { id:'pmf-numeric-1', type:'numeric', title:'Discrete probability', prompt:'A fair six-sided die is rolled. What is P(X=4)? Enter a decimal.', answer:1/6, tolerance:0.00001, explanation:'Each face has probability 1/6, so P(X=4)=1/6≈0.166667.' }
  ],
  'normal-student-t': [
    { id:'normal-formula-1', type:'formula', title:'Standardize a normal variable', prompt:'For X with mean μ and standard deviation σ, the standardized variable is Z = ____', accepted:['(x-mu)/sigma','(X-mu)/sigma','(x-μ)/σ','(X-μ)/σ'], explanation:'Subtract the mean and divide by the standard deviation: Z=(X−μ)/σ.' }
  ],
  'sampling-estimators': [
    { id:'sampling-numeric-1', type:'numeric', title:'Standard error', prompt:'A sample standard deviation is 12 and sample size is 36. Calculate the standard error of the sample mean.', answer:2, tolerance:1e-8, explanation:'SE = s/√n = 12/√36 = 12/6 = 2.' }
  ]
};
