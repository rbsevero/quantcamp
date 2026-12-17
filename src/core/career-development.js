import { courseCatalog, learningPaths, getCourse } from '../data/curriculum.js';
import { skillDomains } from './adaptive.js';
import { collectLessonEvidence, isLessonUnlocked } from './learning-progression.js';
import { guidedProjectCatalog as guidedProjects } from '../data/guided-projects.js';

const CAREER_ROLES = [
  {
    id: 'quantitative-analyst', label: 'Quantitative Analyst', level: 'Foundation to advanced',
    summary: 'Analyze financial products, portfolios, data, and models; translate quantitative results into clear decisions.',
    domains: ['mathematics', 'probability', 'programming', 'markets', 'quantFinance', 'risk', 'research'],
    weights: { mathematics: 10, probability: 20, programming: 15, markets: 15, quantFinance: 20, risk: 10, research: 10 },
    pathways: ['mathematics', 'probability', 'programming', 'markets', 'quant-finance', 'risk'],
    questions: [
      ['model-validation','Technical','How would you validate a model used to estimate portfolio risk?','Discuss conceptual soundness, data quality, implementation checks, benchmarking, sensitivity, backtesting, limitations, and independent review.'],
      ['regression-assumptions','Technical','What would you check before interpreting a multiple-regression coefficient?','Address specification, units, sampling design, multicollinearity, residual diagnostics, uncertainty, and the distinction between association and causation.'],
      ['portfolio-risk','Technical','Why can two assets with high individual volatility still improve a portfolio when combined?','Explain covariance/correlation, portfolio variance, diversification, and the fact that diversification does not eliminate systematic risk.'],
      ['data-quality','Case study','You receive a financial dataset with missing dates, duplicate rows, and outliers. What do you do first?','Describe an audit trail, chronology checks, missingness analysis, duplicate rules, outlier investigation, and documenting exclusions before modeling.'],
      ['project-explanation','Project','Walk through one quantitative project from question to conclusion.','State the question, data, method, validation, key numerical result, limitations, and what you would do next.'],
      ['communication','Behavioral','Tell me about a time you had to explain a technical result to a non-technical stakeholder.','Use a specific situation, the audience’s decision need, a clear explanation, checks for understanding, and the outcome.']
    ]
  },
  {
    id: 'quantitative-researcher', label: 'Quantitative Researcher', level: 'Intermediate to expert',
    summary: 'Develop testable hypotheses, analyze financial data, construct models, and evaluate evidence with careful out-of-sample discipline.',
    domains: ['mathematics', 'probability', 'programming', 'quantFinance', 'research', 'markets'],
    weights: { mathematics: 15, probability: 20, programming: 15, quantFinance: 15, research: 25, markets: 10 },
    pathways: ['mathematics', 'probability', 'programming', 'quant-finance', 'research-trading'],
    questions: [
      ['hypothesis-design','Research design','How would you turn a market observation into a falsifiable research hypothesis?','Define a mechanism, variables, null and alternative, sample, benchmark, identification limits, and a pre-specified evaluation plan.'],
      ['lookahead-bias','Technical','What is look-ahead bias, and how would you prevent it in a backtest?','Explain timestamp availability, lagged features, chronological splits, point-in-time data, and event-order tests.'],
      ['overfitting','Technical','A strategy performs well in-sample but poorly out-of-sample. How would you investigate?','Discuss leakage, multiple testing, parameter instability, regime shifts, costs, capacity, and a clean untouched test period.'],
      ['robustness','Research design','What robustness checks would make a quantitative finding more credible?','Mention alternate specifications, subperiods, sensitivity, placebo tests where suitable, benchmark comparisons, uncertainty, and transparent reporting.'],
      ['research-project','Project','Describe the most important modeling choice in one of your research projects.','Explain alternatives, assumptions, evidence supporting the choice, diagnostic checks, and consequences if the choice is wrong.'],
      ['failed-hypothesis','Behavioral','Tell me about a research result that did not support your initial hypothesis.','Show curiosity, disciplined reporting, willingness to update beliefs, and a clear account of what was learned.']
    ]
  },
  {
    id: 'quantitative-developer', label: 'Quantitative Developer', level: 'Intermediate to expert',
    summary: 'Build reliable software for quantitative models, data pipelines, numerical methods, and research workflows.',
    domains: ['mathematics', 'probability', 'programming', 'markets', 'quantFinance'],
    weights: { mathematics: 15, probability: 10, programming: 40, markets: 10, quantFinance: 20, research: 5 },
    pathways: ['programming', 'mathematics', 'probability', 'markets', 'quant-finance'],
    questions: [
      ['numerical-stability','Technical','What can cause numerical instability in a financial calculation?','Discuss floating-point precision, cancellation, conditioning, scaling, convergence, boundary cases, and tests against known results.'],
      ['data-pipeline','Technical','How would you design a reliable pipeline for market data?','Cover validation, schema and timestamps, idempotency, missing/duplicate handling, lineage, observability, and recovery.'],
      ['performance','Technical','When would you vectorize a calculation, and when might a loop or compiled routine be preferable?','Explain data shape, clarity, memory, profiling before optimization, algorithmic complexity, and reproducible benchmarks.'],
      ['testing','Technical','How would you test a pricing or risk library?','Use unit tests, invariants, boundary cases, property tests, reference values, regression tests, and independent implementations.'],
      ['engineering-project','Project','Describe a piece of code you built for a quantitative workflow.','Explain interface, design trade-offs, validation, performance, documentation, and how another analyst can reproduce it.'],
      ['debugging','Behavioral','Tell me about a difficult numerical or production bug you investigated.','Describe the symptom, minimal reproduction, root cause, fix, regression guard, and communication.']
    ]
  },
  {
    id: 'quantitative-risk-analyst', label: 'Quantitative Risk Analyst', level: 'Foundation to advanced',
    summary: 'Measure and explain market, credit, liquidity, and model risk with an emphasis on tail behavior and governance.',
    domains: ['probability', 'markets', 'quantFinance', 'risk', 'programming', 'mathematics'],
    weights: { probability: 20, markets: 15, quantFinance: 15, risk: 30, programming: 10, mathematics: 10 },
    pathways: ['probability', 'markets', 'quant-finance', 'risk', 'programming', 'mathematics'],
    questions: [
      ['var-es','Technical','How do Value at Risk and Expected Shortfall differ?','Define the quantile and tail conditional measure carefully, discuss tail sensitivity, estimation, and limitations.'],
      ['backtesting-risk','Technical','How would you backtest a VaR model?','Explain exception indicators, coverage and independence considerations, sample size, changing exposures, and model governance.'],
      ['stress-testing','Case study','A portfolio has low recent volatility but large concentration in one risk factor. What would you investigate?','Discuss factor mapping, concentration, stress scenarios, nonlinear exposure, liquidity, and limits beyond a single volatility statistic.'],
      ['model-risk','Technical','What are common sources of model risk in a credit or market-risk model?','Cover data, assumptions, calibration, implementation, use, validation, limitations, and change control.'],
      ['risk-report','Project','How would you communicate an unexpected increase in a risk measure?','Separate data or exposure changes from model effects, quantify drivers, state uncertainty, and recommend action without overstating precision.'],
      ['challenge','Behavioral','Describe a time you challenged a result or assumption because the risk seemed understated.','Show evidence-based challenge, respectful escalation, documented alternatives, and follow-through.']
    ]
  },
  {
    id: 'quantitative-trader', label: 'Quantitative Trader', level: 'Intermediate to expert',
    summary: 'Combine market intuition, systematic signals, execution awareness, and quantitative risk controls.',
    domains: ['probability', 'programming', 'markets', 'quantFinance', 'risk', 'research'],
    weights: { probability: 15, programming: 15, markets: 20, quantFinance: 20, risk: 15, research: 15 },
    pathways: ['markets', 'probability', 'quant-finance', 'research-trading', 'risk', 'programming'],
    questions: [
      ['signal-value','Technical','How would you decide whether a trading signal has economic value?','Discuss out-of-sample predictive evidence, benchmark, turnover, costs, capacity, uncertainty, and stability.'],
      ['execution-costs','Technical','Why can a profitable gross backtest fail after implementation costs?','Explain bid-ask spread, commissions, slippage, market impact, latency, capacity, and adverse selection.'],
      ['position-sizing','Case study','How would you size a position when signal strength and volatility both change?','Discuss risk budgets, volatility scaling, limits, uncertainty, correlation, and tail exposure.'],
      ['market-microstructure','Technical','What information can an order book reveal, and what can it not tell you?','Discuss depth, spread, queue position, hidden liquidity, cancellations, adverse selection, and limits of snapshot data.'],
      ['strategy-project','Project','Explain how you tested a strategy and decided whether to continue research.','State hypothesis, data timing, costs, holdout, robustness, risk, failure criteria, and limitations.'],
      ['decision-making','Behavioral','Tell me about a decision you made under uncertainty and how you controlled downside.','Describe information available at the time, decision framework, limits, monitoring, and learning.']
    ]
  },
  {
    id: 'financial-data-scientist', label: 'Financial Data Scientist', level: 'Intermediate to advanced',
    summary: 'Use statistical learning and reliable data workflows to answer financial questions while controlling leakage and model risk.',
    domains: ['probability', 'programming', 'research', 'mathematics', 'quantFinance'],
    weights: { probability: 25, programming: 25, research: 25, mathematics: 10, quantFinance: 15 },
    pathways: ['programming', 'probability', 'research-trading', 'mathematics', 'quant-finance'],
    questions: [
      ['leakage','Technical','What forms of data leakage can occur in a financial prediction task?','Discuss future information, target leakage, preprocessing across splits, entity/time leakage, and point-in-time features.'],
      ['metric-choice','Technical','How would you choose evaluation metrics for an imbalanced classification problem?','Tie metrics to error costs, prevalence, calibration, precision-recall, threshold choice, and temporal stability.'],
      ['interpretability','Technical','How would you communicate a model’s feature importance responsibly?','Distinguish predictive association from causation, note correlated predictors and method dependence, and use suitable diagnostics.'],
      ['validation','Research design','Why might random cross-validation be inappropriate for financial time series?','Explain temporal dependence, non-stationarity, leakage, expanding/rolling windows, embargoes where needed, and realistic deployment chronology.'],
      ['ml-project','Project','Describe an end-to-end machine-learning project and how you evaluated it.','Cover problem, label, features, split design, baseline, tuning, metrics, diagnostics, reproducibility, and limitations.'],
      ['model-tradeoff','Behavioral','Tell me about a time you chose a simpler model over a more complex one.','Discuss performance evidence, interpretability, robustness, maintenance, cost, and stakeholder needs.']
    ]
  }
];

const ROLE_BY_ID = new Map(CAREER_ROLES.map(role => [role.id, role]));
const LEGACY_ROLE_MAP = {
  'Quantitative Analyst': 'quantitative-analyst',
  'Quantitative Researcher': 'quantitative-researcher',
  'Quantitative Developer': 'quantitative-developer',
  'Quantitative Risk Analyst': 'quantitative-risk-analyst',
  'Learning / Exploration': 'quantitative-analyst'
};
const EVIDENCE_WEIGHTS = Object.freeze({
  'knowledge check': 1,
  'interactive exercise': 1.25,
  'coding challenge': 1.5,
  'practice exercise': 1,
  'course assessment': 1.15
});

export function getCareerRoles() {
  return CAREER_ROLES.map(role => ({ ...role, questions: role.questions.map(([id, category, question, framework]) => ({ id, category, question, framework })) }));
}

export function isCareerRoleId(roleId) {
  return ROLE_BY_ID.has(String(roleId || ''));
}

export function resolveCareerRole(state = {}, explicitRoleId = null) {
  const selected = explicitRoleId || state.careerDevelopment?.targetRole || LEGACY_ROLE_MAP[state.profile?.careerGoal] || 'quantitative-analyst';
  return ROLE_BY_ID.get(selected) || ROLE_BY_ID.get('quantitative-analyst');
}

export function normalizeCareerDevelopment(saved = {}, legacyCareerGoal = 'Quantitative Analyst') {
  const targetRole = ROLE_BY_ID.has(saved?.targetRole)
    ? saved.targetRole
    : (LEGACY_ROLE_MAP[legacyCareerGoal] || 'quantitative-analyst');
  const featuredPortfolioItemIds = Array.isArray(saved?.featuredPortfolioItemIds)
    ? [...new Set(saved.featuredPortfolioItemIds.filter(id => typeof id === 'string' && /^(guided|research|course):[a-z0-9-]{1,100}$/.test(id)).slice(0, 40))]
    : [];
  const interviewResponses = Array.isArray(saved?.interviewResponses)
    ? saved.interviewResponses.filter(item => item && typeof item === 'object'
      && ROLE_BY_ID.has(item.roleId)
      && typeof item.questionId === 'string' && ROLE_BY_ID.get(item.roleId).questions.some(question => question[0] === item.questionId)
      && typeof item.answer === 'string').slice(-40).map(item => ({
        roleId: item.roleId,
        questionId: item.questionId,
        answer: item.answer.slice(0, 4000),
        confidence: Number.isInteger(Number(item.confidence)) ? Math.max(1, Math.min(5, Number(item.confidence))) : 3,
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : null
      }))
    : [];
  return { targetRole, featuredPortfolioItemIds, interviewResponses };
}

function meanWeighted(evidence) {
  const totalWeight = evidence.reduce((sum, item) => sum + (EVIDENCE_WEIGHTS[item.source] || 1), 0);
  if (!totalWeight) return null;
  return evidence.reduce((sum, item) => sum + item.score * (EVIDENCE_WEIGHTS[item.source] || 1), 0) / totalWeight;
}

function getDomainEvidence(state, domain) {
  const courses = courseCatalog.filter(course => course.pathId === domain.pathId && course.status === 'available');
  const lessons = courses.flatMap(course => course.lessons.map(lesson => ({ course, lesson })));
  const path = learningPaths.find(item => item.id === domain.pathId) || null;
  const evidence = lessons.flatMap(({ course, lesson }) => collectLessonEvidence(state, course.id, lesson.id).map(item => ({
    ...item, score: item.score * 100, courseId: course.id, lessonId: lesson.id
  })));
  evidence.sort((a, b) => new Date(a.at || 0).getTime() - new Date(b.at || 0).getTime());
  const performanceScore = evidence.length ? meanWeighted(evidence) : null;
  const selfRatingRaw = Number(state.profile?.skillRatings?.[domain.id]);
  const selfRating = Number.isFinite(selfRatingRaw) && selfRatingRaw >= 1 && selfRatingRaw <= 5 ? selfRatingRaw : null;
  const selfScore = selfRating === null ? null : (selfRating - 1) * 25;
  let score = null;
  let evidenceStatus = 'unassessed';
  if (evidence.length >= 2) {
    score = selfScore === null ? performanceScore : performanceScore * 0.85 + selfScore * 0.15;
    evidenceStatus = 'measured';
  } else if (evidence.length === 1) {
    score = performanceScore;
    evidenceStatus = 'emerging';
  } else if (selfScore !== null) {
    score = selfScore;
    evidenceStatus = 'self-reported';
  }
  const completedLessons = lessons.filter(({ course, lesson }) => (state.completedLessons || []).includes(`${course.id}:${lesson.id}`)).length;
  const completionPct = lessons.length ? Math.round(completedLessons / lessons.length * 100) : 0;
  const evidenceLessons = new Set(evidence.map(item => `${item.courseId}:${item.lessonId}`)).size;
  const sourceCounts = evidence.reduce((counts, item) => {
    counts[item.source] = (counts[item.source] || 0) + 1;
    return counts;
  }, {});
  const confidence = evidence.length >= 8 && evidenceLessons >= 3 ? 'Higher evidence volume'
    : evidence.length >= 3 && evidenceLessons >= 2 ? 'Developing evidence'
      : evidence.length ? 'Early evidence' : selfScore !== null ? 'Self-assessment only' : 'No evidence yet';
  return {
    ...domain,
    path,
    score: score === null ? null : Math.round(Math.max(0, Math.min(100, score))),
    performanceScore: performanceScore === null ? null : Math.round(performanceScore * 10) / 10,
    selfRating,
    evidenceStatus,
    evidenceCount: evidence.length,
    evidenceLessons,
    sourceCounts,
    confidence,
    completedLessons,
    totalLessons: lessons.length,
    completionPct
  };
}

export function buildCareerCompetencyProfile(state = {}, roleId = null) {
  const role = resolveCareerRole(state, roleId);
  const allDomains = skillDomains.map(domain => getDomainEvidence(state, domain));
  const required = role.domains.map(id => allDomains.find(domain => domain.id === id)).filter(Boolean).map(domain => ({
    ...domain,
    targetScore: 70,
    gap: domain.score === null ? null : Math.max(0, 70 - domain.score),
    gapStatus: domain.evidenceStatus === 'unassessed' ? 'evidence-needed'
      : domain.evidenceStatus === 'self-reported' ? 'validate-self-assessment'
        : domain.score < 70 ? 'skill-gap' : 'target-met'
  }));
  const weightsTotal = role.domains.reduce((sum, id) => sum + (role.weights[id] || 0), 0) || 1;
  const evidenced = required.filter(domain => domain.evidenceStatus === 'measured');
  const coverageWeight = evidenced.reduce((sum, domain) => sum + (role.weights[domain.id] || 0), 0);
  const readinessScore = coverageWeight
    ? Math.round(evidenced.reduce((sum, domain) => sum + domain.score * (role.weights[domain.id] || 0), 0) / coverageWeight)
    : null;
  const coveragePct = Math.round(coverageWeight / weightsTotal * 100);
  const evidenceGaps = required.filter(domain => domain.evidenceStatus === 'unassessed' || domain.evidenceStatus === 'self-reported');
  const skillGaps = required.filter(domain => domain.evidenceStatus === 'measured' && domain.score < 70).sort((a, b) => a.score - b.score);
  return {
    role,
    domains: required,
    readinessScore,
    coveragePct,
    measuredDomains: evidenced.length,
    totalDomains: required.length,
    evidenceGaps,
    skillGaps,
    interpretation: readinessScore === null
      ? 'There is not enough linked performance evidence to calculate a role-aligned competency index. Complete relevant lesson checks, exercises, or assessments.'
      : `The evidence-backed index averages ${evidenced.length} of ${required.length} required domains. Coverage is ${coveragePct}%. This is a learning diagnostic, not a hiring probability or professional certification.`
  };
}

export function buildCareerRoadmap(state = {}, roleId = null) {
  const profile = buildCareerCompetencyProfile(state, roleId);
  const recommendations = profile.domains.map(domain => {
    const path = learningPaths.find(item => item.id === domain.pathId);
    const pathCourses = courseCatalog.filter(course => course.pathId === domain.pathId && course.status === 'available');
    const nextCourse = pathCourses.find(course => course.lessons.some(lesson => !(state.completedLessons || []).includes(`${course.id}:${lesson.id}`)));
    const nextLesson = nextCourse?.lessons.find(lesson => !(state.completedLessons || []).includes(`${nextCourse.id}:${lesson.id}`) && isLessonUnlocked(nextCourse, state.completedLessons || [], lesson.id));
    const priority = domain.evidenceStatus === 'measured' && domain.score < 70 ? 1
      : domain.evidenceStatus === 'self-reported' ? 2
        : domain.evidenceStatus === 'emerging' || domain.evidenceStatus === 'unassessed' ? 3 : 4;
    return {
      domainId: domain.id,
      label: domain.label,
      status: domain.gapStatus,
      score: domain.score,
      evidenceStatus: domain.evidenceStatus,
      priority,
      path,
      course: nextCourse || null,
      lesson: nextLesson || null,
      href: nextCourse ? `#/course/${nextCourse.id}` : '#/courses',
      reason: domain.evidenceStatus === 'unassessed' ? 'Build a baseline with a lesson check or exercise.'
        : domain.evidenceStatus === 'self-reported' ? 'Validate your self-rating with linked practice evidence.'
          : domain.score < 70 ? `Current performance evidence is ${domain.score}%; strengthen this domain toward the 70% learning target.`
            : `Current evidence is ${domain.score}%; maintain this skill with advanced practice.`
    };
  }).sort((a, b) => a.priority - b.priority || (a.score ?? 101) - (b.score ?? 101));
  return { ...profile, recommendations };
}

function getPortfolioItems(state = {}) {
  const items = [];
  for (const project of guidedProjects) {
    const steps = Array.isArray(state.projectProgress?.[project.id]) ? state.projectProgress[project.id] : [];
    const submission = state.projectSubmissions?.[project.id];
    const submitted = Boolean(String(submission?.report || '').trim());
    const completed = submitted || (project.steps?.length > 0 && steps.length >= project.steps.length);
    if (!steps.length && !submitted) continue;
    items.push({
      id: `guided:${project.id}`,
      sourceType: 'Guided quantitative project',
      title: project.title,
      summary: String(submission?.report || project.desc || '').slice(0, 360),
      skills: project.skills,
      progress: project.steps?.length ? Math.round(Math.min(steps.length / project.steps.length, 1) * 100) : 0,
      status: submitted ? 'Submission saved' : completed ? 'Milestones complete' : 'In progress',
      eligible: completed,
      artifact: String(submission?.artifact || ''),
      updatedAt: submission?.updatedAt || null
    });
  }
  for (const project of Array.isArray(state.researchProjects) ? state.researchProjects : []) {
    const hasAnalyses = Array.isArray(project.analyses) && project.analyses.length > 0;
    const hasVerifiedAnalysis = hasAnalyses && project.analyses.some(item => item.verification === 'verified');
    const hasQuestion = Boolean(String(project.researchQuestion || '').trim());
    if (!hasAnalyses && !hasQuestion) continue;
    items.push({
      id: `research:${project.id}`,
      sourceType: 'Research project',
      title: project.title || 'Untitled research project',
      summary: String(project.researchQuestion || project.abstract || 'Research project in progress.').slice(0, 360),
      skills: [project.researchDesign, project.analysisPlan].filter(Boolean).join(' · ').slice(0, 220),
      progress: hasAnalyses && project.dataset?.rows ? 100 : 50,
      status: hasVerifiedAnalysis ? 'Verified dataset analysis attached' : hasAnalyses ? 'Analysis attached · verify dataset match' : 'Research question documented',
      eligible: hasVerifiedAnalysis && hasQuestion,
      artifact: `${Number(project.analyses?.length || 0)} saved analysis result(s)`,
      updatedAt: project.updatedAt || null
    });
  }
  for (const course of courseCatalog.filter(item => item.status === 'available')) {
    const completed = course.lessons.filter(lesson => (state.completedLessons || []).includes(`${course.id}:${lesson.id}`)).length;
    if (!course.lessons.length || completed !== course.lessons.length) continue;
    items.push({
      id: `course:${course.id}`,
      sourceType: 'Completed curriculum course',
      title: course.title,
      summary: course.description,
      skills: learningPaths.find(path => path.id === course.pathId)?.skills?.join(' · ') || course.pathId,
      progress: 100,
      status: 'Course completed',
      eligible: true,
      artifact: `${completed} of ${course.lessons.length} lessons completed`,
      updatedAt: null
    });
  }
  return items;
}

export function buildCareerPortfolio(state = {}) {
  const items = getPortfolioItems(state);
  const featuredIds = new Set(state.careerDevelopment?.featuredPortfolioItemIds || []);
  const eligible = items.filter(item => item.eligible);
  return {
    items: items.map(item => ({ ...item, featured: featuredIds.has(item.id) })),
    eligibleCount: eligible.length,
    featuredCount: eligible.filter(item => featuredIds.has(item.id)).length,
    featured: eligible.filter(item => featuredIds.has(item.id)),
    inProgress: items.filter(item => !item.eligible)
  };
}

export function getCareerInterviewQuestions(roleId = 'quantitative-analyst') {
  const role = ROLE_BY_ID.get(roleId) || ROLE_BY_ID.get('quantitative-analyst');
  return role.questions.map(([id, category, question, framework]) => ({ id, roleId: role.id, category, question, framework }));
}

export function buildCareerExport(state = {}) {
  const competency = buildCareerCompetencyProfile(state);
  const roadmap = buildCareerRoadmap(state);
  const portfolio = buildCareerPortfolio(state);
  const roleAnswers = (state.careerDevelopment?.interviewResponses || []).filter(item => item.roleId === competency.role.id);
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    role: { id: competency.role.id, label: competency.role.label, summary: competency.role.summary },
    competencyProfile: {
      readinessIndex: competency.readinessScore,
      evidenceCoveragePercent: competency.coveragePct,
      interpretation: competency.interpretation,
      domains: competency.domains.map(({ id, label, score, evidenceStatus, evidenceCount, evidenceLessons, confidence, completedLessons, totalLessons }) => ({ id, label, score, evidenceStatus, evidenceCount, evidenceLessons, confidence, completedLessons, totalLessons }))
    },
    roadmap: roadmap.recommendations.map(item => ({ domain: item.label, status: item.status, score: item.score, reason: item.reason, nextCourse: item.course?.title || null })),
    portfolio: portfolio.featured.map(item => ({ id: item.id, title: item.title, sourceType: item.sourceType, summary: item.summary, skills: item.skills, status: item.status, artifact: item.artifact })),
    interviewPreparation: roleAnswers.map(item => ({ questionId: item.questionId, answer: item.answer, confidence: item.confidence, updatedAt: item.updatedAt }))
  };
}

export function buildCareerProfileMarkdown(state = {}) {
  const data = buildCareerExport(state);
  const lines = [
    `# ${data.role.label} — Career Competency Profile`,
    '',
    `Generated: ${data.generatedAt}`,
    '',
    '## Evidence-backed competency overview',
    '',
    data.competencyProfile.readinessIndex === null ? 'A competency index is not yet available because there is insufficient linked performance evidence.' : `Evidence-backed average: **${data.competencyProfile.readinessIndex}/100** · Evidence coverage: **${data.competencyProfile.evidenceCoveragePercent}%**`,
    '',
    data.competencyProfile.interpretation,
    '',
    '| Competency | Score | Evidence status | Evidence records |',
    '|---|---:|---|---:|',
    ...data.competencyProfile.domains.map(item => `| ${item.label} | ${item.score === null ? '—' : `${item.score}/100`} | ${item.evidenceStatus} | ${item.evidenceCount} |`),
    '',
    '## Recommended development steps',
    '',
    ...data.roadmap.map((item, index) => `${index + 1}. **${item.domain}** — ${item.reason}${item.nextCourse ? ` Next course: ${item.nextCourse}.` : ''}`),
    '',
    '## Featured portfolio',
    '',
    ...(data.portfolio.length ? data.portfolio.map(item => `### ${item.title}\n\n${item.sourceType} · ${item.status}\n\n${item.summary}\n\nSkills: ${item.skills}\n\nArtifact: ${item.artifact}`) : ['No portfolio items have been featured yet.']),
    '',
    '## Interview practice notes',
    '',
    ...(data.interviewPreparation.length ? data.interviewPreparation.map(item => `- **${item.questionId}** (confidence ${item.confidence}/5): ${item.answer}`) : ['No interview responses have been saved.']),
    '',
    '> This profile summarizes QuantCamp learning records and learner-selected notes. It is not a professional certification, employment assessment, or guarantee of job readiness.'
  ];
  return lines.join('\n');
}
