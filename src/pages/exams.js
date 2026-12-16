import { renderPageHeader } from '../components/layout.js';
import { esc } from '../core/utils.js';
import { courseCatalog, learningPaths, getCourse } from '../data/curriculum.js';
import { buildExamReadiness } from '../core/adaptive-practice.js';

export const bank = [
  { id:'mc-prob-01', type:'mcq', topic:'Probability', q:'A fair coin is tossed twice. What is the probability of exactly one head?', opts:['1/4','1/2','3/4','1'], a:1, why:'The equally likely outcomes are HH, HT, TH, TT. Two of four outcomes contain exactly one head, so the probability is 2/4 = 1/2.' },
  { id:'mc-stat-01', type:'mcq', topic:'Statistics', q:'For iid observations with unknown mean, which denominator gives the unbiased sample variance?', opts:['n','n − 1','n + 1','√n'], a:1, why:'The n−1 denominator accounts for estimating the mean and leaves n−1 residual degrees of freedom.' },
  { id:'mc-fin-01', type:'mcq', topic:'Financial Mathematics', q:'A cash flow of $100 is received one year from now. At a 5% effective annual discount rate, its present value is closest to:', opts:['$90.00','$95.24','$100.00','$105.00'], a:1, why:'PV = 100/(1.05) = $95.2381.' },
  { id:'mc-opt-01', type:'mcq', topic:'Options', q:'Holding other Black–Scholes inputs fixed, an increase in volatility generally does what to a European call and put?', opts:['Decreases both','Increases both','Increases call, decreases put','No effect'], a:1, why:'Long vanilla calls and puts have positive vega under the standard model because their payoffs are convex.' },
  { id:'mc-risk-01', type:'mcq', topic:'Risk', q:'A 99% one-day VaR of $2 million is best interpreted as:', opts:['The maximum possible loss is $2m','Expected loss is $2m','Under the model, loss exceeds $2m on about 1% of days','There is a 99% chance of losing $2m'], a:2, why:'VaR is a quantile, not a maximum loss or an expected loss. It does not describe the severity of losses beyond the threshold.' },
  { id:'mc-portfolio-01', type:'mcq', topic:'Portfolio Theory', q:'For two assets with fixed positive weights, diversification benefit is strongest when return correlation is:', opts:['+1','+0.5','0','−1'], a:3, why:'Lower correlation reduces portfolio variance; perfect negative correlation can eliminate variance for suitable weights and volatilities.' },
  { id:'num-return-01', type:'numeric', topic:'Financial Mathematics', q:'An asset price rises from 80 to 84. Enter its simple return as a decimal (for example, 0.05 for 5%).', answer:0.05, tolerance:0.0001, why:'R = 84/80 − 1 = 0.05. The accepted absolute tolerance is 0.0001.' },
  { id:'num-se-01', type:'numeric', topic:'Statistics', q:'A sample has standard deviation 0.20 and n=100. Enter the standard error of the sample mean.', answer:0.02, tolerance:0.00001, why:'SE = s/√n = 0.20/10 = 0.02.' },
  { id:'num-bond-01', type:'numeric', topic:'Fixed Income', q:'A $100 cash flow arrives in one year. At an effective annual rate of 5%, enter its present value in dollars.', answer:95.238095, tolerance:0.01, why:'PV = 100/(1.05) = 95.238095. Rounding tolerance is one cent.' },
  { id:'written-ito-01', type:'written', topic:'Stochastic Calculus', q:'In two or three sentences, explain why Itô’s lemma has a second-derivative correction term.', criteria:['quadratic variation','squared brownian increment','dt','second derivative'], reference:'Brownian increments have quadratic variation: the sum of squared increments converges to elapsed time. In stochastic differential notation, (dW)² contributes dt, so the second-order Taylor term involving the second derivative survives at first order in time.', why:'A complete response should mention Brownian quadratic variation, the (dW)²≈dt rule, and the resulting second-derivative term.' },
  { id:'written-var-01', type:'written', topic:'Risk', q:'Explain why VaR does not describe the severity of losses beyond the VaR threshold.', criteria:['quantile','threshold','tail','expected shortfall'], reference:'VaR is a quantile threshold for a specified loss distribution and horizon. It does not summarize the tail beyond that quantile; Expected Shortfall supplements it by measuring average loss in the tail under a stated definition.', why:'Look for a quantile/threshold interpretation and a distinction between the threshold and losses deeper in the tail.' },
  { id:'code-returns-01', type:'coding', topic:'Programming', q:'Use NumPy to calculate the mean simple return from prices [100, 102, 101]. Store the result in `mean_return`.', starterCode:'import numpy as np\nprices = np.array([100.0, 102.0, 101.0])\nreturns = prices[1:] / prices[:-1] - 1\n# TODO: calculate the arithmetic mean\nmean_return = None', testCode:'assert abs(mean_return - np.mean(returns)) < 1e-10\nassert abs(mean_return - 0.0049019607843137) < 1e-8', why:'The code must compute period-by-period simple returns and their arithmetic average. NumPy is used so the exercise validates real executable code.' },
  { id:'code-var-01', type:'coding', topic:'Risk', q:'Using NumPy, compute the 90th percentile of the loss sample [1,2,3,4,10] and store it in `var_90`.', starterCode:'import numpy as np\nlosses = np.array([1.0, 2.0, 3.0, 4.0, 10.0])\n# TODO: calculate the empirical 90th percentile\nvar_90 = None', testCode:'assert abs(var_90 - np.quantile(losses, 0.90)) < 1e-10', why:'This validates use of the empirical quantile function. Different quantile interpolation conventions should be specified in production risk reports.' }
];

// The original seven courses pre-date the structured knowledge-check schema.
// These targeted questions give them course-level assessment coverage without
// changing their instructional lesson data or pretending they have Python labs.
const starterAssessments = {
  'mathematical-foundations': [
    { id:'starter-math-1', lessonId:'exponents-logs', q:'A continuously compounded amount grows at rate r for time t. Which expression gives its accumulation factor?', opts:['1 + rt','e^(rt)','r/t','ln(rt)'], a:1, why:'Continuous compounding gives A(t)=A₀e^(rt), so the accumulation factor is e^(rt).' },
    { id:'starter-math-2', lessonId:'summation-rates', q:'If f(x)=x², what is the derivative at x=3?', opts:['3','6','9','12'], a:1, why:'f′(x)=2x, hence f′(3)=6.' }
  ],
  'probability-introduction': [
    { id:'starter-prob-1', lessonId:'conditional-probability', q:'If P(A∩B)=0.12 and P(B)=0.30, what is P(A|B)?', opts:['0.036','0.18','0.40','0.42'], a:2, why:'P(A|B)=P(A∩B)/P(B)=0.12/0.30=0.40.' },
    { id:'starter-prob-2', lessonId:'bayes-rule', q:'A diagnostic has a high true-positive rate, but the condition is very rare. What else is essential when interpreting a positive result?', opts:['The base rate','The sample maximum','The median of all scores','The order of observations'], a:0, why:'Bayes’ rule combines the likelihood with the prior/base rate; a rare condition can still have a modest posterior probability.' }
  ],
  'python-fundamentals': [
    { id:'starter-python-1', lessonId:'python-collections', q:'What does `sum([2, 3, 5])` return in Python?', opts:['235','10','[10]','An error'], a:1, why:'sum iterates over numeric values and returns their total, 10.' },
    { id:'starter-python-2', lessonId:'python-functions', q:'What is the main purpose of defining a function in a research script?', opts:['To make all variables global','To package reusable logic with a clear interface','To avoid testing code','To convert every value to text'], a:1, why:'Functions encapsulate reusable logic, clarify inputs and outputs, and make testing easier.' }
  ],
  'financial-markets-introduction': [
    { id:'starter-markets-1', lessonId:'market-prices', q:'A quoted bid is generally the price at which a dealer is willing to:', opts:['Buy the instrument','Sell the instrument','Guarantee future value','Set the risk-free rate'], a:0, why:'The bid is the price at which a dealer is willing to buy; the ask is the price at which the dealer is willing to sell.' },
    { id:'starter-markets-2', lessonId:'financial-instruments', q:'Which instrument represents a contractual loan to an issuer?', opts:['Common equity','Corporate bond','Call option','Equity index'], a:1, why:'A bond is a debt instrument: the issuer borrows funds and promises contractual payments.' }
  ],
  'quant-finance-introduction': [
    { id:'starter-qf-1', lessonId:'returns-risk', q:'If two assets have the same volatility, which additional quantity is central to their two-asset portfolio variance?', opts:['Their correlation','Their ticker symbols','Their market capitalization units','Their trading venue'], a:0, why:'Portfolio variance depends on weights, individual variances, and the covariance/correlation between asset returns.' },
    { id:'starter-qf-2', lessonId:'diversification-no-arbitrage', q:'In a frictionless no-arbitrage model, two portfolios with identical future cash flows should have:', opts:['Different prices by definition','The same price','Zero risk-free rate','Identical historical returns'], a:1, why:'The law of one price implies that portfolios with identical cash flows must have the same price, otherwise an arbitrage may be possible.' }
  ],
  'financial-data-analysis': [
    { id:'starter-data-1', lessonId:'returns-summary', q:'Why should simple returns be computed from consecutive prices rather than by subtracting prices?', opts:['Returns are scale-free percentage changes','Price differences are always negative','Returns remove all risk','Prices cannot be sorted'], a:0, why:'Simple returns normalize the price change by the previous price, making them comparable across assets with different price levels.' },
    { id:'starter-data-2', lessonId:'correlation', q:'What does a correlation near −1 indicate?', opts:['Strong positive linear association','Little linear association','Strong negative linear association','Equal variances'], a:2, why:'A correlation near −1 indicates a strong negative linear relationship, not necessarily causation.' }
  ],
  'market-risk-foundations': [
    { id:'starter-risk-1', lessonId:'value-at-risk', q:'A 95% one-day VaR is best understood as:', opts:['An estimate of a loss quantile','The worst loss that can occur','The mean daily loss','A guarantee of 95% profit'], a:0, why:'VaR is a quantile of the loss distribution at a stated confidence level and horizon; losses can exceed it.' },
    { id:'starter-risk-2', lessonId:'expected-shortfall', q:'What does Expected Shortfall add to VaR?', opts:['A forecast of the next price','A measure of average loss in the tail beyond a quantile','A measure of trading volume','A guarantee against extreme loss'], a:1, why:'Expected Shortfall summarizes the severity of tail losses beyond the VaR quantile under a stated convention.' }
  ]
};

function makeScopeOptions(selectedScope = 'all') {
  const options = [`<option value="all" ${selectedScope === 'all' ? 'selected' : ''}>All courses · cumulative curriculum assessment</option>`, `<option value="general" ${selectedScope === 'general' ? 'selected' : ''}>General mock examination · mixed question bank</option>`];
  for (const path of learningPaths) {
    const value = `path:${path.id}`;
    options.push(`<option value="${value}" ${selectedScope === value ? 'selected' : ''}>Learning path · ${esc(path.shortTitle)}</option>`);
  }
  for (const path of learningPaths) {
    const courses = courseCatalog.filter(course => course.pathId === path.id && course.status === 'available');
    options.push(`<optgroup label="${esc(path.shortTitle)}">${courses.map(course => {
      const value = `course:${course.id}`;
      return `<option value="${value}" ${selectedScope === value ? 'selected' : ''}>${esc(course.title)}</option>`;
    }).join('')}</optgroup>`);
  }
  return options.join('');
}

export function assessmentPoolForScope(scope = 'all', includeCoding = true) {
  if (scope === 'general') return bank.slice();
  let courses = courseCatalog.filter(course => course.status === 'available');
  if (scope.startsWith('path:')) courses = courses.filter(course => course.pathId === scope.slice(5));
  if (scope.startsWith('course:')) courses = courses.filter(course => course.id === scope.slice(7));
  const questions = [];
  for (const course of courses) {
    const hasChecks = course.lessons.some(lesson => lesson.knowledgeCheck);
    for (const lesson of course.lessons) {
      const check = lesson.knowledgeCheck;
      if (check) questions.push({
        id:`kc:${course.id}:${lesson.id}`, type:'mcq', topic:course.title, q:check.prompt ?? check.question,
        opts:check.choices, a:check.answer, why:check.explanation,
        courseId:course.id, courseTitle:course.title, lessonId:lesson.id, lessonTitle:lesson.title
      });
      (lesson.additionalChecks || []).forEach((extra, j) => questions.push({
        id:`kc:${course.id}:${lesson.id}:${j + 2}`, type:'mcq', topic:course.title, q:extra.prompt ?? extra.question,
        opts:extra.choices, a:extra.answer, why:extra.explanation,
        courseId:course.id, courseTitle:course.title, lessonId:lesson.id, lessonTitle:lesson.title
      }));
      const exercise = lesson.codingExercise;
      if (includeCoding && exercise) questions.push({
        id:`code:${course.id}:${lesson.id}`, type:'coding', topic:course.title, q:exercise.prompt,
        starterCode:exercise.starterCode, testCode:exercise.testCode, solutionCode:exercise.solutionCode,
        why:`${exercise.hint} Review the lesson “${lesson.title}” and run the tests again.`,
        courseId:course.id, courseTitle:course.title, lessonId:lesson.id, lessonTitle:lesson.title
      });
    }
    if (!hasChecks) {
      for (const item of starterAssessments[course.id] || []) {
        const lesson = course.lessons.find(entry => entry.id === item.lessonId);
        if (!lesson) continue;
        questions.push({ ...item, type:'mcq', topic:course.title, courseId:course.id, courseTitle:course.title, lessonTitle:lesson.title });
      }
    }
  }
  return questions;
}

export function buildRemediation(questions, responses) {
  const byId = new Map((responses || []).map(response => [response.questionId, response]));
  const seen = new Set();
  return (questions || []).filter(question => question.courseId && question.lessonId).flatMap(question => {
    const response = byId.get(question.id);
    if (response && response.score >= 0.999) return [];
    const key = `${question.courseId}:${question.lessonId}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{
      courseId:question.courseId, courseTitle:question.courseTitle || getCourse(question.courseId)?.title || question.topic,
      lessonId:question.lessonId, lessonTitle:question.lessonTitle || 'Review lesson',
      href:`#/lesson/${question.courseId}/${question.lessonId}`,
      reason:response ? (response.score > 0 ? 'Revisit the ideas behind a partial response.' : 'Review this topic and retry its assessment.') : 'This question was not completed before the assessment ended.'
    }];
  });
}

export function examsPage(state, selectedCourseId = null) {
  const topics = [...new Set(bank.map(q => q.topic))].sort();
  const selectedScope = selectedCourseId && getCourse(selectedCourseId) ? `course:${selectedCourseId}` : 'all';
  const readiness = buildExamReadiness(state, assessmentPoolForScope('all', false));
  const readinessValue = readiness.readinessScore === null ? '—' : `${readiness.readinessScore}%`;
  const readinessTopics = readiness.weakTopics.length
    ? readiness.weakTopics.map(item => `<div class="exam-readiness-topic"><span><strong>${esc(item.title)}</strong><small>${esc(item.courseTitle)}</small></span><b>${item.percent}%</b></div>`).join('')
    : '<p class="muted-note">No persistent weak topics are evident in the mapped exam history.</p>';
  const attempts = (state.examAttempts || []).slice().reverse().slice(0, 8);
  const attemptMarkup = attempts.length ? attempts.map(attempt => {
    const percent = attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0;
    return `<div class="practice-list-item"><span><strong>${percent}% · ${esc(attempt.scopeLabel || attempt.mode || 'Practice')} </strong><small>${new Date(attempt.date).toLocaleString()} · ${Number(attempt.score).toFixed(2)}/${attempt.total} points</small></span><span>${attempt.timedOut ? 'Time expired' : 'Completed'}</span></div>`;
  }).join('') : '<p class="muted-note">No exam attempts yet.</p>';
  return `${renderPageHeader('ASSESSMENT CENTER','Examinations & mastery','Measure course understanding with lesson-linked questions, executable Python challenges, path assessments, and cumulative reviews.')}
    <section class="exam-readiness-panel panel"><div class="exam-readiness-main"><div class="eyebrow">STAGE J · EXAM READINESS</div><div class="exam-readiness-score"><strong>${readinessValue}</strong><span class="status-pill ${readiness.status === 'Exam ready' ? 'is-ready' : ''}">${esc(readiness.status)}</span></div><p>${esc(readiness.recommendation)}</p><div class="exam-readiness-metrics"><span><strong>${readiness.attempts}</strong> recent mapped assessments</span><span><strong>${readiness.averageScore === null ? '—' : `${readiness.averageScore}%`}</strong> recent average</span><span><strong>${readiness.coverageScore}%</strong> lesson coverage</span></div><small class="muted-note">Readiness is a learning indicator, not a certification. It combines 75% of the recent mapped assessment average with 25% diagnostic breadth across up to five lesson topics.</small></div><div class="exam-readiness-topics"><div class="eyebrow">TOPICS TO REINFORCE</div>${readinessTopics}</div></section>
    <section class="panel" style="padding:18px"><div class="panel-heading"><div><h2>Build an assessment</h2><p>Use course-specific knowledge checks and Python challenges drawn from the active curriculum. Curriculum question mix applies to course and path assessments; the general mock retains its mixed formats.</p></div><span class="status-pill">Diagnostic + remediation</span></div>
      <div class="form-grid-two"><label class="field-label">Assessment scope<select id="exam-scope">${makeScopeOptions(selectedScope)}</select></label>
      <label class="field-label">Question mix<select id="exam-mix"><option value="mixed" selected>Knowledge checks + Python coding</option><option value="knowledge">Knowledge checks only</option></select></label>
      <label class="field-label">Question count<select id="exam-count"><option value="3">3 questions</option><option value="5" selected>5 questions</option><option value="10">10 questions</option><option value="15">15 questions</option><option value="20">20 questions</option></select></label>
      <label class="field-label">Mode<select id="exam-mode"><option value="practice">Practice · feedback after each answer</option><option value="timed">Timed examination</option></select></label>
      <label class="field-label">Time limit<select id="exam-time-limit"><option value="10">10 minutes</option><option value="20" selected>20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option></select></label></div>
      <button class="button button-primary" id="exam-start">Generate assessment →</button><div id="exam-stage" style="margin-top:18px"><p class="muted-note">Choose a course for focused mastery practice, a learning path for a subject review, or all courses for a cumulative assessment. Coding questions execute in the browser through Pyodide.</p></div>
    </section>
    <section class="panel" style="padding:18px;margin-top:18px"><div class="section-heading"><div><div class="eyebrow">ASSESSMENT HISTORY</div><h2>Previous attempts</h2></div><span class="muted-copy">Stored on this device</span></div><div class="practice-list">${attemptMarkup}</div></section>
    <p class="muted-note">Course assessments are assembled from published lesson checks and coding challenges. The seven original starter courses use hand-authored conceptual checks. Timed and practice results are saved locally. A score of 80% is a suggested mastery target, not a formal certification or guarantee of proficiency.</p>`;
}

export function examQuestionMarkup(q, index, total, mode = 'practice') {
  let answerMarkup = '';
  if (q.type === 'mcq') answerMarkup = `<div class="exam-options">${q.opts.map((option, i) => `<label class="exam-option"><input type="radio" name="exam-answer" value="${i}"><span>${esc(option)}</span></label>`).join('')}</div><button class="button button-primary" id="exam-submit">Submit answer</button>`;
  if (q.type === 'numeric') answerMarkup = `<label class="field-label">Numerical answer<input class="exam-answer-input" id="exam-numeric-answer" type="number" step="any" inputmode="decimal" placeholder="Enter a number"></label><small class="muted-note">Accepted absolute tolerance: ${q.tolerance}</small><button class="button button-primary" id="exam-submit">Submit answer</button>`;
  if (q.type === 'written') answerMarkup = `<label class="field-label">Your explanation<textarea id="exam-written-answer" class="exam-written-answer" rows="6" placeholder="Write your reasoning and define the key ideas..."></textarea></label><button class="button button-primary" id="exam-submit">Submit written response</button>`;
  if (q.type === 'coding') answerMarkup = `<label class="field-label">Python submission<textarea id="exam-code-answer" class="exam-code-answer" spellcheck="false">${esc(q.starterCode)}</textarea></label><div class="lesson-code-actions"><button class="button button-primary" id="exam-code-submit">Run code & submit</button><a class="button button-ghost button-small" href="#/playground">Open full playground ↗</a></div><pre class="lesson-code-output" id="exam-code-output" aria-live="polite">Code executes in the browser with Pyodide. First run downloads the Python runtime.</pre>`;
  const lessonMeta = q.courseTitle ? `${esc(q.courseTitle)} · ${esc(q.lessonTitle || '')}` : esc(q.topic.toUpperCase());
  return `<div class="exam-question"><div class="exam-question-meta"><div class="eyebrow">QUESTION ${index+1} OF ${total} · ${lessonMeta} · ${esc(q.type.toUpperCase())}</div>${mode==='timed'?'<span class="exam-timer" id="exam-time-remaining">Time remaining: --:--</span>':''}</div><h3>${esc(q.q)}</h3>${answerMarkup}<div id="exam-feedback" aria-live="polite"></div></div>`;
}
