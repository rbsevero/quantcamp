import { getCareerRoles, resolveCareerRole, buildCareerCompetencyProfile, buildCareerPortfolio, getCareerInterviewQuestions } from './career-development.js';
import { normalizeCareerAcademyData } from './career-academy-state.js';

export const APPLICATION_STATUSES = [
  { id: 'saved', label: 'Saved' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'applied', label: 'Applied' },
  { id: 'screening', label: 'Screening' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'withdrawn', label: 'Withdrawn' }
];

export const DEFAULT_RESUME = {
  headline: '', summary: '', email: '', location: '', website: '', github: '', linkedin: '',
  education: '', experience: '', certifications: '', technicalSkills: ''
};

const MAX_TEXT = 4000;
const ROLE_DOMAIN_MAP = Object.fromEntries(getCareerRoles().map(role => [role.id, role.domains]));

export function normalizeProfessionalDevelopment(saved = {}) {
  const resumeInput = saved?.resume && typeof saved.resume === 'object' && !Array.isArray(saved.resume) ? saved.resume : {};
  const resume = Object.fromEntries(Object.entries(DEFAULT_RESUME).map(([key, fallback]) => [key, String(resumeInput[key] ?? fallback).slice(0, key === 'summary' ? 1800 : key === 'experience' || key === 'education' ? 2400 : 1000)]));
  const applications = Array.isArray(saved?.applications) ? saved.applications.filter(isValidApplication).slice(-100).map(item => ({
    id: item.id, company: item.company.slice(0, 120), role: item.role.slice(0, 120), location: String(item.location || '').slice(0, 100),
    url: normalizeWebUrl(item.url), status: item.status, appliedAt: validDateKey(item.appliedAt) ? item.appliedAt : '',
    nextStep: String(item.nextStep || '').slice(0, 240), deadline: validDateKey(item.deadline) ? item.deadline : '',
    notes: String(item.notes || '').slice(0, 1200), createdAt: item.createdAt || null, updatedAt: item.updatedAt || null
  })) : [];
  const portfolioLinks = Array.isArray(saved?.portfolioLinks) ? saved.portfolioLinks.filter(item => item && typeof item === 'object' && /^((guided|research|course):[a-z0-9-]{1,100})$/.test(String(item.itemId || ''))).slice(-40).map(item => ({
    itemId: item.itemId, repositoryUrl: normalizeRepositoryUrl(item.repositoryUrl), demoUrl: normalizeWebUrl(item.demoUrl), description: String(item.description || '').slice(0, 500), updatedAt: item.updatedAt || null
  })) : [];
  const timedAssessmentHistory = Array.isArray(saved?.timedAssessmentHistory) ? saved.timedAssessmentHistory.filter(isValidTimedAttempt).slice(-30) : [];
  const caseStudyAttempts = Array.isArray(saved?.caseStudyAttempts) ? saved.caseStudyAttempts.filter(item => item && typeof item.caseId === 'string' && typeof item.score === 'number' && Number.isFinite(item.score)).slice(-40).map(item => ({
    caseId: item.caseId, score: Math.max(0, Math.min(100, item.score)), answers: Array.isArray(item.answers) ? item.answers.slice(0, 10).map(answer => ({ taskId: String(answer.taskId || '').slice(0, 80), value: String(answer.value ?? '').slice(0, 1000), correct: Boolean(answer.correct) })) : [], completedAt: typeof item.completedAt === 'string' ? item.completedAt : null
  })) : [];
  const active = isValidActiveAssessment(saved?.activeTimedAssessment) ? sanitizeActiveAssessment(saved.activeTimedAssessment) : null;
  return { resume, applications, portfolioLinks, timedAssessmentHistory, caseStudyAttempts, activeTimedAssessment: active, stageU: normalizeCareerAcademyData(saved?.stageU) };
}

function validDateKey(value) { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const parsed = new Date(`${value}T00:00:00Z`); return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value; }
export function normalizeWebUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try { const url = new URL(raw); return url.protocol === 'https:' ? url.href.slice(0, 500) : ''; } catch { return ''; }
}
export function normalizeRepositoryUrl(value) {
  const normalized = normalizeWebUrl(value);
  if (!normalized) return '';
  try { const host = new URL(normalized).hostname.toLowerCase().replace(/^www\./, ''); return ['github.com', 'gitlab.com', 'bitbucket.org'].includes(host) ? normalized : ''; } catch { return ''; }
}

export function isValidApplication(item) {
  return Boolean(item && typeof item === 'object' && !Array.isArray(item)
    && /^[a-z0-9-]{8,80}$/i.test(String(item.id || ''))
    && typeof item.company === 'string' && item.company.trim().length > 0 && item.company.length <= 120
    && typeof item.role === 'string' && item.role.trim().length > 0 && item.role.length <= 120
    && APPLICATION_STATUSES.some(status => status.id === item.status));
}

export function isValidTimedAttempt(item) {
  return Boolean(item && typeof item === 'object' && typeof item.id === 'string'
    && typeof item.roleId === 'string' && ROLE_DOMAIN_MAP[item.roleId]
    && Number.isFinite(Number(item.score)) && Number(item.score) >= 0 && Number(item.score) <= 100
    && Number.isInteger(Number(item.total)) && Number(item.total) > 0
    && Array.isArray(item.responses) && typeof item.completedAt === 'string');
}

function isValidActiveAssessment(session) {
  if (!(session && typeof session === 'object' && typeof session.id === 'string' && ROLE_DOMAIN_MAP[session.roleId]
    && session.status === 'active' && Array.isArray(session.questions) && session.questions.length >= 1 && session.questions.length <= 12
    && Number.isInteger(Number(session.currentIndex)) && Number(session.currentIndex) >= 0 && Number(session.currentIndex) < session.questions.length
    && typeof session.deadlineAt === 'string' && Number.isFinite(Date.parse(session.deadlineAt))
    && Array.isArray(session.responses))) return false;
  const allowed = new Set(getTechnicalQuestionBank(session.roleId).map(question => question.id));
  return session.questions.every(question => question && typeof question.id === 'string' && allowed.has(question.id));
}
function sanitizeActiveAssessment(session) {
  const allowed = new Map(getTechnicalQuestionBank(session.roleId).map(question => [question.id, question]));
  const questions = session.questions.map(question => ({ ...allowed.get(question.id), sequence: Number(question.sequence) || 1 }));
  const validQuestionIds = new Set(questions.map(question => question.id));
  return { ...session, id: session.id.slice(0, 100), currentIndex: Math.max(0, Math.min(questions.length - 1, Number(session.currentIndex) || 0)), questions, responses: session.responses.filter(response => response && validQuestionIds.has(response.questionId)).slice(0, 12).map(response => ({ questionId: response.questionId, answer: String(response.answer ?? '').slice(0, 12000), score: Math.max(0, Math.min(1, Number(response.score) || 0)), feedback: String(response.feedback || '').slice(0, 1000), answeredAt: typeof response.answeredAt === 'string' ? response.answeredAt : null })) };
}

const TECHNICAL_QUESTIONS = [
  { id: 'probability-standard-score', type: 'mcq', topic: 'Probability', domains: ['probability', 'mathematics'], roleIds: ['quantitative-analyst','quantitative-researcher','quantitative-developer','quantitative-risk-analyst','quantitative-trader','financial-data-scientist'], difficulty: 'Foundation', prompt: 'A normally distributed return has mean 8% and standard deviation 4%. What is the z-score of a 14% observation?', choices: ['0.75', '1.00', '1.50', '2.00'], correctIndex: 2, explanation: 'z = (14% − 8%) / 4% = 1.5 standard deviations above the mean.', points: 1 },
  { id: 'portfolio-volatility', type: 'numeric', topic: 'Portfolio risk', domains: ['risk', 'quantFinance', 'probability'], roleIds: ['quantitative-analyst','quantitative-researcher','quantitative-developer','quantitative-risk-analyst','quantitative-trader'], difficulty: 'Intermediate', prompt: 'A two-asset portfolio has weights 60% and 40%, volatilities 20% and 15%, and correlation 0.25. Enter the portfolio volatility as a percentage (for example, enter 14.7 for 14.7%).', expected: 14.6969384567, tolerance: 0.12, explanation: 'Use σp² = w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂, then take the square root.', points: 2 },
  { id: 'bond-price', type: 'numeric', topic: 'Fixed income', domains: ['markets', 'quantFinance'], roleIds: ['quantitative-analyst','quantitative-researcher','quantitative-developer','quantitative-risk-analyst','quantitative-trader'], difficulty: 'Intermediate', prompt: 'A bond pays an annual coupon of $60, has face value $1,000, matures in three years, and yields 5% annually. Enter its price in dollars.', expected: 1027.232, tolerance: 0.15, explanation: 'Discount the three $60 coupons and the $1,000 principal at 5%: Σ C/(1+y)^t + F/(1+y)^n.', points: 2 },
  { id: 'risk-var', type: 'numeric', topic: 'Risk management', domains: ['risk', 'probability'], roleIds: ['quantitative-analyst','quantitative-risk-analyst','quantitative-trader'], difficulty: 'Intermediate', prompt: 'A $10,000,000 portfolio has daily volatility of 1.2%. Using a one-tailed normal z-value of 2.326, estimate one-day 99% parametric VaR in dollars.', expected: 279120, tolerance: 2, explanation: 'VaR = portfolio value × daily volatility × z = 10,000,000 × 0.012 × 2.326.', points: 2 },
  { id: 'regression-coefficient', type: 'mcq', topic: 'Econometrics', domains: ['research', 'mathematics'], roleIds: ['quantitative-analyst','quantitative-researcher','financial-data-scientist'], difficulty: 'Intermediate', prompt: 'In a regression of monthly return (percentage points) on a predictor measured in percentage points, a slope estimate is 0.4. What is the most defensible interpretation?', choices: ['A one-point increase in the predictor is associated with 0.4 percentage-point higher monthly return, holding modeled covariates fixed.', 'The predictor causes monthly return to rise by 40% in every month.', 'The model explains 40% of return variation.', 'The return is 0.4 percentage points in every observation.'], correctIndex: 0, explanation: 'A coefficient describes a conditional association per unit, given the model specification. It does not establish causation or R-squared.', points: 1 },
  { id: 'lookahead-bias', type: 'mcq', topic: 'Backtesting', domains: ['research', 'programming', 'markets'], roleIds: ['quantitative-researcher','quantitative-trader','financial-data-scientist'], difficulty: 'Intermediate', prompt: 'Which practice most directly reduces look-ahead bias in a trading backtest?', choices: ['Randomly shuffle all dates before splitting.', 'Use each signal only after its information would have been available, with chronological evaluation.', 'Normalize features using the full dataset before splitting.', 'Select the best parameters using the final test period.'], correctIndex: 1, explanation: 'Signal timestamps and feature availability must precede the return they are intended to predict; test data must remain untouched during model selection.', points: 1 },
  { id: 'python-returns', type: 'coding', topic: 'Python & data', domains: ['programming', 'quantFinance'], roleIds: ['quantitative-analyst','quantitative-researcher','quantitative-developer','financial-data-scientist'], difficulty: 'Intermediate', prompt: 'Using NumPy, calculate simple period returns from the supplied price array and store them in a variable named `returns`. Do not use logarithmic returns.', starterCode: 'import numpy as np\nprices = np.array([100.0, 102.0, 101.0, 105.0])\n\n# TODO: calculate simple returns\nreturns = None', testCode: 'expected = np.array([0.02, 101.0/102.0-1.0, 105.0/101.0-1.0])\nassert returns is not None, "Create a variable named returns"\nassert np.asarray(returns).shape == (3,), "There must be three period returns"\nassert np.allclose(np.asarray(returns, dtype=float), expected, atol=1e-8), "Returns do not match the simple-return formula"', explanation: 'Simple return is P_t / P_(t-1) − 1. Check array alignment so each return uses adjacent prices.', points: 3 },
  { id: 'python-sample-volatility', type: 'coding', topic: 'Python & statistics', domains: ['programming', 'probability', 'risk'], roleIds: ['quantitative-developer','quantitative-risk-analyst','quantitative-trader','financial-data-scientist'], difficulty: 'Intermediate', prompt: 'Use NumPy to calculate the sample standard deviation of the supplied returns and store it in `sample_volatility`. Use ddof=1.', starterCode: 'import numpy as np\nreturns = np.array([0.01, -0.02, 0.015, 0.005, -0.01])\n\n# TODO: calculate sample standard deviation\nsample_volatility = None', testCode: 'expected = np.std(np.array([0.01, -0.02, 0.015, 0.005, -0.01]), ddof=1)\nassert sample_volatility is not None, "Create sample_volatility"\nassert np.isclose(float(sample_volatility), expected, atol=1e-10), "Use sample standard deviation with ddof=1"', explanation: 'NumPy uses ddof=0 by default. For sample standard deviation, set ddof=1.', points: 3 },
  { id: 'market-microstructure', type: 'mcq', topic: 'Markets', domains: ['markets', 'quantFinance'], roleIds: ['quantitative-analyst','quantitative-developer','quantitative-trader'], difficulty: 'Advanced', prompt: 'Why can a market order have a larger execution cost than the displayed bid–ask spread alone suggests?', choices: ['The order may walk the book and incur market impact or slippage beyond the top quote.', 'A market order always executes at the midpoint.', 'The displayed spread already includes every future price movement.', 'Market impact is impossible for liquid instruments.'], correctIndex: 0, explanation: 'Displayed top-of-book prices do not guarantee execution for larger orders. Depth, slippage, and market impact matter.', points: 1 },
  { id: 'model-overfit', type: 'mcq', topic: 'Model validation', domains: ['research', 'programming', 'probability'], roleIds: ['quantitative-analyst','quantitative-researcher','financial-data-scientist'], difficulty: 'Advanced', prompt: 'A model has excellent training performance but materially weaker chronological holdout performance. What is the best first conclusion?', choices: ['The model is guaranteed to be profitable.', 'The model may be overfit or unstable; investigate leakage, regime changes, and specification before claiming generalization.', 'The training score should replace the holdout score.', 'The holdout should be repeatedly reused for parameter tuning.'], correctIndex: 1, explanation: 'Out-of-sample deterioration is evidence that the fitted relationship may not generalize; investigate rather than optimize repeatedly on the holdout.', points: 1 },
  { id: 'python-risk-metric', type: 'coding', topic: 'Python & risk', domains: ['programming', 'risk'], roleIds: ['quantitative-risk-analyst','financial-data-scientist'], difficulty: 'Advanced', prompt: 'Given the daily returns below, calculate the 95% historical VaR as a positive loss magnitude and store it in `var_95`. Use the empirical 5th percentile.', starterCode: 'import numpy as np\nreturns = np.array([0.012, -0.018, 0.006, -0.025, 0.004, -0.009, 0.015, -0.003])\n\n# TODO: calculate positive loss VaR\nvar_95 = None', testCode: 'expected = -np.quantile(returns, 0.05)\nassert var_95 is not None, "Create var_95"\nassert np.isclose(float(var_95), expected, atol=1e-10), "Use the negative empirical 5th percentile as a positive loss magnitude"', explanation: 'For return data, the 95% historical VaR as a positive loss magnitude is the negative empirical 5th percentile.', points: 3 }
];

function seededShuffle(items, seed = 42) {
  const out = [...items]; let value = Math.abs(Math.floor(Number(seed) || 42)) % 2147483647 || 1;
  for (let i = out.length - 1; i > 0; i--) { value = (value * 48271) % 2147483647; const j = value % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export function getTechnicalQuestionBank(roleId = 'quantitative-analyst') {
  const domains = new Set(ROLE_DOMAIN_MAP[roleId] || ROLE_DOMAIN_MAP['quantitative-analyst']);
  return TECHNICAL_QUESTIONS.filter(question => Array.isArray(question.roleIds) ? question.roleIds.includes(roleId) : question.domains.some(domain => domains.has(domain))).map(question => ({ ...question, choices: question.choices ? [...question.choices] : undefined }));
}

export function buildTimedAssessment(roleId = 'quantitative-analyst', { count = 6, durationMinutes = 20, seed = Date.now(), now = Date.now() } = {}) {
  if (!ROLE_DOMAIN_MAP[roleId]) return { valid: false, reason: 'Choose a valid career pathway.' };
  const requestedCount = Math.round(Number(count)); const duration = Math.round(Number(durationMinutes));
  if (!Number.isInteger(requestedCount) || requestedCount < 4 || requestedCount > 10) return { valid: false, reason: 'Choose between 4 and 10 questions.' };
  if (!Number.isInteger(duration) || duration < 5 || duration > 60) return { valid: false, reason: 'Choose a time limit between 5 and 60 minutes.' };
  const pool = getTechnicalQuestionBank(roleId);
  const coding = pool.filter(item => item.type === 'coding');
  const numeric = pool.filter(item => item.type === 'numeric');
  const selected = [];
  if (requestedCount >= 5 && coding.length) selected.push(seededShuffle(coding, Number(seed) + 17)[0]);
  if (numeric.length && selected.length < requestedCount) selected.push(seededShuffle(numeric, Number(seed) + 31)[0]);
  const remaining = pool.filter(item => !selected.some(selectedItem => selectedItem.id === item.id));
  selected.push(...seededShuffle(remaining, seed).slice(0, requestedCount - selected.length));
  const questions = seededShuffle(selected, Number(seed) + 71).map((question, index) => ({ ...question, sequence: index + 1 }));
  const startedAt = new Date(now).toISOString();
  return { valid: true, session: {
    id: `assessment-${Number(now).toString(36)}-${Math.abs(Number(seed) || 42).toString(36)}`,
    roleId, status: 'active', count: questions.length, durationMinutes: duration,
    startedAt, deadlineAt: new Date(Number(now) + duration * 60_000).toISOString(),
    currentIndex: 0, questions, responses: []
  } };
}

export function getAssessmentRemainingSeconds(session, now = Date.now()) {
  if (!session?.deadlineAt) return 0;
  return Math.max(0, Math.ceil((Date.parse(session.deadlineAt) - Number(now)) / 1000));
}

export function gradeTechnicalAnswer(question, answer) {
  if (!question || !['mcq', 'numeric', 'coding'].includes(question.type)) return { valid: false, reason: 'This assessment question is not supported.' };
  if (question.type === 'mcq') {
    const selected = Number(answer);
    if (!Number.isInteger(selected) || selected < 0 || selected >= question.choices.length) return { valid: false, reason: 'Select one answer before submitting.' };
    const correct = selected === question.correctIndex;
    return { valid: true, correct, score: correct ? 1 : 0, feedback: correct ? 'Correct. ' + question.explanation : 'Not quite. ' + question.explanation };
  }
  if (question.type === 'numeric') {
    const value = Number(answer);
    if (String(answer ?? '').trim() === '' || !Number.isFinite(value)) return { valid: false, reason: 'Enter a finite numerical answer.' };
    const correct = Math.abs(value - question.expected) <= Number(question.tolerance || 0.01);
    return { valid: true, correct, score: correct ? 1 : 0, feedback: correct ? 'Within the accepted tolerance. ' + question.explanation : 'Outside the accepted tolerance. ' + question.explanation };
  }
  return { valid: false, manualRunRequired: true, reason: 'Run the Python validation before submitting this coding task.' };
}

export function finalizeTimedAssessment(session, { timedOut = false, completedAt = new Date().toISOString() } = {}) {
  if (!session || !Array.isArray(session.questions) || !session.questions.length) return null;
  const responseMap = new Map((session.responses || []).map(response => [response.questionId, response]));
  const pointsPossible = session.questions.reduce((sum, question) => sum + Number(question.points || 1), 0);
  const pointsEarned = session.questions.reduce((sum, question) => sum + Number(responseMap.get(question.id)?.score || 0) * Number(question.points || 1), 0);
  const score = pointsPossible ? Math.round(pointsEarned / pointsPossible * 1000) / 10 : 0;
  return {
    id: session.id, roleId: session.roleId, score, pointsEarned: Number(pointsEarned.toFixed(2)), pointsPossible,
    total: session.questions.length, answered: responseMap.size, timedOut: Boolean(timedOut),
    startedAt: session.startedAt, completedAt,
    responses: session.questions.map(question => ({ questionId: question.id, topic: question.topic, type: question.type, score: responseMap.get(question.id)?.score ?? 0, feedback: responseMap.get(question.id)?.feedback || 'Not answered before the time limit.' }))
  };
}

export function getCaseStudies() {
  const bondPrice = [1, 2, 3].reduce((sum, period) => sum + 60 / (1.05 ** period), 0) + 1000 / (1.05 ** 3);
  const portfolioVariance = (0.6 ** 2 * 0.2 ** 2) + (0.4 ** 2 * 0.15 ** 2) + (2 * 0.6 * 0.4 * 0.25 * 0.2 * 0.15);
  return [
    { id: 'portfolio-risk-review', title: 'Portfolio risk briefing', roleIds: ['quantitative-analyst', 'quantitative-risk-analyst', 'quantitative-trader'], level: 'Intermediate', scenario: 'A client portfolio allocates 60% to Asset A and 40% to Asset B. Annual volatilities are 20% and 15%, with a correlation of 0.25. The investment committee asks for the combined annual volatility before approving a risk limit.', task: 'Calculate the portfolio volatility as a percentage.', expected: Math.sqrt(portfolioVariance) * 100, tolerance: 0.12, unit: '%', explanation: 'Apply the two-asset portfolio variance formula, including the covariance term. Diversification reduces risk here, but does not eliminate it.', followUp: 'Explain how the result would change if correlation rose toward +1, and identify one limitation of using historical correlation.' },
    { id: 'parametric-var-briefing', title: 'One-day market-risk limit', roleIds: ['quantitative-risk-analyst', 'quantitative-analyst', 'quantitative-trader'], level: 'Intermediate', scenario: 'A trading desk holds a $10 million position. Its estimated daily return volatility is 1.2%. For this exercise, use a one-tailed normal quantile of 2.326 for 99% confidence.', task: 'Calculate one-day 99% parametric VaR in dollars as a positive loss magnitude.', expected: 10_000_000 * 0.012 * 2.326, tolerance: 2, unit: 'USD', explanation: 'The exercise uses VaR = portfolio value × daily volatility × z. Real risk reporting would also need model validation, exposure changes, and tail limitations.', followUp: 'Name one reason why a normal parametric VaR model may understate real portfolio tail risk.' },
    { id: 'fixed-income-pricing', title: 'Bond valuation memo', roleIds: ['quantitative-analyst', 'quantitative-risk-analyst', 'quantitative-researcher'], level: 'Intermediate', scenario: 'A bond has a $1,000 face value, annual coupon of $60, three years to maturity, and a flat annual yield of 5%. Coupons are paid annually.', task: 'Calculate the bond price in dollars.', expected: bondPrice, tolerance: 0.15, unit: 'USD', explanation: 'Discount every annual coupon and the principal cash flow at the annual yield. The price is above par because the coupon rate exceeds the yield.', followUp: 'Explain the direction of the price change if the required yield rises, holding cash flows fixed.' },
    { id: 'python-data-audit', title: 'Financial data pipeline check', roleIds: ['quantitative-developer', 'financial-data-scientist', 'quantitative-researcher', 'quantitative-analyst'], level: 'Foundation to intermediate', scenario: 'A pricing pipeline receives four consecutive closing prices: $100, $102, $101, and $105. The analyst asks you to validate the simple-return calculation before the data is passed to a downstream model.', task: 'Calculate the arithmetic mean of the three simple period returns, expressed as a percentage.', expected: ([102 / 100 - 1, 101 / 102 - 1, 105 / 101 - 1].reduce((sum, value) => sum + value, 0) / 3) * 100, tolerance: 0.015, unit: '%', explanation: 'Calculate each adjacent simple return P_t / P_(t−1) − 1, then take the arithmetic mean of the three returns. Do not average prices or use log returns for this task.', followUp: 'Describe two validation checks you would add to detect missing, duplicated, or out-of-order price observations.' }
  ];
}

export function gradeCaseStudyAnswer(caseStudy, answer) {
  if (!caseStudy) return { valid: false, reason: 'Case study not found.' };
  if (String(answer ?? '').trim() === '' || !Number.isFinite(Number(answer))) return { valid: false, reason: 'Enter a finite numerical answer.' };
  const value = Number(answer); const correct = Math.abs(value - caseStudy.expected) <= caseStudy.tolerance;
  return { valid: true, correct, score: correct ? 100 : 0, feedback: correct ? `Correct. ${caseStudy.explanation}` : `Not within the accepted tolerance. ${caseStudy.explanation}`, followUp: caseStudy.followUp };
}

export function buildProfessionalSnapshot(state = {}) {
  const role = resolveCareerRole(state);
  const competencies = buildCareerCompetencyProfile(state, role.id);
  const portfolio = buildCareerPortfolio(state);
  const pd = normalizeProfessionalDevelopment(state.professionalDevelopment);
  const resume = pd.resume;
  const resumeFields = ['headline', 'summary', 'email', 'location', 'education', 'experience'];
  const resumeComplete = resumeFields.filter(key => String(resume[key] || '').trim()).length;
  const interviewQuestions = getCareerInterviewQuestions(role.id);
  const practicedInterviewQuestions = new Set((state.careerDevelopment?.interviewResponses || []).filter(item => item.roleId === role.id && item.answer?.trim()).map(item => item.questionId)).size;
  const latestAssessment = pd.timedAssessmentHistory.filter(item => item.roleId === role.id).slice().sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))[0] || null;
  const activeApplications = pd.applications.filter(item => !['rejected', 'withdrawn', 'offer'].includes(item.status)).length;
  return {
    role, competencies, portfolio, resumeComplete, resumeFieldCount: resumeFields.length,
    practicedInterviewQuestions, interviewQuestionCount: interviewQuestions.length,
    latestAssessment, completedTimedAssessments: pd.timedAssessmentHistory.length,
    caseStudiesCompleted: new Set(pd.caseStudyAttempts.filter(item => item.score === 100).map(item => item.caseId)).size,
    applicationCount: pd.applications.length, activeApplications, applications: pd.applications
  };
}

export function buildResumeMarkdown(state = {}) {
  const pd = normalizeProfessionalDevelopment(state.professionalDevelopment);
  const resume = pd.resume;
  const name = String(state.profile?.name || 'Candidate').trim() || 'Candidate';
  const profile = buildCareerCompetencyProfile(state, resolveCareerRole(state).id);
  const featured = buildCareerPortfolio(state).featured;
  const links = [resume.email && `Email: ${resume.email}`, resume.location && `Location: ${resume.location}`, resume.website && `Website: ${resume.website}`, resume.github && `GitHub: ${resume.github}`, resume.linkedin && `LinkedIn: ${resume.linkedin}`].filter(Boolean);
  const portfolioLinks = new Map(pd.portfolioLinks.map(item => [item.itemId, item]));
  const lines = [`# ${name}`, '', resume.headline || profile.role.label, '', ...links, '', '## Professional Summary', '', resume.summary || 'Add a concise, evidence-based professional summary.', '', '## Technical Skills', '', resume.technicalSkills || profile.domains.filter(item => item.score !== null && item.score >= 60).map(item => item.label).join(' · ') || 'Add relevant technical skills.', '', '## Selected Projects', ''];
  if (featured.length) lines.push(...featured.map(item => { const meta = portfolioLinks.get(item.id); return `### ${item.title}\n\n${item.summary}\n\n**Type:** ${item.sourceType}  \n**Skills:** ${item.skills}${item.artifact ? `  \n**Artifact:** ${item.artifact}` : ''}${meta?.repositoryUrl ? `  \n**Repository:** ${meta.repositoryUrl}` : ''}${meta?.demoUrl ? `  \n**Demo:** ${meta.demoUrl}` : ''}`; }));
  else lines.push('Add featured, completed work from your QuantCamp portfolio.');
  lines.push('', '## Experience', '', resume.experience || 'Add relevant employment, internship, research, or project experience.', '', '## Education', '', resume.education || 'Add your education history.', '', '## Certifications & Training', '', resume.certifications || 'Add verified certifications and training.', '', '> Keep all statements accurate and be prepared to explain the work, tools, and results. QuantCamp-generated summaries should be reviewed before use.');
  return lines.join('\n');
}

function htmlEscape(value = '') { return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
function linesToHtml(value) { return htmlEscape(value).split(/\r?\n/).map(line => line.trim() ? `<p>${line}</p>` : '').join(''); }
export function buildResumeHtml(state = {}) {
  const pd = normalizeProfessionalDevelopment(state.professionalDevelopment); const resume = pd.resume;
  const name = String(state.profile?.name || 'Candidate').trim() || 'Candidate'; const profile = buildCareerCompetencyProfile(state, resolveCareerRole(state).id); const featured = buildCareerPortfolio(state).featured;
  const contact = [resume.email, resume.location, resume.website, resume.github, resume.linkedin].filter(Boolean).map(item => `<span>${htmlEscape(item)}</span>`).join('<span>·</span>');
  const portfolioLinks = new Map(pd.portfolioLinks.map(item => [item.itemId, item]));
  const projects = featured.length ? featured.map(item => { const meta = portfolioLinks.get(item.id); return `<article><h3>${htmlEscape(item.title)}</h3><p>${htmlEscape(item.summary)}</p><small>${htmlEscape(item.skills || '')}</small>${meta?.repositoryUrl ? `<p><a href="${htmlEscape(meta.repositoryUrl)}">Repository</a></p>` : ''}${meta?.demoUrl ? `<p><a href="${htmlEscape(meta.demoUrl)}">Demo</a></p>` : ''}</article>`; }).join('') : '<p>Add eligible featured portfolio projects in QuantCamp before publishing this section.</p>';
  const skillText = resume.technicalSkills || profile.domains.filter(item => item.score !== null && item.score >= 60).map(item => item.label).join(' · ');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${htmlEscape(name)} — Resume</title><style>body{font:14px/1.55 Arial,sans-serif;color:#17212b;max-width:850px;margin:36px auto;padding:0 28px}h1{font-size:30px;margin:0}h2{font-size:16px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #9aa8b3;padding-bottom:5px;margin:24px 0 9px}h3{font-size:14px;margin:12px 0 3px}.headline{font-weight:600;color:#405466;margin:4px 0 10px}.contact{display:flex;flex-wrap:wrap;gap:8px;color:#415465;font-size:12px}p{margin:5px 0;white-space:pre-wrap}small{color:#526273}@media print{body{margin:0 auto;padding:0 12px}@page{margin:16mm}}</style></head><body><header><h1>${htmlEscape(name)}</h1><p class="headline">${htmlEscape(resume.headline || profile.role.label)}</p><div class="contact">${contact}</div></header><section><h2>Professional Summary</h2>${linesToHtml(resume.summary || 'Add a concise professional summary.')}</section><section><h2>Technical Skills</h2>${linesToHtml(skillText || 'Add technical skills.')}</section><section><h2>Selected Projects</h2>${projects}</section><section><h2>Experience</h2>${linesToHtml(resume.experience || 'Add employment, internship, research, or project experience.')}</section><section><h2>Education</h2>${linesToHtml(resume.education || 'Add education history.')}</section><section><h2>Certifications &amp; Training</h2>${linesToHtml(resume.certifications || 'Add verified certifications and training.')}</section></body></html>`;
}

export function buildPortfolioMarkdown(state = {}) {
  const portfolio = buildCareerPortfolio(state); const pd = normalizeProfessionalDevelopment(state.professionalDevelopment); const links = new Map(pd.portfolioLinks.map(item => [item.itemId, item]));
  const items = portfolio.featured;
  return [`# ${String(state.profile?.name || 'Learner')} — QuantCamp Project Portfolio`, '', `Target pathway: ${resolveCareerRole(state).label}`, '', ...(items.length ? items.map(item => { const meta = links.get(item.id); return `## ${item.title}\n\n${item.summary}\n\n**Type:** ${item.sourceType}  \n**Skills:** ${item.skills}  \n**Status:** ${item.status}${meta?.repositoryUrl ? `  \n**Repository:** ${meta.repositoryUrl}` : ''}${meta?.demoUrl ? `  \n**Demo:** ${meta.demoUrl}` : ''}${meta?.description ? `  \n**Notes:** ${meta.description}` : ''}`; }) : ['No portfolio items have been featured.']), '', '> Only eligible work that is actually saved in QuantCamp is included. Review descriptions and links before sharing.'].join('\n');
}
