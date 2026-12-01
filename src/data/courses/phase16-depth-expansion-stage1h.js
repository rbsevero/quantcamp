// Phase 16 · Stage 1H: quantitative risk management. Additive course expansions preserve existing identifiers.
const buildLesson = (item) => ({ minutes: 60, outcomes: item.objectives, lessons: [{ id: item.lessonId, chapter: 'Quantitative risk management · Deep dive', title: item.title, minutes: 60, summary: item.summary, objectives: item.objectives, keyTerms: item.terms, sections: item.sections.map(([heading, core, method, application]) => ({ heading, body: [core, method, application] })), knowledgeCheck: { question: item.check[0], choices: item.check[1], answer: item.check[2], explanation: item.check[3] }, codingExercise: { prompt: item.code[0], starterCode: item.code[1], testCode: item.code[2], hint: item.code[3], solutionCode: item.code[4] } }] });
const content = [
{
  "courseId": "credit-risk",
  "lessonId": "credit-risk-measurement-and-portfolio-loss",
  "title": "Credit Risk Measurement, Migration, and Portfolio Loss",
  "summary": "Estimate default risk from obligor-level parameters, distinguish expected from unexpected loss, and aggregate correlated credit exposures.",
  "objectives": [
    "Derive expected loss from PD, LGD, and EAD.",
    "Interpret rating migration and survival probabilities.",
    "Explain concentration, dependence, and credit portfolio capital."
  ],
  "terms": [
    "probability of default",
    "loss given default",
    "exposure at default",
    "expected loss",
    "credit migration",
    "hazard rate",
    "concentration risk",
    "unexpected loss"
  ],
  "sections": [
    [
      "Credit risk as a conditional loss process",
      "Credit risk is the possibility that a borrower or counterparty fails to meet contractual obligations. A useful model separates the chance of default from the severity and timing of loss. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Define the obligor, facility, horizon, default event, and loss measure before estimating parameters. Distinguish accounting impairment, economic loss, and regulatory capital because their objectives and horizons differ. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A corporate loan book can contain secured term loans, revolving facilities, and guarantees. Their exposures respond differently to utilization, collateral values, and borrower distress. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Probability of default and horizons",
      "Probability of default (PD) is the probability that an obligor defaults over a stated horizon, conditional on information available at the measurement date. A one-year PD is not automatically a lifetime PD. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Estimate PD from historical default frequencies, rating models, or survival analysis. Align the observation window, default definition, censoring treatment, and economic cycle with the intended use. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A bank comparing a one-year corporate PD with a lifetime mortgage PD would mix incompatible horizons. Convert or model horizons explicitly before comparing risk contributions. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Loss given default and recovery",
      "Loss given default (LGD) is the fraction of exposure not recovered after default, measured consistently with recovery timing and relevant costs. It is not simply one minus collateral coverage. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Model recoveries net of workout costs and discount delayed cash flows. Segment by seniority, collateral, jurisdiction, and downturn conditions; observed recovery rates can be biased by incomplete workout cases. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A secured loan may have lower average LGD than an unsecured loan, but collateral liquidation delays and legal costs can materially reduce realized recovery. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Exposure at default and utilization",
      "Exposure at default (EAD) is the amount outstanding or expected to be drawn when default occurs. For revolving commitments, current balance alone can understate future exposure. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "For committed facilities, estimate a credit conversion factor from the additional drawdown between the observation date and default. Separate funded balances, accrued interest, and contingent commitments. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A corporate borrower may draw a large fraction of an unused credit line shortly before distress. Stress utilization assumptions when liquidity conditions deteriorate. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Expected loss and pricing",
      "Expected loss combines PD, LGD, and EAD for a defined horizon and exposure unit. Under a simple one-period formulation, EL equals PD multiplied by LGD multiplied by EAD. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Calculate expected loss at facility level, aggregate only after checking consistent units and horizons, and compare the estimate with pricing, provisions, and risk-adjusted return. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "For PD 2%, LGD 45%, and EAD 10 million, one-year expected loss is 90,000 in the same currency units, before discounting or other adjustments. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Migration, survival, and hazard rates",
      "Credit quality changes before default. Rating migration matrices describe transitions among rating states, including default and sometimes withdrawal, over a specified period. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Check that each transition row sums to one and that state definitions remain consistent across periods. Multi-period transition probabilities require matrix multiplication under a time-homogeneous Markov assumption. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A rating downgrade can increase economic capital and collateral requirements before a borrower defaults. Migration risk therefore matters for traded credit portfolios and counterparty limits. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Dependence, concentration, and portfolio loss",
      "Portfolio credit losses depend on default dependence as well as individual PD, LGD, and EAD. Correlated defaults create a heavier portfolio-loss tail than independent obligor assumptions suggest. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Measure single-name, sector, geography, and common-factor concentrations. Use factor models or simulation to represent systematic dependence, and test sensitivity to correlation and tail assumptions. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A portfolio concentrated in commercial property may experience simultaneous defaults when rates rise and property values fall, even if borrower-level PDs initially appear diversified. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Validation, monitoring, and governance",
      "Credit models require ongoing validation because borrower populations, underwriting standards, recovery processes, and macroeconomic conditions change. Discrimination alone does not establish calibration or economic usefulness. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Back-test predicted default rates against realized outcomes, assess calibration by segment and vintage, document overrides, and monitor drift. Escalate data limitations and model uncertainty to decision owners. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A model with strong rank ordering but systematically understated default rates can still produce inadequate pricing and capital. Separate ranking performance from probability calibration and governance controls. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "Which expression gives one-period expected credit loss under the basic PD-LGD-EAD framework?",
    [
      "PD + LGD + EAD",
      "PD × LGD × EAD",
      "PD × EAD ÷ LGD",
      "LGD × EAD only"
    ],
    1,
    "The basic one-period expected loss is probability of default multiplied by loss given default and exposure at default, with all inputs aligned to the same horizon and exposure definition."
  ],
  "code": [
    "Implement expected credit loss from PD, LGD, and EAD, then aggregate a portfolio.",
    "def expected_loss(pd, lgd, ead):\n    # Validate probability inputs and calculate expected loss\n    pass\n\nfacilities = [(0.02, 0.45, 10_000_000), (0.01, 0.30, 5_000_000)]",
    "assert round(expected_loss(0.02, 0.45, 10_000_000), 2) == 90000.00\nassert round(sum(expected_loss(*x) for x in facilities), 2) == 105000.00",
    "Validate PD and LGD are between zero and one; EAD must be non-negative.",
    "def expected_loss(pd, lgd, ead):\n    if not 0 <= pd <= 1 or not 0 <= lgd <= 1 or ead < 0:\n        raise ValueError('PD and LGD must be in [0, 1]; EAD must be non-negative')\n    return pd * lgd * ead"
  ]
},
{
  "courseId": "liquidity-risk",
  "lessonId": "liquidity-risk-funding-market-liquidity-and-survival",
  "title": "Liquidity Risk, Funding Gaps, and Market Impact",
  "summary": "Analyze the ability to meet cash obligations and the cost of liquidating positions under stressed market conditions.",
  "objectives": [
    "Distinguish funding liquidity from market liquidity.",
    "Construct contractual and behavioral cash-flow gaps.",
    "Quantify liquidation costs and liquidity buffers under stress."
  ],
  "terms": [
    "funding liquidity",
    "market liquidity",
    "cash-flow ladder",
    "bid–ask spread",
    "market impact",
    "liquidity horizon",
    "survival horizon",
    "contingency funding plan"
  ],
  "sections": [
    [
      "Two dimensions of liquidity",
      "Funding liquidity is the ability to obtain cash when obligations fall due; market liquidity is the ability to trade an asset quickly without excessive price impact. They interact but are not interchangeable. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Map assets, liabilities, collateral calls, and contingent commitments by currency and maturity. Identify which resources are genuinely available under stress rather than relying only on accounting classifications. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A bank can own high-quality bonds yet face funding pressure if those bonds cannot be monetized quickly at reasonable haircuts during a market disruption. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Cash-flow ladders and maturity gaps",
      "A cash-flow ladder organizes expected inflows and outflows into time buckets. The resulting net gap highlights periods in which obligations exceed expected receipts. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Build contractual schedules first, then add documented behavioral assumptions for deposits, credit-line drawdowns, prepayments, and collateral calls. Avoid hiding large timing mismatches in broad maturity buckets. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A positive cumulative gap at one month can conceal a severe overnight deficit. Treasury management should inspect granular short horizons and intraday needs. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Behavioral assumptions and uncertainty",
      "Contractual maturities do not fully describe actual cash flows because customers may withdraw deposits, renew facilities, or exercise options earlier than expected. Behavioral assumptions are therefore central model inputs. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Estimate behavior from account-level history, segment customers, and test adverse conditions. Use conservative assumptions where data are sparse, and disclose uncertainty around non-maturity deposits and committed facilities. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Stable retail deposits and concentrated institutional deposits should not receive identical runoff assumptions. Stress scenarios should reflect depositor sophistication and concentration. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Market liquidity and transaction costs",
      "Market liquidity has several dimensions: tightness, depth, immediacy, and resilience. A narrow quoted spread does not guarantee that a large position can be sold near the displayed price. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Track quoted and effective spreads, turnover, order-book depth, and price impact. Estimate liquidation cost for realistic trade sizes and horizons rather than applying one spread to every position. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A thinly traded corporate bond may show a stale evaluated price. A forced sale can realize a discount far larger than the last quoted bid–ask spread. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Liquidity-adjusted valuation and haircuts",
      "A liquidity haircut reflects the discount required to convert an asset into cash under specified conditions. Haircuts depend on volatility, market depth, concentration, and liquidation horizon. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Separate market-risk valuation changes from liquidation costs to avoid double counting. Calibrate haircuts to observable stressed transactions where possible and apply add-ons for concentrated or hard-to-value positions. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A collateral portfolio of government securities may be liquid in normal markets but require larger haircuts when volatility rises and dealer balance sheets contract. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Liquidity buffers and survival horizon",
      "A liquidity buffer consists of assets that can be monetized to meet stressed net cash outflows. Its adequacy depends on eligibility, operational availability, encumbrance, and currency alignment. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Calculate a survival horizon by projecting cumulative stressed cash flows and available liquidity. Include operational constraints, central-bank access assumptions, and limits on cross-currency transfers. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A buffer held in a currency different from the stressed obligation may not protect the institution if swap markets become impaired. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Stress testing and contingency funding",
      "Liquidity stress tests explore institution-specific, market-wide, and combined disruptions. Contingency funding plans define escalation triggers, decision rights, and credible actions before a crisis occurs. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Use severe but plausible runoff, haircut, spread, and drawdown assumptions. Test whether management actions remain feasible when many institutions seek the same funding sources simultaneously. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Selling assets, repo borrowing, and central-bank facilities may each be constrained in a systemic event. A credible plan needs prioritized actions and operational owners. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Measurement, limits, and governance",
      "Liquidity risk reporting should combine quantitative indicators with qualitative escalation. No single ratio captures intraday timing, market depth, legal transfer restrictions, and behavioral uncertainty. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Set limits by currency, entity, counterparty, tenor, and concentration. Reconcile treasury data with finance and risk systems, and investigate exceptions rather than treating limit compliance as proof of safety. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A dashboard showing adequate aggregate liquidity can hide a subsidiary-level shortfall. Governance should make legal-entity and currency constraints visible to senior management. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What does a cumulative cash-flow gap measure?",
    [
      "The sum of market returns",
      "The running total of net cash inflows and outflows",
      "The current bid-ask spread",
      "The accounting value of liquid assets"
    ],
    1,
    "The cumulative gap adds each bucket’s net inflow to the prior balance, revealing the evolving cash surplus or shortfall over the projection horizon."
  ],
  "code": [
    "Build a cumulative liquidity gap from dated cash inflows and outflows.",
    "def cumulative_gap(inflows, outflows):\n    # Both lists are aligned by time bucket\n    pass\n\ninflows = [8, 5, 4]\noutflows = [10, 3, 8]",
    "assert cumulative_gap(inflows, outflows) == [-2, 0, -4]\nassert cumulative_gap([5], [2]) == [3]",
    "Compute each bucket's net flow, then add it to the prior cumulative balance.",
    "def cumulative_gap(inflows, outflows):\n    if len(inflows) != len(outflows):\n        raise ValueError('cash-flow buckets must align')\n    total = 0\n    result = []\n    for incoming, outgoing in zip(inflows, outflows):\n        total += incoming - outgoing\n        result.append(total)\n    return result"
  ]
},
{
  "courseId": "operational-risk",
  "lessonId": "operational-risk-loss-data-controls-and-scenarios",
  "title": "Operational Risk, Loss Data, and Control Assessment",
  "summary": "Build a structured operational-risk framework spanning event classification, control design, scenario assessment, and governance.",
  "objectives": [
    "Classify operational loss events and distinguish causes from impacts.",
    "Assess control design and operating effectiveness.",
    "Use loss data, indicators, and scenarios in risk decisions."
  ],
  "terms": [
    "operational risk",
    "risk and control self-assessment",
    "key risk indicator",
    "loss event",
    "inherent risk",
    "residual risk",
    "control effectiveness",
    "near miss"
  ],
  "sections": [
    [
      "Operational risk taxonomy",
      "Operational risk arises from failed or inadequate processes, people, systems, or external events. It includes legal risk but is commonly distinguished from strategic and reputational risk. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Define a consistent taxonomy for event type, business line, cause, impact, and recovery. A taxonomy should support aggregation without forcing unlike events into misleading categories. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A payment outage can create direct remediation costs, customer compensation, regulatory consequences, and reputational damage. Record both event cause and multiple impact dimensions. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Loss data and event capture",
      "Internal loss data provide evidence about realized operational failures, but recorded losses are affected by thresholds, reporting incentives, recovery timing, and changes in classification. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Capture gross loss, recoveries, dates, business unit, root cause, and event status. Preserve near misses and control failures because low-frequency catastrophic events are rarely represented by losses alone. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A cyber incident with no booked financial loss may still reveal a severe vulnerability. Near-miss reporting helps identify control weaknesses before material damage occurs. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Risk and control self-assessment",
      "A risk and control self-assessment (RCSA) evaluates inherent exposure and the controls intended to reduce it. The resulting residual risk is a judgment informed by evidence, not a mechanical score. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Describe the risk scenario, map preventive and detective controls, identify owners, and assess design separately from operating effectiveness. Require evidence for ratings and document uncertainty or disagreement. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A dual-approval control may be well designed but ineffective if approvers routinely rubber-stamp transactions. Testing should inspect actual operation, not only policy documents. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Control design and effectiveness",
      "Preventive controls reduce the likelihood of an event, while detective controls identify events that have occurred. Corrective controls limit impact and restore operations. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Evaluate control coverage, frequency, independence, evidence retention, exception handling, and remediation. Sample testing should reflect transaction volume and risk rather than convenience. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A reconciliation control performed monthly may be insufficient for high-volume intraday payments. Control frequency must match the speed and potential severity of failure. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Key risk indicators and thresholds",
      "Key risk indicators (KRIs) are measurable signals that can reveal increasing exposure or weakening controls. They are not automatically causal predictors of future losses. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Choose indicators with clear definitions, reliable owners, stable data sources, and escalation thresholds. Review false alarms and blind spots, and avoid targets that encourage metric manipulation. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Rising privileged-access exceptions may signal cyber-control deterioration. A KRI becomes useful when a threshold triggers investigation and a defined management response. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Scenario analysis and tail events",
      "Operational loss distributions are often skewed, sparse, and affected by changing business processes. Expert scenarios can complement internal data for rare but severe events. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Develop scenarios with credible causal narratives, exposure pathways, control failures, and impact estimates. Use independent challenge and ranges rather than presenting a single precise loss estimate. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A prolonged cloud-provider outage can affect multiple business lines simultaneously. Scenario analysis should capture dependencies on common vendors and recovery capacity. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Resilience, incidents, and recovery",
      "Operational resilience focuses on delivering important business services through disruption, not merely restoring individual systems. It links impact tolerance, dependencies, response, and recovery. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Map people, technology, data, facilities, and third parties supporting critical services. Test recovery procedures under realistic conditions and record whether impact tolerances are breached. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A trading platform may recover technically while customer orders, reconciliations, or market data remain inconsistent. End-to-end service testing exposes these hidden dependencies. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Governance and continuous improvement",
      "Operational-risk governance assigns clear accountability for risk acceptance, control ownership, independent challenge, incident escalation, and remediation closure. It must adapt as processes and threats evolve. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Track action plans to verified closure, aggregate recurring root causes, and report material exceptions to accountable committees. Independent assurance should challenge self-assessments and validate remediation evidence. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Repeated control failures across separate teams may indicate a shared process-design problem. Governance should seek systemic causes rather than repeatedly treating incidents as isolated mistakes. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What distinguishes residual risk from inherent risk?",
    [
      "Risk before controls are considered",
      "Risk remaining after considering controls",
      "Only losses already reimbursed",
      "The probability of a market price move"
    ],
    1,
    "Residual risk is the exposure remaining after relevant controls are considered; inherent risk describes exposure before those controls are applied."
  ],
  "code": [
    "Calculate a weighted control coverage indicator from risk scenarios.",
    "def weighted_residual_risk(scenarios):\n    # Each item is (inherent_score, control_effectiveness, weight)\n    pass\n\nscenarios = [(5, 0.8, 2), (3, 0.5, 1)]",
    "assert round(weighted_residual_risk(scenarios), 4) == 1.1667\nassert weighted_residual_risk([(4, 1.0, 1)]) == 0.0",
    "Residual score equals inherent score times one minus effectiveness; return the weighted average.",
    "def weighted_residual_risk(scenarios):\n    if not scenarios or any(w < 0 or not 0 <= e <= 1 or s < 0 for s, e, w in scenarios):\n        raise ValueError('provide valid non-negative scores and weights, with effectiveness in [0, 1]')\n    total_weight = sum(w for _, _, w in scenarios)\n    if total_weight == 0:\n        raise ValueError('total weight must be positive')\n    return sum(s * (1 - e) * w for s, e, w in scenarios) / total_weight"
  ]
},
{
  "courseId": "risk-var",
  "lessonId": "risk-var-estimation-backtesting-and-limit-design",
  "title": "Value at Risk: Estimation, Backtesting, and Limits",
  "summary": "Compare historical, parametric, and simulation VaR; understand quantile risk and evaluate model performance.",
  "objectives": [
    "Define VaR with confidence level and horizon.",
    "Implement historical, variance-covariance, and simulation estimators.",
    "Interpret backtesting exceptions and model limitations."
  ],
  "terms": [
    "value at risk",
    "quantile",
    "confidence level",
    "holding period",
    "historical simulation",
    "parametric VaR",
    "backtesting",
    "exception"
  ],
  "sections": [
    [
      "VaR as a loss quantile",
      "Value at Risk is a quantile of a portfolio loss distribution over a stated horizon and under a specified model. A 99% one-day VaR is exceeded with modeled probability one percent. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "State the confidence level, horizon, currency, portfolio scope, and valuation convention whenever reporting VaR. Distinguish a loss threshold from the expected loss beyond that threshold. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A one-day 99% VaR of 5 million does not mean the maximum possible loss is 5 million. It describes a quantile under the model. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Return-to-loss conventions and scaling",
      "VaR calculations often begin with portfolio returns and transform them into losses. Sign conventions matter because quantiles of returns and losses point in opposite directions. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Choose a consistent convention such as positive loss, validate the quantile index, and document whether P&L includes fees, carry, and valuation adjustments. Square-root-of-time scaling requires restrictive assumptions. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Multiplying daily VaR by the square root of ten can be misleading when returns are autocorrelated, volatility changes, or liquidity deteriorates over a multi-day liquidation horizon. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Historical simulation",
      "Historical simulation revalues a portfolio using a set of observed historical risk-factor changes. It preserves empirical dependence across factors but assumes the selected sample is informative for the future. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Apply aligned historical shocks to current positions, calculate scenario P&L, sort losses, and select the required empirical quantile. Document window length, weighting, and treatment of missing observations. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A short calm-market window can understate risk before a crisis. A long window may include regimes no longer representative of current market structure. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Parametric variance-covariance VaR",
      "Parametric VaR approximates portfolio loss with a specified distribution, often a normal distribution, using estimated means, volatilities, and covariances. It is computationally efficient but sensitive to assumptions. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "For a linear portfolio with zero mean over a short horizon, VaR is approximately the normal quantile multiplied by portfolio standard deviation. Validate linearity and distributional adequacy. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A portfolio with option positions may have nonlinear P&L and skewed tails. A normal linear approximation can materially misstate risk near large underlying moves. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Monte Carlo VaR",
      "Monte Carlo VaR simulates risk-factor scenarios from a chosen stochastic model and revalues the portfolio under each scenario. Flexibility comes with model and computational risk. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Specify factor dynamics, dependence, calibration window, discretization, and valuation engine. Check convergence by increasing simulation count and compare simulated moments and tail behavior with independent benchmarks. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "For a portfolio containing path-dependent derivatives, simulation can represent nonlinear payoffs more faithfully than a linear approximation, provided the model captures relevant dynamics. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Backtesting and exception interpretation",
      "Backtesting compares realized portfolio losses with VaR forecasts over matching horizons. An exception occurs when realized loss exceeds the forecast threshold under the chosen sign convention. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Use clean P&L definitions and align forecast timestamps, valuation cutoffs, and holding periods. Evaluate exception frequency, clustering, and magnitude rather than counting breaches alone. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Ten exceptions in a year may indicate underestimation, but dependence and overlapping horizons affect interpretation. Investigate market events and data or implementation errors. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Model risk and stressed calibration",
      "VaR is sensitive to historical windows, volatility estimates, dependence assumptions, and portfolio mapping. It may be especially unstable when the current regime differs from calibration data. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Compare methods, apply stressed calibration where appropriate, and perform sensitivity analysis over windows and confidence levels. Treat model changes as governed decisions with impact assessment. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A covariance matrix estimated in a low-volatility period may fail after correlations rise. Stress periods and crisis correlations should be considered explicitly. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Limits and communication",
      "VaR limits can support risk allocation and escalation, but they should not be used as standalone measures of tail severity or liquidity risk. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Pair VaR with expected shortfall, stress tests, concentration reports, and liquidity measures. Explain uncertainty, assumptions, exceptions, and model changes to decision makers. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A desk can remain within VaR limits while holding a concentrated position with severe gap risk. Complementary measures help prevent false confidence. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What does a 99% one-day VaR estimate represent?",
    [
      "The maximum possible loss",
      "The average loss in the worst one percent",
      "A modeled loss quantile exceeded with one percent probability",
      "The expected return over one day"
    ],
    2,
    "A 99% VaR is a modeled quantile of one-day loss. Under the model, the loss is expected to exceed that threshold about one percent of the time."
  ],
  "code": [
    "Compute an empirical VaR from a list of positive-loss observations using the nearest-rank convention.",
    "def empirical_var(losses, confidence):\n    # Return the nearest-rank empirical quantile\n    pass\n\nlosses = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]",
    "assert empirical_var(losses, 0.9) == 9\nassert empirical_var(losses, 0.5) == 5",
    "Sort losses and select rank ceil(confidence times sample size), using one-based ranks.",
    "import math\ndef empirical_var(losses, confidence):\n    if not losses or not 0 < confidence < 1 or any(x < 0 for x in losses):\n        raise ValueError('losses must be non-empty and non-negative; confidence must be in (0, 1)')\n    ordered = sorted(losses)\n    rank = math.ceil(confidence * len(ordered))\n    return ordered[rank - 1]"
  ]
},
{
  "courseId": "risk-expected-shortfall",
  "lessonId": "expected-shortfall-tail-risk-estimation-and-allocation",
  "title": "Expected Shortfall and Tail-Risk Allocation",
  "summary": "Measure average losses beyond a quantile, compare estimation approaches, and connect tail risk to portfolio allocation.",
  "objectives": [
    "Define expected shortfall and its relationship to VaR.",
    "Estimate tail risk using empirical and parametric methods.",
    "Explain coherent risk properties and allocation challenges."
  ],
  "terms": [
    "expected shortfall",
    "tail conditional expectation",
    "quantile",
    "coherence",
    "subadditivity",
    "tail estimation",
    "Euler allocation",
    "tail dependence"
  ],
  "sections": [
    [
      "From threshold risk to tail severity",
      "Expected Shortfall (ES) summarizes the average loss in the tail beyond a selected quantile. Unlike VaR, it contains information about the severity of losses after the threshold is crossed. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Specify confidence level, horizon, loss convention, and treatment of probability mass at the quantile. In continuous distributions ES is the conditional tail mean; discrete samples require careful quantile handling. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Two portfolios can have identical 99% VaR but very different losses in the worst one percent of outcomes. ES helps distinguish their tail severity. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Mathematical definitions and quantiles",
      "For a loss variable L, ES at level alpha can be expressed as the average of the worst 1 minus alpha fraction of losses, using an integral of the VaR curve. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Estimate the quantile first, then average the appropriate tail mass. When observations tie at the empirical quantile, use a consistent fractional-weight convention rather than arbitrary inclusion. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A finite historical sample may contain few observations beyond a 99% threshold. Report sample size and uncertainty because the estimated tail mean can be noisy. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Historical and parametric estimation",
      "Historical ES averages severe observed losses, while parametric ES derives tail expectations from an assumed distribution. Each approach trades empirical realism against model structure. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "For a normal loss distribution, ES is linked to the density at the quantile divided by the tail probability. For heavy-tailed data, assess whether a normal model is defensible. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A Gaussian ES estimate can understate extreme equity or credit losses when returns exhibit skewness, fat tails, or volatility clustering. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Coherence and diversification",
      "A coherent risk measure satisfies properties including monotonicity, translation invariance, positive homogeneity, and subadditivity. Subadditivity formalizes a useful form of diversification benefit. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Check whether the risk measure and estimation procedure preserve desired properties under portfolio aggregation. Empirical finite-sample estimators can behave irregularly even when the theoretical measure is coherent. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Diversifying two exposures should not create a larger theoretical ES than the sum of standalone ES under subadditivity. Correlation and tail dependence still determine the benefit. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Tail dependence and joint losses",
      "Portfolio tail risk depends on how assets behave together during extreme outcomes. Linear correlation summarizes average co-movement and does not fully describe joint tail events. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Examine joint exceedances, conditional loss distributions, and stress-period dependence. Use copulas or common-factor models only with clear assumptions and validation. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "Credit spreads and equity prices may become more strongly linked during systemic stress. A normal-correlation model can miss this nonlinear dependence. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Portfolio allocation and marginal contribution",
      "Risk allocation assigns total portfolio risk to positions or business units. For differentiable homogeneous risk measures, Euler contributions can be derived from marginal sensitivities. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Estimate component contributions using consistent portfolio revaluation and perturbation methods. Confirm that contributions reconcile to total ES and explain instability when the tail scenario set changes. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A position with modest standalone volatility may dominate portfolio ES because it loses value in the same scenarios as other large holdings. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Uncertainty and estimation stability",
      "Tail estimators rely on relatively few observations, so their sampling variability can be large. Point estimates should be accompanied by uncertainty analysis and robustness checks. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Use bootstrap intervals cautiously, compare rolling windows, and test sensitivity to confidence level and crisis observations. Extreme-value methods require threshold selection and diagnostic checks. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A risk committee should not interpret a small change in estimated ES as meaningful if it is smaller than the estimator uncertainty. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Use in limits and capital decisions",
      "Expected Shortfall can support risk limits, capital assessment, and portfolio construction, but its output depends on model scope and risk horizon. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Combine ES with stress testing, liquidity horizons, concentration analysis, and governance. Establish escalation thresholds and document model changes before they alter capital or limits. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A desk with low daily ES may still face large multi-day liquidation costs. Tail market risk and liquidity risk should be assessed together. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What additional information does expected shortfall provide beyond VaR?",
    [
      "The loss threshold only",
      "The average severity of losses in the selected tail",
      "The probability of default",
      "The portfolio standard deviation"
    ],
    1,
    "Expected shortfall describes the average loss severity in the tail beyond the selected quantile, while VaR identifies only the threshold."
  ],
  "code": [
    "Estimate empirical expected shortfall using the worst tail fraction with fractional weighting at the quantile.",
    "def empirical_es(losses, confidence):\n    # Average the worst (1-confidence) tail mass\n    pass\n\nlosses = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]",
    "assert empirical_es(losses, 0.8) == 9.5\nassert empirical_es(losses, 0.5) == 8.0",
    "Sort from largest loss downward and average exactly the requested tail mass, including fractional observations.",
    "def empirical_es(losses, confidence):\n    if not losses or not 0 < confidence < 1:\n        raise ValueError('losses must be non-empty and confidence must be in (0, 1)')\n    ordered = sorted(losses, reverse=True)\n    tail_mass = (1 - confidence) * len(ordered)\n    remaining = tail_mass\n    weighted_sum = 0.0\n    for loss in ordered:\n        weight = min(1.0, remaining)\n        weighted_sum += loss * weight\n        remaining -= weight\n        if remaining <= 1e-12:\n            break\n    return weighted_sum / tail_mass"
  ]
},
{
  "courseId": "stress-testing",
  "lessonId": "stress-testing-design-severity-and-management-actions",
  "title": "Stress Testing: Design, Aggregation, and Reverse Stress",
  "summary": "Design coherent stress programs that translate severe market and macroeconomic shocks into portfolio losses and management actions.",
  "objectives": [
    "Differentiate sensitivity, scenario, and reverse stress tests.",
    "Construct coherent shocks and revalue portfolios.",
    "Evaluate vulnerabilities, limitations, and management actions."
  ],
  "terms": [
    "sensitivity test",
    "historical scenario",
    "hypothetical scenario",
    "reverse stress test",
    "severity",
    "plausibility",
    "management action",
    "stress loss"
  ],
  "sections": [
    [
      "Purpose and types of stress tests",
      "Stress testing evaluates how a portfolio or institution behaves under severe conditions that may be unlikely but consequential. It complements statistical risk measures that summarize modeled probability distributions. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Distinguish one-factor sensitivity tests, multi-factor scenarios, and reverse stress tests. State the decision the exercise is intended to inform before selecting shocks. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A rate-duration sensitivity can isolate interest-rate exposure, while a recession scenario can combine rates, spreads, equities, defaults, and funding assumptions. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Scenario narratives and causal structure",
      "A scenario should describe a coherent economic or market event, not merely a list of unrelated adverse numbers. Narrative logic helps ensure that risk-factor shocks are internally consistent. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Specify initiating event, transmission channels, timing, policy response, and market feedback. Challenge assumptions that imply incompatible paths for growth, inflation, rates, credit, and liquidity. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A sudden energy supply disruption may raise inflation while weakening growth. A scenario should explain how central-bank policy and credit spreads respond. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Historical and hypothetical scenarios",
      "Historical scenarios replay observed episodes, while hypothetical scenarios construct events not adequately represented in the historical record. Both require careful mapping to current exposures. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Normalize historical changes to current positions and consider whether market structure has changed. For hypothetical shocks, document calibration rationale, severity, and dependencies among risk factors. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A past sovereign crisis can inform spread shocks, but current holdings, market liquidity, and policy institutions may differ from the historical episode. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Risk-factor mapping and revaluation",
      "Scenario shocks must be mapped to the actual risk factors that drive portfolio value. Incomplete mapping can create understated losses even when headline shocks appear severe. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Map curves, spreads, volatility surfaces, FX rates, equity indices, basis, and default parameters. Revalue nonlinear positions with appropriate pricing models rather than applying only linear sensitivities. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "An options portfolio may gain or lose nonlinearly when volatility and underlying prices move together. Delta-only approximations can miss material convexity and volatility effects. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Aggregation and second-round effects",
      "Institution-wide stress losses may include interactions across portfolios, counterparties, funding, and business units. Aggregation must avoid both omission and double counting. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Identify common drivers, netting rules, collateral effects, and feedback loops. Model management actions and behavioral responses separately from mechanical valuation effects. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A market shock can reduce asset values, trigger collateral calls, and force asset sales that further depress prices. The combined effect may exceed standalone shocks. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Reverse stress testing",
      "Reverse stress testing starts from a defined failure or breach outcome and works backward to identify combinations of events that could cause it. It explores vulnerability rather than forecasting a central scenario. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Define failure precisely, then search for plausible combinations of shocks and control breakdowns that reach the threshold. Challenge whether identified paths are credible and actionable. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A bank may identify the combination of deposit outflows, asset haircuts, and market closures that exhausts its liquidity buffer within several days. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Uncertainty, limitations, and challenge",
      "Stress results are conditional on scenario design, model behavior, data quality, and assumed management responses. A severe scenario is not a probability forecast. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Use ranges and alternative specifications, document omitted risks, and involve independent challenge. Compare results with historical episodes, sensitivities, and expert judgment. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A scenario that produces precise losses can still be fragile if key exposures are poorly mapped or correlations are assumed rather than evidenced. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Governance and actionable outcomes",
      "Stress testing is valuable when it changes decisions, limits, capital planning, contingency funding, or risk mitigation. Producing a report without ownership weakens the exercise. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Assign scenario owners, define escalation triggers, track actions, and retest material remediation. Senior governance should challenge both the scenario and the institution response. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "If a test reveals concentrated exposure to a funding market, management may reduce reliance, diversify counterparties, or pre-position collateral before stress occurs. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What is the defining direction of reverse stress testing?",
    [
      "Starting with a target failure and identifying conditions that could cause it",
      "Forecasting the most likely outcome",
      "Removing all extreme observations",
      "Scaling historical volatility by square root of time"
    ],
    0,
    "Reverse stress testing begins with a defined failure or breach and works backward to identify combinations of events that could produce it."
  ],
  "code": [
    "Apply a set of risk-factor shocks to linear portfolio sensitivities.",
    "def stressed_pnl(exposures, shocks):\n    # Sum exposure times shock for aligned factors\n    pass\n\nexposures = {'rates': -1200, 'equity': 500}\nshocks = {'rates': 0.01, 'equity': -0.10}",
    "assert round(stressed_pnl(exposures, shocks), 2) == -62.0\nassert stressed_pnl({'x': 100}, {'x': 0.2}) == 20.0",
    "For each exposure, multiply by the matching shock; reject missing factors to avoid silent omissions.",
    "def stressed_pnl(exposures, shocks):\n    if set(exposures) != set(shocks):\n        raise ValueError('exposure and shock factors must match')\n    return sum(exposures[factor] * shocks[factor] for factor in exposures)"
  ]
},
{
  "courseId": "scenario-analysis",
  "lessonId": "scenario-analysis-macro-financial-transmission-and-shocks",
  "title": "Scenario Analysis: From Economic Narratives to Risk Factors",
  "summary": "Translate macroeconomic narratives into internally consistent market shocks, portfolio revaluation, and decision-relevant scenario comparisons.",
  "objectives": [
    "Build scenarios from macroeconomic transmission mechanisms.",
    "Translate narratives into coherent factor shocks.",
    "Compare portfolio outcomes and communicate scenario uncertainty."
  ],
  "terms": [
    "scenario narrative",
    "transmission mechanism",
    "risk-factor shock",
    "baseline",
    "adverse scenario",
    "sensitivity",
    "cross-asset dependence",
    "scenario governance"
  ],
  "sections": [
    [
      "Scenario analysis as a structured model",
      "Scenario analysis asks how outcomes change under a specified set of assumptions. It is not necessarily a forecast and should not be interpreted as assigning probability unless probabilities are explicitly modeled. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Define the question, baseline, horizon, variables, and intended decision. Keep assumptions separate from observed data and label all conditional results clearly. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "An investor may compare portfolio behavior under soft landing, recession, and inflation resurgence narratives without claiming which scenario will occur. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Macroeconomic transmission mechanisms",
      "Economic shocks affect asset prices through linked channels such as expected cash flows, discount rates, risk premia, exchange rates, and funding conditions. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Map each narrative into causal pathways before choosing numerical shocks. Check signs, timing, and interactions across growth, inflation, monetary policy, credit, and currencies. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A recession scenario may reduce earnings expectations, widen credit spreads, lower policy rates, and increase demand for safe assets, subject to the inflation backdrop. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Baseline and alternative paths",
      "A baseline is a reference path against which alternative scenarios are compared. It should be internally consistent and should not be confused with a guaranteed or neutral outcome. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Document baseline assumptions and distinguish level shocks from changes relative to baseline. Maintain consistent units, frequency, and forecast horizons across all scenarios. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A portfolio loss under a recession scenario is interpretable only relative to a clearly defined baseline valuation and market-factor path. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Translating narratives into factor shocks",
      "A narrative becomes analytically useful when it is translated into observable or modeled risk factors such as yield curves, spreads, equity levels, FX rates, and volatility. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Create a factor-shock table with units, horizon, direction, and rationale. Check that shocks align with the narrative and do not mix percentage changes with basis-point moves. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A 100-basis-point yield increase is an absolute rate change, while a 10% equity decline is a relative price change. Unit errors can invalidate the scenario. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Cross-asset consistency and dependence",
      "Risk factors are linked, and independently selected shocks can imply an incoherent joint state. Scenario design should reflect plausible dependence while allowing unusual decouplings when justified. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Use historical relationships, structural models, and expert judgment to assess co-movement. Explain deviations from normal relationships rather than mechanically imposing historical correlations. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A safe-haven currency may appreciate during a global risk-off event, but a country-specific confidence shock can produce a different FX response. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Portfolio mapping and outcome comparison",
      "Scenario analysis requires translating factor paths into portfolio values, cash flows, and risk metrics. Position-level mapping helps identify contributors and concentrations. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Revalue instruments across scenarios, aggregate by strategy and risk factor, and compare changes against baseline. Include nonlinear payoffs, funding costs, and relevant transaction assumptions. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A bond portfolio may gain from falling government yields but lose from widening credit spreads. Reporting only the rate effect would misrepresent the total outcome. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Sensitivity and scenario uncertainty",
      "Scenario outputs are conditional estimates, not precise predictions. Alternative parameter choices, timing, policy reactions, and model nonlinearities can materially change results. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Vary key shocks and timing assumptions, report ranges, and identify variables with the greatest impact. Avoid presenting a single deterministic output as a complete risk assessment. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "If portfolio loss is highly sensitive to spread widening, show a spread sensitivity grid and explain the evidence supporting the selected adverse shock. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Communication and governance",
      "Good scenario communication states what is assumed, what is calculated, and what remains uncertain. Decision makers need both aggregate impact and an explanation of underlying vulnerabilities. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Maintain scenario ownership, version control, review records, and consistent naming. Link material findings to limits, hedges, contingency plans, and follow-up monitoring. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A board-level summary should explain the scenario story, major loss channels, key uncertainties, and proposed action without implying the scenario is a forecast. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What makes a scenario internally coherent?",
    [
      "Selecting independent shocks without explanation",
      "Using only one historical observation",
      "Linking shocks through plausible economic transmission mechanisms",
      "Assigning a probability of one to every scenario"
    ],
    2,
    "A coherent scenario connects macroeconomic and market shocks through defensible causal channels, with consistent timing, units, and cross-factor assumptions."
  ],
  "code": [
    "Summarize scenario outcomes relative to a baseline and rank scenarios by loss.",
    "def scenario_impacts(baseline, scenarios):\n    # scenarios maps scenario names to portfolio values\n    pass\n\nbaseline = 100.0\nscenarios = {'recession': 82.0, 'soft_landing': 97.0, 'inflation': 90.0}",
    "assert scenario_impacts(baseline, scenarios) == [('recession', -18.0), ('inflation', -10.0), ('soft_landing', -3.0)]",
    "Compute scenario value minus baseline, then sort from most negative impact to least negative.",
    "def scenario_impacts(baseline, scenarios):\n    if not isinstance(scenarios, dict):\n        raise TypeError('scenarios must be a mapping')\n    impacts = [(name, round(value - baseline, 10)) for name, value in scenarios.items()]\n    return sorted(impacts, key=lambda item: item[1])"
  ]
},
{
  "courseId": "credit-scoring",
  "lessonId": "credit-scoring-logistic-models-calibration-and-monitoring",
  "title": "Credit Scoring: Logistic Models, Calibration, and Monitoring",
  "summary": "Develop interpretable scorecards and evaluate discrimination, calibration, thresholds, fairness, and ongoing model performance.",
  "objectives": [
    "Derive and interpret logistic regression scores.",
    "Evaluate discrimination and probability calibration.",
    "Choose decision thresholds and monitor model stability."
  ],
  "terms": [
    "logistic regression",
    "odds",
    "log-odds",
    "scorecard",
    "ROC curve",
    "AUC",
    "calibration",
    "population stability index"
  ],
  "sections": [
    [
      "Credit scoring and target definition",
      "A credit score estimates or ranks the likelihood of a defined adverse credit outcome over a specified horizon. The target definition determines what the model can legitimately predict. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Specify default or delinquency definition, performance window, observation date, and eligible population. Prevent outcome leakage by ensuring predictors were available at the decision time. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A model trained on accounts already in collections may identify default status but cannot be used as an origination score without redesign. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Logistic regression and odds",
      "Logistic regression models the log-odds of a binary outcome as a linear function of predictors. The logistic transformation maps the linear predictor to a probability between zero and one. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Fit the model using training data, inspect coefficient signs and uncertainty, and evaluate nonlinear effects or interactions when justified. Check collinearity and data preprocessing choices. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A positive coefficient for high utilization means higher utilization is associated with higher modeled default odds, conditional on other included predictors. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Scorecards and interpretability",
      "A scorecard converts model information into points or bands that can support consistent decisions. Interpretability helps explain drivers, but point systems still inherit model and data limitations. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Document variable binning, reference categories, coefficient scaling, and score direction. Validate that higher or lower scores correspond consistently to the intended risk ranking. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A lending team may use score bands to route applications for automated approval, manual review, or decline, subject to policy and applicable law. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Discrimination and ranking metrics",
      "Discrimination measures how well a model ranks higher-risk borrowers above lower-risk borrowers. ROC AUC is a common ranking metric but does not assess probability calibration. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Calculate confusion matrices at chosen thresholds and inspect ROC or precision-recall behavior. Compare performance across time periods and meaningful borrower segments. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A model can have strong AUC while systematically predicting probabilities that are too low. Ranking quality and probability accuracy must be evaluated separately. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Calibration and probability accuracy",
      "Calibration asks whether borrowers assigned a probability near p experience the target event at approximately frequency p over comparable populations and horizons. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Use calibration plots, Brier score, and segment-level observed-to-expected ratios. Recalibrate only with appropriate validation and preserve a separate untouched evaluation sample. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "If accounts assigned 5% default probability default at 9%, the model is underestimating risk for that group even if rankings remain strong. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Thresholds, costs, and decision policy",
      "A classification threshold converts predicted probability into an action. The optimal threshold depends on the costs of false approvals, false declines, review capacity, and business objectives. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Compare expected decision costs across thresholds and consider capacity constraints. Separate model outputs from policy overlays so that policy changes do not silently alter model interpretation. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A lender may choose a conservative threshold for unsecured loans and a different review threshold for secured facilities because loss severity and operational costs differ. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Fairness, proxies, and responsible use",
      "Credit scoring can create disparate outcomes through biased historical labels, unrepresentative samples, proxy variables, and unequal error rates. Governance must examine both data and decisions. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Assess permitted fairness metrics and segment outcomes with legal and policy guidance. Review proxy risks, explainability, data minimization, and adverse-action requirements in the relevant jurisdiction. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A variable that appears predictive may encode historical access differences. Statistical association alone does not establish that using it is appropriate or lawful. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ],
    [
      "Drift, monitoring, and validation",
      "Credit populations and economic conditions change, causing feature drift, calibration drift, and performance deterioration. A scorecard requires monitoring throughout its operational life. The definition must remain stable across reporting dates, business units, and model versions; otherwise apparent changes may reflect measurement choices rather than changing underlying exposure.",
      "Track input distributions, missingness, score distributions, approval rates, calibration, default outcomes, and segment performance. Define triggers for investigation, recalibration, redevelopment, or suspension. Record the data lineage, estimation choices, and review evidence so that independent reviewers can reproduce the result and identify where expert judgment affects the outcome.",
      "A rapid shift in applicant mix can change default rates even when model coefficients remain fixed. Monitoring should connect statistical signals to accountable actions. Interpret the calculation in context, including horizon, portfolio composition, market conditions, and implementation constraints; a numerical result is not a substitute for risk ownership or sound governance."
    ]
  ],
  "check": [
    "What does calibration assess in a credit score model?",
    [
      "Whether predicted probabilities match observed event frequencies",
      "How quickly a model trains",
      "Whether all coefficients are positive",
      "The number of variables in the scorecard"
    ],
    0,
    "Calibration compares predicted probabilities with observed outcome frequencies for comparable groups and horizons; it is distinct from ranking discrimination."
  ],
  "code": [
    "Convert logistic regression scores to probabilities and classify at a threshold.",
    "import math\ndef logistic_probability(score):\n    # Convert a log-odds score to probability\n    pass\n\ndef classify(probability, threshold):\n    pass",
    "assert round(logistic_probability(0), 6) == 0.5\nassert round(logistic_probability(math.log(4)), 6) == 0.8\nassert classify(0.7, 0.5) == 1\nassert classify(0.2, 0.5) == 0",
    "Use p = 1 / (1 + exp(-score)); validate probabilities and threshold before classification.",
    "import math\ndef logistic_probability(score):\n    if score >= 0:\n        z = math.exp(-score)\n        return 1 / (1 + z)\n    z = math.exp(score)\n    return z / (1 + z)\n\ndef classify(probability, threshold):\n    if not 0 <= probability <= 1 or not 0 <= threshold <= 1:\n        raise ValueError('probability and threshold must be in [0, 1]')\n    return int(probability >= threshold)"
  ]
},
];

export const phase16DepthExpansionStage1H = Object.fromEntries(content.map(item => [item.courseId, buildLesson(item)]));