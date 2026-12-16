import { store } from './core/store.js';
import { parseRoute, initRouter, navigate } from './core/router.js';
import { courseCatalog, learningPaths, getCourse } from './data/curriculum.js';
import { renderShell } from './components/layout.js';
import { dashboardPage } from './pages/dashboard.js';
import { pathsPage } from './pages/paths.js';
import { coursesPage } from './pages/courses.js';
import { coursePage, lessonPage } from './pages/course.js';
import { progressPage } from './pages/progress.js';
import { studyPlanPage, studyPlanFormToPlan } from './pages/study-plan.js';
import { generateStudyPlan } from './core/study-planner.js';
import { profilePage } from './pages/profile.js';
import { practicePage, practiceBank, renderPracticeQuestion, submitPractice, practiceHint, nextPractice, nextReviewPractice, renderAdaptivePracticeQuestion, renderAdaptivePracticeFeedback } from './pages/practice.js';
import { buildAdaptivePracticeSession } from './core/adaptive-practice.js';
import { playgroundPage } from './pages/playground.js';
import { projectsPage, projectDetail, projectStarterCode, datasetExplorerMarkup, returnRiskMarkup } from './pages/projects.js';
import { getDataset } from './data/datasets.js';
import { calculateReturnRisk } from './core/research-analytics.js';
import { examsPage, examQuestionMarkup, bank as examBank, assessmentPoolForScope, buildRemediation } from './pages/exams.js';
import { gradeNumericAnswer, gradeWrittenAnswer, buildExamDiagnostics } from './core/exam-grading.js';
import { libraryPage, refs as referenceItems } from './pages/library.js';
import { roadmapPage } from './pages/roadmap.js';
import { tutorPage, starters as tutorStarters } from './pages/tutor.js';
import { mathWorkspacePage, historyMarkup as mathHistoryMarkup } from './pages/math-workspace.js';
import { evaluateExpression, sampleFunction, sampleNormalDensity, createPlotSvg, blackScholesPrice, compoundFutureValue, analyzeMatrix2x2, formatMathNumber, validateLatexSource, numericalDerivatives } from './core/math-workspace.js';
import { renderMath } from './core/math-renderer.js';
import { financeLabPage, financeLabHistoryMarkup, portfolioResultMarkup, monteCarloResultMarkup, optionsResultMarkup, optionGreeksResultMarkup, riskResultMarkup, bondResultMarkup, yieldCurveResultMarkup, stochasticResultMarkup, backtestResultMarkup } from './pages/finance-lab.js';
import { parseSyntheticMarketDataset, portfolioAnalytics, monteCarloGBM, optionPayoffCurve, calculateRiskMetrics, bondAnalytics, simulateStochasticProcess, movingAverageBacktest, yieldCurveAnalytics } from './core/finance-simulations.js';
import { researchStudioPage, activeResearchDataset, researchAnalysisMarkup, advancedAnalysisMarkup } from './pages/research-studio.js';
import { parseCSV, parseResearchFile, cleanDataset, runOLS, runKNNRegression, runAR1, welchTTest, datasetToCSV, buildResearchReport } from './core/research-studio.js';
import { runOLSWithDiagnostics, forwardAICSelection, runRandomForestRegression, runGradientBoostingRegression, runExponentialSmoothing, oneWayANOVA, chiSquareIndependence, buildStageOReport } from './core/research-advanced.js';
import { thesisStudioPage } from './pages/thesis-studio.js';
import { publicationCenterPage, publicationSearchResultsMarkup, publicationWritingReviewMarkup } from './pages/publication-center.js';
import { createResearchProjectRecord, datasetFingerprint, buildThesisMarkdown, buildThesisLatex, buildResearchProjectManifest } from './core/research-projects.js';
import { normalizeReference, formatInTextCitation, buildBibTeX, buildRIS, analyzeAcademicDraft } from './core/publication-center.js';
import { buildLearningCoachContext, getCoachLessonOptions, resolveCoachSelection } from './core/learning-coach.js';
import { interactiveExercises } from './data/interactive-exercises.js';
import { validateInteractiveExercise } from './core/lesson-engine.js';

const root = document.getElementById('app');
let activeLiteratureResults = [];

function toast(message, type = 'success') {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const node = document.createElement('div');
  node.className = `toast toast-${type}`;
  node.innerHTML = `<span>${type === 'success' ? '✓' : 'ⓘ'}</span>${message}`;
  region.append(node);
  window.setTimeout(() => node.remove(), 3200);
}

function onboardingMarkup() {
  const p = store.get().profile;
  return `<div class="modal-backdrop"><section class="modal-card onboarding-modal" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><div class="modal-kicker"><span class="brand-mark mini-brand">Q<span>·</span></span> YOUR QUANTCAMP WORKSPACE</div><h2 id="onboarding-title">Start with a learning plan.</h2><p class="modal-lead">A few details help organize your first steps. You can change these preferences any time.</p><form id="onboarding-form"><label class="field-label">What should we call you?<input name="name" value="${escapeHtml(p.name === 'Learner' ? '' : p.name)}" placeholder="Your name" maxlength="50"></label><div class="form-grid-two"><label class="field-label">Current level<select name="level"><option ${p.level === 'Beginner' ? 'selected' : ''}>Beginner</option><option ${p.level === 'Intermediate' ? 'selected' : ''}>Intermediate</option><option ${p.level === 'Advanced' ? 'selected' : ''}>Advanced</option></select></label><label class="field-label">Career objective<select name="careerGoal"><option>Quantitative Analyst</option><option>Quantitative Researcher</option><option>Quantitative Developer</option><option>Quantitative Risk Analyst</option><option>Learning / Exploration</option></select></label></div><label class="field-label">Study time available per week <span class="field-value" id="onboarding-hours-value">${p.weeklyHours} hours</span><input type="range" name="weeklyHours" min="1" max="25" value="${p.weeklyHours}" id="onboarding-hours"></label><div class="onboarding-note"><span>ⓘ</span><p>This sets your initial preferences. You can complete a seven-domain skills assessment and refine your adaptive roadmap after setup.</p></div><div class="modal-actions"><button type="button" class="button button-ghost" data-action="skip-onboarding">Explore first</button><button type="submit" class="button button-primary">Create my learning plan <span>→</span></button></div></form></section></div>`;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function getAdaptivePracticePool() {
  const curriculumQuestions = assessmentPoolForScope('all', false)
    .filter(question => question.type === 'mcq' && question.courseId && question.lessonId);
  const starterQuestions = practiceBank.map(question => {
    const course = getCourse(question.courseId);
    const lesson = course?.lessons.find(item => item.id === question.lessonId);
    if (!course || !lesson) return null;
    return {
      id: `starter:${question.id}`, type: 'mcq', topic: question.topic,
      q: question.q, opts: question.choices, a: question.answer, why: question.explain,
      courseId: course.id, courseTitle: course.title,
      lessonId: lesson.id, lessonTitle: lesson.title,
      difficulty: question.level, subject: question.subject
    };
  }).filter(Boolean);
  const merged = [...curriculumQuestions, ...starterQuestions];
  return [...new Map(merged.map(question => [question.id, question])).values()];
}

function adaptiveQuestionById(questionId) {
  return getAdaptivePracticePool().find(question => question.id === questionId) || null;
}

function renderCurrentAdaptiveQuestion() {
  const active = store.get().activeAdaptivePracticeSession;
  if (!active) return;
  // Remove the launcher while a session is active so a second click cannot
  // accidentally abandon and replace the learner's current session.
  document.querySelector('.adaptive-session-controls, .adaptive-session-resume')?.remove();
  const questionId = active.questionIds?.[active.currentIndex];
  const question = questionId ? adaptiveQuestionById(questionId) : null;
  if (!question) {
    store.abandonAdaptivePracticeSession();
    toast('The saved session could not be restored because a question is no longer available. Start a new session.', 'info');
    renderCurrent();
    return;
  }
  renderAdaptivePracticeQuestion(question, active, active.currentIndex);
}

function startAdaptivePractice() {
  const count = Number(document.getElementById('adaptive-session-count')?.value || 5);
  const result = buildAdaptivePracticeSession(store.get(), getAdaptivePracticePool(), { count });
  if (!result.valid) { toast(result.reason || 'No adaptive practice questions are currently available.', 'info'); return; }
  store.startAdaptivePracticeSession(result.session);
  renderCurrentAdaptiveQuestion();
}

function submitAdaptivePractice(questionId) {
  const active = store.get().activeAdaptivePracticeSession;
  if (!active || active.questionIds?.[active.currentIndex] !== questionId) return;
  const question = adaptiveQuestionById(questionId);
  const selected = document.querySelector('input[name="adaptive-practice-answer"]:checked');
  const feedback = document.getElementById('adaptive-practice-feedback');
  if (!question || !feedback) return;
  if (!selected) { feedback.innerHTML = '<p class="feedback-wrong">Select an answer before submitting.</p>'; return; }
  if (selected.disabled) return;
  const game = store.get().gamification;
  if (game.heartsEnabled && game.hearts <= 0) {
    feedback.innerHTML = '<p class="feedback-wrong">You are out of hearts for graded practice. Turn hearts off or use mistake review to earn one back.</p>';
    return;
  }
  const correct = Number(selected.value) === Number(question.a);
  const at = new Date().toISOString();
  store.recordPracticeAttempt({
    questionId: question.id, courseId: question.courseId, lessonId: question.lessonId,
    topic: question.topic || question.lessonTitle, subject: question.subject || getCourse(question.courseId)?.pathId,
    correct, review: false, adaptive: true, sessionId: active.id, at
  });
  const result = store.recordAdaptivePracticeResponse(questionId, correct, at);
  if (!result.success) { toast(result.reason || 'The answer could not be added to this session.', 'info'); return; }
  renderAdaptivePracticeFeedback(question, correct, result);
}

function financeNumber(id) {
  const field = document.getElementById(id);
  if (!field) throw new Error(`The ${id} input is not available.`);
  const value = Number(field.value);
  if (!Number.isFinite(value)) throw new Error(`Enter a valid number for ${id.replaceAll('-', ' ')}.`);
  return value;
}

function refreshFinanceHistory() {
  const target = document.getElementById('finance-history-list');
  if (target) target.innerHTML = financeLabHistoryMarkup(store.get().financeLabHistory);
}

function runFinanceLabAction(action) {
  const dataset = getDataset('market-prices');
  if (!dataset) throw new Error('The bundled synthetic market dataset is unavailable.');
  const setOutput = (id, markup) => {
    const target = document.getElementById(id);
    if (!target) throw new Error('The selected simulation output is unavailable.');
    target.innerHTML = markup;
  };
  const save = (kind, label, summary, result) => {
    store.recordFinanceLabRun({ kind, label, summary, result });
    refreshFinanceHistory();
  };
  if (action === 'finance-run-portfolio') {
    const market = parseSyntheticMarketDataset(dataset.csv);
    const weights = ['a', 'b', 'c'].map(key => financeNumber(`portfolio-weight-${key}`) / 100);
    const riskFree = financeNumber('portfolio-risk-free') / 100;
    const result = portfolioAnalytics(market.series, weights, riskFree);
    setOutput('finance-portfolio-output', portfolioResultMarkup(result));
    save('portfolio', 'Portfolio analysis', `Weights ${weights.map(value => `${(value * 100).toFixed(0)}%`).join(' / ')}`, `${(result.annualizedReturn * 100).toFixed(2)}% return`);
    return;
  }
  if (action === 'finance-run-monte-carlo') {
    const result = monteCarloGBM({
      initialValue: financeNumber('mc-initial'), annualDrift: financeNumber('mc-drift') / 100,
      annualVolatility: financeNumber('mc-volatility') / 100, years: financeNumber('mc-years'),
      paths: financeNumber('mc-paths'), stepsPerYear: financeNumber('mc-steps'), seed: financeNumber('mc-seed')
    });
    setOutput('finance-monte-carlo-output', monteCarloResultMarkup(result));
    save('monte-carlo', 'Monte Carlo simulation', `${result.paths} paths · ${result.years} years · μ ${((financeNumber('mc-drift'))).toFixed(1)}% · σ ${financeNumber('mc-volatility').toFixed(1)}%`, `Median ${result.median.toFixed(2)}`);
    return;
  }
  if (action === 'finance-run-options') {
    const result = optionPayoffCurve({
      strategy: document.getElementById('options-strategy')?.value || 'long-call',
      spot: financeNumber('options-spot'), strike1: financeNumber('options-strike-1'),
      strike2: financeNumber('options-strike-2'), premium1: financeNumber('options-premium-1'),
      premium2: financeNumber('options-premium-2'), minPrice: financeNumber('options-min'), maxPrice: financeNumber('options-max')
    });
    setOutput('finance-options-output', optionsResultMarkup(result));
    save('options', 'Options payoff', result.strategy.replaceAll('-', ' '), `Range P&L ${result.worstInRange.toFixed(2)} to ${result.bestInRange.toFixed(2)}`);
    return;
  }
  if (action === 'finance-run-greeks') {
    const result = blackScholesPrice({
      spot: financeNumber('options-spot'), strike: financeNumber('options-strike-1'),
      rate: financeNumber('greeks-rate') / 100, volatility: financeNumber('greeks-volatility') / 100,
      time: financeNumber('greeks-time'), dividend: financeNumber('greeks-dividend') / 100,
      option: document.getElementById('greeks-option')?.value || 'call'
    });
    setOutput('finance-greeks-output', optionGreeksResultMarkup(result));
    save('option-greeks', `Black–Scholes ${result.option} Greeks`, `S ${financeNumber('options-spot')} · K ${financeNumber('options-strike-1')} · σ ${financeNumber('greeks-volatility')}% · T ${financeNumber('greeks-time')}Y`, `Value ${result.price.toFixed(4)} · Δ ${result.delta.toFixed(4)}`);
    return;
  }
  if (action === 'finance-run-risk') {
    const market = parseSyntheticMarketDataset(dataset.csv);
    const key = document.getElementById('risk-asset')?.value || 'asset_a';
    const series = key === 'equal'
      ? market.series.map(prices => prices.slice(1).map((price, index) => price / prices[index] - 1)).reduce((all, values) => all.map((value, index) => value + values[index] / market.series.length), Array(market.observations - 1).fill(0))
      : (() => { const prices = market.series[['asset_a', 'asset_b', 'asset_c'].indexOf(key)]; return prices.slice(1).map((price, index) => price / prices[index] - 1); })();
    const confidence = Number(document.getElementById('risk-confidence')?.value || 0.95);
    const result = calculateRiskMetrics(series, confidence);
    setOutput('finance-risk-output', riskResultMarkup(result));
    save('risk', 'Tail-risk analysis', `${key.replace('asset_', 'Asset ')} · ${Math.round(confidence * 100)}% confidence · ${result.observations} returns`, `Historical VaR ${ (result.historicalVaR * 100).toFixed(2)}%`);
    return;
  }
  if (action === 'finance-run-bond') {
    const result = bondAnalytics({
      face: financeNumber('bond-face'), couponRate: financeNumber('bond-coupon') / 100,
      yieldRate: financeNumber('bond-yield-stage-m') / 100, years: financeNumber('bond-years-stage-m'),
      frequency: financeNumber('bond-frequency-stage-m'), yieldShock: financeNumber('bond-shock-stage-m') / 100
    });
    setOutput('finance-bond-output', bondResultMarkup(result));
    save('fixed-income', 'Fixed-income analysis', `${result.years}-year bond · coupon ${(result.couponRate * 100).toFixed(2)}% · yield ${(result.yieldRate * 100).toFixed(2)}%`, `Price ${result.price.toFixed(2)}`);
    return;
  }
  if (action === 'finance-run-yield-curve') {
    const tenors = [1, 2, 3, 5, 10];
    const rates = ['1y', '2y', '3y', '5y', '10y'].map(key => financeNumber(`curve-${key}`) / 100);
    const result = yieldCurveAnalytics(tenors, rates);
    setOutput('finance-yield-curve-output', yieldCurveResultMarkup(result));
    save('yield-curve', 'Spot and forward yield curve', `${tenors.join('/')}Y tenors · continuously compounded zero rates`, `Slope ${(result.slope * 100).toFixed(2)} pp`);
    return;
  }
  if (action === 'finance-run-process') {
    const result = simulateStochasticProcess({
      process: document.getElementById('process-type')?.value || 'gbm', initialValue: financeNumber('process-initial'),
      drift: financeNumber('process-drift') / 100, volatility: financeNumber('process-volatility') / 100,
      years: financeNumber('process-years'), steps: financeNumber('process-steps'), pathCount: financeNumber('process-paths'),
      meanLevel: financeNumber('process-level'), meanReversion: financeNumber('process-speed'), seed: financeNumber('process-seed')
    });
    setOutput('finance-process-output', stochasticResultMarkup(result));
    save('stochastic-process', `${result.process.toUpperCase()} simulation`, `${result.paths.length} paths · ${result.steps} steps · seed ${result.seed}`, `Mean terminal ${result.meanTerminal.toFixed(3)}`);
    return;
  }
  if (action === 'finance-run-backtest') {
    const market = parseSyntheticMarketDataset(dataset.csv);
    const key = document.getElementById('backtest-asset')?.value || 'asset_a';
    const index = ['asset_a', 'asset_b', 'asset_c'].indexOf(key);
    if (index < 0) throw new Error('Choose an available synthetic price series.');
    const result = movingAverageBacktest(market.series[index], {
      shortWindow: financeNumber('backtest-short'), longWindow: financeNumber('backtest-long'),
      transactionCostBps: financeNumber('backtest-cost')
    });
    setOutput('finance-backtest-output', backtestResultMarkup(result));
    save('backtest', 'Moving-average backtest', `${key.replace('asset_', 'Asset ')} · ${result.shortWindow}/${result.longWindow} day averages · ${result.trades} trades`, `Strategy ${ (result.totalReturn * 100).toFixed(2)}%`);
    return;
  }
}

function renderCurrent(route = parseRoute()) {
  const [a, b] = route.params;
  let page = '';
  let active = route.page;
  switch (route.page) {
    case 'dashboard': page = dashboardPage(); break;
    case 'paths': page = pathsPage(); break;
    case 'courses': page = coursesPage(); active = 'courses'; break;
    case 'course': page = coursePage(a); active = 'courses'; break;
    case 'lesson': {
      const targetCourse = getCourse(a);
      if (targetCourse?.lessons?.some(lesson => lesson.id === b) && !store.isLessonUnlocked(a, b)) {
        navigate(`/course/${a}`);
        return;
      }
      page = lessonPage(a, b);
      active = 'courses';
      if (targetCourse?.lessons?.some(lesson => lesson.id === b)) store.setLastVisited(a, b);
      break;
    }
    case 'practice': page = practicePage(); break;
    case 'playground': page = playgroundPage(); break;
    case 'mathlab': page = mathWorkspacePage(store.get()); active = 'mathlab'; break;
    case 'projects': page = projectsPage(store.get()); break;
    case 'financelab': page = financeLabPage(store.get()); active = 'financelab'; break;
    case 'researchstudio': page = researchStudioPage(store.get()); active = 'researchstudio'; break;
    case 'thesisstudio': page = thesisStudioPage(store.get(), a || null); active = 'thesisstudio'; break;
    case 'publicationcenter': page = publicationCenterPage(store.get(), a || null); active = 'publicationcenter'; break;
    case 'exams': page = examsPage(store.get(), a); break;
    case 'library': page = libraryPage(); break;
    case 'roadmap': page = roadmapPage(); break;
    case 'tutor': page = tutorPage(); break;
    case 'progress': page = progressPage(); break;
    case 'plan': page = studyPlanPage(a); active = 'plan'; break;
    case 'profile': page = profilePage(); break;
    default: page = dashboardPage(); active = 'dashboard';
  }
  root.innerHTML = renderShell(page, active);
  void renderMath(root);
  document.documentElement.dataset.theme = store.get().profile.theme || 'dark';
  if (!store.get().profile.onboardingComplete) {
    document.getElementById('modal-root').innerHTML = onboardingMarkup();
  }
  if (route.page === 'courses') applyCourseFilters();
  if (route.page === 'playground') setupPlayground();
  if (route.page === 'tutor') setupTutor();
}

function applyCourseFilters() {
  const grid = document.getElementById('course-grid');
  if (!grid) return;
  const search = (document.getElementById('course-search')?.value || '').trim().toLowerCase();
  const path = document.getElementById('path-filter')?.value || 'all';
  const level = document.getElementById('level-filter')?.value || 'all';
  const status = document.getElementById('status-filter')?.value || 'all';
  let shown = 0;
  grid.querySelectorAll('.catalog-item').forEach(item => {
    const match = (!search || item.dataset.search.includes(search)) && (path === 'all' || item.dataset.path === path) && (level === 'all' || item.dataset.level === level) && (status === 'all' || item.dataset.status === status);
    item.classList.toggle('hidden', !match);
    if (match) shown++;
  });
  const count = document.getElementById('catalog-result-count');
  if (count) count.textContent = `Showing ${shown} course${shown === 1 ? '' : 's'}`;
  document.getElementById('course-empty')?.classList.toggle('hidden', shown !== 0);
}

function downloadFile(name, contents, type = 'application/json') {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; anchor.click();
  URL.revokeObjectURL(url);
}

function showResetModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  modalRoot.innerHTML = `<div class="modal-backdrop"><section class="modal-card confirm-modal" role="dialog" aria-modal="true"><div class="modal-kicker">RESET LEARNING DATA</div><h2>Clear your course progress?</h2><p class="modal-lead">This removes completed lessons, started courses, bookmarks, practice and exam history, project checklists, and tutor conversation history from this browser, including XP, streaks, hearts, achievements, and weekly league points. Your profile preferences, skill ratings, and saved Thesis Studio research projects will remain; delete research projects separately from the Thesis Studio.</p><div class="modal-actions"><button class="button button-ghost" data-action="close-modal">Cancel</button><button class="button button-danger" data-action="reset-progress">Reset progress</button></div></section></div>`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Code copied to clipboard.');
  } catch {
    const temp = document.createElement('textarea');
    temp.value = text; document.body.append(temp); temp.select();
    const ok = document.execCommand('copy'); temp.remove();
    toast(ok ? 'Code copied to clipboard.' : 'Clipboard access is unavailable in this browser.', ok ? 'success' : 'info');
  }
}


let pyodideInstance = null;
let activePythonOutputId = 'python-output';
let currentExam = null;
let examIndex = 0;
let examScore = 0;
let examTimer = null;
let examResponses = [];
let examDeadline = null;
const pyExamples = {
  returns: 'import numpy as np\n\nprices = np.array([100, 102, 101, 105, 108], dtype=float)\nreturns = prices[1:] / prices[:-1] - 1\nprint("Daily returns:", returns)\nprint("Mean return:", returns.mean())\nprint("Volatility:", returns.std(ddof=1))',
  bond: 'import numpy as np\n\nface = 1000\ncoupon = 0.05 * face\nyield_rate = 0.06\nn = 3\nprice = sum(coupon / (1 + yield_rate)**t for t in range(1, n+1)) + face / (1 + yield_rate)**n\nprint(f"Bond price: ${price:,.2f}")',
  montecarlo: 'import numpy as np\n\nrng = np.random.default_rng(42)\nn = 100_000\nx = rng.uniform(0, 1, n)\ny = rng.uniform(0, 1, n)\ninside = (x*x + y*y) <= 1\npi_estimate = 4 * inside.mean()\nprint("Estimated pi:", pi_estimate)\nprint("Absolute error:", abs(np.pi - pi_estimate))',
  statistics: 'import numpy as np\n\nreturns = np.array([0.012, -0.008, 0.015, 0.004, -0.003, 0.009])\nprint("Mean:", returns.mean())\nprint("Sample standard deviation:", returns.std(ddof=1))\nprint("Minimum:", returns.min())\nprint("Maximum:", returns.max())'
};
function setupPlayground(){
 const code=document.getElementById('python-code'); if(!code)return;
 const projectCode=localStorage.getItem('quantcamp.python.code'); if(projectCode){code.value=projectCode;localStorage.removeItem('quantcamp.python.code');}
 document.getElementById('py-example')?.addEventListener('change',e=>{code.value=pyExamples[e.target.value]||pyExamples.returns;});
 document.getElementById('py-load')?.addEventListener('click',loadPythonRuntime);
 document.getElementById('py-run')?.addEventListener('click',runPythonCode);
 document.getElementById('py-reset')?.addEventListener('click',()=>{code.value=pyExamples.returns;document.getElementById('python-output').textContent='Editor reset.';});
 document.getElementById('py-download')?.addEventListener('click',()=>downloadFile('quantcamp-analysis.py',code.value,'text/x-python'));
 document.getElementById('py-save')?.addEventListener('click',()=>{localStorage.setItem('quantcamp.python.code',code.value);document.getElementById('python-output').textContent='Code saved in this browser.';});
 document.getElementById('py-restore')?.addEventListener('click',()=>{const saved=localStorage.getItem('quantcamp.python.code');if(saved){code.value=saved;document.getElementById('python-output').textContent='Saved code loaded.';}else document.getElementById('python-output').textContent='No saved code was found.';});
}
async function ensurePythonRuntime(outputId = 'python-output'){
 activePythonOutputId = outputId;
 const status=document.getElementById('py-status');
 if(pyodideInstance){if(status)status.textContent='Runtime ready';return pyodideInstance;}
 if(status)status.textContent='Loading…';
 const output=document.getElementById(outputId);
 if(output)output.textContent='Downloading Pyodide runtime and scientific packages…';
 if(!window.loadPyodide){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js';script.onload=resolve;script.onerror=()=>reject(new Error('Could not load Pyodide. Check your internet connection or CDN access.'));document.head.append(script);});}
 try {
  pyodideInstance=await window.loadPyodide({stdout:t=>{const el=document.getElementById(activePythonOutputId);if(el)el.textContent+=(el.textContent? '\n':'')+t;},stderr:t=>{const el=document.getElementById(activePythonOutputId);if(el)el.textContent+=(el.textContent? '\n':'')+'[stderr] '+t;}});
  if(status)status.textContent='Installing scientific packages…';
  await pyodideInstance.loadPackage(['numpy','pandas','scipy','matplotlib']);
  if(status)status.textContent='Runtime ready';
  if(output)output.textContent='Python runtime ready.';
  return pyodideInstance;
 } catch(error) {
  // Permit a clean retry when runtime initialization or package loading fails.
  pyodideInstance=null;
  if(status)status.textContent='Load failed';
  throw error;
 }
}
async function loadPythonRuntime(){
 const output=document.getElementById('python-output');
 if(!output)return;
 try{await ensurePythonRuntime('python-output');output.textContent='Python is ready. NumPy, Pandas, SciPy, and Matplotlib are available.';}
 catch(error){const status=document.getElementById('py-status');if(status)status.textContent='Load failed';output.textContent=String(error.message||error);pyodideInstance=null;}
}
async function runPythonCode(){
 const code=document.getElementById('python-code'),output=document.getElementById('python-output');if(!code||!output)return;
 if(!pyodideInstance){output.textContent='Load the Python runtime first.';return;}
 activePythonOutputId='python-output';output.textContent='';const btn=document.getElementById('py-run');btn.disabled=true;btn.textContent='Running…';
 try{await pyodideInstance.runPythonAsync(code.value);if(!output.textContent)output.textContent='Code executed successfully (no printed output).';}
 catch(error){output.textContent=`${error.name||'PythonError'}: ${error.message||error}`;}
 finally{btn.disabled=false;btn.textContent='▶ Run code';}
}
function checkLessonKnowledge(courseId, lessonId, index=0){
 const course=getCourse(courseId),lesson=course?.lessons.find(item=>item.id===lessonId),check=index?lesson?.additionalChecks?.[index-1]:lesson?.knowledgeCheck,sfx=index?`-${index}`:'';
 const selected=document.querySelector(`input[name="lesson-check-${lessonId}${sfx}"]:checked`);
 const feedback=document.getElementById(`lesson-check-feedback-${lessonId}${sfx}`);
 if(!check||!feedback)return;
 if(!selected){feedback.className='assessment-feedback is-wrong';feedback.textContent='Choose an answer before checking.';return;}
 const correct=Number(selected.value)===check.answer;
 store.recordLessonCheck({courseId,lessonId,correct,at:new Date().toISOString(),...(index?{checkIndex:index}:{})});
 feedback.className=`assessment-feedback ${correct?'is-correct':'is-wrong'}`;
 feedback.innerHTML=`<strong>${correct?'Correct.':'Not quite.'}</strong> ${escapeHtml(check.explanation)}`;
}
function resetLessonCode(courseId, lessonId){
 const lesson=getCourse(courseId)?.lessons.find(item=>item.id===lessonId);
 const editor=document.getElementById(`lesson-code-${lessonId}`),out=document.getElementById(`lesson-code-output-${lessonId}`);
 if(editor&&lesson?.codingExercise){editor.value=lesson.codingExercise.starterCode;if(out)out.textContent='Editor reset to the starter code.';}
}
function showLessonCodeHint(courseId, lessonId){
 const lesson=getCourse(courseId)?.lessons.find(item=>item.id===lessonId),out=document.getElementById(`lesson-code-output-${lessonId}`);
 if(out&&lesson?.codingExercise)out.textContent=`Hint: ${lesson.codingExercise.hint}`;
}
function showLessonCodeSolution(courseId, lessonId){
 const lesson=getCourse(courseId)?.lessons.find(item=>item.id===lessonId);
 const prior=(store.get().codingAttempts||[]).some(item=>item.courseId===courseId&&item.lessonId===lessonId);
 const editor=document.getElementById(`lesson-code-${lessonId}`),out=document.getElementById(`lesson-code-output-${lessonId}`);
 if(!prior){toast('Try the exercise at least once before revealing the solution.','info');return;}
 if(editor&&lesson?.codingExercise){editor.value=lesson.codingExercise.solutionCode; if(out)out.textContent='Reference solution loaded. Study the implementation, then run it to validate the result.';}
}
async function runLessonChallenge(courseId, lessonId){
 const course=getCourse(courseId),lesson=course?.lessons.find(item=>item.id===lessonId),exercise=lesson?.codingExercise;
 const editor=document.getElementById(`lesson-code-${lessonId}`),output=document.getElementById(`lesson-code-output-${lessonId}`),button=document.querySelector(`[data-action="run-lesson-code"][data-lesson="${lessonId}"]`);
 if(!exercise||!editor||!output)return;
 if(button){button.disabled=true;button.textContent='Loading / running…';}
 output.textContent='';
 try{
  await ensurePythonRuntime(`lesson-code-output-${lessonId}`);
  activePythonOutputId=`lesson-code-output-${lessonId}`;
  await pyodideInstance.runPythonAsync(`${editor.value}\n\n# QuantCamp automated validation\n${exercise.testCode}\nprint("PASS: all validation checks passed")`);
  if(!output.textContent.includes('PASS:'))output.textContent+='\nChallenge executed successfully.';
  store.recordCodingAttempt({courseId,lessonId,correct:true,at:new Date().toISOString()});
  const solutionButton=document.querySelector(`[data-action="lesson-code-solution"][data-lesson="${lessonId}"]`);if(solutionButton)solutionButton.disabled=false;
  toast('Coding challenge passed.');
 }catch(error){
  output.textContent+=(output.textContent?'\n':'')+`${error.name||'PythonError'}: ${error.message||error}`;
  store.recordCodingAttempt({courseId,lessonId,correct:false,at:new Date().toISOString(),error:String(error.message||error).slice(0,300)});
  const solutionButton=document.querySelector(`[data-action="lesson-code-solution"][data-lesson="${lessonId}"]`);if(solutionButton)solutionButton.disabled=false;
 }
 finally{if(button){button.disabled=false;button.textContent='Run & validate';}}
}
function setupTutor() {
  const status = document.getElementById('tutor-connection');
  const note = document.getElementById('tutor-config-note');
  if (!status || !note) return;
  fetch('/api/status').then(response => {
    if (!response.ok) throw new Error('Tutor server endpoint is unavailable.');
    return response.json();
  }).then(config => {
    status.classList.toggle('is-ready', Boolean(config.tutorAvailable));
    status.innerHTML = `<i></i> ${config.tutorAvailable ? 'AI service configured' : 'AI service not configured'}`;
    note.textContent = config.tutorAvailable
      ? `Live tutor is configured through ${config.provider}. Model: ${config.model}. Your API key remains on the server.`
      : 'The tutor interface is ready, but live AI is disabled until an API key is configured. Copy .env.example to .env, add OPENAI_API_KEY, then start the app with npm start.';
  }).catch(() => {
    status.classList.remove('is-ready');
    status.innerHTML = '<i></i> AI server not detected';
    note.textContent = 'The static site is open without its Node API server. Run npm start from the project folder to enable the tutor endpoint. Without that server, AI responses are intentionally unavailable.';
  });
}

function appendTutorMessage(role, content) {
  const history = document.getElementById('tutor-chat-history');
  if (!history) return;
  history.querySelector('.tutor-empty')?.remove();
  const message = document.createElement('article');
  message.className = `tutor-message ${role === 'assistant' ? 'assistant' : 'user'}`;
  const label = document.createElement('div');
  label.className = 'tutor-message-label';
  label.textContent = role === 'assistant' ? 'QUANTCAMP TUTOR' : 'YOU';
  const body = document.createElement('div');
  body.className = 'tutor-message-body';
  if (role === 'assistant') body.dataset.mathRender = 'true';
  body.textContent = content;
  message.append(label, body);
  history.append(message);
  if (role === 'assistant') void renderMath(message);
  history.scrollTop = history.scrollHeight;
}

async function submitTutor(event) {
  event.preventDefault();
  const input = document.getElementById('tutor-input');
  const mode = document.getElementById('tutor-mode')?.value || 'explain';
  const context = document.getElementById('tutor-context')?.value || '';
  const send = document.getElementById('tutor-send');
  const note = document.getElementById('tutor-config-note');
  const message = input?.value.trim();
  if (!message) return;
  const prior = store.get().tutorMessages || [];
  const nextMessages = [...prior, { role: 'user', content: message, at: new Date().toISOString() }].slice(-20);
  store.saveTutorMessages(nextMessages);
  appendTutorMessage('user', message);
  input.value = '';
  if (send) { send.disabled = true; send.textContent = 'Thinking…'; }
  if (note) note.textContent = 'Sending your question to the configured tutor service…';
  try {
    const response = await fetch('/api/tutor', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        message, mode, context,
        history: prior.slice(-8).map(item => ({ role: item.role, content: item.content })),
        learningContext: buildLearningCoachContext(store.get(), {
          courseId: document.getElementById('tutor-source-course')?.value,
          lessonId: document.getElementById('tutor-source-lesson')?.value
        }).serialized
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Tutor request failed (${response.status}).`);
    const finalMessages = [...nextMessages, { role: 'assistant', content: data.answer, at: new Date().toISOString() }].slice(-20);
    store.saveTutorMessages(finalMessages);
    appendTutorMessage('assistant', data.answer);
    if (note) note.textContent = `Response generated by ${data.model || 'the configured model'}. Verify important mathematics and model assumptions.`;
  } catch (error) {
    if (note) note.textContent = error.message || 'The tutor request failed. Check server configuration and try again.';
    toast(error.message || 'Tutor request failed.', 'info');
  } finally {
    if (send) { send.disabled = false; send.innerHTML = 'Send to tutor <span>→</span>'; }
  }
}

function startExam(){
 const scope=document.getElementById('exam-scope')?.value||'all';
 const count=Number(document.getElementById('exam-count')?.value||5);
 const mode=document.getElementById('exam-mode')?.value||'practice';
 const minutes=Number(document.getElementById('exam-time-limit')?.value||20);
 const includeCoding=(document.getElementById('exam-mix')?.value||'mixed')==='mixed';
 let questions=scope==='general' ? examBank.slice() : assessmentPoolForScope(scope,includeCoding);
 // Fisher–Yates gives an unbiased shuffle, unlike sort(() => Math.random() - .5).
 for(let i=questions.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[questions[i],questions[j]]=[questions[j],questions[i]];}
 questions=questions.slice(0,Math.min(count,questions.length));
 if(!questions.length){toast('No assessment questions are available for that scope and question mix.','info');return;}
 if(examTimer){clearInterval(examTimer);examTimer=null;}
 const scopeLabel=scope==='all'?'Cumulative curriculum':scope==='general'?'General mock examination':scope.startsWith('path:')?`Learning path: ${learningPaths.find(path=>path.id===scope.slice(5))?.shortTitle||scope.slice(5)}`:`Course: ${getCourse(scope.slice(7))?.title||scope.slice(7)}`;
 currentExam={questions,mode,minutes,startedAt:new Date().toISOString(),timedOut:false,scope,scopeLabel};
 examIndex=0;examScore=0;examResponses=[];
 examDeadline=mode==='timed'?Date.now()+minutes*60_000:null;
 renderExamQuestion();
 if(mode==='timed'){
  updateExamTimer();
  examTimer=setInterval(updateExamTimer,1000);
 }
}
function updateExamTimer(){
 if(!currentExam||currentExam.mode!=='timed'||!examDeadline)return;
 const remaining=Math.max(0,Math.ceil((examDeadline-Date.now())/1000));
 const display=document.getElementById('exam-time-remaining');
 if(display){const mm=Math.floor(remaining/60),ss=remaining%60;display.textContent=`Time remaining: ${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;}
 if(remaining<=0){currentExam.timedOut=true;finishExam(true);}
}
function renderExamQuestion(){
 const stage=document.getElementById('exam-stage');if(!stage||!currentExam)return;
 if(examIndex>=currentExam.questions.length){finishExam(false);return;}
 stage.innerHTML=examQuestionMarkup(currentExam.questions[examIndex],examIndex,currentExam.questions.length,currentExam.mode);
 if(currentExam.mode==='timed')updateExamTimer();
}
function recordExamResponse(score, feedback){
 const q=currentExam?.questions[examIndex];if(!q)return;
 const bounded=Math.max(0,Math.min(1,Number(score)||0));
 examScore+=bounded;
 examResponses.push({questionId:q.id,topic:q.topic,type:q.type,score:bounded,feedback,courseId:q.courseId||null,courseTitle:q.courseTitle||null,lessonId:q.lessonId||null,lessonTitle:q.lessonTitle||null});
 const feedbackEl=document.getElementById('exam-feedback');
 const submitButtons=['exam-submit','exam-code-submit'].map(id=>document.getElementById(id)).filter(Boolean);
 submitButtons.forEach(button=>button.remove());
 if(feedbackEl){
  feedbackEl.innerHTML=`<div class="onboarding-note"><p><strong>${bounded>=0.999?'Full credit.':bounded>0?'Partial credit.':'No credit.'}</strong> ${escapeHtml(feedback)}</p></div><button class="button button-primary" id="exam-next">${examIndex+1===currentExam.questions.length?'View diagnostic report':'Next question →'}</button>`;
 }
 document.querySelectorAll('input[name="exam-answer"]').forEach(input=>input.disabled=true);
 const numeric=document.getElementById('exam-numeric-answer');if(numeric)numeric.disabled=true;
 const written=document.getElementById('exam-written-answer');if(written)written.disabled=true;
 const code=document.getElementById('exam-code-answer');if(code)code.disabled=true;
}
function submitExamAnswer(){
 const q=currentExam?.questions[examIndex];if(!q)return;
 if(q.type==='mcq'){
  const selected=document.querySelector('input[name="exam-answer"]:checked');
  if(!selected){toast('Select an answer first.','info');return;}
  const correct=Number(selected.value)===q.a;
  recordExamResponse(correct?1:0,q.why);return;
 }
 if(q.type==='numeric'){
  const field=document.getElementById('exam-numeric-answer');
  if(!field||field.value.trim()===''){toast('Enter a numerical answer first.','info');return;}
  const grade=gradeNumericAnswer(q,field.value);
  if(!grade.valid){toast(grade.feedback,'info');return;}
  recordExamResponse(grade.score,grade.feedback);return;
 }
 if(q.type==='written'){
  const field=document.getElementById('exam-written-answer');
  const grade=gradeWrittenAnswer(q,field?.value||'');
  if(!grade.valid){toast(grade.feedback,'info');return;}
  recordExamResponse(grade.score,grade.feedback);return;
 }
}
async function submitExamCoding(){
 const q=currentExam?.questions[examIndex];
 const editor=document.getElementById('exam-code-answer'),output=document.getElementById('exam-code-output'),button=document.getElementById('exam-code-submit');
 if(!q||q.type!=='coding'||!editor||!output)return;
 button.disabled=true;button.textContent='Loading / running…';output.textContent='';
 try{
  await ensurePythonRuntime('exam-code-output');
  activePythonOutputId='exam-code-output';
  await pyodideInstance.runPythonAsync(`${editor.value}\n\n# QuantCamp hidden validation\n${q.testCode}\nprint("PASS: all tests passed")`);
  output.textContent+='\nSubmission passed the executable checks.';
  recordExamResponse(1,q.why);
 }catch(error){
  output.textContent+=(output.textContent?'\n':'')+`${error.name||'PythonError'}: ${error.message||error}`;
  button.disabled=false;button.textContent='Run code & submit';
 }
}
function finishExam(timedOut=false){
 if(!currentExam)return;
 if(examTimer){clearInterval(examTimer);examTimer=null;}
 const questions=currentExam.questions;
 const total=questions.length;
 const topicScores=buildExamDiagnostics(questions,examResponses);
 const remediation=buildRemediation(questions,examResponses);
 const durationSeconds=Math.max(0,Math.round((Date.now()-new Date(currentExam.startedAt).getTime())/1000));
 const attempt={score:Number(examScore.toFixed(3)),total,date:new Date().toISOString(),mode:currentExam.mode,durationSeconds,timedOut,topicScores,responses:examResponses,scope:currentExam.scope,scopeLabel:currentExam.scopeLabel,remediation};
 store.recordExamAttempt(attempt);
 const stage=document.getElementById('exam-stage');
 if(stage){
  const rawPercent=total>0?examScore/total*100:0;
  const percent=Math.round(rawPercent*10)/10;
  const checkpointCourseId = String(currentExam.scope || '').startsWith('course:') ? String(currentExam.scope).slice(7) : null;
  const requiredScore = store.getCheckpointPassingScore(checkpointCourseId);
  const passedCheckpoint = rawPercent >= requiredScore;
  const remedialMarkup=remediation.length?`<section class="assessment-remediation"><div class="eyebrow">PERSONALIZED REVIEW QUEUE</div><h3>Recommended next steps</h3><p class="muted-copy">These lesson links are based on missed, partial, or unanswered questions in this attempt.</p><div class="assessment-remediation-list">${remediation.slice(0,12).map(item=>`<a href="${item.href}" class="assessment-remediation-item"><span><strong>${escapeHtml(item.courseTitle)}</strong><small>${escapeHtml(item.lessonTitle)} · ${escapeHtml(item.reason)}</small></span><span>Review ↗</span></a>`).join('')}</div>${remediation.length>12?`<p class="muted-note">${remediation.length-12} additional lesson recommendations are included in your saved attempt.</p>`:''}</section>`:questions.some(question=>question.courseId)?'<section class="assessment-remediation"><h3>All assessed questions answered correctly</h3><p class="muted-copy">No lesson-specific remediation was triggered by this attempt. Continue with a more challenging path or cumulative assessment.</p></section>':'<section class="assessment-remediation"><h3>General mock exam review</h3><p class="muted-copy">This mixed-format bank is not mapped to individual lessons. Use the explanations shown after each answer and choose a course-specific assessment for lesson-linked remediation.</p></section>';
  stage.innerHTML=`<div class="exam-result"><div class="eyebrow">${timedOut?'TIME EXPIRED · ':' '}ASSESSMENT DIAGNOSTIC</div><h2>${percent}% · ${examScore.toFixed(2)} / ${total} points</h2><p>${timedOut?'Time expired. ':'Assessment complete. '}${passedCheckpoint?`You met the ${requiredScore}% passing requirement.`:`You need ${requiredScore}% to pass this checkpoint. Use the review queue below to strengthen the topics that need more practice.`}</p><div class="exam-diagnostic">${topicScores.map(item=>`<div class="exam-diagnostic-card"><span class="muted-note">${escapeHtml(item.topic)}</span><strong>${item.percent}%</strong><small>${item.points.toFixed(2)} / ${item.total} points</small><div class="progress-track"><span style="width:${item.percent}%"></span></div></div>`).join('')}</div><div class="exam-feedback-list">${questions.map((q,index)=>{const response=examResponses.find(r=>r.questionId===q.id);return `<div class="practice-list-item"><span><strong>${index+1}. ${escapeHtml(q.courseTitle||q.topic)} · ${escapeHtml(q.lessonTitle||q.type)}</strong><small>${response?Math.round(response.score*100)+'% credit':'Not answered'}</small></span><span>${response&&response.score>=0.999?'✓':response&&response.score>0?'Partial':'Review'}</span></div>`;}).join('')}</div>${remedialMarkup}<button class="button button-primary" id="exam-restart">Generate another assessment</button></div>`;
 }
 currentExam=null;examDeadline=null;
}
document.addEventListener('click', async (event) => {
  const routeButton = event.target.closest('[data-route]');
  if (routeButton) { navigate(routeButton.dataset.route); return; }
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === 'publication-doi-lookup') {
    const doi = document.getElementById('publication-manual-doi')?.value?.trim() || '';
    if (!doi) { toast('Enter a DOI before requesting a lookup.', 'info'); return; }
    actionButton.disabled = true; actionButton.textContent = 'Looking up…';
    try {
      const response = await fetch(`/api/literature/doi?doi=${encodeURIComponent(doi)}`, { headers: { accept: 'application/json' } });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || `DOI lookup failed (HTTP ${response.status}).`);
      const item = Array.isArray(body.items) ? body.items[0] : null;
      if (!item) throw new Error('Crossref did not return a metadata record for this DOI.');
      const result = store.addResearchProjectReference(actionButton.dataset.projectId, normalizeReference(item, 'crossref'));
      if (!result.success) throw new Error(result.reason);
      renderCurrent(); toast('Crossref DOI metadata added. Check it against the publisher record.');
    } catch (error) { toast(error.message || 'DOI lookup unavailable.', 'info'); }
    finally { actionButton.disabled = false; actionButton.textContent = 'Look up DOI in Crossref'; }
    return;
  }
  if (action === 'publication-search') {
    const query = document.getElementById('publication-search-query')?.value?.trim() || '';
    const status = document.getElementById('publication-search-status');
    const results = document.getElementById('publication-search-results');
    if (query.length < 3) { if (status) status.textContent = 'Enter at least three characters to search.'; return; }
    actionButton.disabled = true; actionButton.textContent = 'Searching…';
    if (status) status.textContent = 'Searching Crossref bibliographic metadata…';
    if (results) results.innerHTML = '';
    try {
      const response = await fetch(`/api/literature/search?q=${encodeURIComponent(query)}&rows=8`, { headers: { accept: 'application/json' } });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || `Literature search failed (HTTP ${response.status}).`);
      activeLiteratureResults = (Array.isArray(body.items) ? body.items : []).map(item => normalizeReference(item, 'crossref'));
      if (results) results.innerHTML = publicationSearchResultsMarkup(activeLiteratureResults, actionButton.dataset.projectId);
      if (status) status.textContent = `${activeLiteratureResults.length} records returned from Crossref. Retrieved ${new Date(body.retrievedAt).toLocaleString()}${body.cached ? ' · cached result' : ''}. Check every record against its publisher or original work.`;
    } catch (error) {
      activeLiteratureResults = [];
      if (status) status.textContent = error.message || 'Search unavailable. Check the server and internet connection.';
    } finally { actionButton.disabled = false; actionButton.textContent = 'Search Crossref'; }
    return;
  }
  if (action === 'publication-add-search-result') {
    const index = Number(actionButton.dataset.resultIndex);
    const reference = activeLiteratureResults[index];
    if (!reference) { toast('Search result is no longer available. Search again.', 'info'); return; }
    const result = store.addResearchProjectReference(actionButton.dataset.projectId || parseRoute().params[0], reference);
    if (!result.success) { toast(result.reason, 'info'); return; }
    renderCurrent(); toast('Reference added to the project bibliography. Verify the publisher details before citing.'); return;
  }
  if (action === 'publication-remove-reference') {
    const result = store.removeResearchProjectReference(actionButton.dataset.projectId, actionButton.dataset.ref);
    if (!result.success) { toast(result.reason, 'info'); return; }
    renderCurrent(); toast('Reference removed from the project bibliography.'); return;
  }
  if (action === 'publication-check-reference') {
    const result = store.markResearchReferenceChecked(actionButton.dataset.projectId, actionButton.dataset.ref, actionButton.dataset.checked === 'true');
    if (!result.success) { toast(result.reason, 'info'); return; }
    renderCurrent(); toast(actionButton.dataset.checked === 'true' ? 'Reference marked as checked by you.' : 'Reference returned to unchecked status.', 'info'); return;
  }
  if (action === 'publication-copy-citation') {
    const project = store.get().researchProjects?.find(item => item.id === (actionButton.dataset.projectId || parseRoute().params[0]));
    const index = (project?.references || []).findIndex(item => item.id === actionButton.dataset.ref);
    if (!project || index < 0) { toast('Reference not found.', 'info'); return; }
    await copyText(formatInTextCitation(project.references[index], index, project.citationStyle || 'APA7')); return;
  }
  if (action === 'publication-export-bib' || action === 'publication-export-ris') {
    const project = store.get().researchProjects?.find(item => item.id === actionButton.dataset.projectId);
    if (!project) { toast('Research project not found.', 'info'); return; }
    const slug = (project.title || 'research-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'research-project';
    if (action === 'publication-export-bib') downloadFile(`${slug}-references.bib`, buildBibTeX(project), 'application/x-bibtex');
    else downloadFile(`${slug}-references.ris`, buildRIS(project), 'application/x-research-info-systems');
    toast('Reference export prepared. Check metadata and citation formatting before submission.'); return;
  }
  if (action === 'publication-local-review') {
    const project = store.get().researchProjects?.find(item => item.id === actionButton.dataset.projectId);
    const key = document.getElementById('publication-writing-section')?.value;
    const output = document.getElementById('publication-writing-results');
    if (!project || !key) { toast('Choose a project section to review.', 'info'); return; }
    const label = document.getElementById('publication-writing-section')?.selectedOptions?.[0]?.textContent || key;
    const report = analyzeAcademicDraft(project[key] || '', { section: label, referenceCount: project.references?.length || 0 });
    if (output) output.innerHTML = publicationWritingReviewMarkup(report);
    return;
  }
  if (action === 'publication-ai-review') {
    const project = store.get().researchProjects?.find(item => item.id === actionButton.dataset.projectId);
    const key = document.getElementById('publication-writing-section')?.value;
    const output = document.getElementById('publication-ai-results');
    const draft = project && key ? String(project[key] || '') : '';
    if (!project || !draft.trim()) { toast('Save some text in the selected chapter before requesting an AI review.', 'info'); return; }
    if (draft.length > 2400) { toast('Select a shorter section (2,400 characters or fewer) for the AI review.', 'info'); return; }
    const label = document.getElementById('publication-writing-section')?.selectedOptions?.[0]?.textContent || key;
    actionButton.disabled = true; actionButton.textContent = 'Reviewing…';
    if (output) output.textContent = 'Sending the selected section to the configured QuantCamp Tutor…';
    try {
      const response = await fetch('/api/tutor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        mode: 'review',
        message: `Review this ${label} draft as an academic editor. Give feedback on clarity, structure, precision, transitions, technical wording, and whether claims appear to need evidence. Do not invent facts, sources, citations, or results. Do not rewrite the entire section. Provide a short prioritized critique and up to three example sentence-level improvements that preserve the supplied meaning. Draft:\n\n${draft}`,
        context: 'QuantCamp Publication Center academic writing review',
        learningContext: JSON.stringify({ projectTitle: project.title, researchQuestion: project.researchQuestion, selectedSection: label, citationStyle: project.citationStyle || 'APA7', references: (project.references || []).slice(0, 20).map(item => ({ title: item.title, authors: item.authors, year: item.year, doi: item.doi })), savedAnalysisSummaries: (project.analyses || []).slice(-4).map(item => ({ method: item.method, summary: item.summary, verification: item.verification })) })
      }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || `AI review failed (HTTP ${response.status}).`);
      if (output) output.innerHTML = `<div class="publication-ai-response"><strong>AI writing feedback · ${escapeHtml(body.model || 'Configured model')}</strong><pre>${escapeHtml(body.answer || '')}</pre><p class="muted-note">AI feedback may be incomplete or incorrect. Check all suggestions and keep your own academic judgment.</p></div>`;
    } catch (error) { if (output) output.innerHTML = `<p class="finance-error">${escapeHtml(error.message || 'AI writing review is unavailable.')}</p>`; }
    finally { actionButton.disabled = false; actionButton.textContent = 'Review with AI Tutor'; }
    return;
  }
  if (action === 'thesis-insert-citation') {
    const projectId = actionButton.dataset.id;
    const project = store.get().researchProjects?.find(item => item.id === projectId);
    const referenceId = document.getElementById('thesis-citation-reference')?.value;
    const targetId = document.getElementById('thesis-citation-target')?.value;
    const style = document.getElementById('thesis-citation-style')?.value || project?.citationStyle || 'APA7';
    const index = (project?.references || []).findIndex(item => item.id === referenceId);
    const target = document.getElementById(targetId);
    if (!project || index < 0 || !target) { toast('Choose a saved reference and a chapter field.', 'info'); return; }
    const citation = formatInTextCitation(project.references[index], index, style);
    const start = Number.isInteger(target.selectionStart) ? target.selectionStart : target.value.length;
    const end = Number.isInteger(target.selectionEnd) ? target.selectionEnd : start;
    const before = target.value.slice(0, start); const after = target.value.slice(end);
    const prefix = before && !/\s$/.test(before) ? ' ' : '';
    const insertion = `${prefix}${citation}`;
    target.value = `${before}${insertion}${after}`;
    target.focus(); target.setSelectionRange(before.length + insertion.length, before.length + insertion.length);
    toast('Citation inserted. Save the thesis project to keep the updated chapter text.'); return;
  }
  if (action === 'thesis-project-create') {
    try {
      const dataset = activeResearchDataset(store.get());
      const project = createResearchProjectRecord({
        title: document.getElementById('thesis-new-title')?.value,
        researchQuestion: document.getElementById('thesis-new-question')?.value,
        objectives: document.getElementById('thesis-new-objective')?.value,
        abstract: document.getElementById('thesis-new-abstract')?.value
      }, dataset);
      const created = store.createResearchProject(project);
      if (!created.success) throw new Error(created.reason);
      navigate(`/thesisstudio/${encodeURIComponent(created.projectId)}`);
      toast('Research project created with a dataset snapshot.');
    } catch (error) { toast(error.message || 'The research project could not be created.', 'info'); }
    return;
  }
  if (action === 'thesis-project-save') {
    const id = actionButton.dataset.id;
    const value = fieldId => document.getElementById(fieldId)?.value || '';
    const result = store.updateResearchProject(id, {
      title: value('thesis-title'), status: value('thesis-status'), abstract: value('thesis-abstract'), background: value('thesis-background'),
      problemStatement: value('thesis-problem'), researchQuestion: value('thesis-question'), objectives: value('thesis-objectives'),
      nullHypothesis: value('thesis-h0'), alternativeHypothesis: value('thesis-h1'), scope: value('thesis-scope'),
      literatureSynthesis: value('thesis-lit-synthesis'), literatureSources: value('thesis-lit-sources'),
      researchDesign: value('thesis-design'), dataDescription: value('thesis-data-description'), variables: value('thesis-variables'),
      analysisPlan: value('thesis-analysis-plan'), resultsDiscussion: value('thesis-results-discussion'),
      conclusion: value('thesis-conclusion'), recommendations: value('thesis-recommendations'), limitations: value('thesis-limitations'),
      citationStyle: value('thesis-citation-style') || undefined
    });
    if (!result.success) { toast(result.reason, 'info'); return; }
    renderCurrent(); toast('Research project changes saved locally.'); return;
  }
  if (action === 'thesis-project-refresh-dataset') {
    const result = store.refreshResearchProjectDataset(actionButton.dataset.id, activeResearchDataset(store.get()));
    if (!result.success) { toast(result.reason, 'info'); return; }
    renderCurrent(); toast('Project dataset snapshot refreshed. Previous attached results remain labelled with their original match status.'); return;
  }
  if (action === 'thesis-project-attach-analyses') {
    const id = actionButton.dataset.id;
    const selected = [...document.querySelectorAll('input[name="thesis-analysis"]:checked')].map(input => Number(input.value)).filter(Number.isInteger);
    const history = store.get().researchStudioHistory || [];
    if (!selected.length) { toast('Select at least one saved analysis.', 'info'); return; }
    let attached = 0, failed = [];
    for (const index of selected) {
      const result = store.attachResearchProjectAnalysis(id, history[index]);
      if (result.success) attached++; else failed.push(result.reason);
    }
    renderCurrent();
    toast(attached ? `${attached} analysis result${attached === 1 ? '' : 's'} attached${failed.length ? `; ${failed.length} could not be attached` : ''}.` : (failed[0] || 'No analysis was attached.'), attached ? 'success' : 'info');
    return;
  }
  if (action === 'thesis-project-delete') {
    const id = actionButton.dataset.id;
    if (typeof window.confirm === 'function' && !window.confirm('Delete this research project and its attached analysis snapshots? This cannot be undone.')) return;
    if (store.deleteResearchProject(id)) { renderCurrent(); toast('Research project deleted.'); }
    else toast('Research project not found.', 'info');
    return;
  }
  if (action.startsWith('thesis-project-export-')) {
    const project = store.get().researchProjects?.find(item => item.id === actionButton.dataset.id);
    if (!project) { toast('Research project not found.', 'info'); return; }
    const slug = (project.title || 'research-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'research-project';
    if (action === 'thesis-project-export-md') downloadFile(`${slug}-research-draft.md`, buildThesisMarkdown(project), 'text/markdown');
    if (action === 'thesis-project-export-tex') downloadFile(`${slug}-research-draft.tex`, buildThesisLatex(project), 'application/x-tex');
    if (action === 'thesis-project-export-json') downloadFile(`${slug}-reproducibility-manifest.json`, JSON.stringify(buildResearchProjectManifest(project), null, 2), 'application/json');
    if (action === 'thesis-project-export-csv' && project.dataset?.csvSnapshot) downloadFile(`${slug}-dataset-snapshot.csv`, project.dataset.csvSnapshot, 'text/csv');
    toast('Research export prepared. Review it before academic submission.'); return;
  }
  if (action.startsWith('finance-run-')) {
    try { runFinanceLabAction(action); toast('Simulation completed and saved to local history.'); }
    catch (error) { const target = actionButton.closest('.finance-lab-card')?.querySelector('.finance-output'); if (target) target.innerHTML = `<p class=\"finance-error\">${escapeHtml(error.message || 'The simulation could not be completed.')}</p>`; toast(error.message || 'Simulation could not be completed.', 'info'); }
    return;
  }
  if (action === 'finance-clear-history') { store.clearFinanceLabHistory(); refreshFinanceHistory(); toast('Simulation history cleared.'); return; }
  if (action === 'research-studio-clean') {
    try {
      const dataset = activeResearchDataset(store.get());
      const cleaned = cleanDataset(dataset, { missing: document.getElementById('research-missing-strategy')?.value || 'drop', duplicates: document.getElementById('research-duplicate-strategy')?.value || 'remove' });
      if (!store.setResearchStudioDataset(cleaned)) throw new Error('The cleaned dataset exceeds local storage limits.');
      renderCurrent(); toast(`Cleaning applied: ${cleaned.lastCleaning.rowsRemoved} rows removed.`);
    } catch (error) { toast(error.message || 'Cleaning failed.', 'info'); }
    return;
  }
  if (action === 'research-studio-restore') {
    if (store.restoreResearchStudioDataset()) { renderCurrent(); toast('Original imported data restored.'); }
    else toast('The built-in sample is already in its original state.', 'info');
    return;
  }
  if (action === 'research-studio-run-ols') {
    try {
      const dataset = activeResearchDataset(store.get());
      const selected = [...(document.getElementById('research-ols-predictors')?.selectedOptions || [])].map(option => option.value);
      const result = runOLS(dataset, { target: document.getElementById('research-ols-target')?.value, predictors: selected, testRatio: Number(document.getElementById('research-ols-test')?.value || .2) });
      const target = document.getElementById('research-ols-output'); if (target) target.innerHTML = researchAnalysisMarkup(result);
      store.saveResearchStudioRun({ datasetId: dataset.id, datasetName: dataset.name, datasetFingerprint: datasetFingerprint(dataset), method: result.method, summary: `${result.target} · test RMSE ${result.test.rmse.toPrecision(5)} · test R² ${result.test.r2 === null ? 'n/a' : result.test.r2.toFixed(3)}`, result });
      toast('Regression fitted and evaluated on the chronological holdout.');
    } catch (error) { const target = document.getElementById('research-ols-output'); if (target) target.innerHTML = `<p class="finance-error">${escapeHtml(error.message || 'Unable to fit this model.')}</p>`; toast(error.message || 'Regression failed.', 'info'); }
    return;
  }
  if (action === 'research-studio-run-knn') {
    try {
      const dataset = activeResearchDataset(store.get());
      const selected = [...(document.getElementById('research-knn-predictors')?.selectedOptions || [])].map(option => option.value);
      const result = runKNNRegression(dataset, { target: document.getElementById('research-knn-target')?.value, predictors: selected, neighbors: Number(document.getElementById('research-knn-k')?.value || 5) });
      const target = document.getElementById('research-knn-output'); if (target) target.innerHTML = researchAnalysisMarkup(result);
      store.saveResearchStudioRun({ datasetId: dataset.id, datasetName: dataset.name, datasetFingerprint: datasetFingerprint(dataset), method: result.method, summary: `${result.target} · k=${result.neighbors} · test RMSE ${result.test.rmse.toPrecision(5)}`, result });
      toast('k-NN model fitted and evaluated on the chronological holdout.');
    } catch (error) { const target = document.getElementById('research-knn-output'); if (target) target.innerHTML = `<p class="finance-error">${escapeHtml(error.message || 'Unable to fit this model.')}</p>`; toast(error.message || 'Machine-learning model failed.', 'info'); }
    return;
  }
  if (action === 'research-studio-run-ar1') {
    try {
      const dataset = activeResearchDataset(store.get());
      const result = runAR1(dataset, { series: document.getElementById('research-ar1-series')?.value, testRatio: Number(document.getElementById('research-ar1-test')?.value || .2) });
      const target = document.getElementById('research-ar1-output'); if (target) target.innerHTML = researchAnalysisMarkup(result);
      store.saveResearchStudioRun({ datasetId: dataset.id, datasetName: dataset.name, datasetFingerprint: datasetFingerprint(dataset), method: result.method, summary: `${result.series} · test RMSE ${result.test.rmse.toPrecision(5)} · φ ${result.phi.toFixed(3)}`, result });
      toast('AR(1) baseline fitted and evaluated.');
    } catch (error) { const target = document.getElementById('research-ar1-output'); if (target) target.innerHTML = `<p class="finance-error">${escapeHtml(error.message || 'Unable to fit this time-series model.')}</p>`; toast(error.message || 'Time-series model failed.', 'info'); }
    return;
  }
  if (action === 'research-studio-run-ttest') {
    try {
      const dataset = activeResearchDataset(store.get());
      const result = welchTTest(dataset, { valueColumn: document.getElementById('research-ttest-value')?.value, groupColumn: document.getElementById('research-ttest-group')?.value, groupA: document.getElementById('research-ttest-a')?.value, groupB: document.getElementById('research-ttest-b')?.value });
      const target = document.getElementById('research-ttest-output'); if (target) target.innerHTML = researchAnalysisMarkup(result);
      store.saveResearchStudioRun({ datasetId: dataset.id, datasetName: dataset.name, datasetFingerprint: datasetFingerprint(dataset), method: result.method, summary: `${result.groupA} vs ${result.groupB} · p = ${result.pValue.toPrecision(4)}`, result });
      toast('Welch two-sample test completed.');
    } catch (error) { const target = document.getElementById('research-ttest-output'); if (target) target.innerHTML = `<p class="finance-error">${escapeHtml(error.message || 'Unable to run this test.')}</p>`; toast(error.message || 'Hypothesis test failed.', 'info'); }
    return;
  }
  if (action.startsWith('research-o-')) {
    const outputIds = {
      'research-o-run-diagnostics': 'research-o-diagnostics-output',
      'research-o-run-selection': 'research-o-selection-output',
      'research-o-run-forest': 'research-o-tree-output',
      'research-o-run-boost': 'research-o-tree-output',
      'research-o-run-smoothing': 'research-o-smooth-output',
      'research-o-run-anova': 'research-o-anova-output',
      'research-o-run-chi': 'research-o-chi-output'
    };
    const outputId = outputIds[action];
    if (!outputId) return;
    try {
      const dataset = activeResearchDataset(store.get());
      const selected = id => [...(document.getElementById(id)?.selectedOptions || [])].map(option => option.value);
      const value = id => document.getElementById(id)?.value;
      let result;
      if (action === 'research-o-run-diagnostics') result = runOLSWithDiagnostics(dataset, { target: value('research-o-diagnostic-target'), predictors: selected('research-o-diagnostic-predictors') });
      if (action === 'research-o-run-selection') { const candidates = selected('research-o-selection-candidates'); const maxPredictors = Math.min(Number(value('research-o-selection-max') || 5), candidates.length); result = forwardAICSelection(dataset, { target: value('research-o-selection-target'), candidates, maxPredictors }); }
      if (action === 'research-o-run-forest') result = runRandomForestRegression(dataset, { target: value('research-o-tree-target'), predictors: selected('research-o-tree-predictors'), trees: Number(value('research-o-forest-trees') || 40) });
      if (action === 'research-o-run-boost') result = runGradientBoostingRegression(dataset, { target: value('research-o-tree-target'), predictors: selected('research-o-tree-predictors'), estimators: Number(value('research-o-boost-stages') || 40) });
      if (action === 'research-o-run-smoothing') result = runExponentialSmoothing(dataset, { series: value('research-o-smooth-series'), method: value('research-o-smooth-method'), alpha: Number(value('research-o-smooth-alpha') || .3), beta: Number(value('research-o-smooth-beta') || .1) });
      if (action === 'research-o-run-anova') result = oneWayANOVA(dataset, { valueColumn: value('research-o-anova-value'), groupColumn: value('research-o-anova-group') });
      if (action === 'research-o-run-chi') result = chiSquareIndependence(dataset, { rowColumn: value('research-o-chi-row'), columnColumn: value('research-o-chi-column') });
      const output = document.getElementById(outputId);
      if (output) output.innerHTML = advancedAnalysisMarkup(result);
      let summary = result.method;
      if (result.test?.rmse != null) summary += ` · holdout RMSE ${result.test.rmse.toPrecision(5)}`;
      else if (result.holdout?.rmse != null) summary += ` · holdout RMSE ${result.holdout.rmse.toPrecision(5)}`;
      else if (result.pValue != null) summary += ` · p = ${result.pValue.toPrecision(4)}`;
      else if (result.selected) summary += ` · ${result.selected.length ? result.selected.join(', ') : 'intercept only'}`;
      store.saveResearchStudioRun({ datasetId: dataset.id, datasetName: dataset.name, datasetFingerprint: datasetFingerprint(dataset), method: result.method, summary, result });
      toast(`${result.method} completed.`);
    } catch (error) {
      const output = document.getElementById(outputId);
      if (output) output.innerHTML = `<p class="finance-error">${escapeHtml(error.message || 'The advanced analysis could not be completed.')}</p>`;
      toast(error.message || 'Advanced analysis failed.', 'info');
    }
    return;
  }
  if (action === 'research-studio-clear-history') { store.clearResearchStudioHistory(); renderCurrent(); toast('Research analysis history cleared.'); return; }
  if (action === 'research-studio-export-csv') {
    const dataset = activeResearchDataset(store.get());
    downloadFile(`quantcamp-cleaned-${(dataset.name || 'dataset').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`, datasetToCSV(dataset), 'text/csv');
    toast('Cleaned dataset CSV exported.'); return;
  }
  if (action === 'research-studio-export-report') {
    const dataset = activeResearchDataset(store.get());
    const history = store.get().researchStudioHistory || [];
    const analyses = history.filter(item => item.result && item.datasetId === dataset.id).slice(-25).map(item => ({ method: item.method, summary: item.summary, at: item.at, result: item.result }));
    const report = buildStageOReport(buildResearchReport(dataset, analyses), analyses);
    downloadFile('quantcamp-research-report.json', JSON.stringify(report, null, 2), 'application/json');
    toast('Reproducible research report exported.'); return;
  }
  if (action === 'math-render-equation') {
    const source = document.getElementById('math-equation-source')?.value || '';
    const preview = document.getElementById('math-equation-preview');
    const status = document.getElementById('math-equation-status');
    if (!preview) return;
    const validation = validateLatexSource(source);
    if (!validation.valid) {
      preview.textContent = validation.message;
      if (status) { status.textContent = 'Equation not rendered'; status.className = 'math-render-status is-fallback'; }
      return;
    }
    // Use textContent rather than HTML so learner-entered TeX cannot inject markup.
    preview.textContent = `\\[${validation.source}\\]`;
    if (status) { status.textContent = 'Rendering equation…'; status.className = 'math-render-status'; }
    const rendered = await renderMath(preview);
    if (status && rendered) status.textContent = 'Rendered';
    store.recordMathWorkspaceCalculation({ kind: 'equation', label: 'LaTeX equation', expression: validation.source.slice(0, 180), result: 'Equation preview updated' });
    const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    return;
  }
  if (action === 'math-compound-growth') {
    const target = document.getElementById('math-compound-result');
    if (!target) return;
    try {
      const inputs = {
        presentValue: Number(document.getElementById('compound-pv')?.value),
        annualRate: Number(document.getElementById('compound-rate')?.value) / 100,
        years: Number(document.getElementById('compound-years')?.value),
        compoundsPerYear: Number(document.getElementById('compound-frequency')?.value)
      };
      const value = compoundFutureValue(inputs);
      const formatted = formatMathNumber(value, 10);
      target.innerHTML = `<span>FUTURE VALUE</span><strong>${escapeHtml(formatted)}</strong><small>Interest earned: ${escapeHtml(formatMathNumber(value - inputs.presentValue, 8))} · Nominal annual rate compounded ${inputs.compoundsPerYear} time(s) per year.</small>`;
      store.recordMathWorkspaceCalculation({ kind: 'financial-model', label: 'Compound growth', expression: `PV=${inputs.presentValue}, j=${inputs.annualRate}, T=${inputs.years}, m=${inputs.compoundsPerYear}`, result: formatted });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) { target.innerHTML = `<span>CHECK INPUT</span><strong>Unable to calculate</strong><small>${escapeHtml(error.message || 'Invalid assumptions.')}</small>`; }
    return;
  }
  if (action === 'math-evaluate' || action === 'math-example') {
    const field = document.getElementById('math-expression');
    if (action === 'math-example' && field) field.value = actionButton.dataset.expression || '';
    const expression = field?.value || '';
    const result = document.getElementById('math-calculator-result');
    if (!result) return;
    try {
      const value = evaluateExpression(expression);
      const formatted = formatMathNumber(value, 10);
      result.innerHTML = `<span>RESULT</span><strong>${escapeHtml(formatted)}</strong><small>Evaluated using QuantCamp’s bounded mathematical expression parser.</small>`;
      store.recordMathWorkspaceCalculation({ kind: 'expression', label: 'Expression calculator', expression, result: formatted });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) {
      result.innerHTML = `<span>CHECK INPUT</span><strong>Unable to evaluate</strong><small>${escapeHtml(error.message || 'Invalid expression.')}</small>`;
    }
    return;
  }
  if (action === 'math-derive-numerically') {
    const target = document.getElementById('math-derivative-result');
    if (!target) return;
    const expression = document.getElementById('math-derivative-expression')?.value || '';
    const at = Number(document.getElementById('math-derivative-at')?.value);
    const step = Number(document.getElementById('math-derivative-step')?.value);
    try {
      const result = numericalDerivatives(expression, at, step);
      const first = formatMathNumber(result.firstDerivative, 9);
      const second = formatMathNumber(result.secondDerivative, 9);
      target.innerHTML = `<span>NUMERICAL DERIVATIVES AT x = ${escapeHtml(formatMathNumber(at))}</span><strong>f′(x) ≈ ${escapeHtml(first)}</strong><small>f(x) = ${escapeHtml(formatMathNumber(result.value))} · f″(x) ≈ ${escapeHtml(second)} · h = ${escapeHtml(formatMathNumber(step))}</small>`;
      store.recordMathWorkspaceCalculation({ kind: 'calculus', label: 'Numerical derivative', expression: `f(x) = ${expression}; x₀ = ${at}; h = ${step}`, result: `f′ ≈ ${first}, f″ ≈ ${second}` });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) { target.innerHTML = `<span>CHECK INPUT</span><strong>Unable to estimate</strong><small>${escapeHtml(error.message || 'Invalid function.')}</small>`; }
    return;
  }
  if (action === 'math-plot-function') {
    const expression = document.getElementById('math-plot-expression')?.value || '';
    const lower = Number(document.getElementById('math-plot-min')?.value);
    const upper = Number(document.getElementById('math-plot-max')?.value);
    const target = document.getElementById('math-function-plot');
    if (!target) return;
    try {
      const plot = sampleFunction(expression, { min: lower, max: upper, points: 121 });
      target.innerHTML = createPlotSvg(plot, { title: `Plot of y equals ${expression}` });
      store.recordMathWorkspaceCalculation({ kind: 'plot', label: 'Function plot', expression: `y = ${expression} · x ∈ [${lower}, ${upper}]`, result: `${plot.validPoints} plotted points` });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) { target.innerHTML = `<div class="math-tool-error">${escapeHtml(error.message || 'Unable to plot function.')}</div>`; }
    return;
  }
  if (action === 'math-plot-normal') {
    const mean = Number(document.getElementById('math-normal-mean')?.value);
    const standardDeviation = Number(document.getElementById('math-normal-sd')?.value);
    const target = document.getElementById('math-normal-plot');
    if (!target) return;
    try {
      const plot = sampleNormalDensity({ mean, standardDeviation, points: 121 });
      target.innerHTML = createPlotSvg(plot, { title: `Normal density with mean ${mean} and standard deviation ${standardDeviation}` });
      store.recordMathWorkspaceCalculation({ kind: 'distribution', label: 'Normal distribution', expression: `μ = ${mean}, σ = ${standardDeviation}`, result: `Peak density ${formatMathNumber(plot.yMax, 6)}` });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) { target.innerHTML = `<div class="math-tool-error">${escapeHtml(error.message || 'Unable to plot distribution.')}</div>`; }
    return;
  }
  if (action === 'math-black-scholes') {
    const target = document.getElementById('math-black-scholes-result');
    if (!target) return;
    try {
      const inputs = {
        spot: Number(document.getElementById('bs-spot')?.value),
        strike: Number(document.getElementById('bs-strike')?.value),
        rate: Number(document.getElementById('bs-rate')?.value) / 100,
        volatility: Number(document.getElementById('bs-volatility')?.value) / 100,
        time: Number(document.getElementById('bs-time')?.value),
        dividend: Number(document.getElementById('bs-dividend')?.value) / 100,
        option: document.getElementById('bs-option')?.value || 'call'
      };
      const result = blackScholesPrice(inputs);
      const formatted = formatMathNumber(result.price, 9);
      target.innerHTML = `<span>${result.option.toUpperCase()} VALUE</span><strong>${escapeHtml(formatted)}</strong><small>d₁ = ${escapeHtml(formatMathNumber(result.d1, 6))} · d₂ = ${escapeHtml(formatMathNumber(result.d2, 6))} · Delta = ${escapeHtml(formatMathNumber(result.delta, 6))} · Vega = ${escapeHtml(formatMathNumber(result.vega, 6))}</small>`;
      store.recordMathWorkspaceCalculation({ kind: 'financial-model', label: `Black–Scholes ${result.option}`, expression: `S=${inputs.spot}, K=${inputs.strike}, r=${inputs.rate}, σ=${inputs.volatility}, T=${inputs.time}, q=${inputs.dividend}`, result: formatted });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) { target.innerHTML = `<span>CHECK INPUT</span><strong>Unable to calculate</strong><small>${escapeHtml(error.message || 'Invalid model inputs.')}</small>`; }
    return;
  }
  if (action === 'math-matrix-analyze') {
    const target = document.getElementById('math-matrix-result');
    if (!target) return;
    try {
      const values = ['matrix-a', 'matrix-b', 'matrix-c', 'matrix-d'].map(id => document.getElementById(id)?.value);
      const result = analyzeMatrix2x2(values);
      const determinant = formatMathNumber(result.determinant, 9);
      const inverse = result.inverse
        ? `<div class="matrix-inverse-grid">${result.inverse.flat().map(value => `<span>${escapeHtml(formatMathNumber(value, 8))}</span>`).join('')}</div>`
        : '<small>This matrix is singular; an inverse does not exist.</small>';
      target.innerHTML = `<span>DETERMINANT</span><strong>${escapeHtml(determinant)}</strong><small>${result.singular ? 'Singular matrix' : 'Inverse matrix'}</small>${inverse}`;
      store.recordMathWorkspaceCalculation({ kind: 'matrix', label: '2 × 2 matrix analysis', expression: `[[${values[0]}, ${values[1]}], [${values[2]}, ${values[3]}]]`, result: `det(A) = ${determinant}` });
      const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup(store.get().mathWorkspaceHistory);
    } catch (error) { target.innerHTML = `<span>CHECK INPUT</span><strong>Unable to analyze</strong><small>${escapeHtml(error.message || 'Invalid matrix.')}</small>`; }
    return;
  }
  if (action === 'math-history-clear') {
    store.clearMathWorkspaceHistory();
    const history = document.getElementById('math-history-list'); if (history) history.innerHTML = mathHistoryMarkup([]);
    toast('Calculation history cleared.'); return;
  }
  if (action === 'project-open') { const detail=document.getElementById('project-detail'); if(detail) detail.innerHTML=projectDetail(actionButton.dataset.id,store.get()); return; }
  if (action === 'project-copy-code') { await copyText(projectStarterCode(actionButton.dataset.id)); return; }
  if (action === 'project-load-code') { const code=projectStarterCode(actionButton.dataset.id); if(code){localStorage.setItem('quantcamp.python.code',code);navigate('playground');} return; }
  if (action === 'dataset-download') { const dataset=getDataset(actionButton.dataset.id); if(dataset){downloadFile(dataset.filename,dataset.csv,'text/csv');toast(`${dataset.name} CSV downloaded.`);} return; }
  if (action === 'research-export') { const dataset=getDataset(actionButton.dataset.dataset); if(!dataset)return; const asset=actionButton.dataset.asset||'asset_a'; const rows=dataset.csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(',')); const prices=rows.map(row=>Number(row[dataset.columns.indexOf(asset)])); const metrics=calculateReturnRisk(prices); const report={dataset:dataset.name,asset,synthetic:true,annualization:'252 trading days',methodology:'Historical daily simple returns; arithmetic annualized return; sample volatility; historical 95% VaR and ES as positive loss magnitudes.',metrics}; downloadFile(`quantcamp-${asset}-risk-report.json`,JSON.stringify(report,null,2)); toast('Research analytics report exported.'); return; }
  if (action === 'project-save-submission') { const id=actionButton.dataset.id; const report=document.querySelector(`[data-project-report="${id}"]`)?.value||''; const artifact=document.querySelector(`[data-project-artifact="${id}"]`)?.value||''; if(!report.trim()){toast('Add a research summary before saving.','info');return;} store.saveProjectSubmission(id,{report:report.trim(),artifact:artifact.trim()}); const detail=document.getElementById('project-detail'); if(detail) detail.innerHTML=projectDetail(id,store.get()); toast('Project submission saved in this browser.'); return; }
  if (action === 'project-export-submission') { const id=actionButton.dataset.id; const submission=store.get().projectSubmissions?.[id]; if(!submission){toast('Save a submission before exporting.','info');return;} downloadFile(`quantcamp-${id}-submission.json`,JSON.stringify({projectId:id,...submission,milestones:store.get().projectProgress?.[id]||[]},null,2)); toast('Submission export prepared.'); return; }
  if (action === 'reference-copy') { await copyText(referenceItems[Number(actionButton.dataset.index)]?.formula || ''); return; }
  if (action === 'tutor-starter') { const starter = tutorStarters[Number(actionButton.dataset.index)]; const field = document.getElementById('tutor-input'); const mode = document.getElementById('tutor-mode'); if (starter && field) { field.value = starter[1]; if (mode) mode.value = starter[2] || 'explain'; field.focus(); } return; }
  if (action === 'tutor-clear') { store.clearTutorMessages(); renderCurrent(); toast('Tutor conversation cleared.'); return; }
  if (action === 'practice-random') { nextPractice(); return; }
  if (action === 'practice-select') { renderPracticeQuestion(actionButton.dataset.id); return; }
  if (action === 'practice-submit') { submitPractice(actionButton.dataset.id); return; }
  if (action === 'practice-hint') { practiceHint(actionButton.dataset.id); return; }
  if (action === 'practice-review') { if (!nextReviewPractice()) toast('Your mistake review queue is clear.', 'info'); return; }
  if (action === 'start-adaptive-practice') { startAdaptivePractice(); return; }
  if (action === 'resume-adaptive-practice') { renderCurrentAdaptiveQuestion(); return; }
  if (action === 'adaptive-practice-submit') { submitAdaptivePractice(actionButton.dataset.id); return; }
  if (action === 'adaptive-practice-next') { renderCurrentAdaptiveQuestion(); return; }
  if (action === 'toggle-hearts') { const enabled = !store.get().gamification.heartsEnabled; store.setHeartsEnabled(enabled); renderCurrent(); toast(enabled ? 'Hearts enabled for graded practice.' : 'Practice without lives enabled.'); return; }
  if (action === 'toggle-menu') {
    document.getElementById('sidebar')?.classList.toggle('open');
    return;
  }
  if (action === 'toggle-theme') {
    const next = store.get().profile.theme === 'dark' ? 'light' : 'dark';
    store.updateProfile({ theme: next }); renderCurrent(); return;
  }
  if (action === 'set-theme') {
    store.updateProfile({ theme: actionButton.dataset.theme }); renderCurrent(); return;
  }
  if (action === 'phase-notice') {
    toast(`${actionButton.dataset.feature || 'This module'} is planned for a later QuantCamp phase.`, 'info'); return;
  }
  if (action === 'skip-onboarding') {
    store.updateProfile({ onboardingComplete: true }); renderCurrent(); toast('Welcome to QuantCamp.'); return;
  }
  if (action === 'complete-lesson') {
    const courseId = actionButton.dataset.course;
    const lessonId = actionButton.dataset.lesson;
    const course = getCourse(courseId);
    const index = course?.lessons.findIndex(lesson => lesson.id === lessonId) ?? -1;
    const result = store.completeLesson(courseId, lessonId, { level: course?.level, minutes: course?.lessons[index]?.minutes });
    if (result.blocked) { toast('Complete the previous lesson before unlocking this one.', 'info'); navigate(`/course/${courseId}`); return; }
    toast('Lesson marked complete. Progress saved.');
    const next = course?.lessons[index + 1];
    if (next) navigate(`/lesson/${courseId}/${next.id}`);
    else navigate(`/course/${courseId}`);
    return;
  }
  if (action === 'start-review') {
    const { course, lesson } = actionButton.dataset;
    if (!store.startReview(course, lesson)) { toast('This lesson is not available for review yet.', 'info'); return; }
    navigate(`/lesson/${course}/${lesson}`);
    return;
  }
  if (action === 'edit-study-plan') {
    const settings = document.getElementById('study-plan-settings');
    if (settings) { settings.open = true; settings.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return;
  }
  if (action === 'refresh-study-plan') {
    const current = store.get().studyPlan;
    if (!current) { toast('Create a study plan first.', 'info'); return; }
    const refreshed = generateStudyPlan(store.get(), {
      courseId: current.courseId, targetDate: current.targetDate,
      weeklyHours: current.weeklyHours, sessionMinutes: current.sessionMinutes,
      studyDays: current.studyDays
    });
    if (!refreshed.valid) { toast(refreshed.errors[0] || 'Update your plan settings before refreshing.', 'info'); return; }
    store.saveStudyPlan(refreshed.plan); renderCurrent();
    toast(`Plan refreshed with ${refreshed.plan.tasks.length} current sessions.`); return;
  }
  if (action === 'pause-study-plan' || action === 'resume-study-plan') {
    const nextStatus = action === 'pause-study-plan' ? 'paused' : 'active';
    store.setStudyPlanStatus(nextStatus); renderCurrent();
    toast(nextStatus === 'paused' ? 'Study plan paused.' : 'Study plan resumed.'); return;
  }
  if (action === 'complete-review') {
    const result = store.completeReview(actionButton.dataset.course, actionButton.dataset.lesson);
    if (!result.success) { toast(result.reason || 'Complete a linked assessment before finishing the review.', 'info'); return; }
    toast(result.passed ? `Review passed (${result.performance}%). Next review in ${result.interval} day${result.interval === 1 ? '' : 's'}.` : `Review score ${result.performance}%. Another review is scheduled tomorrow.`, result.passed ? 'success' : 'info');
    renderCurrent();
    return;
  }
  if (action === 'bookmark-course') {
    store.toggleBookmark(actionButton.dataset.course);
    renderCurrent();
    toast(store.get().bookmarks.includes(actionButton.dataset.course) ? 'Course bookmarked.' : 'Bookmark removed.');
    return;
  }
  if (action === 'lesson-check') { checkLessonKnowledge(actionButton.dataset.course, actionButton.dataset.lesson, Number(actionButton.dataset.checkIndex || 0)); return; }
  if (action === 'submit-interactive-exercise') {
    const { course: courseId, lesson: lessonId, exercise: exerciseId } = actionButton.dataset;
    const exercise = (interactiveExercises[lessonId] || []).find(item => item.id === exerciseId);
    const card = actionButton.closest('[data-exercise-card]');
    const feedback = document.getElementById(`exercise-feedback-${exerciseId}`);
    if (!exercise || !card || !feedback) return;
    const result = validateInteractiveExercise(exercise, card);
    if (!result.valid) { feedback.className = 'assessment-feedback is-wrong'; feedback.textContent = result.message; return; }
    store.recordInteractiveExerciseAttempt({ courseId, lessonId, exerciseId, correct: result.correct, at: new Date().toISOString() });
    feedback.className = `assessment-feedback ${result.correct ? 'is-correct' : 'is-wrong'}`;
    feedback.innerHTML = `<strong>${result.correct ? 'Correct.' : 'Not quite.'}</strong> ${escapeHtml(result.explanation || '')} ${escapeHtml(result.detail || '')}${result.correct ? '<p>+6 XP · Your progress is saved.</p>' : ''}`;
    if (result.correct) actionButton.disabled = true;
    return;
  }
  if (action === 'lesson-code-hint') { showLessonCodeHint(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'lesson-code-reset') { resetLessonCode(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'lesson-code-solution') { showLessonCodeSolution(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'run-lesson-code') { await runLessonChallenge(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'copy-code') { await copyText(actionButton.dataset.code || ''); return; }
  if (action === 'clear-course-filters') {
    ['course-search','path-filter','level-filter','status-filter'].forEach(id => {
      const el = document.getElementById(id); if (el) el.value = id === 'course-search' ? '' : 'all';
    });
    applyCourseFilters(); return;
  }
  if (action === 'export-data') {
    downloadFile('quantcamp-learning-data.json', store.exportData());
    toast('Learning data export prepared.'); return;
  }
  if (action === 'confirm-reset') { showResetModal(); return; }
  if (action === 'close-modal') { document.getElementById('modal-root').innerHTML = ''; return; }
  if (action === 'reset-progress') {
    store.resetProgress(); document.getElementById('modal-root').innerHTML = '';
    renderCurrent(); toast('Learning progress reset.'); return;
  }
  if (action === 'noop') return;
});

document.addEventListener('click', event => {
  if(event.target.id==='exam-start') startExam();
  if(event.target.id==='exam-submit') submitExamAnswer();
  if(event.target.id==='exam-code-submit') submitExamCoding();
  if(event.target.id==='exam-next'){examIndex++;renderExamQuestion();}
  if(event.target.id==='exam-restart') startExam();
});

document.addEventListener('change', async event => {
  if (event.target.id === 'research-studio-file') {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      const dataset = await parseResearchFile(file);
      if (!store.setResearchStudioDataset(dataset)) throw new Error('The imported dataset could not be saved. Reduce its size and try again.');
      renderCurrent(); toast(`Imported ${dataset.name}: ${dataset.rows.length} rows × ${dataset.columns.length} columns.`);
    } catch (error) { toast(error.message || 'Dataset import failed.', 'info'); event.target.value = ''; }
    return;
  }
  if (event.target.id === 'research-studio-sample') {
    const id = event.target.value;
    if (id === '__uploaded__') return;
    const sample = getDataset(id);
    if (!sample) return;
    const parsed = parseCSV(sample.csv);
    const dataset = { id: sample.id, name: sample.name, fileName: sample.filename, source: 'QuantCamp synthetic sample', columns: parsed.columns, rows: parsed.rows, originalRows: parsed.rows.map(row => [...row]), cleaningLog: [] };
    store.setResearchStudioDataset(dataset); renderCurrent(); return;
  }
  if (event.target.id === 'tutor-source-course') {
    const state = store.get();
    const lessons = getCoachLessonOptions(state, event.target.value);
    const lessonId = lessons[0]?.id || '';
    store.setTutorContextSelection({ courseId: event.target.value, lessonId });
    renderCurrent();
    return;
  }
  if (event.target.id === 'tutor-source-lesson') {
    const selection = resolveCoachSelection(store.get(), { courseId: document.getElementById('tutor-source-course')?.value, lessonId: event.target.value });
    store.setTutorContextSelection(selection);
    renderCurrent();
    return;
  }
  if (event.target.id === 'publication-citation-style') {
    const projectId = parseRoute().params[0];
    const result = store.setResearchProjectCitationStyle(projectId, event.target.value);
    if (!result.success) toast(result.reason, 'info'); else { renderCurrent(); toast('Citation style updated.'); }
    return;
  }
  if (event.target.id === 'publication-document-template') {
    const projectId = parseRoute().params[0];
    const result = store.setResearchProjectDocumentTemplate(projectId, event.target.value);
    if (!result.success) toast(result.reason, 'info'); else { renderCurrent(); toast('Document template updated.'); }
    return;
  }
  if (event.target.id === 'thesis-citation-style') {
    const projectId = parseRoute().params[0];
    const result = store.setResearchProjectCitationStyle(projectId, event.target.value);
    if (!result.success) toast(result.reason, 'info');
    return;
  }
  if (event.target.id === 'checkpoint-pass-score') {
    const courseId = event.target.dataset.course;
    const value = Number(event.target.value);
    if (!store.setCheckpointPassingScore(courseId, value)) {
      event.target.value = store.getCheckpointPassingScore(courseId);
      toast('Enter a whole-number passing score from 50 to 100.', 'info');
      return;
    }
    renderCurrent();
    toast(`Checkpoint passing score set to ${value}%.`);
    return;
  }
  if (event.target.id === 'qc-path-select') { store.updateProfile({ learningPath: event.target.value }); renderCurrent(); return; }
  if (event.target.id === 'qc-daily-goal') { store.setDailyGoal(event.target.value); renderCurrent(); toast(`Daily goal updated to ${event.target.value} XP.`); return; }
  if(event.target.matches('[data-project-step]')) store.setProjectStep(event.target.dataset.project,Number(event.target.dataset.projectStep),event.target.checked);
  if(event.target.id==='research-dataset'){const target=document.getElementById('dataset-explorer');if(target)target.innerHTML=datasetExplorerMarkup(event.target.value);}
  if(event.target.id==='research-asset'){const dataset=getDataset('market-prices');const rows=dataset.csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(','));const prices=rows.map(row=>Number(row[dataset.columns.indexOf(event.target.value)]));const target=document.getElementById('return-risk-results');if(target)target.innerHTML=returnRiskMarkup(prices,event.target.value);const exportButton=document.querySelector('[data-action="research-export"]');if(exportButton)exportButton.dataset.asset=event.target.value;}
  if (event.target.id === 'research-ttest-group') {
    const dataset = activeResearchDataset(store.get());
    const index = dataset.columns.indexOf(event.target.value);
    const values = [...new Set(dataset.rows.map(row => String(row[index] ?? '')).filter(value => value !== ''))].slice(0, 20);
    const groupA = document.getElementById('research-ttest-a'), groupB = document.getElementById('research-ttest-b');
    if (groupA) groupA.innerHTML = values.map((value, i) => `<option value="${escapeHtml(value)}" ${i === 0 ? 'selected' : ''}>${escapeHtml(value)}</option>`).join('');
    if (groupB) groupB.innerHTML = values.map((value, i) => `<option value="${escapeHtml(value)}" ${i === 1 ? 'selected' : ''}>${escapeHtml(value)}</option>`).join('');
  }
  if(event.target.id==='reference-search'){const q=event.target.value.toLowerCase();document.querySelectorAll('.reference-item').forEach(el=>el.classList.toggle('hidden',!el.dataset.search.includes(q)));}
});

document.addEventListener('input', (event) => {
  if (['course-search','path-filter','level-filter','status-filter'].includes(event.target.id)) applyCourseFilters();
  if (event.target.id === 'bond-yield') {
    const y = Number(event.target.value) / 100;
    const coupon = 50, face = 1000, n = 3;
    const price = Array.from({length:n}, (_,i) => coupon / Math.pow(1+y,i+1)).reduce((a,b)=>a+b,0) + face / Math.pow(1+y,n);
    const label = document.getElementById('bond-yield-label'); if (label) label.textContent = `${(y*100).toFixed(2)}%`;
    const output = document.getElementById('bond-price'); if (output) output.textContent = price.toLocaleString('en-US',{style:'currency',currency:'USD'});
    const direction = document.getElementById('bond-direction'); if (direction) direction.textContent = Math.abs(price-face)<0.01 ? 'At par: coupon rate equals yield' : price>face ? 'Premium: coupon rate exceeds market yield' : 'Discount: coupon rate is below market yield';
  }
  if (event.target.id === 'reference-search') { const q=event.target.value.toLowerCase(); document.querySelectorAll('.reference-item').forEach(el=>el.classList.toggle('hidden',!el.dataset.search.includes(q))); }
  if (event.target.id === 'weekly-hours') {
    const label = document.getElementById('hours-value'); if (label) label.textContent = `${event.target.value} hours`;
  }
  if (event.target.id === 'onboarding-hours') {
    const label = document.getElementById('onboarding-hours-value'); if (label) label.textContent = `${event.target.value} hours`;
  }
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'publication-manual-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    const volumeIssue = String(form.get('volumeIssue') || '').trim().match(/^([^()]+)?(?:\(([^)]+)\))?$/);
    const referenceInput = {
      title: form.get('title'), authors: form.get('authors'), year: form.get('year'), type: form.get('type'),
      journal: form.get('journal'), volume: volumeIssue?.[1]?.trim() || '', issue: volumeIssue?.[2] || '',
      pages: form.get('pages'), doi: form.get('doi'), url: form.get('url'), source: 'Manually entered'
    };
    const result = store.addResearchProjectReference(event.target.dataset.projectId, referenceInput);
    if (!result.success) { toast(result.reason, 'info'); return; }
    renderCurrent(); toast('Manual reference added. Verify its details before citing.'); return;
  }
  if (event.target.id === 'study-plan-form') {
    event.preventDefault();
    const result = studyPlanFormToPlan(event.target, store.get());
    if (!result.valid) { toast(result.errors[0] || 'Check your study plan settings.', 'info'); return; }
    store.saveStudyPlan(result.plan);
    renderCurrent();
    toast(`Study plan created with ${result.plan.tasks.length} scheduled sessions.`);
    return;
  }
  if (event.target.id === 'tutor-form') { submitTutor(event); return; }
  if (event.target.id === 'skills-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    const skillRatings = {};
    for (const [key, value] of form.entries()) if (value !== '') skillRatings[key] = Number(value);
    store.updateProfile({ skillRatings });
    renderCurrent(); toast('Skills assessment saved. Roadmap updated.'); return;
  }
  if (event.target.id === 'profile-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    store.updateProfile({ name: String(form.get('name') || 'Learner').trim() || 'Learner', level: form.get('level'), careerGoal: form.get('careerGoal'), weeklyHours: Number(form.get('weeklyHours')) });
    renderCurrent(); toast('Profile preferences saved.');
  }
  if (event.target.id === 'onboarding-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    store.updateProfile({ name: String(form.get('name') || 'Learner').trim() || 'Learner', level: form.get('level'), careerGoal: form.get('careerGoal'), weeklyHours: Number(form.get('weeklyHours')), onboardingComplete: true });
    renderCurrent(); toast('Your learning workspace is ready.');
  }
});

document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {
    const search = document.getElementById('course-search');
    if (search) { event.preventDefault(); search.focus(); }
  }
  if (event.key === 'Escape') {
    document.getElementById('sidebar')?.classList.remove('open');
    const modal = document.querySelector('.modal-backdrop'); if (modal) document.getElementById('modal-root').innerHTML = '';
  }
});

initRouter(renderCurrent);
