import { courseCatalog, learningPaths } from '../data/curriculum.js';

export const skillDomains = [
  { id: 'mathematics', label: 'Mathematics', description: 'Calculus, linear algebra, differential equations, and optimization.', pathId: 'mathematics', courseId: 'mathematical-foundations', subjects: ['Calculus'], careers: ['Quantitative Analyst', 'Quantitative Researcher', 'Quantitative Developer'] },
  { id: 'probability', label: 'Probability & statistics', description: 'Probability, inference, regression, and time series.', pathId: 'probability', courseId: 'probability-introduction', subjects: ['Probability', 'Statistics'], careers: ['Quantitative Analyst', 'Quantitative Researcher', 'Quantitative Risk Analyst'] },
  { id: 'programming', label: 'Programming', description: 'Python, numerical computing, data handling, and software practices.', pathId: 'programming', courseId: 'python-fundamentals', subjects: [], careers: ['Quantitative Developer', 'Quantitative Researcher', 'Quantitative Analyst'] },
  { id: 'markets', label: 'Financial markets', description: 'Market instruments, cash flows, returns, and market conventions.', pathId: 'markets', courseId: 'financial-markets-introduction', subjects: ['Financial Mathematics'], careers: ['Quantitative Analyst', 'Quantitative Risk Analyst'] },
  { id: 'quantFinance', label: 'Quantitative finance', description: 'Asset pricing, portfolio construction, derivatives, and financial models.', pathId: 'quant-finance', courseId: 'quant-finance-introduction', subjects: ['Quantitative Finance', 'Portfolio Theory'], careers: ['Quantitative Analyst', 'Quantitative Researcher', 'Quantitative Risk Analyst'] },
  { id: 'risk', label: 'Quantitative risk', description: 'Risk measures, tail losses, stress testing, and model limitations.', pathId: 'risk', courseId: 'market-risk-foundations', subjects: ['Quantitative Finance', 'Financial Mathematics'], careers: ['Quantitative Risk Analyst'] },
  { id: 'research', label: 'Research & data analysis', description: 'Financial data, empirical analysis, hypothesis testing, and reproducibility.', pathId: 'research-trading', courseId: 'financial-data-analysis', subjects: ['Statistics', 'Quantitative Finance'], careers: ['Quantitative Researcher', 'Quantitative Analyst'] }
];

const levelBaseline = { Beginner: 35, Intermediate: 55, Advanced: 72 };

function domainEvidence(domain, state) {
  const attempts = (state.practiceAttempts || []).filter(item => domain.subjects.includes(item.subject));
  const selfRating = Number(state.profile?.skillRatings?.[domain.id]) || null;
  const selfScore = selfRating ? (selfRating - 1) * 25 : null;
  const practiceScore = attempts.length ? attempts.filter(item => item.correct).length / attempts.length * 100 : null;
  let score;
  let basis;
  if (selfScore !== null && attempts.length >= 2) {
    score = selfScore * 0.65 + practiceScore * 0.35;
    basis = 'Self-assessment + practice evidence';
  } else if (selfScore !== null) {
    score = selfScore;
    basis = 'Self-assessment';
  } else if (attempts.length >= 2) {
    score = practiceScore;
    basis = `${attempts.length} practice attempts`;
  } else {
    score = levelBaseline[state.profile?.level] ?? 40;
    basis = 'Estimated from selected level; not measured';
  }
  return { score: Math.round(score), selfRating, practiceScore: practiceScore === null ? null : Math.round(practiceScore), attempts: attempts.length, basis };
}

export function buildAdaptivePlan(state) {
  const profile = state.profile || {};
  const career = profile.careerGoal || 'Quantitative Analyst';
  const metrics = skillDomains.map(domain => {
    const evidence = domainEvidence(domain, state);
    const careerFocus = domain.careers.includes(career) ? 1.22 : 1;
    const priority = (100 - evidence.score) * careerFocus;
    const course = courseCatalog.find(item => item.id === domain.courseId);
    const path = learningPaths.find(item => item.id === domain.pathId);
    return { ...domain, ...evidence, priority, course, path, careerFocus };
  }).sort((a, b) => b.priority - a.priority);

  const recommended = metrics.slice(0, 4);
  const hours = Math.max(1, Math.min(25, Number(profile.weeklyHours) || 6));
  const weeks = Array.from({ length: 4 }, (_, index) => {
    const primary = recommended[index % recommended.length];
    const secondary = recommended[(index + 1) % recommended.length];
    return {
      week: index + 1,
      hours,
      focus: primary,
      reinforcement: secondary,
      objective: `Build confidence in ${primary.label.toLowerCase()} and reinforce it with ${secondary.label.toLowerCase()}.`
    };
  });
  return { career, hours, metrics, recommended, weeks, assessed: Object.keys(profile.skillRatings || {}).length > 0 };
}

export function getSkillBand(score) {
  if (score < 35) return 'Foundation';
  if (score < 60) return 'Developing';
  if (score < 80) return 'Proficient';
  return 'Strong';
}
