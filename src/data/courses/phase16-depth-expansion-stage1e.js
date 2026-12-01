// Phase 16 · Stage 1E: financial markets and instruments.
// Additive deep-dive modules; existing course and lesson IDs are preserved.
const deepDive = (item) => ({
  minutes: 60,
  outcomes: item.objectives,
  lessons: [{
    id: item.lessonId, chapter: 'Financial markets · Deep dive', title: item.lessonTitle,
    minutes: 60, summary: item.summary, objectives: item.objectives, keyTerms: item.keyTerms,
    sections: item.sections, knowledgeCheck: item.knowledgeCheck, codingExercise: item.codingExercise
  }]
});
const content = [
  {
    "courseId": "equity-markets",
    "courseTitle": "Equity Markets",
    "lessonId": "equity-markets-markets-instruments-deep-dive",
    "lessonTitle": "Equity valuation, trading mechanics, and corporate actions",
    "summary": "Connect equity claims, market conventions, corporate actions, and trading mechanics to return measurement and portfolio implementation.",
    "objectives": [
      "Distinguish common equity claims, market capitalization, and enterprise value.",
      "Interpret order types, bid–ask spreads, and execution costs.",
      "Adjust price and return series consistently for dividends and stock splits."
    ],
    "keyTerms": [
      "common stock",
      "market capitalization",
      "enterprise value",
      "bid–ask spread",
      "limit order",
      "market order",
      "dividend",
      "stock split"
    ],
    "sections": [
      {
        "heading": "Equity as a residual claim",
        "body": [
          "Common shareholders own a residual claim on a corporation after contractual claims have been met. Voting rights, dividend policy, liquidation priority, and share classes determine the economic and governance features of that claim.",
          "A quoted share price is not by itself a measure of company size. Market capitalization multiplies price by shares outstanding, while enterprise value also reflects debt, cash, and other claims under a stated convention.",
          "For an index or portfolio, distinguish price return from total return. Dividends and corporate actions alter the investor’s economic experience even when a raw closing-price series does not show the full effect."
        ],
        "formula": "Market capitalization = share price × shares outstanding"
      },
      {
        "heading": "Primary and secondary markets",
        "body": [
          "In a primary offering, the issuer sells newly created securities and receives proceeds, subject to underwriting and offering costs. In secondary trading, investors exchange existing shares; the issuer generally does not receive the trade proceeds.",
          "Exchanges, alternative trading systems, brokers, dealers, market makers, custodians, and clearing organizations perform different functions. Their roles affect transparency, execution, settlement, and counterparty exposure. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "A new share issue can dilute existing ownership if the number of shares rises without a proportionate increase in the investor’s claim. Buybacks can reduce shares outstanding, but their economic effect depends on price and financing."
        ],
        "formula": "Ownership fraction = shares held / shares outstanding"
      },
      {
        "heading": "Quotes, spreads, and liquidity",
        "body": [
          "A bid is the highest displayed price a buyer is willing to pay; an ask is the lowest displayed price a seller is willing to accept. The quoted spread is a direct component of the cost of immediacy.",
          "Depth describes available quantity at quoted prices, while resilience describes how quickly liquidity returns after a trade or shock. A narrow spread does not guarantee that a large order can execute cheaply.",
          "For a strategy, measure realized execution prices against a decision benchmark and include commissions, spread, market impact, and delay. Backtests using closing prices alone often understate implementation costs."
        ],
        "formula": "Quoted spread = ask − bid"
      },
      {
        "heading": "Order types and execution",
        "body": [
          "A market order prioritizes execution but does not guarantee price. A limit order constrains the acceptable price but may not execute, creating opportunity cost and adverse-selection risk.",
          "Stop orders become active after a trigger condition, but the eventual execution price can differ materially from the trigger during a gap or fast market. Time-in-force instructions determine how long an order remains active.",
          "Order choice depends on urgency, liquidity, volatility, and information leakage. A large institutional order may be split over time, but execution algorithms trade off market impact against the risk of prices moving away."
        ],
        "formula": "Midquote = (bid + ask) / 2"
      },
      {
        "heading": "Corporate actions and adjusted prices",
        "body": [
          "Cash dividends transfer value from the company to shareholders and typically cause an ex-dividend price adjustment, all else equal. A total-return series reinvests or otherwise accounts for distributions according to its methodology.",
          "A stock split changes the number of shares and the per-share price without mechanically changing aggregate equity value. A 2-for-1 split doubles shares and halves the split-adjusted historical price.",
          "Mergers, rights issues, spin-offs, and special distributions require event-specific treatment. Verify vendor adjustment methodology before comparing historical prices or calculating long-run returns. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "Total return ≈ (P₁ − P₀ + D) / P₀"
      },
      {
        "heading": "Equity indices and weighting",
        "body": [
          "A market-capitalization-weighted index assigns larger weights to companies with greater eligible market value. Price-weighted and equal-weighted indices answer different questions and have different concentration properties.",
          "Index membership, free-float adjustments, reconstitution, corporate-action rules, and divisor changes affect index continuity. A published index level is the output of a methodology, not a simple average of constituent prices.",
          "An index-tracking portfolio incurs turnover, fees, taxes, and tracking difference. Constituents and weights known only after a rebalance announcement must not be used prematurely in historical simulations."
        ],
        "formula": "wᵢ = market valueᵢ / Σⱼ market valueⱼ"
      },
      {
        "heading": "Equity valuation ratios",
        "body": [
          "Price-to-earnings compares equity price with earnings per share, while price-to-book compares market equity value with accounting book equity. Ratios require consistent share counts, accounting periods, and treatment of exceptional items.",
          "Enterprise-value multiples compare the value of operating assets with operating measures such as EBITDA. They can improve comparability across capital structures but are not substitutes for cash-flow analysis.",
          "Multiples are sensitive to cyclicality, accounting choices, growth, leverage, and sector economics. A low multiple may indicate mispricing or deteriorating fundamentals; valuation requires a coherent forecast and risk assessment."
        ],
        "formula": "P/E = share price / earnings per share"
      },
      {
        "heading": "Equity return and risk analysis",
        "body": [
          "Single-period returns should use a consistent price basis and corporate-action treatment. For a multi-period investor, geometric compounding differs from the arithmetic average of period returns.",
          "Volatility summarizes dispersion but not all equity risk. Drawdowns, downside tails, liquidity, concentration, factor exposures, and gap risk can matter more for a particular mandate.",
          "A credible equity performance report identifies benchmark, currency, sample dates, dividend treatment, fees, and survivorship limitations. Historical returns do not establish that an investment process will persist."
        ],
        "formula": "Rₜ = (Pₜ + Dₜ) / Pₜ₋₁ − 1"
      }
    ],
    "codingExercise": {
      "prompt": "Given closes and cash dividends, calculate total simple returns for each interval.",
      "starterCode": "prices = [100.0, 102.0, 101.0]\ndividends = [0.0, 1.0, 0.0]\nreturns = None",
      "testCode": "expected = [(prices[i] + dividends[i] - prices[i-1]) / prices[i-1] for i in range(1, len(prices))]\nassert len(returns) == 2\nassert all(abs(a-b) < 1e-12 for a,b in zip(returns, expected))",
      "hint": "Pair each ending price with the dividend paid over the same interval.",
      "solutionCode": "prices = [100.0, 102.0, 101.0]\ndividends = [0.0, 1.0, 0.0]\nreturns = [(prices[i] + dividends[i] - prices[i-1]) / prices[i-1] for i in range(1, len(prices))]"
    },
    "knowledgeCheck": {
      "prompt": "Which price series best represents an investor’s return when cash dividends are material?",
      "choices": [
        "Unadjusted closing prices only",
        "A total-return series with dividends treated consistently",
        "Market capitalization",
        "The bid quote"
      ],
      "answer": 1,
      "explanation": "A total-return series accounts for distributions as well as price changes, subject to its reinvestment methodology."
    }
  },
  {
    "courseId": "bonds-fixed-income",
    "courseTitle": "Bonds and Fixed Income",
    "lessonId": "bonds-fixed-income-markets-instruments-deep-dive",
    "lessonTitle": "Bond cash flows, yields, duration, and convexity",
    "summary": "Analyze fixed-income securities by discounting contractual cash flows and measuring how prices respond to changes in yields and curve shape.",
    "objectives": [
      "Price coupon and zero-coupon bonds from discounted cash flows.",
      "Distinguish coupon rate, current yield, yield to maturity, and spot rates.",
      "Use duration and convexity to approximate interest-rate price sensitivity."
    ],
    "keyTerms": [
      "coupon",
      "face value",
      "clean price",
      "dirty price",
      "yield to maturity",
      "spot rate",
      "duration",
      "convexity"
    ],
    "sections": [
      {
        "heading": "Contractual cash flows",
        "body": [
          "A conventional fixed-rate bond promises periodic coupon payments and repayment of principal at maturity, subject to issuer credit risk. The schedule, day-count convention, business-day adjustment, and redemption terms define the actual cash flows.",
          "A zero-coupon bond has no interim coupons; its price is the discounted value of its maturity payment. Floating-rate notes reset coupons using a reference rate plus a contractual spread.",
          "Before valuation, build the dated cash-flow schedule explicitly. A missed coupon, amortization feature, call provision, or inflation linkage changes the instrument and cannot be represented by a generic bullet-bond formula."
        ],
        "formula": "P = Σₜ CFₜ / (1 + y)ᵗ"
      },
      {
        "heading": "Price, accrued interest, and settlement",
        "body": [
          "The clean price excludes accrued coupon interest, while the dirty or invoice price includes accrued interest payable by the buyer at settlement. Market quotations commonly show clean prices even though settlement cash changes hands at the dirty price.",
          "Accrued interest depends on coupon dates, settlement date, day-count convention, and whether the market uses actual/actual, 30/360, or another basis. Near coupon dates, small convention differences can be material.",
          "A valuation system must distinguish trade date from settlement date and apply the correct calendar. Comparing clean prices from two vendors is unsafe if their conventions or accrued-interest calculations differ."
        ],
        "formula": "Dirty price = clean price + accrued interest"
      },
      {
        "heading": "Yield to maturity",
        "body": [
          "Yield to maturity is the single discount rate that equates a bond’s promised cash flows to its observed price under a specified compounding convention. It is an internal rate of return, not a forecast of realized return.",
          "The calculation assumes contractual payments occur as scheduled and typically assumes coupons can be reinvested at the yield. Embedded options, default risk, taxes, and changing reinvestment rates complicate interpretation.",
          "A premium bond generally has a yield below its coupon rate, while a discount bond generally has a yield above its coupon rate, all else equal. Solve numerically when the cash-flow equation has no convenient closed form."
        ],
        "formula": "P = Σₜ CFₜ / (1 + y/m)ᵐᵗ"
      },
      {
        "heading": "Spot rates and the term structure",
        "body": [
          "A spot rate discounts one maturity-specific cash flow from today to its payment date. A coupon bond should therefore be valued using the relevant spot rate for each cash-flow date rather than assuming one yield applies to every maturity.",
          "The yield curve summarizes rates across maturities under a chosen construction methodology. Bootstrapping extracts discount factors from liquid instruments, but interpolation and instrument selection affect the resulting curve.",
          "Forward rates are implied rates for future intervals consistent with today’s discount factors under no-arbitrage relationships. They are not necessarily unbiased forecasts of future realized short rates."
        ],
        "formula": "P = Σₜ CFₜ × DF(0,t)"
      },
      {
        "heading": "Duration and first-order sensitivity",
        "body": [
          "Macaulay duration is the present-value-weighted average time to cash flow. Modified duration translates this timing measure into an approximate percentage price response to a small parallel yield change.",
          "The approximation is local and assumes a small yield movement and a specified yield shift. It becomes less accurate for large moves, embedded options, and non-parallel changes across the curve.",
          "A portfolio’s duration aggregates instrument-level sensitivities with value weights, but key-rate durations are needed to describe exposure to selected curve tenors separately. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "ΔP / P ≈ −Dₘₒd × Δy"
      },
      {
        "heading": "Convexity and larger rate moves",
        "body": [
          "Bond price is a curved, generally convex function of yield for a conventional option-free bond. Convexity captures the second-order component omitted by a duration-only approximation.",
          "For a given duration, greater positive convexity generally means a larger price gain when yields fall and a smaller price loss when yields rise, subject to instrument features and comparable assumptions.",
          "Callable bonds can exhibit negative convexity over some regions because falling rates increase the likelihood of early redemption. Duration and convexity should therefore be re-estimated as rates and option exercise incentives change."
        ],
        "formula": "ΔP / P ≈ −DΔy + ½ C(Δy)²"
      },
      {
        "heading": "Credit spreads and default risk",
        "body": [
          "A corporate bond yield includes compensation beyond a government benchmark, reflecting credit risk, liquidity, taxes, embedded options, and market technical factors. A spread is not a pure default probability.",
          "Credit analysis considers leverage, cash-flow coverage, seniority, collateral, covenants, recovery, and refinancing needs. Ratings summarize opinions under agency methodologies and can lag fast-moving conditions. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Spread duration estimates sensitivity to spread changes, distinct from risk-free curve duration. A bond can gain from falling government yields while losing value because its credit spread widens."
        ],
        "formula": "Approximate spread loss ≈ spread duration × spread widening"
      },
      {
        "heading": "Fixed-income portfolio construction",
        "body": [
          "Bond portfolios can be organized around liability matching, income generation, benchmark tracking, total return, or risk budgeting. The objective determines whether maturity, duration, cash-flow timing, or spread exposure is central.",
          "Immunization seeks to reduce sensitivity to a specified change in rates by aligning asset and liability sensitivities, but rebalancing is needed as time passes and yields move. Key-rate and convexity mismatches can remain.",
          "Report carry, roll-down, curve movement, spread movement, defaults, and trading effects separately where possible. Attribution helps distinguish realized sources of return from an apparently favorable headline yield."
        ],
        "formula": "Portfolio duration = Σᵢ market-value weightᵢ × durationᵢ"
      }
    ],
    "codingExercise": {
      "prompt": "Calculate a bond price from annual cash flows and a flat annual yield.",
      "starterCode": "cash_flows = [5.0, 5.0, 105.0]\nyield_rate = 0.04\nprice = None",
      "testCode": "expected = sum(cf / (1 + yield_rate)**(i+1) for i, cf in enumerate(cash_flows))\nassert abs(price - expected) < 1e-10",
      "hint": "Discount each cash flow by its own payment-period power.",
      "solutionCode": "cash_flows = [5.0, 5.0, 105.0]\nyield_rate = 0.04\nprice = sum(cf / (1 + yield_rate)**(i+1) for i, cf in enumerate(cash_flows))"
    },
    "knowledgeCheck": {
      "prompt": "What does modified duration primarily approximate?",
      "choices": [
        "The probability of default",
        "The percentage price change for a small yield change",
        "The bond’s coupon rate",
        "The average credit rating"
      ],
      "answer": 1,
      "explanation": "Modified duration is a first-order local price sensitivity to yield changes; it is not a default measure."
    }
  },
  {
    "courseId": "foreign-exchange",
    "courseTitle": "Foreign Exchange Markets",
    "lessonId": "foreign-exchange-markets-instruments-deep-dive",
    "lessonTitle": "FX quotations, forwards, and currency carry",
    "summary": "Interpret currency quotations and connect spot, forward points, interest-rate parity, and currency exposure management.",
    "objectives": [
      "Read direct and indirect FX quotations and calculate cross rates.",
      "Derive forward exchange rates from covered interest-rate parity.",
      "Measure currency translation effects and explain carry trade risks."
    ],
    "keyTerms": [
      "base currency",
      "quote currency",
      "spot rate",
      "forward points",
      "cross rate",
      "covered interest parity",
      "carry",
      "currency exposure"
    ],
    "sections": [
      {
        "heading": "Currency pair conventions",
        "body": [
          "An FX quote specifies how many units of the quote currency are exchanged for one unit of the base currency. Reversing the pair requires taking the reciprocal, not merely changing the currency labels.",
          "Market conventions determine which currency is conventionally base in a pair and how pips, points, and notional amounts are expressed. A numerical quote without pair orientation is incomplete information.",
          "A portfolio reporting in one base currency has translation exposure when foreign-currency assets or liabilities change value in that reporting currency, even if local asset prices are unchanged."
        ],
        "formula": "S(A/B) = units of B per unit of A"
      },
      {
        "heading": "Spot, settlement, and market structure",
        "body": [
          "Spot FX is generally agreed today for exchange on a standard value date, often T+2 for major pairs, although conventions differ by currency pair and holidays. The trade date and value date must be kept distinct.",
          "The interbank market is decentralized and includes dealers, electronic platforms, brokers, corporations, asset managers, and central banks. Liquidity and spreads vary substantially by pair, time of day, and market stress.",
          "A spot trade exchanges two currency cash flows. Settlement risk arises if one party pays away its currency but does not receive the counter-currency as expected; payment-versus-payment arrangements can mitigate this risk."
        ],
        "formula": "Foreign-currency amount = base notional × spot quote"
      },
      {
        "heading": "Cross rates and triangular consistency",
        "body": [
          "A cross rate derives the exchange rate between two currencies through a common vehicle currency. Multiplication or division depends on the orientation of each quoted pair.",
          "Triangular arbitrage would be possible if executable cross quotes were inconsistent after accounting for bid–ask spreads, funding, settlement, and transaction costs. Mid-market arithmetic alone does not establish a tradable arbitrage.",
          "Check pair orientation with units. If A/B is B per A and B/C is C per B, multiplying gives C per A; dimensional analysis prevents many quotation errors in code and spreadsheets."
        ],
        "formula": "S(A/C) = S(A/B) × S(B/C)"
      },
      {
        "heading": "Forward exchange rates",
        "body": [
          "An FX forward fixes an exchange rate today for exchanging currencies on a future value date. Its value at inception is generally near zero when struck at the prevailing no-arbitrage forward rate, before transaction costs and credit adjustments.",
          "Covered interest-rate parity links the forward premium or discount to the relative interest rates of the two currencies under aligned compounding, day-count, collateral, and settlement conventions.",
          "A forward can hedge a known foreign-currency cash flow, but a mismatch in amount or date leaves residual exposure. Rolling a hedge introduces new forward pricing and execution costs."
        ],
        "formula": "F = S × (1 + r_quote T) / (1 + r_base T)"
      },
      {
        "heading": "Forward points and swap points",
        "body": [
          "Forward points express the difference between forward and spot quotations under a market convention. They are not an independent prediction of the future spot rate.",
          "FX swaps combine a near-date exchange with an offsetting far-date exchange. They are widely used to manage currency funding and roll short-term currency positions. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Interpret points using the pair’s pip convention and quote direction. A sign error can reverse the inferred premium or discount and lead to a hedge that increases rather than reduces exposure."
        ],
        "formula": "Forward points = F − S"
      },
      {
        "heading": "Currency returns and translation",
        "body": [
          "For a foreign asset, the investor’s home-currency return combines the local asset return with the change in the exchange rate used to convert its value. The exact formula depends on quote orientation.",
          "If S is home currency per unit of foreign currency, home-currency wealth is foreign wealth multiplied by S. Currency gains can amplify or offset the local asset performance.",
          "Separate asset selection from currency exposure in performance attribution. A currency-hedged benchmark and an unhedged benchmark answer different investment questions. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "1 + R_home = (1 + R_local) × (S₁ / S₀)"
      },
      {
        "heading": "Carry trades and risk",
        "body": [
          "A carry trade borrows or funds in a lower-yield currency and invests in a higher-yield currency, seeking to earn the interest differential and any exchange-rate movement.",
          "Covered parity removes a simple risk-free yield pickup through the forward price under idealized assumptions. Uncovered carry is exposed to spot moves, crash risk, funding liquidity, and changing risk premia.",
          "High-yield currencies can depreciate sharply during global deleveraging. Backtests should include realistic financing, bid–ask spreads, roll conventions, margin calls, and crisis episodes. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "Approximate unhedged carry return ≈ rate differential + FX return"
      },
      {
        "heading": "Hedging currency exposure",
        "body": [
          "A hedge ratio compares the hedging notional with the underlying foreign-currency exposure. A full notional hedge may be inappropriate when asset values fluctuate or when the exposure is uncertain.",
          "A rolling forward hedge introduces maturity mismatch, transaction costs, collateral requirements, and basis effects. Options can provide asymmetric protection but require an upfront premium. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Evaluate hedge effectiveness using realized home-currency outcomes and risk reduction, not just the nominal percentage hedged. State whether the hedge objective is volatility reduction, liability matching, or budget certainty."
        ],
        "formula": "Hedge ratio = hedge notional / underlying FX exposure"
      }
    ],
    "codingExercise": {
      "prompt": "Calculate a cross rate from two consistently oriented currency pairs.",
      "starterCode": "a_per_b = 1.25  # units of B per A\nb_per_c = 0.80  # units of C per B\na_per_c = None",
      "testCode": "assert abs(a_per_c - 1.0) < 1e-12",
      "hint": "Multiply the rates; the intermediate B units cancel.",
      "solutionCode": "a_per_b = 1.25\nb_per_c = 0.80\na_per_c = a_per_b * b_per_c"
    },
    "knowledgeCheck": {
      "prompt": "If A/B is units of B per A and B/C is units of C per B, how is A/C obtained?",
      "choices": [
        "Add the two quotes",
        "Subtract the two quotes",
        "Multiply the two quotes",
        "Take the reciprocal of both and add"
      ],
      "answer": 2,
      "explanation": "Multiplication cancels the intermediate currency B and leaves units of C per A."
    }
  },
  {
    "courseId": "futures-forwards",
    "courseTitle": "Futures and Forwards",
    "lessonId": "futures-forwards-markets-instruments-deep-dive",
    "lessonTitle": "Forward and futures pricing, margining, and hedging",
    "summary": "Compare customized OTC forwards with standardized exchange-traded futures and analyze basis, daily settlement, and hedge design.",
    "objectives": [
      "Explain contractual and operational differences between forwards and futures.",
      "Calculate daily variation margin and futures profit and loss.",
      "Interpret basis risk and construct a minimum-variance hedge ratio."
    ],
    "keyTerms": [
      "forward contract",
      "futures contract",
      "initial margin",
      "variation margin",
      "mark to market",
      "basis",
      "convergence",
      "hedge ratio"
    ],
    "sections": [
      {
        "heading": "Forward contract structure",
        "body": [
          "A forward is a bilateral agreement to exchange an asset or cash amount at a future date for a price agreed today. Notional, maturity, settlement method, and underlying can be customized to the hedger’s exposure.",
          "Because gains and losses typically accumulate until settlement or collateral exchange, counterparty credit exposure can grow through time. Credit support annexes and collateral terms affect the economics.",
          "A corporate importer expecting to pay foreign currency can lock a forward purchase amount and date. If the invoice changes or is cancelled, the hedge can create a new open position rather than eliminate risk."
        ],
        "formula": "Forward payoff to long at maturity = S_T − K"
      },
      {
        "heading": "Futures standardization and clearing",
        "body": [
          "Futures contracts are standardized by exchange on contract size, maturity cycle, delivery grade or cash-settlement index, and tick size. Standardization supports centralized trading and clearing but creates imperfect hedge matches.",
          "A central counterparty interposes itself between buyers and sellers and manages default resources and margin. Clearing reduces bilateral exposure but does not eliminate liquidity, operational, or systemic risk.",
          "Contract specifications matter in practical implementation: last trading day, first notice day, delivery location, and settlement procedure can force a position to be closed or rolled earlier than expected."
        ],
        "formula": "Contract notional = futures price × contract multiplier"
      },
      {
        "heading": "Initial and variation margin",
        "body": [
          "Initial margin is collateral intended to cover potential future exposure over a liquidation period; it is not a down payment on the underlying asset. Maintenance margin sets a threshold that can trigger a margin call.",
          "Variation margin transfers gains and losses as futures are marked to market, often daily or intraday. A profitable position receives cash while a losing position must fund cash outflows.",
          "A strategy can be economically hedged yet experience severe liquidity stress when variation margin is due before the underlying commercial cash flow arrives. Liquidity-at-risk is therefore distinct from market-risk reduction."
        ],
        "formula": "Daily P&L = (F_t − F_{t−1}) × multiplier × signed contracts"
      },
      {
        "heading": "Futures basis and convergence",
        "body": [
          "Basis is commonly defined as spot price minus futures price, though conventions vary. Basis changes reflect financing, storage, income, convenience yield, and supply-demand conditions. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "As a deliverable contract approaches maturity, futures and deliverable spot values are linked by delivery or cash-settlement mechanics. Convergence does not imply the basis is constant before expiry.",
          "A hedge using a related but non-identical futures contract is exposed to basis risk. The spot exposure and futures underlying may respond differently to location, grade, maturity, or market liquidity."
        ],
        "formula": "Basis = spot price − futures price"
      },
      {
        "heading": "Cost of carry and fair value",
        "body": [
          "For a simple non-income asset, a forward or futures price is related to spot by financing costs over the contract horizon. Income, storage costs, convenience yield, and contract details modify the relationship.",
          "For an equity index, expected dividends reduce fair futures value relative to a no-income asset. For commodities, storage and convenience yield can create contango or backwardation patterns.",
          "The cost-of-carry model is a no-arbitrage benchmark, not a guarantee that observed futures equal a single formula under funding frictions, short-sale constraints, or delivery optionality."
        ],
        "formula": "F₀ ≈ S₀ e^(r−q)T"
      },
      {
        "heading": "Hedge ratio and contract count",
        "body": [
          "A hedge ratio maps the sensitivity of the exposure to the sensitivity of the futures contract. A simple dollar-neutral hedge can be poor when the two instruments have different volatilities or correlations.",
          "The minimum-variance hedge ratio is covariance of spot and futures changes divided by futures-change variance. It minimizes residual variance under the estimated relationship and sample.",
          "The number of contracts scales the hedge ratio by exposure size and contract multiplier. Integer rounding and changing exposures leave residual risk that should be measured."
        ],
        "formula": "h* = Cov(ΔS, ΔF) / Var(ΔF)"
      },
      {
        "heading": "Cross hedging and rolling",
        "body": [
          "Cross hedging uses a futures contract on a related asset when no exact contract exists. Its effectiveness depends on stable co-movement and matching the exposure horizon.",
          "A hedge that extends beyond the listed maturity may need to be rolled. The roll return depends on the relative prices of expiring and deferred contracts and should not be confused with spot return.",
          "A rolling strategy should specify when it trades, which contract it selects, and how it handles liquidity migration. Choosing the best-performing contract retrospectively creates look-ahead bias."
        ],
        "formula": "Residual change = ΔS − h × ΔF"
      },
      {
        "heading": "Forward versus futures choice",
        "body": [
          "Forwards offer flexible amount and maturity, while futures offer standardization, exchange trading, and daily cash settlement. Neither structure is universally superior. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Compare credit support, collateral liquidity, bid–ask spread, basis mismatch, operational capacity, accounting treatment, and access to the relevant market. A lower quoted price may conceal greater total implementation cost.",
          "Document hedge objectives and governance before choosing an instrument. Reassess hedge effectiveness as exposures, correlations, contract liquidity, and margin requirements change. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "Hedge effectiveness = 1 − Var(residual) / Var(unhedged exposure)"
      }
    ],
    "codingExercise": {
      "prompt": "Compute daily futures P&L for a signed position and contract multiplier.",
      "starterCode": "previous_price = 4200.0\ncurrent_price = 4212.5\ncontracts = -3\nmultiplier = 50\npnl = None",
      "testCode": "expected = (current_price - previous_price) * contracts * multiplier\nassert abs(pnl - expected) < 1e-10",
      "hint": "Multiply the price change by signed contracts and the multiplier.",
      "solutionCode": "previous_price = 4200.0\ncurrent_price = 4212.5\ncontracts = -3\nmultiplier = 50\npnl = (current_price - previous_price) * contracts * multiplier"
    },
    "knowledgeCheck": {
      "prompt": "What is variation margin in a futures contract?",
      "choices": [
        "A one-time purchase deposit",
        "A periodic transfer reflecting marked-to-market gains and losses",
        "The contract multiplier",
        "The futures-spot basis"
      ],
      "answer": 1,
      "explanation": "Variation margin settles daily or intraday changes in futures value and creates cash-flow obligations."
    }
  },
  {
    "courseId": "options",
    "courseTitle": "Options",
    "lessonId": "options-markets-instruments-deep-dive",
    "lessonTitle": "Option payoffs, bounds, put–call parity, and Greeks",
    "summary": "Build option payoffs from contractual rights, derive no-arbitrage relationships, and interpret the principal sensitivities used in risk management.",
    "objectives": [
      "Calculate long and short call and put payoffs at expiry.",
      "Apply put–call parity and basic option price bounds.",
      "Interpret delta, gamma, theta, vega, and rho with their limitations."
    ],
    "keyTerms": [
      "call",
      "put",
      "strike",
      "expiry",
      "moneyness",
      "intrinsic value",
      "time value",
      "delta",
      "gamma",
      "vega"
    ],
    "sections": [
      {
        "heading": "Contractual rights and terminology",
        "body": [
          "A call gives its holder the right, but not the obligation, to buy the underlying at the strike; a put gives the right to sell. The option writer takes the corresponding contingent obligation.",
          "Contract specifications define underlying, multiplier, strike, expiry, exercise style, settlement, and corporate-action adjustments. American exercise may occur before expiry; European exercise is restricted to expiry.",
          "An option premium is paid by the buyer and received by the writer at inception. Payoff at expiry and profit after premium are different quantities, especially when comparing strategies."
        ],
        "formula": "Call payoff = max(S_T − K, 0)"
      },
      {
        "heading": "Moneyness and intrinsic value",
        "body": [
          "A call is in the money when spot exceeds strike; a put is in the money when spot is below strike. At-the-money terminology depends on the convention used, often spot or forward relative to strike.",
          "Intrinsic value is the immediate exercise value, while time value is the premium above intrinsic value. Before expiry, uncertainty and remaining time can support positive time value.",
          "An out-of-the-money option can still have value because the underlying may move before expiry. Treating current intrinsic value as the full option value ignores uncertainty and time."
        ],
        "formula": "Put payoff = max(K − S_T, 0)"
      },
      {
        "heading": "Payoff diagrams and strategy combinations",
        "body": [
          "A long call has limited loss equal to premium and theoretically unlimited upside for an unbounded underlying. A short call has the opposite payoff and potentially substantial loss.",
          "Combining options and the underlying creates spreads, collars, straddles, and other payoff profiles. Draw terminal payoff and profit separately, and include premiums and transaction costs.",
          "A protective put places a floor under the terminal value of a long asset position before accounting for premium and basis details. It does not remove all path, liquidity, or counterparty risks."
        ],
        "formula": "Long call profit = max(S_T − K, 0) − premium"
      },
      {
        "heading": "No-arbitrage bounds",
        "body": [
          "For a non-dividend-paying asset under standard assumptions, a European call cannot exceed spot and cannot be worth less than its discounted intrinsic lower bound. Put bounds follow from analogous replication arguments.",
          "Bounds depend on dividends, funding, borrow costs, exercise style, and settlement conventions. An apparent violation may be caused by comparing inconsistent quotes or ignoring bid–ask spreads.",
          "Use bounds as diagnostics before fitting a pricing model. They do not identify a unique fair value; volatility and other inputs are still required. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "max(0, S₀ − K e^(−rT)) ≤ C ≤ S₀"
      },
      {
        "heading": "Put–call parity and replication",
        "body": [
          "A European call plus a risk-free bond paying the strike at expiry replicates a European put plus the underlying, assuming matching maturity and underlying conventions.",
          "Put–call parity links prices across instruments and provides a consistency check. Dividends and foreign interest rates alter the relationship through the present value of distributions or carry.",
          "Parity deviations can signal stale quotes, financing or borrow frictions, exercise differences, or arbitrage opportunities after costs. A paper comparison of midquotes is not enough to establish executable arbitrage."
        ],
        "formula": "C − P = S₀ − K e^(−rT)"
      },
      {
        "heading": "Volatility and option value",
        "body": [
          "For standard vanilla options, greater volatility generally increases the value of both calls and puts because the holder benefits from favorable movement while downside is limited to the premium.",
          "Implied volatility is the volatility input that makes a pricing model match the observed option price. It is a model-dependent quote, not a direct forecast or guarantee of future realized volatility.",
          "The volatility smile or skew shows that implied volatility varies by strike and maturity. This pattern reflects market pricing of tail risk, supply and demand, and model limitations."
        ],
        "formula": "Vega = ∂Option value / ∂σ"
      },
      {
        "heading": "The Greeks as local sensitivities",
        "body": [
          "Delta measures first-order option value sensitivity to the underlying; gamma measures the change in delta. Theta measures time decay under a stated convention, while vega and rho describe volatility and rate sensitivities.",
          "Greeks are local model sensitivities and depend on inputs, units, and market conventions. Delta changes with spot, time, and volatility, so a delta hedge must be rebalanced.",
          "A delta-neutral portfolio can still have gamma, vega, jump, liquidity, and model risk. Stress scenarios and full revaluation are important when changes are large or nonlinear."
        ],
        "formula": "ΔV ≈ Δ·ΔS + ½Γ(ΔS)² + Vega·Δσ + Θ·Δt"
      },
      {
        "heading": "Exercise, assignment, and practical risk",
        "body": [
          "Early exercise can be relevant for American options, especially around dividends for calls or when puts are deeply in the money, but optimal exercise depends on carry and remaining optionality.",
          "Short option positions face assignment and gap risk. Position limits, margin, liquidity, corporate actions, and expiry settlement can matter more operationally than a textbook payoff diagram suggests.",
          "A risk report should include scenario P&L, Greeks, volatility surface assumptions, concentration, and liquidity under stress. Model prices should be compared with market quotes and independent valuation controls."
        ],
        "formula": "Option profit = terminal payoff − initial premium"
      }
    ],
    "codingExercise": {
      "prompt": "Calculate the profit at expiry for a long call after paying its premium.",
      "starterCode": "spot_at_expiry = [80, 100, 120]\nstrike = 100\npremium = 7\nprofits = None",
      "testCode": "expected = [max(s - strike, 0) - premium for s in spot_at_expiry]\nassert profits == expected",
      "hint": "Subtract the premium from the nonnegative intrinsic payoff.",
      "solutionCode": "spot_at_expiry = [80, 100, 120]\nstrike = 100\npremium = 7\nprofits = [max(s - strike, 0) - premium for s in spot_at_expiry]"
    },
    "knowledgeCheck": {
      "prompt": "Which statement about a long call is correct?",
      "choices": [
        "Its expiry payoff is always negative",
        "Its payoff is max(K − S, 0)",
        "Its payoff is max(S − K, 0)",
        "Its maximum loss is unlimited"
      ],
      "answer": 2,
      "explanation": "A call gives the right to buy at strike; the terminal payoff is the positive part of spot minus strike."
    }
  },
  {
    "courseId": "swaps",
    "courseTitle": "Swaps",
    "lessonId": "swaps-markets-instruments-deep-dive",
    "lessonTitle": "Interest-rate and currency swap cash flows and valuation",
    "summary": "Understand swaps as exchanges of cash-flow streams and value them using discount factors, forward rates, and collateral conventions.",
    "objectives": [
      "Construct fixed and floating swap cash flows.",
      "Explain par swap rates using discount factors and projected floating coupons.",
      "Distinguish interest-rate swaps from cross-currency swaps and identify key risks."
    ],
    "keyTerms": [
      "swap notional",
      "fixed leg",
      "floating leg",
      "payment frequency",
      "reset date",
      "discount factor",
      "par swap rate",
      "cross-currency basis"
    ],
    "sections": [
      {
        "heading": "Swap contract architecture",
        "body": [
          "A swap is an agreement to exchange cash flows determined by contractual formulas on specified dates. The notional usually determines coupon calculations and is not exchanged in a plain-vanilla interest-rate swap.",
          "Terms include effective date, maturity, payment frequency, day-count basis, business-day calendar, reset convention, index, spread, and collateral. Small convention differences can create material valuation differences.",
          "A swap should be represented as two dated legs with explicit sign conventions. The party paying fixed and receiving floating has different exposure from the party receiving fixed."
        ],
        "formula": "Net payment = floating-leg cash flow − fixed-leg cash flow"
      },
      {
        "heading": "Fixed and floating legs",
        "body": [
          "The fixed leg pays a predetermined rate multiplied by notional and accrual fraction. The floating leg resets periodically using a reference rate observed on specified reset dates.",
          "The floating coupon for a period is often set at the beginning of the accrual period and paid at the end. Payment lags, observation shifts, and compounding rules vary by index and market.",
          "A swap’s cash-flow schedule is not simply annual interest. Generate each accrual fraction from the agreed day-count convention and verify payment dates against the relevant business calendar."
        ],
        "formula": "Fixed coupon = N × K × accrual fraction"
      },
      {
        "heading": "Par swap rate",
        "body": [
          "At inception, the par fixed rate makes the present value of the fixed leg equal to the present value of the floating leg under the relevant curve framework. This makes the initial swap value approximately zero before adjustments.",
          "For a simple single-curve framework, the par rate can be expressed as one minus the final discount factor divided by the sum of discounted accrual fractions. Modern collateralized markets may require separate projection and discount curves.",
          "A par rate is tied to a specific start date, maturity, index, payment schedule, and collateral convention. It should not be compared with a government bond yield without accounting for differences in instrument and risk."
        ],
        "formula": "K_par = (1 − DF_n) / Σᵢ αᵢ DFᵢ"
      },
      {
        "heading": "Discounting and projection curves",
        "body": [
          "Discount factors convert future cash flows into present values. Projection curves estimate future floating coupons; discounting curves reflect the relevant collateralized funding framework. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "The distinction became important as collateral and benchmark conventions evolved. A single-curve model may be useful for teaching, but production valuation needs market-consistent curve construction.",
          "Curve inputs should be bootstrapped from liquid instruments, checked for monotonic discount factors and plausible forwards, and interpolated consistently across cash-flow dates. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "PV = Σᵢ CFᵢ × DF(0,tᵢ)"
      },
      {
        "heading": "Swap value through time",
        "body": [
          "After inception, market rates change and the fixed rate on an existing swap may differ from the current par rate. The contract then has positive value to one side and negative value to the other.",
          "A payer-fixed swap generally benefits when market swap rates rise, while a receiver-fixed swap generally benefits when rates fall, subject to curve shape and other exposures.",
          "Value changes can be decomposed into curve movements, carry, roll-down, basis, and collateral effects. Counterparty credit and funding adjustments may also be relevant depending on the valuation framework."
        ],
        "formula": "V_swap = PV(receive leg) − PV(pay leg)"
      },
      {
        "heading": "Currency swaps and principal exchange",
        "body": [
          "A cross-currency swap exchanges cash flows in two currencies and may exchange notionals at inception and maturity. It can transform funding or investment cash flows from one currency into another.",
          "The two currency legs are discounted using appropriate curves and converted using spot FX under consistent collateral and basis assumptions. Cross-currency basis reflects funding supply-demand and market frictions.",
          "Currency swaps create both interest-rate and FX-related valuation considerations. Principal exchanges can create large settlement flows even when periodic coupons are comparatively small. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "Home PV = foreign-currency PV × spot FX"
      },
      {
        "heading": "Risk, collateral, and clearing",
        "body": [
          "Swap risk includes interest-rate curve exposure, basis risk, counterparty credit, collateral liquidity, operational risk, and legal documentation risk. Netting sets and collateral agreements influence exposure.",
          "Variation margin transfers current mark-to-market changes, while initial margin covers potential future exposure under clearing or bilateral rules. Collateral calls can create liquidity demands during stressed markets.",
          "A swap can reduce one risk while increasing another. For example, converting floating-rate debt to fixed-rate debt reduces reset uncertainty but introduces duration exposure to market rates."
        ],
        "formula": "DV01 ≈ −∂V / ∂y × 0.0001"
      },
      {
        "heading": "Hedging and swap applications",
        "body": [
          "Corporations use swaps to transform floating-rate debt into fixed-rate exposure or vice versa. Asset managers use swaps to adjust duration, gain benchmark exposure, or manage cash efficiently.",
          "Hedge effectiveness depends on matching index, tenor, reset frequency, currency, notional profile, and payment dates. Mismatches create basis and cash-flow risk. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Document the economic objective, benchmark, collateral assumptions, and hedge accounting requirements. Monitor valuation independently and stress both market value and collateral cash flows. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "Hedge notional should reflect the targeted risk sensitivity"
      }
    ],
    "codingExercise": {
      "prompt": "Calculate the net fixed-leg payment for each period using accrual fractions.",
      "starterCode": "notional = 1000000\nfixed_rate = 0.035\naccruals = [0.5, 0.5]\nfixed_payments = None",
      "testCode": "expected = [notional * fixed_rate * alpha for alpha in accruals]\nassert fixed_payments == expected",
      "hint": "Multiply notional, fixed rate, and each period accrual fraction.",
      "solutionCode": "notional = 1000000\nfixed_rate = 0.035\naccruals = [0.5, 0.5]\nfixed_payments = [notional * fixed_rate * alpha for alpha in accruals]"
    },
    "knowledgeCheck": {
      "prompt": "In a plain-vanilla interest-rate swap, what does the notional usually do?",
      "choices": [
        "It is exchanged every coupon date",
        "It determines coupon calculations but is not exchanged",
        "It is the same as the swap’s market value",
        "It is always equal to collateral"
      ],
      "answer": 1,
      "explanation": "The notional scales interest cash flows; principal is generally not exchanged in a standard single-currency interest-rate swap."
    }
  },
  {
    "courseId": "interest-rate-products",
    "courseTitle": "Interest Rate Products",
    "lessonId": "interest-rate-products-markets-instruments-deep-dive",
    "lessonTitle": "Money markets, caps, floors, and rate conventions",
    "summary": "Connect short-term funding instruments and rate derivatives to discounting, cash-flow accrual, and interest-rate risk management.",
    "objectives": [
      "Calculate money-market interest using market day-count conventions.",
      "Explain discount instruments, deposits, and benchmark-linked floating rates.",
      "Describe caps, floors, and collars as options on interest rates."
    ],
    "keyTerms": [
      "money market",
      "day-count convention",
      "discount yield",
      "simple rate",
      "caplet",
      "floorlet",
      "collar",
      "DV01"
    ],
    "sections": [
      {
        "heading": "Money-market instruments",
        "body": [
          "Money markets fund short-term borrowing and lending through deposits, bills, commercial paper, repos, and other instruments. Maturity, collateral, issuer quality, and liquidity distinguish their risk profiles.",
          "A Treasury bill is typically issued at a discount and redeemed at face value. A deposit pays interest under its contractual basis and may expose the lender to bank credit and liquidity risk.",
          "Short-term instruments anchor cash management and curve construction, but quoted yields may use different conventions. Convert them to comparable discount factors before comparing returns across markets."
        ],
        "formula": "Simple interest: FV = PV × (1 + r × d/D)"
      },
      {
        "heading": "Day-count and business-day conventions",
        "body": [
          "Day-count conventions determine the accrual fraction for an interest period. Actual/360, actual/365, and 30/360 can produce different interest amounts for the same stated annual rate.",
          "Business-day calendars and adjustment rules determine payment dates when scheduled dates fall on weekends or holidays. Modified following and following conventions can shift cash flows differently.",
          "A robust rate engine stores the convention with each instrument and computes accrual fractions from actual dates. A one-day difference can matter when multiplied by large notionals."
        ],
        "formula": "Accrued interest = notional × rate × year fraction"
      },
      {
        "heading": "Discount yields and investment yields",
        "body": [
          "A discount yield quotes the discount from face value relative to face value, whereas a simple investment yield relates earnings to the purchase price. The two measures are not identical.",
          "Comparisons require consistent compounding, day-count, and maturity assumptions. Annualization can make a short-term return look large without changing the actual amount earned over the holding period.",
          "When valuing cash instruments, work from price and cash flows first, then calculate the quote measure required by the market. Avoid using a quoted yield as a universal discount rate."
        ],
        "formula": "Discount yield = (Face − Price) / Face × D/d"
      },
      {
        "heading": "Reference rates and floating coupons",
        "body": [
          "Floating-rate products reset using a benchmark or reference rate plus a contractual spread. The benchmark definition, observation period, fallback language, and reset date determine the coupon.",
          "Some overnight benchmarks compound daily over an accrual period; term benchmarks are set for a future period. These structures have different timing and convexity characteristics.",
          "A floating-rate note can have limited duration between reset dates, but spread duration, credit risk, liquidity, and benchmark basis can remain substantial. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "Coupon = notional × (reference rate + spread) × accrual fraction"
      },
      {
        "heading": "Forward rates and rate agreements",
        "body": [
          "A forward rate agreement settles the difference between a contract rate and a reference rate for a future accrual period, typically with a discounted settlement amount.",
          "Forward rates can be inferred from discount factors and represent no-arbitrage rates embedded in the curve. They are not guaranteed forecasts of realized future policy rates.",
          "A firm expecting to borrow in three months may use a rate agreement to reduce uncertainty about the borrowing rate, but the hedge basis may differ from the eventual loan benchmark."
        ],
        "formula": "F(t₁,t₂) = [DF(0,t₁)/DF(0,t₂) − 1] / α"
      },
      {
        "heading": "Caps and caplets",
        "body": [
          "An interest-rate cap is a series of caplets, each protecting against a floating rate exceeding a strike over a specified accrual period. The buyer pays a premium for the right to receive a contingent payment.",
          "A caplet payoff is linked to the excess of the reference rate over the strike, multiplied by notional and accrual fraction, with settlement timing defined by contract.",
          "Caps can protect borrowers with floating-rate debt while preserving benefit if rates fall. Their value depends on the forward curve, volatility surface, discounting, and conventions."
        ],
        "formula": "Caplet payoff ≈ N × α × max(L − K, 0)"
      },
      {
        "heading": "Floors and collars",
        "body": [
          "A floor protects against a reference rate falling below a strike and is often used by investors seeking a minimum floating return. A floor is a series of floorlets.",
          "A collar combines a purchased cap and a sold floor, or vice versa depending on the objective, to reduce premium while constraining outcomes within a rate band.",
          "The premium reduction from selling an option is not free: the investor accepts an obligation in the region where the sold option pays. Explain both legs and stress the combined payoff."
        ],
        "formula": "Floorlet payoff ≈ N × α × max(K − L, 0)"
      },
      {
        "heading": "Interest-rate risk measures",
        "body": [
          "DV01 estimates the currency change in value for a one-basis-point yield move. Key-rate DV01 isolates sensitivity to selected curve maturities and helps reveal non-parallel exposure.",
          "A parallel shift is a simplifying scenario. Actual yield curves twist, steepen, flatten, and move irregularly, so a single duration statistic may hide important risk.",
          "Combine DV01 with convexity, scenario analysis, basis sensitivities, and optionality measures. Revalue nonlinear instruments under coherent curve and volatility shocks. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting."
        ],
        "formula": "DV01 ≈ −∂V/∂y × 0.0001"
      }
    ],
    "codingExercise": {
      "prompt": "Calculate accrued simple interest using a day-count denominator.",
      "starterCode": "notional = 2500000\nannual_rate = 0.0525\ndays = 91\nday_count = 360\ninterest = None",
      "testCode": "expected = notional * annual_rate * days / day_count\nassert abs(interest - expected) < 1e-8",
      "hint": "Use the actual number of accrual days divided by the stated basis.",
      "solutionCode": "notional = 2500000\nannual_rate = 0.0525\ndays = 91\nday_count = 360\ninterest = notional * annual_rate * days / day_count"
    },
    "knowledgeCheck": {
      "prompt": "What determines accrued interest under a money-market convention?",
      "choices": [
        "Only the quoted rate",
        "Notional, rate, accrual days, and day-count basis",
        "Only the market price",
        "The issuer’s credit rating"
      ],
      "answer": 1,
      "explanation": "The year fraction is computed from accrual days and the agreed denominator or day-count rule."
    }
  },
  {
    "courseId": "portfolio-management",
    "courseTitle": "Portfolio Management",
    "lessonId": "portfolio-management-markets-instruments-deep-dive",
    "lessonTitle": "Portfolio objectives, allocation, rebalancing, and performance",
    "summary": "Translate investor objectives into portfolio construction rules, measure diversification and risk contributions, and evaluate performance consistently.",
    "objectives": [
      "Translate objectives and constraints into an investment policy.",
      "Calculate portfolio weights, returns, and diversification effects.",
      "Compare rebalancing rules and evaluate performance against an appropriate benchmark."
    ],
    "keyTerms": [
      "investment policy statement",
      "strategic allocation",
      "tactical allocation",
      "diversification",
      "rebalancing",
      "tracking error",
      "risk contribution",
      "benchmark"
    ],
    "sections": [
      {
        "heading": "Objectives and constraints",
        "body": [
          "Portfolio management begins by defining the investor’s objective, horizon, liquidity needs, spending or liability profile, and tolerance for losses. A return target without a risk and horizon context is incomplete.",
          "Constraints may include regulatory limits, tax status, currency, leverage, concentration, eligible assets, and environmental or mandate restrictions. These constraints should be written as operational rules.",
          "An investment policy statement links objectives to benchmarks, strategic weights, permitted ranges, rebalancing rules, and governance. It creates a reference point for evaluating decisions rather than explaining results after the fact."
        ],
        "formula": "Expected utility depends on return, risk, and investor preferences"
      },
      {
        "heading": "Strategic and tactical allocation",
        "body": [
          "Strategic asset allocation sets long-run exposures consistent with objectives and risk capacity. Tactical allocation changes exposures around that policy based on views or valuation signals.",
          "Strategic weights should reflect capital-market assumptions, liability structure, diversification, and implementation constraints. Tactical deviations require a stated signal, risk budget, and exit rule. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "A portfolio with 60% equities and 40% bonds has a different risk profile depending on duration, credit quality, equity geography, and currency. Asset-class labels alone do not describe exposures."
        ],
        "formula": "wᵢ = market valueᵢ / total portfolio value"
      },
      {
        "heading": "Portfolio return aggregation",
        "body": [
          "For a single period, portfolio return is the weighted sum of asset returns when weights are measured at the start of the period and cash flows are handled consistently.",
          "Over multiple periods, portfolio returns compound geometrically. Contributions and withdrawals require time-weighted or money-weighted return methods depending on the question. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "A portfolio report should state whether returns are gross or net of fees, how cash flows are treated, and whether weights drift between rebalancing dates."
        ],
        "formula": "R_p = Σᵢ wᵢ Rᵢ"
      },
      {
        "heading": "Diversification and dependence",
        "body": [
          "Diversification reduces idiosyncratic risk when asset returns are not perfectly positively correlated. It does not eliminate systematic risk or guarantee protection in market stress. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Portfolio variance depends on the full covariance matrix, not just individual asset volatilities. Correlation estimates are noisy and can rise during crises. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Stress-test dependence assumptions and examine concentration by issuer, sector, factor, country, and liquidity. A large number of holdings can still represent a concentrated set of underlying risks."
        ],
        "formula": "σ²_p = wᵀΣw"
      },
      {
        "heading": "Risk budgeting and contribution",
        "body": [
          "Risk budgeting allocates portfolio risk across assets, strategies, or factors rather than allocating capital alone. An asset with a small capital weight may contribute substantial volatility if it is highly volatile or correlated with the rest.",
          "Marginal contribution to volatility depends on the covariance matrix and portfolio weights. Component contributions sum to total portfolio volatility under the standard differentiable formulation. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "Risk contributions can support balanced portfolios, but they inherit estimation error and may change sharply when correlations or volatilities shift. Monitor both forecast and realized contributions."
        ],
        "formula": "Component risk contributionᵢ = wᵢ(Σw)ᵢ / σ_p"
      },
      {
        "heading": "Rebalancing policies",
        "body": [
          "Rebalancing restores portfolio weights toward strategic targets after relative returns cause drift. Calendar rules are simple; threshold rules respond to deviations; hybrid rules combine both.",
          "Frequent rebalancing can control risk but increases transaction costs, taxes, and market impact. Infrequent rebalancing lowers turnover but allows exposures to drift. This distinction should be documented in instrument inputs and reflected in independent valuation and risk reporting.",
          "A backtest must use only information available at the rebalance date and include realistic trading costs. Rebalancing decisions should be evaluated against a no-rebalance or alternative-rule benchmark."
        ],
        "formula": "Trade requiredᵢ = target weightᵢ × portfolio value − current valueᵢ"
      },
      {
        "heading": "Benchmarking and tracking error",
        "body": [
          "A benchmark should represent the portfolio’s opportunity set, mandate, and risk exposures. A poorly matched benchmark can make skill appear or disappear through differences in market exposure.",
          "Tracking error is the volatility of active return relative to a benchmark. Information ratio relates average active return to tracking error, but both depend on sample period and return frequency.",
          "Compare like with like: currency, tax, fee basis, valuation time, and reinvestment assumptions should align. Explain benchmark changes and avoid selecting a benchmark retrospectively to flatter results."
        ],
        "formula": "Tracking error = SD(R_p − R_b)"
      },
      {
        "heading": "Performance attribution and governance",
        "body": [
          "Performance attribution decomposes results into allocation, selection, interaction, currency, fees, and other effects under a chosen framework. The decomposition should reconcile to total active return.",
          "Governance defines decision rights, monitoring frequency, escalation thresholds, conflicts management, and documentation. A disciplined process makes it possible to distinguish skill, luck, and unintended exposures.",
          "Performance evaluation should include risk, drawdown, liquidity, capacity, and consistency with the mandate. A strong return with hidden leverage or concentration may not represent sustainable portfolio management."
        ],
        "formula": "Active return = portfolio return − benchmark return"
      }
    ],
    "codingExercise": {
      "prompt": "Calculate portfolio period return from beginning-of-period weights and asset returns.",
      "starterCode": "weights = [0.5, 0.3, 0.2]\nasset_returns = [0.04, -0.02, 0.01]\nportfolio_return = None",
      "testCode": "expected = sum(w*r for w, r in zip(weights, asset_returns))\nassert abs(sum(weights) - 1.0) < 1e-12\nassert abs(portfolio_return - expected) < 1e-12",
      "hint": "Take the weighted sum of the constituent returns.",
      "solutionCode": "weights = [0.5, 0.3, 0.2]\nasset_returns = [0.04, -0.02, 0.01]\nportfolio_return = sum(w*r for w, r in zip(weights, asset_returns))"
    },
    "knowledgeCheck": {
      "prompt": "Why does portfolio variance depend on the covariance matrix?",
      "choices": [
        "Because only asset expected returns matter",
        "Because co-movement affects aggregate portfolio risk",
        "Because weights always sum to zero",
        "Because diversification removes all systematic risk"
      ],
      "answer": 1,
      "explanation": "The covariance matrix captures variances and pairwise co-movements, both of which determine portfolio variance."
    }
  }
];
export const phase16DepthExpansionStage1E = Object.fromEntries(content.map(item => [item.courseId, deepDive(item)]));
