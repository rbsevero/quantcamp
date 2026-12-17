import test from 'node:test';
import assert from 'node:assert/strict';
import { courseCatalog } from '../src/data/curriculum.js';
import { getCareerRoles } from '../src/core/career-development.js';
import {
  APPLICATION_STATUSES, DEFAULT_RESUME, normalizeProfessionalDevelopment, normalizeRepositoryUrl,
  buildTimedAssessment, getTechnicalQuestionBank, getAssessmentRemainingSeconds, gradeTechnicalAnswer,
  finalizeTimedAssessment, getCaseStudies, gradeCaseStudyAnswer, buildProfessionalSnapshot,
  buildResumeMarkdown, buildResumeHtml, buildPortfolioMarkdown
} from '../src/core/professional-development.js';
import { employmentStudioPage } from '../src/pages/employment-studio.js';

class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}
let sequence = 0;
async function freshStore(seed = {}) {
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  return (await import(`../src/core/store.js?stage-t-${++sequence}`)).store;
}

function sampleState(extra = {}) {
  return {
    profile: { name: 'Jordan Analyst', careerGoal: 'Quantitative Analyst', skillRatings: {} },
    careerDevelopment: { targetRole: 'quantitative-analyst', featuredPortfolioItemIds: [], interviewResponses: [] },
    completedLessons: [], projectProgress: {}, projectSubmissions: {}, researchProjects: [],
    professionalDevelopment: { resume: { ...DEFAULT_RESUME }, applications: [], portfolioLinks: [], timedAssessmentHistory: [], activeTimedAssessment: null, caseStudyAttempts: [] },
    ...extra
  };
}

test('Stage T technical question bank is role-aligned, unique, and includes numerical and executable coding tasks', () => {
  for (const role of getCareerRoles()) {
    const questions = getTechnicalQuestionBank(role.id);
    assert.ok(questions.length >= 4, `${role.id} should have enough questions`);
    assert.equal(new Set(questions.map(item => item.id)).size, questions.length);
    assert.ok(questions.every(question => question.domains.some(domain => role.domains.includes(domain))));
  }
  const researcherBank = getTechnicalQuestionBank('quantitative-researcher');
  assert.ok(researcherBank.some(item => item.type === 'numeric'));
  assert.ok(researcherBank.some(item => item.type === 'coding' && item.testCode.includes('assert')));
});

test('Stage T timed assessment uses a deterministic seed and includes a coding and numerical item when possible', () => {
  const options = { count: 6, durationMinutes: 20, seed: 123, now: Date.parse('2026-12-17T04:00:00.000Z') };
  const first = buildTimedAssessment('quantitative-analyst', options);
  const second = buildTimedAssessment('quantitative-analyst', options);
  assert.equal(first.valid, true);
  assert.deepEqual(first.session.questions.map(item => item.id), second.session.questions.map(item => item.id));
  assert.ok(first.session.questions.some(item => item.type === 'coding'));
  assert.ok(first.session.questions.some(item => item.type === 'numeric'));
  assert.equal(Date.parse(first.session.deadlineAt) - Date.parse(first.session.startedAt), 20 * 60_000);
  assert.ok(first.session.questions.every((item, index) => item.sequence === index + 1));
});

test('Stage T rejects invalid role, question count, and duration values', () => {
  assert.equal(buildTimedAssessment('unknown-role').valid, false);
  assert.equal(buildTimedAssessment('quantitative-analyst', { count: 3 }).valid, false);
  assert.equal(buildTimedAssessment('quantitative-analyst', { count: 11 }).valid, false);
  assert.equal(buildTimedAssessment('quantitative-analyst', { durationMinutes: 4 }).valid, false);
  assert.equal(buildTimedAssessment('quantitative-analyst', { durationMinutes: 61 }).valid, false);
});

test('Stage T multiple-choice and numeric grading use exact answers and stated tolerances', () => {
  const bank = getTechnicalQuestionBank('quantitative-analyst');
  const mcq = bank.find(item => item.id === 'probability-standard-score');
  assert.equal(gradeTechnicalAnswer(mcq, 2).score, 1);
  assert.equal(gradeTechnicalAnswer(mcq, 1).score, 0);
  const numeric = bank.find(item => item.id === 'portfolio-volatility');
  assert.equal(gradeTechnicalAnswer(numeric, '14.7').correct, true);
  assert.equal(gradeTechnicalAnswer(numeric, '20').correct, false);
  assert.equal(gradeTechnicalAnswer(numeric, '').valid, false);
  assert.equal(gradeTechnicalAnswer(bank.find(item => item.type === 'coding'), 'print(1)').manualRunRequired, true);
});

test('Stage T weighted assessment score respects point weights, unanswered questions, and timeout status', () => {
  const built = buildTimedAssessment('quantitative-analyst', { count: 6, durationMinutes: 20, seed: 123, now: 1_800_000_000_000 });
  const session = built.session;
  const questionA = session.questions[0];
  const questionB = session.questions[1];
  session.responses = [
    { questionId: questionA.id, score: 1, answer: 'a' },
    { questionId: questionB.id, score: 0.5, answer: 'b' }
  ];
  const result = finalizeTimedAssessment(session, { timedOut: true, completedAt: '2026-12-17T05:00:00.000Z' });
  const expectedPoints = questionA.points + questionB.points * 0.5;
  assert.equal(result.pointsEarned, Number(expectedPoints.toFixed(2)));
  assert.equal(result.answered, 2);
  assert.equal(result.total, 6);
  assert.equal(result.timedOut, true);
  assert.equal(result.responses.length, 6);
  assert.ok(result.responses.some(item => item.feedback.includes('Not answered')));
});

test('Stage T deadline calculation is stable and clamps expired sessions to zero', () => {
  const session = { deadlineAt: '2026-12-17T05:00:30.000Z' };
  assert.equal(getAssessmentRemainingSeconds(session, Date.parse('2026-12-17T05:00:00.000Z')), 30);
  assert.equal(getAssessmentRemainingSeconds(session, Date.parse('2026-12-17T05:01:00.000Z')), 0);
  assert.equal(getAssessmentRemainingSeconds({}, Date.now()), 0);
});

test('Stage T case study answers are checked against transparent numerical tolerances', () => {
  const cases = getCaseStudies();
  assert.equal(cases.length, 4);
  const portfolio = cases.find(item => item.id === 'portfolio-risk-review');
  assert.equal(gradeCaseStudyAnswer(portfolio, portfolio.expected.toFixed(2)).correct, true);
  assert.equal(gradeCaseStudyAnswer(portfolio, '20').correct, false);
  assert.equal(gradeCaseStudyAnswer(portfolio, 'abc').valid, false);
  assert.ok(cases.every(item => item.explanation && item.followUp));
});

test('Stage T application records are validated, bounded, and URLs allow HTTPS only', () => {
  const normalized = normalizeProfessionalDevelopment({ applications: [
    { id: 'application-12345678', company: 'A', role: 'Analyst', status: 'applied', url: 'http://insecure.test' },
    { id: 'application-abcdefgh', company: 'B', role: 'Developer', status: 'invented' },
    { id: 'application-abcdefgh2', company: 'C', role: 'Risk', status: 'interview', url: 'https://example.com/job' }
  ] });
  assert.equal(normalized.applications.length, 2);
  assert.equal(normalized.applications[0].url, '');
  assert.equal(normalized.applications[1].url, 'https://example.com/job');
  assert.deepEqual(APPLICATION_STATUSES.map(item => item.id), ['saved','preparing','applied','screening','interview','offer','rejected','withdrawn']);
  assert.equal(normalizeRepositoryUrl('https://github.com/example/project'), 'https://github.com/example/project');
  assert.equal(normalizeRepositoryUrl('https://evil.example/repo'), '');
  assert.equal(normalizeRepositoryUrl('http://github.com/example/project'), '');
});

test('Stage T migration supplies resume defaults and filters invalid records and unsafe external links', () => {
  const migrated = normalizeProfessionalDevelopment({
    resume: { headline: 'Quantitative learner', summary: '<script>x</script>', extraField: 'ignored' },
    portfolioLinks: [
      { itemId: 'guided:returns', repositoryUrl: 'https://github.com/me/returns', demoUrl: 'javascript:alert(1)', description: 'Project' },
      { itemId: '../invalid', repositoryUrl: 'https://github.com/me' }
    ], applications: [{ id: 'bad-id', company: 'X', role: 'Y', status: 'applied' }],
    timedAssessmentHistory: [{ id: 'bad', roleId: 'fake', score: 200, total: 1, responses: [], completedAt: 'date' }]
  });
  assert.equal(migrated.resume.headline, 'Quantitative learner');
  assert.equal(migrated.resume.email, '');
  assert.equal('extraField' in migrated.resume, false);
  assert.equal(migrated.portfolioLinks.length, 1);
  assert.equal(migrated.portfolioLinks[0].demoUrl, '');
  assert.equal(migrated.applications.length, 0);
  assert.equal(migrated.timedAssessmentHistory.length, 0);
});

test('Stage T resume and portfolio exports include saved information without inventing employment or credentials', () => {
  const course = courseCatalog.find(item => item.id === 'mathematical-foundations');
  const state = sampleState({
    completedLessons: course.lessons.map(item => `${course.id}:${item.id}`),
    careerDevelopment: { targetRole: 'quantitative-analyst', featuredPortfolioItemIds: [`course:${course.id}`], interviewResponses: [] },
    professionalDevelopment: { resume: { ...DEFAULT_RESUME, headline: 'Junior Quantitative Analyst', summary: 'Applied probability and Python to analyze synthetic data.', education: 'BSc Mathematics', technicalSkills: 'Python, Probability' }, applications: [], portfolioLinks: [{ itemId: `course:${course.id}`, repositoryUrl: 'https://github.com/user/project', demoUrl: '', description: 'Course project.' }] }
  });
  const markdown = buildResumeMarkdown(state);
  const html = buildResumeHtml(state);
  const portfolio = buildPortfolioMarkdown(state);
  assert.match(markdown, /Jordan Analyst/);
  assert.match(markdown, /BSc Mathematics/);
  assert.match(markdown, /Mathematical Foundations/);
  assert.match(markdown, /github\.com\/user\/project/);
  assert.match(portfolio, /github\.com\/user\/project/);
  assert.doesNotMatch(markdown, /Certified Quantitative Analyst/);
  assert.match(html, /Junior Quantitative Analyst/);
});

test('Stage T HTML resume escapes untrusted profile and resume content', () => {
  const html = buildResumeHtml(sampleState({ profile: { name: '<script>alert(1)</script>', careerGoal: 'Quantitative Analyst' }, professionalDevelopment: { resume: { ...DEFAULT_RESUME, headline: '<img src=x onerror=alert(1)>', summary: '<script>bad()</script>' } } }));
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;script&gt;bad\(\)&lt;\/script&gt;/);
});

test('Stage T readiness snapshot does not manufacture competency or experience evidence', () => {
  const snapshot = buildProfessionalSnapshot(sampleState());
  assert.equal(snapshot.competencies.readinessScore, null);
  assert.equal(snapshot.resumeComplete, 0);
  assert.equal(snapshot.portfolio.eligibleCount, 0);
  assert.equal(snapshot.practicedInterviewQuestions, 0);
  assert.equal(snapshot.applicationCount, 0);
  assert.equal(snapshot.latestAssessment, null);
});

test('Stage T page renders the resume builder, portfolio, timed test, cases, and application tracker safely', () => {
  const html = employmentStudioPage(sampleState({ profile: { name: '<script>alert(1)</script>', careerGoal: 'Quantitative Analyst' } }));
  for (const marker of ['Career Launchpad', 'employment-resume-form', 'employment-portfolio', 'employment-assessment-start-form', 'employment-cases', 'employment-application-form']) assert.ok(html.includes(marker), marker);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.match(html, /No featured projects yet/);
  assert.match(html, /No applications added yet/);
});

test('Stage T active assessment page shows the correct answer control and persisted deadline', () => {
  const built = buildTimedAssessment('quantitative-analyst', { count: 6, durationMinutes: 20, seed: 123, now: 1_800_000_000_000 });
  const coding = built.session.questions.find(item => item.type === 'coding');
  const session = { ...built.session, questions: [coding], count: 1 };
  const html = employmentStudioPage(sampleState({ professionalDevelopment: { activeTimedAssessment: session } }));
  assert.match(html, /employment-timer/);
  assert.match(html, /employment-code-answer/);
  assert.match(html, /employment-run-code/);
  assert.match(html, new RegExp(session.deadlineAt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
});

test('Stage T store migrates Stage S records additively and preserves legacy learner progress', async () => {
  const seed = { profile: { name: 'Jordan', careerGoal: 'Quantitative Developer' }, completedLessons: ['mathematical-foundations:functions-notation'], gamification: { totalXP: 1234, achievements: ['first-lesson'] }, careerDevelopment: { targetRole: 'quantitative-developer', featuredPortfolioItemIds: [], interviewResponses: [] }, projectSubmissions: { returns: { report: 'saved' } } };
  const store = await freshStore(seed);
  assert.equal(store.get().professionalDevelopment.resume.headline, '');
  assert.deepEqual(store.get().professionalDevelopment.applications, []);
  assert.deepEqual(store.get().completedLessons, seed.completedLessons);
  assert.equal(store.get().gamification.totalXP, 1234);
  assert.deepEqual(store.get().gamification.achievements, ['first-lesson']);
  assert.equal(store.get().projectSubmissions.returns.report, 'saved');
});

test('Stage T store saves a resume profile and rejects invalid email and insecure links without overwriting saved data', async () => {
  const store = await freshStore({});
  const valid = store.saveProfessionalResume({ headline: 'Quant Analyst', summary: 'I build statistical models.', email: 'jordan@example.com', github: 'https://github.com/jordan' });
  assert.equal(valid.success, true);
  assert.equal(store.get().professionalDevelopment.resume.email, 'jordan@example.com');
  const invalid = store.saveProfessionalResume({ headline: 'Overwrite', email: 'not-an-email', website: 'http://bad.example' });
  assert.equal(invalid.success, false);
  assert.equal(store.get().professionalDevelopment.resume.headline, 'Quant Analyst');
});

test('Stage T portfolio repository links require a real eligible portfolio item and safe host', async () => {
  const course = courseCatalog.find(item => item.id === 'mathematical-foundations');
  const store = await freshStore({ completedLessons: course.lessons.map(item => `${course.id}:${item.id}`) });
  const id = `course:${course.id}`;
  assert.equal(store.saveProfessionalPortfolioLink(id, { repositoryUrl: 'https://evil.example/repo' }).success, false);
  const saved = store.saveProfessionalPortfolioLink(id, { repositoryUrl: 'https://github.com/user/project', demoUrl: 'https://example.com/demo', description: 'Documented model.' });
  assert.equal(saved.success, true);
  assert.equal(store.get().professionalDevelopment.portfolioLinks.length, 1);
  assert.equal(store.saveProfessionalPortfolioLink('research:not-real', {}).success, false);
});

test('Stage T application tracker supports create, status update, delete, and rejects unsafe values', async () => {
  const store = await freshStore({});
  assert.equal(store.saveJobApplication({ company: 'Example Bank', role: 'Quant Analyst', status: 'applied', url: 'http://insecure.example' }).success, false);
  assert.equal(store.saveJobApplication({ company: 'Example Bank', role: 'Quant Analyst', status: 'invented' }).success, false);
  assert.equal(store.saveJobApplication({ company: 'Example Bank', role: 'Quant Analyst', appliedAt: '2026-02-31' }).success, false);
  assert.equal(store.saveJobApplication({ company: 'Example Bank', role: 'Quant Analyst', deadline: '17-12-2026' }).success, false);
  const created = store.saveJobApplication({ company: 'Example Bank', role: 'Quant Analyst', status: 'saved', url: 'https://example.com/jobs/1', appliedAt: '2026-12-17', deadline: '2027-01-15' });
  assert.equal(created.success, true);
  assert.equal(store.get().professionalDevelopment.applications.length, 1);
  assert.equal(store.updateJobApplicationStatus(created.application.id, 'interview').success, true);
  assert.equal(store.get().professionalDevelopment.applications[0].status, 'interview');
  assert.equal(store.updateJobApplicationStatus(created.application.id, 'invalid').success, false);
  assert.equal(store.deleteJobApplication(created.application.id).success, true);
  assert.equal(store.get().professionalDevelopment.applications.length, 0);
});

test('Stage T timed assessment persists active session, validates responses, and calculates completion result', async () => {
  const store = await freshStore({});
  const built = buildTimedAssessment('quantitative-analyst', { count: 6, durationMinutes: 20, seed: 123 });
  assert.equal(store.startTimedAssessment(built.session).success, true);
  assert.equal(store.startTimedAssessment(built.session).success, false);
  const session = store.get().professionalDevelopment.activeTimedAssessment;
  const question = session.questions[session.currentIndex];
  assert.equal(store.recordTimedAssessmentResponse({ questionId: 'wrong-id', answer: '0', score: 1 }).success, false);
  assert.equal(store.recordTimedAssessmentResponse({ questionId: question.id, answer: '0', score: 2 }).success, false);
  assert.equal(store.recordTimedAssessmentResponse({ questionId: question.id, answer: '0', score: 0, feedback: 'Review.' }).success, true);
  assert.equal(store.recordTimedAssessmentResponse({ questionId: question.id, answer: '0', score: 1 }).success, false);
  assert.equal(store.advanceTimedAssessment().success, true);
  assert.equal(store.get().professionalDevelopment.activeTimedAssessment.currentIndex, 1);
});

test('Stage T completed technical assessments persist weighted history and clear active session', async () => {
  const store = await freshStore({});
  const built = buildTimedAssessment('quantitative-analyst', { count: 4, durationMinutes: 10, seed: 29 });
  store.startTimedAssessment(built.session);
  for (const question of built.session.questions) {
    const answer = question.type === 'mcq' ? String(question.correctIndex) : question.type === 'numeric' ? String(question.expected) : question.starterCode.replace('returns = None', 'returns = prices[1:] / prices[:-1] - 1').replace('sample_volatility = None', 'sample_volatility = np.std(returns, ddof=1)').replace('var_95 = None', 'var_95 = -np.quantile(returns, 0.05)');
    store.recordTimedAssessmentResponse({ questionId: question.id, answer, score: 1, feedback: 'Passed' });
    const advanced = store.advanceTimedAssessment();
    if (advanced.attempt) break;
  }
  assert.equal(store.get().professionalDevelopment.activeTimedAssessment, null);
  assert.equal(store.get().professionalDevelopment.timedAssessmentHistory.length, 1);
  assert.equal(store.get().professionalDevelopment.timedAssessmentHistory[0].score, 100);
});

test('Stage T timeout finalization counts unanswered questions as zero and retains the result', async () => {
  const store = await freshStore({});
  const built = buildTimedAssessment('quantitative-analyst', { count: 4, durationMinutes: 5, seed: 31, now: Date.now() - 600_000 });
  store.startTimedAssessment(built.session);
  assert.equal(store.recordTimedAssessmentResponse({ questionId: built.session.questions[0].id, answer: '0', score: 1 }).success, false);
  const finished = store.finishTimedAssessment(true);
  assert.equal(finished.success, true);
  assert.equal(finished.attempt.timedOut, true);
  assert.equal(finished.attempt.answered, 0);
  assert.equal(store.get().professionalDevelopment.timedAssessmentHistory.length, 1);
});

test('Stage T case study attempts are saved with their answer and score', async () => {
  const store = await freshStore({});
  assert.equal(store.recordCaseStudyAttempt({ caseId: 'unknown', answer: 5, correct: true }).success, false);
  const item = getCaseStudies()[0];
  const result = store.recordCaseStudyAttempt({ caseId: item.id, answer: item.expected.toFixed(2), correct: true, feedback: 'Correct.' });
  assert.equal(result.success, true);
  assert.equal(store.get().professionalDevelopment.caseStudyAttempts[0].score, 100);
});

test('Stage T reset preserves resume and job applications but clears learning-derived assessment and portfolio links', async () => {
  const seed = { professionalDevelopment: {
    resume: { headline: 'Quant Researcher' },
    applications: [{ id: 'application-12345678', company: 'Bank', role: 'Analyst', status: 'applied' }],
    portfolioLinks: [{ itemId: 'guided:returns', repositoryUrl: 'https://github.com/me/returns' }],
    timedAssessmentHistory: [{ id: 'a1', roleId: 'quantitative-analyst', score: 80, total: 4, responses: [], completedAt: '2026-12-17T00:00:00Z' }], caseStudyAttempts: [{ caseId: 'portfolio-risk-review', score: 100 }]
  } };
  const store = await freshStore(seed);
  store.resetProgress();
  assert.equal(store.get().professionalDevelopment.resume.headline, 'Quant Researcher');
  assert.equal(store.get().professionalDevelopment.applications.length, 1);
  assert.equal(store.get().professionalDevelopment.portfolioLinks.length, 0);
  assert.equal(store.get().professionalDevelopment.timedAssessmentHistory.length, 0);
  assert.equal(store.get().professionalDevelopment.caseStudyAttempts.length, 0);
});
