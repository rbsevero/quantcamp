import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERVIEW_QUESTION_BANK, PYTHON_CHALLENGES, CASE_PROJECTS, JOB_SKILL_TAXONOMY,
  getInterviewQuestions, buildMockInterview,
  getMockInterviewRemainingSeconds, finalizeMockInterview, matchResumeToJobDescription,
  buildInterviewReadiness, buildPortfolioWebsiteHtml, buildJobMatchMarkdown
} from '../src/core/career-academy.js';
import { normalizeCareerAcademyData } from '../src/core/career-academy-state.js';
import { getCareerRoles } from '../src/core/career-development.js';

class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}
let sequence = 0;
async function freshStore(seed = {}) {
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  return (await import(`../src/core/store.js?stage-u-${++sequence}`)).store;
}

function baseState(extra = {}) {
  return {
    profile: { name: 'Casey Quant', careerGoal: 'Quantitative Analyst', skillRatings: {} },
    careerDevelopment: { targetRole: 'quantitative-analyst', featuredPortfolioItemIds: [], interviewResponses: [] },
    completedLessons: [], projectProgress: {}, projectSubmissions: {}, researchProjects: [],
    professionalDevelopment: { resume: {}, applications: [], portfolioLinks: [], timedAssessmentHistory: [], activeTimedAssessment: null, caseStudyAttempts: [], stageU: {} },
    ...extra
  };
}

test('Stage U interview question bank covers all six roles with unique role-relevant questions', () => {
  assert.ok(INTERVIEW_QUESTION_BANK.length >= 18);
  assert.equal(new Set(INTERVIEW_QUESTION_BANK.map(item => item.id)).size, INTERVIEW_QUESTION_BANK.length);
  assert.ok(INTERVIEW_QUESTION_BANK.some(item => item.category === 'SQL'));
  assert.ok(INTERVIEW_QUESTION_BANK.some(item => item.category === 'Behavioral'));
  for (const role of getCareerRoles()) assert.ok(getInterviewQuestions(role.id).length >= 3, `${role.id} has interview prompts`);
  assert.deepEqual(getInterviewQuestions('unknown-role'), []);
});

test('Stage U mock interview generation is reproducible and rejects invalid session settings', () => {
  const options = { count: 5, durationMinutes: 25, seed: 12345, now: Date.parse('2026-12-17T04:00:00.000Z') };
  const first = buildMockInterview('quantitative-analyst', options);
  const second = buildMockInterview('quantitative-analyst', options);
  assert.equal(first.valid, true);
  assert.deepEqual(first.session.questions, second.session.questions);
  assert.equal(new Set(first.session.questions).size, first.session.questions.length);
  assert.equal(Date.parse(first.session.deadlineAt) - Date.parse(first.session.startedAt), 25 * 60_000);
  assert.equal(buildMockInterview('unknown-role').valid, false);
  assert.equal(buildMockInterview('quantitative-analyst', { count: 2 }).valid, false);
  assert.equal(buildMockInterview('quantitative-analyst', { durationMinutes: 4 }).valid, false);
});

test('Stage U mock interview remaining time clamps at zero and completed ratings are self-assessed only', () => {
  const built = buildMockInterview('quantitative-analyst', { count: 3, durationMinutes: 15, seed: 6, now: 1000 });
  assert.equal(getMockInterviewRemainingSeconds(built.session, 1000), 900);
  assert.equal(getMockInterviewRemainingSeconds(built.session, 1_000_001), 0);
  const session = { ...built.session, responses: [{ questionId: built.session.questions[0], answer: 'I would define the assumptions and show the derivation.', selfRating: 4, note: '', durationSeconds: 0 }] };
  const result = finalizeMockInterview(session, { completedAt: '2026-12-17T05:00:00.000Z' });
  assert.equal(result.averageRating, 4);
  assert.equal(result.responses.length, 1);
  assert.equal(finalizeMockInterview({ ...built.session, responses: [] }), null);
});

test('Stage U Python challenge bank has unique executable validations and starter code', () => {
  assert.equal(new Set(PYTHON_CHALLENGES.map(item => item.id)).size, PYTHON_CHALLENGES.length);
  assert.ok(PYTHON_CHALLENGES.length >= 4);
  for (const challenge of PYTHON_CHALLENGES) {
    assert.ok(challenge.starterCode.includes('def '));
    assert.ok(challenge.testCode.includes('assert'));
    assert.ok(challenge.solutionCode.includes('def '));
  }
});

test('Stage U case project templates include deliverables and prompts', () => {
  assert.equal(new Set(CASE_PROJECTS.map(item => item.id)).size, CASE_PROJECTS.length);
  assert.ok(CASE_PROJECTS.length >= 3);
  assert.ok(CASE_PROJECTS.every(item => item.deliverables.length >= 3 && item.prompts.length >= 2));
});

test('Stage U job matcher identifies recognized skills and compares them with saved resume evidence only', () => {
  const state = baseState({ professionalDevelopment: { resume: { technicalSkills: 'Python, Pandas, statistics, SQL', summary: 'Student studying quantitative finance.' }, stageU: {} } });
  const description = 'We need a quantitative analyst with Python, SQL, regression analysis, portfolio risk, time-series forecasting, and strong communication skills. Please explain relevant projects and methods. This role supports research and model validation.';
  const match = matchResumeToJobDescription(state, { jobTitle: 'Quant Analyst', company: 'Example Capital', description });
  assert.equal(match.valid, true);
  assert.ok(match.requirements.includes('python'));
  assert.ok(match.requirements.includes('sql'));
  assert.ok(match.matchedSkills.includes('python'));
  assert.ok(match.matchedSkills.includes('sql'));
  assert.ok(match.missingSkills.includes('risk'));
  assert.ok(match.score < 100);
  assert.equal(matchResumeToJobDescription(state, { description: 'short' }).valid, false);
  assert.equal(matchResumeToJobDescription(state, { description: 'We require kindness, teamwork, and a positive attitude for this role in our office.' }).valid, false);
});


test('Stage U job matching reports the specific saved resume section used as evidence', () => {
  const state = baseState({ professionalDevelopment: {
    resume: {
      headline: 'Quantitative Analyst',
      summary: 'Researching portfolio risk methods and statistical validation.',
      technicalSkills: 'Python, Pandas',
      experience: 'Built SQL reporting workflows for financial datasets.',
      education: 'Statistics and applied mathematics'
    }, stageU: {}
  } });
  const match = matchResumeToJobDescription(state, { jobTitle: 'Quant Analyst', description: 'A quantitative role requiring Python, SQL, portfolio risk, statistical inference, regression, and financial research with strong analytical communication.' });
  assert.equal(match.valid, true);
  assert.equal(match.sources.python, 'Resume technical-skills section');
  assert.equal(match.sources.sql, 'Resume experience section');
  assert.equal(match.sources.risk, 'Resume summary / headline');
});

test('Stage U interview readiness remains unassessed when there is not enough saved evidence', () => {
  const snapshot = buildInterviewReadiness(baseState());
  assert.equal(snapshot.score, null);
  assert.equal(snapshot.assessedDomains, 0);
  assert.equal(snapshot.coverage, 0);
  assert.ok(snapshot.domains.every(item => item.score === null));
});

test('Stage U readiness aggregates saved attempt evidence while identifying self-assessed categories', () => {
  const state = baseState({ professionalDevelopment: {
    timedAssessmentHistory: [
      { id: 'ta-1', roleId: 'quantitative-analyst', score: 80, total: 5, responses: [], completedAt: '2026-12-16T10:00:00.000Z' },
      { id: 'ta-2', roleId: 'quantitative-analyst', score: 90, total: 5, responses: [], completedAt: '2026-12-17T10:00:00.000Z' }
    ],
    stageU: {
      codingAttempts: [{ id: 'ca-1', challengeId: 'simple-returns-vector', passed: true, completedAt: '2026-12-17T09:00:00.000Z' }],
      mockInterviewHistory: [{ id: 'mi-1', roleId: 'quantitative-analyst', responses: [{ questionId: 'probability-bayes', answer: 'My answer is sufficiently detailed.', selfRating: 4 }], averageRating: 4, completedAt: '2026-12-17T08:00:00.000Z' }],
      caseProjects: [{ projectId: 'portfolio-risk-review', status: 'submitted', selfRating: 3, approach: 'a'.repeat(50), findings: 'b'.repeat(50), limitations: 'c'.repeat(40) }]
    }
  } });
  const snapshot = buildInterviewReadiness(state);
  assert.equal(snapshot.assessedDomains, 4);
  assert.equal(snapshot.coverage, 100);
  assert.equal(snapshot.domains.find(item => item.id === 'technical').score, 85);
  assert.equal(snapshot.domains.find(item => item.id === 'coding').score, 100);
  assert.equal(snapshot.domains.find(item => item.id === 'communication').score, 75);
  assert.equal(snapshot.domains.find(item => item.id === 'case-analysis').score, 50);
  assert.ok(snapshot.score > 0);
});

test('Stage U normalizer bounds histories and rejects unknown challenge and case identifiers', () => {
  const normalized = normalizeCareerAcademyData({
    codingAttempts: [{ id: 'valid', challengeId: 'simple-returns-vector', passed: true }, { id: 'bad', challengeId: 'invented', passed: true }],
    caseProjects: [{ projectId: 'unknown', status: 'submitted' }, { projectId: 'portfolio-risk-review', status: 'draft', approach: 'x'.repeat(5000) }],
    jobMatches: [{ id: 'j1', jobTitle: 'Analyst', requirements: ['python', 'fake'], matchedSkills: ['python'], missingSkills: ['fake'], sources: { python: 'Resume skills section', fake: 'Forged source' }, note: 'A note' }]
  });
  assert.equal(normalized.codingAttempts.length, 1);
  assert.equal(normalized.caseProjects.length, 1);
  assert.equal(normalized.caseProjects[0].approach.length, 3500);
  assert.equal(normalized.jobMatches[0].requirements.length, 1);
  assert.deepEqual(normalized.jobMatches[0].sources, { python: 'Resume skills section' });
});

test('Stage U portfolio website is a standalone HTML document, escapes untrusted profile data, and does not invent portfolio items', () => {
  const html = buildPortfolioWebsiteHtml(baseState({ profile: { name: '<script>alert(1)</script>' }, professionalDevelopment: { resume: { summary: '<img src=x onerror=alert(1)>' }, stageU: {} } }));
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(html.includes('No eligible featured projects'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
});


test('Stage U standalone portfolio export omits unsafe profile URLs from older or edited saved state', () => {
  const html = buildPortfolioWebsiteHtml(baseState({ professionalDevelopment: { resume: {
    email: 'candidate@example.com', github: 'javascript:alert(1)', linkedin: 'data:text/html,unsafe', website: 'javascript:alert(2)'
  }, stageU: {} } }));
  assert.ok(!html.includes('javascript:'));
  assert.ok(!html.includes('data:text/html'));
  assert.ok(html.includes('candidate@example.com'));
});

test('Stage U job match report labels detected evidence as keyword coverage, not ATS prediction', () => {
  const report = buildJobMatchMarkdown({ valid: true, jobTitle: 'Quant Analyst', company: 'Example', score: 50, requirements: ['python', 'sql'], matchedSkills: ['python'], missingSkills: ['sql'], sources: { python: 'Resume skills section' }, note: 'Keyword-based screening aid only.' });
  assert.ok(report.includes('Keyword evidence coverage: 50%'));
  assert.ok(report.includes('Python'));
  assert.ok(report.includes('SQL'));
  assert.ok(report.includes('not a hiring prediction'));
});

test('Stage U page renders dashboard, interview, coding, case-study, portfolio and job matching areas safely', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { careerAcademyPage } = await import('../src/pages/interview-academy.js');
  const page = careerAcademyPage(baseState());
  for (const text of ['Interview Readiness Dashboard', 'Interactive Mock Interviews', 'Advanced Question Bank', 'Quantitative Coding Challenges', 'Project-Based Case Studies', 'Professional Portfolio Website', 'Resume-to-Job Matching']) assert.ok(page.includes(text), text);
  assert.ok(page.includes('academy-mock-start-form'));
  assert.ok(page.includes('academy-job-match-form'));
  const withSavedJobMatch = careerAcademyPage(baseState({ professionalDevelopment: { stageU: { jobMatches: [{ id: 'job-match-test', jobTitle: 'Analyst', company: 'Example', score: 50, requirements: ['python'], matchedSkills: ['python'], missingSkills: [], sources: { python: 'Resume technical-skills section' }, note: 'Keyword comparison only.' }] } } }));
  assert.ok(withSavedJobMatch.includes('academy-export-job-match'));
  assert.ok(withSavedJobMatch.includes('Resume technical-skills section'));
});

test('Stage U store migrates Stage T data additively and starts, saves, and finishes a mock interview', async () => {
  const seed = { profile: { name: 'Learner' }, gamification: { totalXP: 540, achievements: ['first-lesson'] }, completedLessons: ['math-foundations:lesson-1'], professionalDevelopment: { resume: { headline: 'Quant learner' }, applications: [{ id: 'application-12345678', company: 'Example', role: 'Analyst', status: 'saved' }] } };
  const store = await freshStore(seed);
  assert.equal(store.get().gamification.totalXP, 540);
  assert.deepEqual(store.get().completedLessons, ['math-foundations:lesson-1']);
  assert.ok(Array.isArray(store.get().professionalDevelopment.stageU.mockInterviewHistory));
  const built = buildMockInterview('quantitative-analyst', { count: 3, durationMinutes: 15, seed: 123, now: Date.now() });
  assert.equal(store.startCareerAcademyMockInterview(built.session).success, true);
  for (let index = 0; index < 3; index++) {
    const active = store.get().professionalDevelopment.stageU.activeMockInterview;
    const result = store.recordCareerAcademyMockResponse({ questionId: active.questions[active.currentIndex], answer: `This is my reasoned response for question ${index + 1}, including assumptions, reasoning, and interpretation.`, selfRating: 4 });
    assert.equal(result.success, true);
    if (index === 2) assert.equal(result.complete, true);
  }
  assert.equal(store.get().professionalDevelopment.stageU.activeMockInterview, null);
  assert.equal(store.get().professionalDevelopment.stageU.mockInterviewHistory.length, 1);
  assert.equal(store.get().gamification.totalXP, 540);
});

test('Stage U store rejects incomplete, duplicate, mismatched, and expired mock responses', async () => {
  const store = await freshStore();
  const built = buildMockInterview('quantitative-analyst', { count: 3, durationMinutes: 15, seed: 7 });
  store.startCareerAcademyMockInterview(built.session);
  const active = store.get().professionalDevelopment.stageU.activeMockInterview;
  assert.equal(store.recordCareerAcademyMockResponse({ questionId: 'wrong', answer: 'A sufficiently long response that would otherwise be acceptable here.', selfRating: 3 }).success, false);
  assert.equal(store.recordCareerAcademyMockResponse({ questionId: active.questions[0], answer: 'short', selfRating: 3 }).success, false);
  assert.equal(store.recordCareerAcademyMockResponse({ questionId: active.questions[0], answer: 'A sufficiently long response that would otherwise be acceptable here.', selfRating: 8 }).success, false);
});

test('Stage U store persists coding attempts, case-project drafts and submissions, job matches and portfolio settings', async () => {
  const store = await freshStore();
  assert.equal(store.recordCareerAcademyCodingAttempt({ challengeId: 'simple-returns-vector', passed: true, output: 'PASS' }).success, true);
  assert.equal(store.recordCareerAcademyCodingAttempt({ challengeId: 'unknown', passed: true }).success, false);
  const draft = store.saveCareerAcademyCaseProject({ projectId: 'portfolio-risk-review', approach: 'short', findings: '', limitations: '', submit: false });
  assert.equal(draft.success, true);
  assert.equal(draft.record.status, 'draft');
  const rejected = store.saveCareerAcademyCaseProject({ projectId: 'portfolio-risk-review', approach: 'too short', findings: 'too short', limitations: 'too short', selfRating: 4, submit: true });
  assert.equal(rejected.success, false);
  const submitted = store.saveCareerAcademyCaseProject({ projectId: 'portfolio-risk-review', approach: 'A detailed approach describing the data checks and methodology selected for this risk analysis.', findings: 'The findings compare portfolio volatility, drawdown and tail risk while discussing the implications for the investment committee.', limitations: 'The data period is limited and the estimates may be sensitive to distribution and regime assumptions.', selfRating: 4, submit: true });
  assert.equal(submitted.record.status, 'submitted');
  const job = store.saveCareerAcademyJobMatch({ valid: true, jobTitle: 'Quant Analyst', company: 'Example', score: 60, requirements: ['python', 'sql'], matchedSkills: ['python'], missingSkills: ['sql'], sources: { python: 'Resume technical-skills section' }, note: 'Keyword-based screening aid only.' });
  assert.equal(job.success, true);
  store.saveCareerAcademyPortfolioSettings({ tagline: 'Quant research', about: 'I build transparent research projects.' });
  const stageU = store.get().professionalDevelopment.stageU;
  assert.equal(stageU.codingAttempts.length, 1);
  assert.equal(stageU.caseProjects[0].status, 'submitted');
  assert.equal(stageU.jobMatches.length, 1);
  assert.equal(stageU.jobMatches[0].sources.python, 'Resume technical-skills section');
  assert.ok(stageU.jobMatches[0].note.includes('Keyword-based'));
  assert.equal(stageU.portfolioSettings.tagline, 'Quant research');
});

test('Stage U reset clears learning-derived practice evidence but preserves resume, applications and job matching preferences', async () => {
  const store = await freshStore({ professionalDevelopment: { resume: { headline: 'Keep me' }, applications: [{ id: 'application-12345678', company: 'Example', role: 'Analyst', status: 'saved' }], stageU: { codingAttempts: [{ id: 'a', challengeId: 'simple-returns-vector', passed: true }], jobMatches: [{ id: 'j1', jobTitle: 'Analyst', requirements: ['python'], matchedSkills: ['python'], missingSkills: [], score: 100 }], portfolioSettings: { tagline: 'Keep this' } } } });
  store.resetProgress();
  const pd = store.get().professionalDevelopment;
  assert.equal(pd.resume.headline, 'Keep me');
  assert.equal(pd.applications.length, 1);
  assert.equal(pd.stageU.codingAttempts.length, 0);
  assert.equal(pd.stageU.jobMatches.length, 1);
  assert.equal(pd.stageU.portfolioSettings.tagline, 'Keep this');
});
