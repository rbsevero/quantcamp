// Phase 16 · Stage 1A: deeper mathematical foundations.
// Lessons are additive; original identifiers are preserved for learner progress.
const S = (heading, body, formula = '', code = '', note = '') => ({ heading, body, formula, code, note });
const L = ({id, chapter, title, minutes, summary, objectives, keyTerms, sections, check, codingExercise}) => ({id, chapter, title, minutes, summary, objectives, keyTerms, sections, knowledgeCheck:check, codingExercise});

export const phase16DepthExpansions = {
  'mathematical-foundations': {
    minutes: 75,
    outcomes: ['Convert between nominal, effective, and continuously compounded rates.','Use dimensional analysis and scale checks to validate financial calculations.'],
    lessons: [
      L({id:'math-foundations-compounding-conventions',chapter:'Mathematical foundations · Deep dive',title:'Compounding conventions and equivalent interest rates',minutes:35,
        summary:'Derive equivalent interest-rate conventions and understand why quoted rates must be converted before they are compared or used in valuation.',
        objectives:['Derive the accumulation factor under m-times-per-year compounding.','Convert nominal rates to effective and continuously compounded rates.','Match compounding and day-count conventions to the cash-flow horizon.'],
        keyTerms:['accumulation factor','nominal annual rate','effective annual rate','continuous compounding','year fraction'],
        sections:[
          S('Build accumulation from the payment timeline',[
            'A rate is meaningful only after specifying the interval over which it applies and how interest is credited. If one unit of principal earns a periodic rate i for n periods, its final value is (1+i)^n. The exponent counts compounding periods; it is not automatically the number of calendar years.',
            'For a nominal annual rate j compounded m times per year, each period earns j/m and there are mT periods over T years. The accumulation factor is (1+j/m)^(mT). The nominal quote j is therefore not generally the actual one-year growth rate.',
            'The effective annual rate is the single annual rate producing the same one-year accumulation. It is obtained by setting 1+i_eff=(1+j/m)^m. Converting to an effective rate allows two products with different compounding frequencies to be compared on a common annual basis.'
          ],'A(T)=A₀(1+j/m)^(mT);   i_eff=(1+j/m)^m−1'),
          S('Continuous compounding as a limit',[
            'As the number of compounding periods per year grows, (1+j/m)^(mT) approaches exp(jT). This follows from the limit (1+x/m)^m→e^x. Continuous compounding is thus a limiting convention, not a different source of return.',
            'If an effective annual rate is known, the equivalent continuously compounded rate is δ=ln(1+i_eff). Conversely, i_eff=e^δ−1. Both rates generate the same accumulation over one year when converted correctly.',
            'The exponential representation is convenient in continuous-time finance because exponents add over adjacent intervals. It appears in discount factors, deterministic growth models, geometric Brownian motion, and continuous-time valuation.'
          ],'δ=ln(1+i_eff);   i_eff=e^δ−1;   A(T)=A₀e^(δT)'),
          S('Worked example: one quote, three conventions',[
            'Suppose a bank quotes a nominal annual rate of 12% compounded monthly. The periodic rate is 0.12/12=0.01, so one unit grows to (1.01)^12≈1.126825 after one year. The effective annual rate is approximately 12.6825%, not 12%.',
            'The equivalent continuous rate is ln(1.126825)≈0.1194, or approximately 11.94%. Applying e^0.1194 gives the same ending value, subject to rounding. The three numerical quotes differ because the conventions differ, even though the one-year accumulation is identical.',
            'For a bond, deposit, or derivative, use the discount factor consistent with the relevant curve and cash-flow convention. A quoted annual yield, a continuously compounded zero rate, and a short-term money-market rate are not interchangeable until maturity and day-count assumptions are matched.'
          ],'DF(T)=1/A(T);   continuous DF(T)=e^(−δT)','import math\nnominal = 0.12\nm = 12\neffective = (1 + nominal/m)**m - 1\ncontinuous = math.log(1 + effective)\nprint(effective, continuous)','A rate quote is incomplete without its compounding frequency, maturity, and accrual convention.'),
          S('Day-count and horizon discipline',[
            'A year fraction τ converts a calendar interval into the time unit used by the rate convention. Actual/365, Actual/360, and 30/360 can assign different year fractions to the same calendar dates. The difference affects accrued interest, discounting, and quoted rates.',
            'Under simple interest, a short-period accumulation factor is 1+rτ. Under annual compounding it is (1+i)^τ only under a compatible fractional-period convention. Continuous compounding uses e^(rτ). These formulas should not be mixed within one calculation.',
            'A reliable workflow stores the raw market quote, the convention, the year fraction, and the converted rate. It also keeps the unit of time consistent: a rate per year must be multiplied by time measured in years.'
          ],'Simple accrual: Interest = Principal × r × τ'),
          S('Deriving rate conversions from equal accumulation',[
            'Rate conversion is an equivalence problem. Choose a horizon, calculate the accumulation produced by the first quotation, and solve for the alternative rate that produces exactly the same accumulation over that horizon. Matching the growth factor is more reliable than memorizing conversion rules without checking their conventions.',
            'For a nominal rate j compounded m times annually, the one-year accumulation is (1+j/m)^m. If δ is a continuously compounded annual rate, equivalence requires exp(δ)=(1+j/m)^m, so δ=m ln(1+j/m). This identity gives a direct conversion without first rounding an effective annual rate.',
            'For a maturity T expressed in years, the same equivalence becomes exp(δT)=(1+j/m)^(mT), provided the fractional-period convention is consistent. A conversion formula should never be separated from its time basis, payment frequency, and compounding assumptions.',
          ],'δ=m ln(1+j/m) for an equivalent continuous rate'),
          S('Comparing products and avoiding quotation errors',[
            'Two products advertising the same nominal percentage may produce different balances if one compounds monthly and the other quarterly. Compare their effective accumulation over the same horizon, while also considering fees, taxes, credit risk, liquidity, and any restrictions on withdrawal.',
            'The effective annual rate is useful for comparing annual growth, but it is not always the rate required by a valuation model. Discount curves may be quoted with continuous compounding or instrument-specific money-market conventions, and cash-flow dates may use different day-count fractions.',
            'A robust data model stores the quote and its metadata separately. Keep fields for numeric rate, unit, compounding frequency, day-count basis, currency, effective date, and maturity. This prevents a downstream calculation from treating a display string as a fully specified mathematical input.',
          ]),
          S('Rounding, numerical precision, and auditability',[
            'Do not round intermediate rate conversions unless a market convention explicitly requires it. Small rounding differences can accumulate across long horizons, repeated cash flows, or instruments with many coupon dates. Retain sufficient precision internally and round only for presentation or settlement.',
            'A useful numerical check is to convert a rate from convention A to convention B and then back again. The recovered accumulation factor should agree with the original within a stated tolerance. A discrepancy often points to a frequency error, an inconsistent year fraction, or premature rounding.',
            'Store both the original quoted value and the normalized rate used by the model. The conversion should be reproducible from metadata, rather than existing only as an undocumented spreadsheet cell or an overwritten source field.',
          ]),
          S('Choosing a convention in a valuation workflow',[
            'A valuation workflow should first identify the cash-flow dates, then calculate the relevant accrual fractions, and only then apply the discount factors. This ordering makes the relationship between the contractual schedule and the market curve explicit.',
            'When rates are term-dependent, a single annual rate cannot generally represent every cash-flow horizon. Use discount factors or zero rates at the appropriate maturities, with an interpolation method that is documented and consistent with the curve construction process.',
            'For a numerical implementation, test familiar edge cases: zero rates should give unit discount factors, positive continuously compounded rates should produce discount factors below one for positive maturities, and equivalent conventions should reproduce the same accumulation.',
          ]),
        ],
        check:{prompt:'A nominal annual rate of 8% is compounded quarterly. Which expression gives the effective annual rate?',choices:['0.08/4','(1+0.08/4)^4−1','e^0.08−1','(1+0.08)^4−1'],answer:1,explanation:'The quarterly rate is 0.08/4 and four quarters make one year. The effective annual rate is the gross one-year accumulation minus one.'},
        codingExercise:{prompt:'Convert a nominal annual rate of 8% compounded quarterly into an effective annual rate. Store the decimal rate in effective_rate.',starterCode:'nominal_rate = 0.08\nperiods_per_year = 4\neffective_rate = None',testCode:'assert abs(effective_rate - ((1 + 0.08/4)**4 - 1)) < 1e-12\nassert effective_rate > nominal_rate',hint:'Divide the nominal rate by four, compound the quarterly accumulation factor four times, then subtract one.',solutionCode:'nominal_rate = 0.08\nperiods_per_year = 4\neffective_rate = (1 + nominal_rate / periods_per_year) ** periods_per_year - 1'}
      }),
      L({id:'math-foundations-units-scaling',chapter:'Mathematical foundations · Deep dive',title:'Units, scaling, and dimensional consistency',minutes:40,
        summary:'Use dimensions, percentage conventions, and order-of-magnitude checks to detect errors in financial and statistical calculations.',
        objectives:['Track units through financial formulas.','Convert percentages and basis points into decimal units.','Build sanity checks for returns, risk measures, and model outputs.'],
        keyTerms:['dimension','basis point','percentage point','annualization','order of magnitude'],
        sections:[
          S('Units are part of the mathematical statement',[
            'A calculation is not fully specified by its digits. A bond duration may be measured in years, a yield change in decimal units, and a price change in percent. Multiplying quantities with incompatible units can generate a number that appears plausible but has no coherent interpretation.',
            'Dimensional analysis treats units like algebraic labels. If price is currency per share and quantity is shares, their product is currency. If an interest rate is measured per year and time is in years, their product is dimensionless and can appear in an exponential.',
            'This matters when combining datasets from vendors that use different conventions. A percentage-point quote, a decimal rate, and a basis-point quote must be standardized explicitly. Preserve the raw observation so the transformation remains auditable.'
          ],'[rate]=time⁻¹; therefore [rate × time]=1'),
          S('Percent, percentage point, and basis point',[
            'One percent is 0.01 as a decimal. One percentage point is a difference of 0.01 in a rate expressed as a decimal. One basis point is 0.0001. A yield change from 4.00% to 4.25% is 25 basis points or 0.25 percentage points; it is not a 25% increase in yield.',
            'A 2% investment return is represented by 0.02 in calculations. On a portfolio worth 1,000,000, the profit is 20,000. Entering 2 instead of 0.02 creates a result one hundred times too large.',
            'Annualized volatility is also unit-sensitive. Under the square-root-of-time approximation, daily standard deviation is multiplied by √252. The daily estimate must first be expressed in decimal return units, and the assumption of weakly dependent, stable increments should be considered.'
          ],'1 bp = 0.0001;   σ_annual ≈ σ_daily√252 under standard assumptions'),
          S('Worked example: duration and a yield shock',[
            'Suppose a bond portfolio has modified duration 5.2 and the market yield rises by 12 basis points. Convert the shock to decimal form: Δy=12/10,000=0.0012. The first-order percentage price change is approximately −5.2×0.0012=−0.00624, or −0.624%.',
            'For a portfolio valued at 20 million, the approximate currency change is −124,800. The percentage estimate is dimensionless; multiplying it by the portfolio value converts the result into currency. The estimate omits convexity and assumes a small, parallel yield move.',
            'Entering 12 rather than 0.0012 as the yield shock would imply a nonsensical price change. A unit test should make the conversion explicit and reject inputs that fall outside plausible ranges rather than silently rescaling them.'
          ],'ΔP/P≈−D_modΔy;   ΔP≈P×(ΔP/P)'),
          S('Sanity checks and validation rules',[
            'A simple return from positive prices must be greater than −100%. A probability lies between zero and one. A correlation lies between −1 and one. A covariance matrix must be symmetric and positive semidefinite. These basic checks catch many data and implementation errors.',
            'Scale checks examine whether magnitude is reasonable. A daily volatility of 0.02 means 2% per day and annualizes to roughly 31.7% under √252. A value of 2.0 would mean 200% daily volatility and should prompt immediate review of unit conversion.',
            'Do not automatically clip or rescale suspicious values without documenting the reason. Silent corrections can hide upstream data defects and make the model impossible to reproduce. Prefer explicit validation warnings and logged transformations.'
          ],'Probability ∈[0,1]; correlation ∈[−1,1]; simple return >−1 for positive prices'),
          S('Dimensional analysis for sensitivity formulas',[
            'Modified duration is commonly expressed in years when yield is measured per year, while the relative price change is dimensionless. In the first-order expression ΔP/P≈−DΔy, the yield change must be entered as a decimal change in annual yield, not as a displayed percentage or basis-point count.',
            'The units can be checked algebraically. A duration measured in years multiplied by a yield change per year is dimensionless. If an implementation produces a value with currency units at the percentage-change stage, or a value one hundred times too large, the unit conventions have likely been mixed.',
            'Dimensional checks are especially important when combining data from APIs, spreadsheets, and market terminals. One source may store 4.25% as 4.25, another as 0.0425, and a third may store the same yield as 425 basis points. Normalize at a clearly defined interface.',
          ],'ΔP/P is dimensionless; multiplying by portfolio value produces a currency change'),
          S('Annualization is a modeling assumption',[
            'Annualization is not merely a formatting operation. Multiplying a daily mean by 252 assumes a convention for the number of observations in a year, while multiplying daily volatility by the square root of 252 relies on assumptions about how variance accumulates through time.',
            'The square-root-of-time rule is exact for independent, identically distributed increments with finite variance under the stated horizon convention. Serial correlation, changing volatility, market closures, and irregular observation intervals can make the approximation inaccurate for empirical returns.',
            'A report should state the observation frequency, annualization factor, and any dependence assumptions. For example, a 252-day convention is common for daily equity data, but it should not be applied mechanically to weekly observations or a series with substantial missing trading days.',
          ]),
          S('Scale checks for portfolio and risk outputs',[
            'When a sensitivity is reported per basis point, multiplying it by a shock measured in percentage points creates a scale error. Convert both the sensitivity unit and the shock unit to a common basis before calculating a portfolio-level gain or loss.',
            'A model should test plausible bounds using the context of the instrument. A one-day return of 0.5 may represent a 50% gain, while a volatility value of 0.5 may mean 50% annualized volatility. The same numeric magnitude can have different meanings depending on its field definition.',
            'Use explicit variable names such as yield_change_bps, yield_change_decimal, and annualized_volatility rather than a generic name like change or risk. Clear names reduce ambiguity during code review and make formulas easier to audit.',
          ]),
          S('Build validation into the calculation',[
            'Validation should occur before calculation and after calculation. Before calculation, check missing inputs, allowed ranges, units, and matching dates. After calculation, check output finiteness, sign, magnitude, and known mathematical bounds.',
            'Avoid silently clipping invalid inputs because clipping may turn a data defect into a plausible but false result. Return a validation error or a warning with the original value and the transformation applied, so the analyst can investigate the source.',
            'For financial reports, retain an audit trail showing raw input, normalized input, formula, assumptions, and output. This makes it possible for another analyst to reproduce a sensitivity estimate and determine whether a difference comes from data, units, or methodology.',
          ]),
        ],
        check:{prompt:'A bond yield rises by 18 basis points. What decimal value should be used for Δy in a duration approximation?',choices:['0.18','0.018','0.0018','18'],answer:2,explanation:'One basis point equals 0.0001, so 18 basis points equal 0.0018.'},
        codingExercise:{prompt:'A bond portfolio is worth 5,000,000, has modified duration 4.6, and experiences an 18-basis-point yield increase. Estimate its first-order currency price change as change_value.',starterCode:'portfolio_value = 5_000_000\nmodified_duration = 4.6\nyield_change_bps = 18\nchange_value = None',testCode:'assert abs(change_value - (-5_000_000 * 4.6 * 18 / 10_000)) < 1e-8',hint:'Convert basis points to a decimal yield change by dividing by 10,000, then multiply by negative duration and portfolio value.',solutionCode:'portfolio_value = 5_000_000\nmodified_duration = 4.6\nyield_change_bps = 18\nyield_change = yield_change_bps / 10_000\nchange_value = -portfolio_value * modified_duration * yield_change'}
      })
    ]
  },
  'calculus-one-two': {
    minutes:80,
    outcomes:['Use Taylor expansions to quantify local approximation error.','Apply integration to continuous cash flows and accumulation processes.'],
    lessons:[
      L({id:'calculus-taylor-approximation',chapter:'Calculus I–II · Deep dive',title:'Taylor expansions, local models, and approximation error',minutes:40,
        summary:'Construct first- and second-order approximations and understand when a local linear model is insufficient for financial risk.',
        objectives:['Derive first- and second-order Taylor approximations.','Interpret the remainder as approximation error.','Connect curvature to convexity adjustments in valuation.'],keyTerms:['Taylor polynomial','remainder','local approximation','convexity','sensitivity'],
        sections:[
          S('From a derivative to a local polynomial',[
            'A derivative gives the slope of a function at a point. If a function is sufficiently smooth, its value near x₀ can be approximated by a polynomial whose coefficients are derivatives evaluated at x₀. The first-order polynomial is the tangent line.',
            'The second-order polynomial adds curvature. The coefficient on (x−x₀)² is one half of the second derivative because differentiating twice must recover f″(x₀). Higher-order terms can improve approximation when the relevant derivatives exist and the point is sufficiently close.',
            'Taylor expansion is local. It does not imply that a polynomial remains accurate far from the expansion point, especially near boundaries, discontinuities, or regions where derivatives change rapidly.'
          ],'f(x₀+h)≈f(x₀)+f′(x₀)h+½f″(x₀)h²'),
          S('Remainder and error control',[
            'The omitted terms form the remainder. Under a common Lagrange form, the third-order remainder after a second-order polynomial is f‴(ξ)h³/6 for some intermediate point ξ. If the third derivative is bounded nearby, the error decreases on the order of h³.',
            'Approximation error depends on both step size and curvature. Small perturbations may be handled by a linear model; larger moves or strongly curved functions may require second-order terms or exact revaluation.',
            'In numerical work, compare an approximation with the exact function when possible. Halving the step size and tracking the error can reveal whether the observed convergence rate matches the expected theoretical order.'
          ],'R₂(h)=f‴(ξ)h³/6 under the relevant smoothness conditions'),
          S('Financial application: delta and gamma',[
            'Let V(S) be the value of a derivative as a function of the underlying price S. The first derivative is delta and the second derivative is gamma. For a small price move, delta estimates the value change while gamma captures curvature.',
            'A long option often has positive gamma because the payoff is convex in the underlying. A delta-only estimate can therefore miss an important part of the value change for larger shocks. Gamma itself changes with the underlying price, volatility, and time to maturity.',
            'With several risk factors, the scalar second derivative becomes a Hessian matrix. Its off-diagonal entries capture cross-effects, such as how the delta changes when volatility changes.'
          ],'ΔV≈Δ·ΔS+½Γ(ΔS)²'),
          S('Worked example and interpretation',[
            'Consider f(x)=ln(x) around x₀=100. Its first derivative is 1/x and its second derivative is −1/x². For h=2, the first-order change is approximately 2/100=0.02, while the second-order term is −(1/2)(2²/100²)=−0.0002.',
            'The second-order approximation is 0.0198. The exact change is ln(102)−ln(100)=ln(1.02)≈0.019803. The quadratic approximation is closer because it accounts for negative curvature. The example illustrates why a first-order sensitivity can be adequate for small shocks but systematically miss curvature when the input moves farther from the expansion point.',
            'A correct derivative is not a guarantee of an accurate finite-move estimate. Always consider the size of the shock, curvature, and whether the valuation function is smooth over the scenario range.'
          ],'ln(1+h/x₀)≈h/x₀−½(h/x₀)²'),
          S('Multivariable Taylor approximation',[
            'For a function of several risk factors, the first-order term is the gradient dotted with the factor-change vector. The second-order term is one half of the quadratic form formed by the change vector, the Hessian, and the change vector again.',
            'The diagonal Hessian entries represent curvature with respect to individual factors. The off-diagonal entries represent cross-curvature: the sensitivity to one factor changes when another factor moves. For a twice continuously differentiable scalar function, the Hessian is symmetric under the usual regularity conditions.',
            'This matrix form is useful for portfolios exposed to equity prices, rates, volatilities, and spreads at the same time. It makes clear that independent one-factor stress estimates may fail to capture interaction effects when several factors move together.',
          ],'f(x+h)≈f(x)+∇f(x)ᵀh+½hᵀH(x)h'),
          S('Taylor order and approximation error',[
            'A first-order approximation is often sufficient for a small perturbation when the function is smooth and curvature is modest. A second-order approximation adds local curvature, but it still omits third- and higher-order terms. Accuracy therefore depends on the size of the shock and the behavior of higher derivatives.',
            'The remainder is not a fixed percentage of the approximation. It depends on derivatives in the region between the expansion point and the shocked input. A model with rapidly changing gamma may require full repricing even when the underlying price move appears moderate.',
            'Compare first-order, second-order, and exact revaluation across a grid of shocks. The difference between approximations reveals where the local model begins to fail and helps establish sensible limits for sensitivity-based reporting.',
          ]),
          S('Convexity and asymmetric price effects',[
            'If a value function is locally convex in a risk factor, the second-order contribution is positive for nonzero moves in either direction. This can make gains and losses asymmetric: the magnitude of the value increase for an upward shock need not match the magnitude of the decrease for an equal downward shock.',
            'For a long option, positive gamma is associated with convexity in the underlying price, although the sign and magnitude of other Greeks depend on the contract and market state. A risk report should state the position direction and valuation convention before interpreting the sign of a sensitivity.',
            'Convexity does not guarantee a profit. The first-order term, financing, time decay, volatility changes, and other risks can dominate. The Taylor expansion explains local mechanics; it is not by itself a complete trading decision rule.',
          ]),
          S('Stress testing and model governance',[
            'A sensitivity report should identify the expansion point, units of every shock, valuation model, and whether cross-factor terms were included. Without these details, a second-order P&L estimate cannot be reliably compared with an independent risk system or a later realized outcome.',
            'Large market moves, discontinuous payoffs, barriers, exercise boundaries, and changes in model regime can invalidate a local polynomial approximation. In these cases, full revaluation under explicitly constructed scenarios is usually more informative than extrapolating local derivatives.',
            'Use approximation error as a monitored model diagnostic. Compare the Taylor estimate with full repricing on representative historical and hypothetical scenarios, then document where the approximation is acceptable and where it must be replaced by a more complete method.',
          ]),
        ],
        check:{prompt:'A twice-differentiable function has a positive second derivative near x₀. What does this imply for its quadratic Taylor term?',choices:['It is negative for all nonzero h','It is positive for nonzero h','The first derivative must be zero','The linear approximation is exact'],answer:1,explanation:'The quadratic term is one half of f″(x₀) times h². Since h² is positive, a positive second derivative makes this term positive.'},
        codingExercise:{prompt:'Approximate ln(102)−ln(100) with a second-order Taylor expansion around 100. Store the approximation as approx_change.',starterCode:'x0 = 100.0\nh = 2.0\napprox_change = None',testCode:'import math\nexact = math.log(102.0) - math.log(100.0)\nassert abs(approx_change - (h/x0 - 0.5*(h/x0)**2)) < 1e-12\nassert abs(approx_change - exact) < 1e-5',hint:'Use f′(x₀)h + 0.5f″(x₀)h²; the constant f(x₀) cancels when taking a change.',solutionCode:'x0 = 100.0\nh = 2.0\nfirst = h / x0\nsecond = -0.5 * (h / x0)**2\napprox_change = first + second'}
      }),
      L({id:'calculus-continuous-cashflows',chapter:'Calculus I–II · Deep dive',title:'Integration and the valuation of continuous cash flows',minutes:40,
        summary:'Interpret definite integrals as accumulated cash flows and derive present-value formulas for continuous payment streams.',
        objectives:['Interpret an integral as a limit of sums.','Discount a deterministic continuous cash-flow rate.','Distinguish payment intensity from a lump-sum payment.'],keyTerms:['Riemann sum','cash-flow intensity','discount factor','present value','quadrature'],
        sections:[
          S('The integral as accumulated quantity',[
            'A definite integral accumulates a rate over an interval. Divide time into small subintervals, multiply the flow rate by each interval width, and add the amounts. As the maximum width approaches zero, the sum approaches the integral when the function is suitably integrable.',
            'If c(t) is measured in currency per year, then c(t)dt is measured in currency. Integrating from zero to T gives total undiscounted cash flow. This unit check is a useful way to detect whether a rate and time variable have been defined consistently.',
            'An integral is not automatically a present value. It accumulates the flow. To value future payments, each infinitesimal payment must also be multiplied by a discount factor that reflects the chosen rate convention and time.'
          ],'Total cash flow = ∫₀ᵀ c(t)dt'),
          S('Present value under continuous compounding',[
            'Suppose a deterministic cash-flow intensity c(t) is paid continuously and the continuously compounded short rate is r(t). The discount factor to time zero is exp(−∫₀ᵗr(u)du). Multiplying the flow by this factor gives the present value of the infinitesimal payment at time t.',
            'If the rate is constant r, the discount factor simplifies to e^(−rt), and present value is the integral of c(t)e^(−rt). For constant c, the integral has a closed form. This model assumes the payment intensity is defined continuously over time.',
            'A flow intensity of 100 currency units per year is different from one lump-sum payment of 100 at maturity. The former must be integrated; the latter is discounted once. Confusing these two cash-flow descriptions materially changes value.'
          ],'PV=∫₀ᵀc(t)exp(−∫₀ᵗr(u)du)dt; constant r: PV=∫₀ᵀc(t)e^(−rt)dt'),
          S('Worked example: continuous annuity',[
            'Suppose a contract pays 1,000 currency units per year continuously for five years and the continuously compounded rate is 4%. Its present value is ∫₀⁵1,000e^(−0.04t)dt.',
            'Integrating gives 1,000(1−e^(−0.20))/0.04, which is approximately 4,531.73. This is less than the undiscounted total of 5,000 because later payments are discounted for longer. The integral is a present value at time zero; changing the discount rate or payment horizon changes the weight assigned to future cash flows.',
            'When rates vary by maturity, use the term structure rather than a flat rate. In practical fixed-income valuation, discount factors are usually obtained from a curve built using instrument-specific conventions and interpolation rules.'
          ],'For constant c and r≠0: PV=c(1−e^(−rT))/r'),
          S('Numerical integration and stochastic cash flows',[
            'When c(t) or r(t) does not lead to a closed-form integral, numerical quadrature approximates the integral with weighted function evaluations. The trapezoidal rule connects adjacent points linearly; Simpson’s rule uses parabolic pieces. Accuracy depends on smoothness, grid spacing, and the integration interval.',
            'Check numerical results against a known special case when possible. Inspect the cash-flow schedule, units, signs, and whether discount factors are positive. Refining the grid and comparing results is a useful convergence diagnostic.',
            'For stochastic cash flows, an expectation is also required. A deterministic integral is not the same as a risk-neutral expected present value in derivative pricing; the probability measure, information set, and model assumptions must be stated.'
          ],'Composite trapezoid: ∫ₐᵇf(t)dt≈h[½f₀+Σᵢ₌₁ⁿ⁻¹fᵢ+½fₙ]'),
          S('Time-varying discount rates',[
            'When the continuously compounded short rate varies through time, the discount factor to time t is the exponential of the negative accumulated short rate. The integral inside the exponent converts a time-varying annual rate into a cumulative dimensionless rate over the interval.',
            'A maturity-specific zero rate is related to the discount factor by D(0,t)=exp(−z(t)t) under continuous compounding. The instantaneous forward rate and the zero rate are different curve objects, even though each can be used to construct discount factors under a consistent term-structure framework.',
            'In a production valuation, discount factors should normally be bootstrapped or derived from the approved curve methodology. Treating the entire curve as a flat rate is a simplifying assumption that should be stated and subjected to sensitivity analysis.',
          ],'D(0,t)=exp(−∫₀ᵗr(u)du)'),
          S('Payment timing and discretization',[
            "A continuous payment stream can be approximated by dividing the time horizon into small intervals and treating each interval's payment as a small cash flow. The method used to place the payment within each interval—beginning, midpoint, or end—affects approximation error when the rate or flow changes quickly.",
            'For contractual coupon instruments, cash flows are ordinarily discrete and follow scheduled payment dates. An integral model is appropriate for a continuously accruing flow or as a mathematical approximation, but it should not replace the contractual schedule without justification.',
            'A practical comparison is to calculate the same valuation using a fine discrete grid and numerical integration. Differences should shrink as the grid is refined when the integrand is sufficiently regular and the quadrature method is implemented correctly.',
          ]),
          S('Numerical quadrature and convergence',[
            "The composite trapezoidal rule uses linear interpolation between adjacent observations. Simpson's rule uses quadratic interpolation over pairs of intervals and can converge faster for smooth functions, but its standard composite form requires an appropriate even number of subintervals.",
            'Convergence should be assessed by refining the integration grid, not assumed from the name of the numerical method. Compare estimates for n, 2n, and 4n intervals and check whether the sequence stabilizes at a rate consistent with the smoothness of the integrand.',
            'Numerical error can also arise from curve interpolation, discontinuous cash-flow schedules, and incorrect treatment of interval endpoints. Separate discretization error from input-data uncertainty so that a precise integration result is not mistaken for a precise valuation.',
          ]),
          S('Risk, uncertainty, and interpretation',[
            'For stochastic cash flows, a present-value calculation requires an expectation under a specified probability measure. In derivative pricing, risk-neutral valuation uses a pricing measure and appropriate discounting; it is not generally the same as discounting an expected cash flow under the real-world probability measure.',
            'The expected present value can conceal dispersion and tail exposure. Two projects may have the same expected present value but very different timing, liquidity, default, or downside characteristics. A valuation should be supplemented with scenario analysis or risk measures when those features matter.',
            'Always distinguish the deterministic integral of a known payment intensity from an integral involving a random flow. The latter may require stochastic-process assumptions, conditional expectations, or simulation rather than ordinary deterministic quadrature alone.',
          ]),
        ],
        check:{prompt:'A continuous cash-flow intensity is measured in currency per year. What are the units of its integral over time?',choices:['Currency per year squared','Currency','Years','Dimensionless'],answer:1,explanation:'The rate has units currency/time and dt has units time, so the product and the integral have units of currency.'},
        codingExercise:{prompt:'Calculate the present value of a continuous payment intensity of 1,000 per year for five years at a continuously compounded rate of 4%. Store it as present_value.',starterCode:'import math\nflow_rate = 1000.0\nrate = 0.04\nyears = 5.0\npresent_value = None',testCode:'expected = flow_rate * (1 - math.exp(-rate * years)) / rate\nassert abs(present_value - expected) < 1e-9',hint:'Integrate flow_rate × exp(−rate×t) from zero to years.',solutionCode:'import math\nflow_rate = 1000.0\nrate = 0.04\nyears = 5.0\npresent_value = flow_rate * (1 - math.exp(-rate * years)) / rate'}
      })
    ]
  },
  'multivariable-calculus': {
    minutes:85,
    outcomes:['Apply the multivariable chain rule to composed valuation functions.','Use second-order approximations to explain gamma and cross-gamma effects.'],
    lessons:[
      L({id:'multivariable-chain-rule-jacobian',chapter:'Multivariable calculus · Deep dive',title:'The chain rule, Jacobians, and risk-factor transformations',minutes:40,
        summary:'Track how changes in market inputs propagate through transformations and into model outputs.',
        objectives:['Apply the chain rule to nested functions.','Interpret the Jacobian as a local linear map.','Transform sensitivities between coordinate systems.'],keyTerms:['chain rule','Jacobian','coordinate transformation','gradient','risk-factor mapping'],
        sections:[
          S('Composed functions and dependency chains',[
            'A valuation may depend on a market quote only indirectly. For example, a bond price depends on yield, while yield may be derived from a quoted spread and a benchmark curve. If V=V(y) and y=y(x), the sensitivity of V to x must account for both stages.',
            'The multivariable chain rule sums the effects through all intermediate variables. If V depends on y₁ and y₂ and both depend on x, then dV/dx=(∂V/∂y₁)(dy₁/dx)+(∂V/∂y₂)(dy₂/dx).',
            'This prevents a risk-reporting error: treating a sensitivity to a raw quote as though the model used that quote directly when it actually transformed, interpolated, or calibrated it first.'
          ],'dV/dx = Σᵢ (∂V/∂yᵢ)(dyᵢ/dx)'),
          S('The Jacobian as a local linear map',[
            'For a vector mapping y=g(x), the Jacobian J contains every derivative ∂yᵢ/∂xⱼ. A small input move Δx produces Δy≈JΔx. This is exact for an affine mapping; otherwise second- and higher-order terms remain.',
            'If a portfolio has gradient ∇ᵧV with respect to transformed factors, the gradient with respect to original factors is Jᵀ∇ᵧV. The transpose follows from the chain rule when gradients are represented as column vectors.',
            'Risk systems use this transformation when translating sensitivities from curve-node rates to market quotes, from volatility-surface parameters to model inputs, or from local returns to a reporting currency.'
          ],'Jᵢⱼ=∂gᵢ/∂xⱼ;   ∇ₓV=Jᵀ∇ᵧV'),
          S('Worked two-factor example',[
            'Let y₁=x₁+x₂, y₂=x₁x₂, and V=2y₁+3y₂. The Jacobian is [[1,1],[x₂,x₁]]. At x₁=2 and x₂=4, the gradient in transformed coordinates is (2,3), so the original-coordinate gradient is (14,8).',
            'A small move (Δx₁,Δx₂)=(0.01,−0.02) therefore gives ΔV≈14(0.01)+8(−0.02)=−0.02. This is a first-order approximation around the stated point. The approximation ignores second-order curvature and is most reliable when both factor changes are small enough that local derivatives remain representative.',
            'For larger moves, recompute the original function or include second-order terms. A Jacobian describes local sensitivity; it is not a global substitute for the nonlinear transformation.'
          ],'ΔV≈∇ₓVᵀΔx'),
          S('Units, finite differences, and limitations',[
            'A risk-factor transformation must preserve units. If x is a yield in decimal form and y is the same yield in basis points, the Jacobian includes a factor of 10,000. Omitting it makes the reported sensitivity wrong by four orders of magnitude.',
            'Validate analytical Jacobians using central finite differences. Perturb one input at a time, recompute the output, and compare the numerical slope with the formula. Several bump sizes help reveal truncation and floating-point error.',
            'For discontinuous mappings such as rating jumps, exercise boundaries, or barrier events, local derivatives may not exist or may fail to summarize the relevant risk. Full scenarios are then more informative than a gradient alone.'
          ],'∂V/∂xⱼ≈[V(x+heⱼ)−V(x−heⱼ)]/(2h)'),
          S('Jacobian orientation and gradient conventions',[
            'The Jacobian is a matrix whose rows correspond to transformed outputs and columns correspond to original inputs. A small change is mapped by Δy≈JΔx. Writing down the dimensions before multiplying is an effective way to avoid transpose errors in multivariate sensitivity calculations.',
            'If gradients are column vectors, the chain rule is ∇ₓV=Jᵀ∇ᵧV. If gradients are represented as row vectors, the equivalent expression is ∇ₓVᵀ=∇ᵧVᵀJ. Both are correct under their respective conventions; mixing them causes dimension mismatches or incorrect sensitivities.',
            'This convention should be consistent across model documentation, code, and risk reports. A unit test using a simple affine transformation can verify both the Jacobian orientation and the transformed gradient before applying the method to a complicated pricing model.',
          ],'For column gradients: ∇ₓV=Jᵀ∇ᵧV'),
          S('A two-factor transformation example',[
            'Suppose transformed factors are y₁=x₁+x₂ and y₂=2x₁−x₂. The Jacobian is constant and equals [[1,1],[2,−1]]. A small move in original factors can be mapped into the transformed coordinates by multiplying this matrix by the input-change vector.',
            'If the valuation sensitivities in transformed coordinates are ∂V/∂y₁=3 and ∂V/∂y₂=4, the gradient in the original coordinates is Jᵀ[3,4]ᵀ=[11,−1]ᵀ. The model is therefore more sensitive to x₁ than x₂ at the specified point.',
            'The result depends on the exact transformation. If the mapping is nonlinear, its Jacobian varies with the current input, and the local sensitivity should be recalculated after material market moves or changes in calibration state.',
          ]),
          S('Risk-factor aggregation and covariance',[
            'A Jacobian also transforms covariance matrices. If y is approximately Jx and x has covariance Σₓ, then the first-order covariance approximation is Σᵧ≈JΣₓJᵀ. This is the same linear propagation principle used to transform measurement uncertainty and portfolio risk factors.',
            'The approximation assumes the transformation is locally linear over the range of interest. When the mapping is nonlinear or the factor distribution is wide, second-order effects can alter both means and covariances; simulation or higher-order methods may be warranted.',
            'Check that the resulting covariance matrix remains symmetric and positive semidefinite up to numerical tolerance. If it does not, inspect matrix orientation, source covariance quality, missing-value handling, and numerical precision before applying an arbitrary correction.',
          ],'Σᵧ≈JΣₓJᵀ under a local linear transformation'),
          S('Calibration and implementation implications',[
            'Market data transformations often include interpolation, scaling, compounding conversion, or calibration. A risk number reported against a raw quote should include the derivative of every material transformation between that quote and the valuation input.',
            'Automatic differentiation can compute derivatives through a computational graph, but it does not remove the need to validate conventions, units, discontinuities, and numerical stability. Finite-difference checks on representative inputs remain useful as an independent diagnostic.',
            'When a transformation is piecewise-defined or contains thresholds, the derivative may be discontinuous or undefined at boundaries. In such cases, report the local behavior carefully and use scenario revaluation to understand exposures on both sides of the boundary.',
          ]),
        ],
        check:{prompt:'If y=g(x) and V=V(y), what is dV/dx for scalar differentiable functions?',choices:['V_y+g_x','V_y×g_x','V_x×g_y','g/V'],answer:1,explanation:'The chain rule multiplies the derivative of the outer function by the derivative of the inner transformation.'},
        codingExercise:{prompt:'For y1=x1+x2, y2=x1*x2, and V=2*y1+3*y2, compute dV/dx1 at x1=2 and x2=4. Store it as dV_dx1.',starterCode:'x1 = 2.0\nx2 = 4.0\ndV_dx1 = None',testCode:'assert abs(dV_dx1 - 14.0) < 1e-12',hint:'Substitute y1 and y2 into V, then differentiate with respect to x1 while holding x2 fixed.',solutionCode:'x1 = 2.0\nx2 = 4.0\ndV_dx1 = 2 + 3*x2'}
      }),
      L({id:'multivariable-second-order-risk',chapter:'Multivariable calculus · Deep dive',title:'Second-order portfolio risk and cross-gamma',minutes:45,
        summary:'Use Hessians to approximate nonlinear portfolio value changes when several risk factors move together.',
        objectives:['Derive the second-order multivariable Taylor approximation.','Interpret diagonal and cross-partial curvature.','Identify when full revaluation is preferable to a Greek approximation.'],keyTerms:['Hessian','gamma','cross-gamma','quadratic form','full revaluation'],
        sections:[
          S('Second-order expansion in several variables',[
            'For a scalar function V(x) with x in Rⁿ, the first-order approximation uses the gradient. The second-order approximation adds one half of the quadratic form in the Hessian. The Hessian records how each component of the gradient changes as each input changes.',
            'Diagonal Hessian entries represent curvature with respect to one factor. Off-diagonal entries represent interaction: the sensitivity to factor i changes as factor j changes. For a sufficiently smooth scalar function, the Hessian is symmetric because mixed partial derivatives agree under continuity conditions.',
            'The quadratic form includes own-factor curvature and cross-factor effects. Omitting cross terms can be material when risk factors move together or an instrument value depends strongly on combinations of inputs.'
          ],'ΔV≈∇VᵀΔx+½ΔxᵀHΔx'),
          S('Two-factor expansion and cross-gamma',[
            'For underlying price S and volatility σ, the second-order change includes delta times ΔS, vega times Δσ, one-half gamma times (ΔS)², vanna times ΔSΔσ, and one-half volga times (Δσ)².',
            'Gamma measures curvature with respect to the underlying price. Vanna, also called a cross-gamma in some conventions, measures how delta changes with volatility. Volga measures curvature with respect to volatility. These are local sensitivities that change across market states.',
            'The interaction term matters when shocks occur together. A portfolio with modest standalone gamma and vega can still have a material joint response because the mixed derivative amplifies or offsets the standalone terms.'
          ],'ΔV≈ΔΔS+VegaΔσ+½Γ(ΔS)²+VannaΔSΔσ+½Volga(Δσ)²'),
          S('Worked numerical decomposition',[
            'Suppose delta=0.40, vega=12, gamma=0.015, vanna=−0.8, and volga=25. For ΔS=2 and Δσ=0.01, first-order contributions are 0.40(2)+12(0.01)=0.92. These sensitivities are assumed to use compatible units and to be evaluated at the same base market state; inconsistent volatility units would invalidate the decomposition.',
            'The gamma contribution is 0.5(0.015)(2²)=0.03. The cross term is −0.8(2)(0.01)=−0.016. The volga contribution is 0.5(25)(0.01²)=0.00125. The second-order estimate is 0.93525. This decomposition shows how separate curvature and interaction effects combine with the linear estimate, and it helps identify which exposure dominates the approximation.',
            'The result is in the same units as V. Confirm whether vega is reported per one volatility point or per one unit of decimal volatility; confusing the conventions creates a factor-of-100 error.'
          ],'ΔV≈0.92+0.03−0.016+0.00125=0.93525'),
          S('Model controls and when to revalue',[
            'Taylor approximations work best for small shocks near the point where Greeks were calculated. Large gaps, barriers, exercise boundaries, discontinuous payoffs, and rapidly changing volatility surfaces can make local approximations unreliable.',
            'A practical risk process compares Greek-based P&L with full revaluation under representative scenarios. Large residuals can arise from higher-order terms, stale sensitivities, inconsistent market data, or implementation issues.',
            'Aggregate portfolio sensitivities only after aligning factor definitions, units, valuation times, and bump sizes. Summing Greeks computed under different conventions can be less meaningful than consistently revaluing the portfolio.'
          ],'Approximation residual = full-revaluation P&L − Greek-based P&L'),
          S('Hessian symmetry and the quadratic form',[
            'For a scalar function V(S,σ), the Hessian contains V_SS, V_Sσ, V_σS, and V_σσ. Under continuous second partial derivatives, the mixed entries agree. The second-order Taylor term is one half of the full Hessian quadratic form, which includes both symmetric cross entries.',
            'Because the two mixed entries are equal, their combined contribution simplifies to V_SσΔSΔσ. This is why a cross term appears without an additional one-half after the symmetric terms have been combined. Omitting it ignores the interaction between the two simultaneous factor changes.',
            'A Hessian should be checked for symmetry numerically when it is estimated from finite differences. Small asymmetries can arise from step-size choices or rounding, while large differences may indicate an implementation error or a function that is not sufficiently smooth.',
          ],'½hᵀHh = ½V_SS(ΔS)² + V_SσΔSΔσ + ½V_σσ(Δσ)²'),
          S('Interpreting cross-gamma and cross-volatility effects',[
            'In option terminology, the mixed derivative with respect to underlying price and volatility is often called vanna. It measures how delta changes as volatility changes, or equivalently how vega changes as the underlying price changes when the required smoothness conditions hold.',
            'The sign and magnitude of vanna depend on the option structure, moneyness, maturity, and model assumptions. It should not be treated as a universal positive or negative exposure. The same principle applies to cross-gamma between two underlyings in a multi-asset derivative.',
            'A portfolio containing several options may have offsetting mixed exposures. Aggregate the positions under a common factor definition and valuation time before interpreting the portfolio-level cross term; contract-level Greek labels alone do not reveal the net portfolio effect.',
          ]),
          S('Finite-difference estimation of second derivatives',[
            'When analytic derivatives are unavailable, a central finite difference can estimate a second derivative using values around the base point. A mixed derivative can be estimated from four corner evaluations, with the result divided by four times the product of the step sizes.',
            'The step size creates a trade-off. Very large steps introduce truncation error because the local derivative changes across the interval; very small steps amplify floating-point cancellation and pricing noise. Test multiple step sizes and monitor whether estimates stabilize.',
            'For an expensive or noisy valuation engine, automatic differentiation or adjoint methods may be more accurate and efficient. The best method depends on the pricing code, number of inputs, number of outputs, and whether the model has discontinuities.',
          ]),
          S('Use the approximation as a controlled risk tool',[
            'A second-order P&L approximation is most useful for explaining local sensitivities and comparing scenario contributions. It should be paired with full repricing for large shocks, nonlinear payoffs, close-to-expiry options, or market states near exercise and barrier boundaries.',
            'A reliable diagnostic compares the approximation with exact model repricing over positive and negative shocks in each factor and selected joint shocks. Material asymmetry or rapidly increasing approximation error indicates that higher-order terms are important or the local expansion is no longer reliable.',
            'Record whether the reported Greeks are frozen at the initial state or recalculated after each scenario. Frozen sensitivities create a local approximation; recalculated sensitivities describe a sequence of local repricings and should not be confused with the original first- and second-order estimate.',
          ]),
        ],
        check:{prompt:'What does a mixed partial derivative represent in a two-factor second-order Taylor expansion?',choices:['The change caused by factor 1 alone','The interaction in curvature between simultaneous factor moves','The initial portfolio value','The correlation coefficient itself'],answer:1,explanation:'A mixed partial captures how sensitivity to one factor changes as the other factor changes. Its contribution is proportional to the product of the two factor moves.'},
        codingExercise:{prompt:'Compute the second-order change using delta=0.40, vega=12, gamma=0.015, vanna=−0.8, volga=25, ΔS=2, and Δσ=0.01. Store it in value_change.',starterCode:'delta = 0.40\nvega = 12.0\ngamma = 0.015\nvanna = -0.8\nvolga = 25.0\ndS = 2.0\nd_sigma = 0.01\nvalue_change = None',testCode:'assert abs(value_change - 0.93525) < 1e-12',hint:'Add the two first-order terms and the three second-order terms. Use half the coefficient on the pure quadratic terms.',solutionCode:'delta = 0.40\nvega = 12.0\ngamma = 0.015\nvanna = -0.8\nvolga = 25.0\ndS = 2.0\nd_sigma = 0.01\nvalue_change = delta*dS + vega*d_sigma + 0.5*gamma*dS**2 + vanna*dS*d_sigma + 0.5*volga*d_sigma**2'}
      })
    ]
  },
  'linear-algebra': {
    minutes:85,
    outcomes:['Interpret matrix factorizations as tools for solving and diagnosing quantitative models.','Use eigenvalues and quadratic forms to analyze covariance matrices and portfolio risk.'],
    lessons:[
      L({id:'linear-algebra-least-squares-geometry',chapter:'Linear algebra · Deep dive',title:'Least squares, projections, and residual geometry',minutes:40,
        summary:'Derive ordinary least squares from projection geometry and connect matrix rank to model identifiability.',
        objectives:['Derive the normal equations.','Interpret fitted values as an orthogonal projection.','Recognize rank deficiency and unstable estimation.'],keyTerms:['least squares','projection','normal equations','rank','condition number'],
        sections:[
          S('Least squares as a geometric problem',[
            'In a linear model y=Xβ+ε, the observed response y is an n-dimensional vector and the columns of X span the space of fitted values. Least squares chooses β to make Xβ as close as possible to y in Euclidean distance.',
            'At the minimum, the residual e=y−Xβ̂ is perpendicular to every column of X. If the columns are linearly independent, this orthogonality condition yields the normal equations XᵀXβ̂=Xᵀy.',
            'The fitted vector is a projection of y onto the column space of X. This is a geometric property of the estimator, not evidence that the regressors have a causal interpretation.'
          ],'β̂=(XᵀX)⁻¹Xᵀy when X has full column rank;   Xᵀe=0'),
          S('Rank, identification, and numerical conditioning',[
            'Full column rank means no predictor column is an exact linear combination of the others. If rank is deficient, coefficient estimates are not uniquely identified by least squares, although fitted values may still be unique.',
            'Near multicollinearity makes XᵀX ill-conditioned. Small changes in data can cause large changes in estimated coefficients. Predictions may remain reasonably stable while individual coefficients are unstable.',
            'Computing an explicit inverse of XᵀX is often less stable than solving the least-squares problem using QR or singular-value decomposition. These factorizations expose near-zero singular values and improve numerical diagnostics.'
          ],'κ(X)=σ_max(X)/σ_min(X) for full-rank X'),
          S('Worked regression example',[
            'With an intercept and one predictor, the fitted slope equals the sample cross-product of centered x and y divided by the sum of squared centered x values. The intercept then equals y-bar minus the slope times x-bar.',
            'Centering x makes the predictor column orthogonal to the intercept column. This simplifies the algebra and can reduce numerical coupling between the intercept and slope.',
            'If x has almost no variation, the denominator is small and the slope is unstable. Reporting more decimal places does not create information that the data do not contain.'
          ],'β̂₁=Σ(xᵢ−x̄)(yᵢ−ȳ)/Σ(xᵢ−x̄)²'),
          S('Financial applications and model review',[
            'Factor regressions, hedge-ratio estimation, and yield-curve fitting are linear-algebra problems. The columns of X define the exposures or basis functions used to explain observed outcomes.',
            'Check rank, singular values, residual patterns, and sensitivity to the sample window. A regression with an intercept and every category indicator is generally rank-deficient unless one category is omitted or a constraint is imposed.',
            'Least squares is conditional on the specified design matrix and response. It does not establish that estimated loadings are structural or stable across market regimes.'
          ],'Projection matrix: P=X(XᵀX)⁻¹Xᵀ'),
          S('Deriving the normal equations',[
            'Least squares minimizes S(β)=(y−Xβ)ᵀ(y−Xβ). Expanding the expression and differentiating with respect to β gives the gradient −2Xᵀy+2XᵀXβ. Setting the gradient equal to zero yields XᵀXβ̂=Xᵀy, the normal equations.',
            'The normal equations express orthogonality of the residual to each design-matrix column. If X has full column rank, XᵀX is invertible and the coefficient vector is unique. If rank is deficient, generalized inverses or constraints may select a solution, but coefficient identification must still be examined.',
            'The geometric argument is independent of a probabilistic error model. It establishes the least-squares projection property. Statistical interpretations such as unbiasedness and standard errors require additional assumptions about the data-generating process and sampling design.',
          ],'∇βS(β)=−2Xᵀ(y−Xβ); set equal to zero'),
          S('Leverage, residuals, and influence',[
            'The projection matrix P=X(XᵀX)⁻¹Xᵀ maps observed responses to fitted values. Its diagonal entries are leverage values. High leverage means an observation has an unusual predictor configuration relative to the rest of the design matrix.',
            "A high-leverage observation is not automatically influential, and a large residual is not automatically influential either. Influence combines the observation's residual with its leverage and the effect of removing or perturbing that observation on the fitted model.",
            'In financial data, extreme observations may reflect genuine market events rather than data errors. Investigate timestamps, corporate actions, liquidity, and regime context before excluding observations; report robustness analyses when conclusions depend heavily on a small number of points.',
          ],'hᵢᵢ=Pᵢᵢ is the leverage of observation i'),
          S('Numerical solution by QR and singular values',[
            'QR factorization writes X=QR, where Q has orthonormal columns and R is upper triangular under the usual full-rank setup. The least-squares solution can be found by solving Rβ̂=Qᵀy, avoiding the explicit formation and inversion of XᵀX.',
            'Singular-value decomposition writes X=UΣVᵀ. Small singular values identify directions in parameter space that the data weakly determine. Truncating or regularizing these directions can stabilize a calculation, but it changes the estimator and should be justified.',
            'When comparing numerical solvers, inspect residual norms, coefficient stability, rank estimates, and condition numbers. Agreement on a single toy dataset does not guarantee stability for a wide, sparse, or highly collinear production design matrix.',
          ]),
          S('Assumptions behind financial regression',[
            'The least-squares projection exists whether or not errors are normally distributed. However, interpretation of coefficient estimates, conventional standard errors, and hypothesis tests depends on assumptions such as exogeneity, error variance behavior, dependence, and correct specification of the conditional mean.',
            'Financial return data often exhibit heteroskedasticity, serial dependence, structural breaks, and outliers. Conventional standard errors can be misleading in these settings. Robust or dependence-aware inference may be needed, and the design should reflect the timing of information available at each decision date.',
            'A regression used for prediction should be evaluated on data not used to fit it. Time-ordered validation is usually more appropriate than random shuffling for a forecasting problem because random splits can leak future regimes into the training sample.',
          ]),
        ],
        check:{prompt:'What characterizes the least-squares residual vector at an ordinary least-squares solution?',choices:['It is parallel to every column of X','It is orthogonal to every column of X','It must be identically zero','It must have unit length'],answer:1,explanation:'The residual is orthogonal to the column space of X, which gives Xᵀe=0.'},
        codingExercise:{prompt:'Compute the ordinary least-squares slope for x=[1,2,3,4] and y=[2,3,5,6]. Store it as slope.',starterCode:'x = [1.0, 2.0, 3.0, 4.0]\ny = [2.0, 3.0, 5.0, 6.0]\nslope = None',testCode:'assert abs(slope - 1.4) < 1e-12',hint:'Calculate both sample means, then divide the centered cross-product sum by the centered x squared sum.',solutionCode:'x = [1.0, 2.0, 3.0, 4.0]\ny = [2.0, 3.0, 5.0, 6.0]\nx_bar = sum(x)/len(x)\ny_bar = sum(y)/len(y)\nslope = sum((a-x_bar)*(b-y_bar) for a,b in zip(x,y)) / sum((a-x_bar)**2 for a in x)'}
      }),
      L({id:'linear-algebra-covariance-eigen',chapter:'Linear algebra · Deep dive',title:'Covariance matrices, eigenvalues, and principal components',minutes:45,
        summary:'Use spectral decomposition to understand portfolio variance, principal components, and covariance-model validity.',
        objectives:['Explain positive semidefiniteness of covariance matrices.','Interpret eigenvectors and eigenvalues as risk directions and variances.','Relate principal components to dimensionality reduction.'],keyTerms:['covariance matrix','positive semidefinite','eigenvalue','eigenvector','principal component'],
        sections:[
          S('Covariance as a quadratic form',[
            'For a random vector R with covariance matrix Σ, the variance of a linear portfolio wᵀR is wᵀΣw. Because variance cannot be negative for any real portfolio vector w, a valid covariance matrix must be positive semidefinite.',
            'A covariance matrix is symmetric because Cov(Rᵢ,Rⱼ)=Cov(Rⱼ,Rᵢ). Positive semidefinite means wᵀΣw≥0 for every w. Positive definiteness is stronger and requires strictly positive variance in every nonzero direction.',
            'Estimated covariance matrices can violate symmetry or positive semidefiniteness because of inconsistent samples, missing-data treatment, rounding, or estimation noise. A negative eigenvalue can make portfolio optimization mathematically invalid.'
          ],'Var(wᵀR)=wᵀΣw;   Σ=Σᵀ and λ_min(Σ)≥0 for PSD Σ'),
          S('Spectral decomposition and risk directions',[
            'For a real symmetric covariance matrix, the spectral theorem gives Σ=QΛQᵀ, where Q contains orthonormal eigenvectors and Λ contains eigenvalues. Each eigenvector describes a direction in factor space, and its eigenvalue gives the variance along that direction.',
            'The first principal component is the eigenvector associated with the largest eigenvalue. Projecting observations onto it captures the largest variance among all unit-length linear combinations. Later components describe successively smaller orthogonal directions.',
            'Principal components are mathematical directions, not automatically interpretable economic factors. Their signs are arbitrary, their loadings may mix several instruments, and their estimated directions can change across samples.'
          ],'Σqₖ=λₖqₖ;   Var(qₖᵀR)=λₖ'),
          S('Worked two-asset example',[
            'Consider Σ=[[0.04,0.01],[0.01,0.09]]. Its trace is 0.13 and determinant is 0.0035. The eigenvalues solve λ²−0.13λ+0.0035=0 and are approximately 0.0922 and 0.0378. Their sum equals the trace and their product equals the determinant, providing two useful arithmetic checks on the eigenvalue calculation.',
            'The first eigenvalue explains about 0.0922/0.13≈70.9% of the total variance represented by the trace. One orthogonal direction therefore captures most of the variation in this estimated two-asset covariance model.',
            'This percentage is descriptive of the estimated matrix. It does not imply that the same direction explains 70.9% of future risk in every regime, nor does it establish that the component is a tradable source of return.'
          ],'Explained variance ratio = λₖ/Σⱼλⱼ'),
          S('Regularization and portfolio consequences',[
            'When the number of assets is large relative to the sample size, covariance estimates can be noisy. Small errors in eigenvalues and eigenvectors can cause large changes in optimized weights because an optimizer may exploit estimated low-risk directions.',
            'Shrinkage methods pull a sample covariance estimate toward a structured target such as a scaled identity or constant-correlation matrix. The aim is to reduce estimation error and improve out-of-sample behavior, not simply to make the matrix look smoother.',
            'Inspect eigenvalues, condition number, and sensitivity of weights to small changes in Σ. Compare unconstrained solutions with economically motivated constraints and simple allocation benchmarks. Near-zero eigenvalues can make optimization unstable, so regularization and out-of-sample validation should accompany any numerical fix.'
          ],'Σ̂_shrink=(1−δ)Σ̂_sample+δΣ_target,   0≤δ≤1'),
          S('Estimating covariance and its sampling uncertainty',[
            'The sample covariance matrix is estimated from a finite history. Its entries are affected by the sample window, outliers, missing observations, and whether observations are aligned across instruments. A longer window reduces some sampling noise but may combine market regimes that are no longer comparable.',
            'Pairwise deletion can estimate different covariance entries from different sets of dates. The resulting matrix may fail to be positive semidefinite even though each individual covariance estimate appears reasonable. A common aligned sample or a coherent missing-data model is often safer.',
            'Covariance estimation error matters because portfolio optimization uses the inverse or eigendecomposition of the estimated matrix. Small errors can be magnified in directions associated with small eigenvalues, producing unstable weights and exaggerated diversification benefits.',
          ]),
          S('Principal components and standardization choices',[
            'Principal component analysis applied to a covariance matrix emphasizes directions with large absolute variance. If assets have very different volatilities, high-volatility variables can dominate the first components. PCA applied to a correlation matrix first standardizes each variable and answers a different question.',
            'Standardizing data changes the geometry: each variable is measured relative to its own scale, so the components reflect correlation structure rather than raw covariance magnitude. The choice between covariance-based and correlation-based PCA should follow the research objective and be documented.',
            'Estimate loadings using a training period and evaluate their stability on later periods. Components that rotate sharply across samples may be capturing estimation noise or regime-specific structure rather than persistent latent drivers.',
          ]),
          S('Positive semidefiniteness and matrix repair',[
            'For a symmetric matrix, nonnegative eigenvalues are equivalent to positive semidefiniteness. A negative eigenvalue beyond numerical tolerance indicates that some linear combination would have negative modeled variance, which is impossible for a genuine covariance matrix.',
            'A numerical projection onto the positive semidefinite cone can replace negative eigenvalues with zero or a small positive floor. This may be a practical repair, but it changes the input matrix and should be logged, quantified, and compared with alternative estimation approaches.',
            'Prefer addressing the cause before repairing the output. Check alignment, missing-value policy, pairwise versus listwise estimation, rounding, and whether all inputs describe the same return horizon. A repair should not conceal a data-construction mistake.',
          ]),
          S('Portfolio applications and out-of-sample checks',[
            'The quadratic form wᵀΣw links covariance estimation directly to portfolio risk. A small estimated eigenvalue represents a direction with low variance in the sample, but it may be an artifact of limited history rather than a genuine low-risk combination.',
            'An optimizer can concentrate positions along these apparent low-risk directions, especially when expected returns and constraints are also estimated with error. Compare optimized weights with equal-weight, risk-parity, and constrained benchmarks, and examine turnover and transaction costs.',
            'Validate risk forecasts and allocations out of sample. Track realized portfolio volatility, drawdowns, exposures, and weight stability across rolling windows. A mathematically valid covariance matrix is necessary for coherent risk calculations, but it is not sufficient evidence that the matrix estimates future risk accurately.',
          ]),
        ],
        check:{prompt:'Why must a valid covariance matrix be positive semidefinite?',choices:['All pairwise correlations must be positive','Every portfolio variance wᵀΣw must be nonnegative','All eigenvalues must equal one','Every asset must have the same variance'],answer:1,explanation:'Every linear portfolio has a nonnegative variance, which requires the covariance matrix to be positive semidefinite.'},
        codingExercise:{prompt:'Compute the explained-variance ratio of the largest eigenvalue for eigenvalues [0.0922,0.0378]. Store it in explained_ratio.',starterCode:'eigenvalues = [0.0922, 0.0378]\nexplained_ratio = None',testCode:'assert abs(explained_ratio - 0.7092307692307692) < 1e-10',hint:'Divide the largest eigenvalue by the sum of all eigenvalues.',solutionCode:'eigenvalues = [0.0922, 0.0378]\nexplained_ratio = max(eigenvalues) / sum(eigenvalues)'}
      })
    ]
  }
};
