import test from 'node:test';
import assert from 'node:assert/strict';
import { courseCatalog } from '../src/data/curriculum.js';
import {
  getCareerRoles, isCareerRoleId, normalizeCareerDevelopment, resolveCareerRole,
  buildCareerCompetencyProfile, buildCareerRoadmap, buildCareerPortfolio,
  getCareerInterviewQuestions, buildCareerExport, buildCareerProfileMarkdown
} from '../src/core/career-development.js';

class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

let storeSequence = 0;
async function freshStore(seed = {}) {
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  return (await import(`../src/core/store.js?stage-s-${++storeSequence}`)).store;
}

function evidenceState(domainCourseId = 'probability-introduction', score = true, count = 3) {
  const course = courseCatalog.find(item => item.id === domainCourseId);
  const lesson = course.lessons[0];
  return {
    profile: { name: 'Learner', level: 'Beginner', careerGoal: 'Quantitative Analyst', weeklyHours: 6, skillRatings: {} },
    completedLessons: [], lessonChecks: Array.from({ length: count }, (_, index) => ({
      courseId: course.id, lessonId: lesson.id, correct: typeof score === 'boolean' ? score : index < Math.round(count * score),
      at: `2026-12-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`
    })),
    practiceAttempts: [], examAttempts: [], codingAttempts: [], interactiveExerciseAttempts: [],
    lessonMastery: {}, researchProjects: [], projectProgress: {}, projectSubmissions: {},
    careerDevelopment: { targetRole: 'quantitative-analyst', featuredPortfolioItemIds: [], interviewResponses: [] }
  };
}

function completeCourseState(courseId = 'mathematical-foundations') {
  const course = courseCatalog.find(item => item.id === courseId);
  return course.lessons.map(lesson => `${course.id}:${lesson.id}`);
}

test('Stage S career role catalog contains six unique roles with valid skill domains and learning paths', () => {
  const roles = getCareerRoles();
  assert.equal(roles.length, 6);
  assert.equal(new Set(roles.map(role => role.id)).size, roles.length);
  assert.ok(roles.every(role => role.domains.length >= 4 && role.pathways.length >= 4));
  assert.ok(roles.every(role => role.questions.length >= 6));
  assert.ok(roles.every(role => Math.abs(Object.values(role.weights).reduce((a, b) => a + b, 0) - 100) < 0.001));
  assert.ok(roles.every(role => role.domains.every(id => ['mathematics','probability','programming','markets','quantFinance','risk','research'].includes(id))));
});

test('Stage S resolves legacy profile career objectives without changing their original labels', () => {
  const state = { profile: { careerGoal: 'Quantitative Researcher' }, careerDevelopment: {} };
  assert.equal(resolveCareerRole(state).id, 'quantitative-researcher');
  assert.equal(normalizeCareerDevelopment({}, 'Quantitative Risk Analyst').targetRole, 'quantitative-risk-analyst');
  assert.equal(isCareerRoleId('quantitative-developer'), true);
  assert.equal(isCareerRoleId('made-up-role'), false);
});

test('Stage S does not invent competency scores for an unassessed learner', () => {
  const profile = buildCareerCompetencyProfile({ profile: { careerGoal: 'Quantitative Analyst', skillRatings: {} } });
  assert.equal(profile.readinessScore, null);
  assert.equal(profile.coveragePct, 0);
  assert.ok(profile.domains.every(domain => domain.score === null && domain.evidenceStatus === 'unassessed'));
});

test('Stage S keeps self-reported skill ratings separate from performance evidence', () => {
  const state = { profile: { careerGoal: 'Quantitative Analyst', skillRatings: { probability: 5, programming: 3 } }, careerDevelopment: {} };
  const profile = buildCareerCompetencyProfile(state);
  const probability = profile.domains.find(item => item.id === 'probability');
  assert.equal(probability.score, 100);
  assert.equal(probability.evidenceStatus, 'self-reported');
  assert.equal(profile.readinessScore, null);
  assert.equal(profile.coveragePct, 0);
});

test('Stage S marks domains measured only after at least two lesson-linked performance records', () => {
  const state = evidenceState('probability-introduction', true, 2);
  const profile = buildCareerCompetencyProfile(state);
  const probability = profile.domains.find(item => item.id === 'probability');
  assert.equal(probability.score, 100);
  assert.equal(probability.evidenceStatus, 'measured');
  assert.equal(probability.evidenceCount, 2);
  assert.equal(profile.readinessScore, 100);
  assert.ok(profile.coveragePct > 0 && profile.coveragePct < 100);
});

test('Stage S competency score aggregates multiple evidence sources without using completion as a score', () => {
  const state = evidenceState('python-fundamentals', true, 2);
  const course = courseCatalog.find(item => item.id === 'python-fundamentals');
  const lessonId = course.lessons[0].id;
  state.codingAttempts = [{ courseId: course.id, lessonId, correct: false, at: '2026-12-03T10:00:00.000Z' }];
  const profile = buildCareerCompetencyProfile({ ...state, completedLessons: [`${course.id}:${lessonId}`] }, 'quantitative-developer');
  const programming = profile.domains.find(item => item.id === 'programming');
  assert.equal(programming.evidenceCount, 3);
  assert.equal(programming.sourceCounts['coding challenge'], 1);
  assert.equal(programming.completedLessons, 1);
  assert.ok(programming.score < 100);
});

test('Stage S roadmap prioritizes measured skill gaps before unassessed domains', () => {
  const state = evidenceState('probability-introduction', false, 4);
  const roadmap = buildCareerRoadmap(state, 'quantitative-analyst');
  assert.equal(roadmap.recommendations[0].domainId, 'probability');
  assert.equal(roadmap.recommendations[0].status, 'skill-gap');
  assert.ok(roadmap.recommendations.every(item => item.course?.pathId === item.path?.id || !item.course));
  assert.ok(roadmap.recommendations.some(item => item.status === 'evidence-needed'));
});

test('Stage S roadmap links to the next incomplete course without bypassing lesson prerequisites', () => {
  const state = { profile: { careerGoal: 'Quantitative Analyst', skillRatings: {} }, completedLessons: ['mathematical-foundations:functions-notation'], careerDevelopment: {} };
  const roadmap = buildCareerRoadmap(state, 'quantitative-developer');
  const math = roadmap.recommendations.find(item => item.domainId === 'mathematics');
  assert.ok(math.course);
  assert.ok(math.lesson);
  assert.equal(math.lesson.id, 'exponents-logs');
});

test('Stage S portfolio includes only real saved submissions, verified research analyses, and fully completed courses', () => {
  const course = courseCatalog.find(item => item.id === 'mathematical-foundations');
  const state = {
    profile: {},
    careerDevelopment: { featuredPortfolioItemIds: [], interviewResponses: [] },
    projectProgress: { returns: [0, 1, 2, 3] },
    projectSubmissions: { returns: { report: 'Computed returns and volatility; documented limitations.', artifact: 'returns.ipynb' } },
    researchProjects: [
      { id: 'research-a', title: 'Volatility study', researchQuestion: 'Does volatility cluster?', analyses: [{ verification: 'verified' }] },
      { id: 'research-b', title: 'Unverified study', researchQuestion: 'Is there an effect?', analyses: [{ verification: 'unverified' }] }
    ],
    completedLessons: course.lessons.map(lesson => `${course.id}:${lesson.id}`)
  };
  const portfolio = buildCareerPortfolio(state);
  assert.ok(portfolio.items.some(item => item.id === 'guided:returns' && item.eligible));
  assert.ok(portfolio.items.some(item => item.id === 'research:research-a' && item.eligible));
  assert.ok(portfolio.items.some(item => item.id === 'research:research-b' && !item.eligible));
  assert.ok(portfolio.items.some(item => item.id === 'course:mathematical-foundations' && item.eligible));
  assert.equal(portfolio.eligibleCount, 3);
});

test('Stage S unfinished work is not promoted into an eligible portfolio item', () => {
  const portfolio = buildCareerPortfolio({
    projectProgress: { portfolio: [0] },
    projectSubmissions: {},
    researchProjects: [{ id: 'draft', title: 'Draft', researchQuestion: 'Test', analyses: [] }],
    completedLessons: []
  });
  assert.equal(portfolio.eligibleCount, 0);
  assert.equal(portfolio.items.length, 2);
  assert.ok(portfolio.items.every(item => !item.eligible));
});

test('Stage S interview prompts are role-specific and include self-review frameworks', () => {
  const researcher = getCareerInterviewQuestions('quantitative-researcher');
  const developer = getCareerInterviewQuestions('quantitative-developer');
  assert.ok(researcher.some(item => /look-ahead bias/i.test(item.question)));
  assert.ok(developer.some(item => /numerical instability/i.test(item.question)));
  assert.ok(researcher.every(item => item.framework.length > 40));
  assert.notDeepEqual(researcher.map(item => item.id), developer.map(item => item.id));
});

test('Stage S portfolio feature IDs and interview responses are bounded during migration', () => {
  const migration = normalizeCareerDevelopment({
    targetRole: 'not-a-role',
    featuredPortfolioItemIds: ['guided:returns', 'not-allowed', ...Array.from({ length: 50 }, (_, i) => `course:course-${i}`)],
    interviewResponses: [{ roleId: 'quantitative-analyst', questionId: 'communication', answer: 'A'.repeat(5000), confidence: 9 }, { roleId: 'fake', questionId: 'x', answer: 'bad' }]
  }, 'Quantitative Researcher');
  assert.equal(migration.targetRole, 'quantitative-researcher');
  assert.ok(migration.featuredPortfolioItemIds.length <= 40);
  assert.ok(migration.featuredPortfolioItemIds.every(id => /^(guided|research|course):/.test(id)));
  assert.equal(migration.interviewResponses.length, 1);
  assert.equal(migration.interviewResponses[0].answer.length, 4000);
  assert.equal(migration.interviewResponses[0].confidence, 5);
});

test('Stage S career export includes only featured portfolio items and current role interview notes', () => {
  const state = {
    profile: { careerGoal: 'Quantitative Analyst', skillRatings: {} },
    careerDevelopment: { targetRole: 'quantitative-analyst', featuredPortfolioItemIds: ['guided:returns'], interviewResponses: [{ roleId: 'quantitative-analyst', questionId: 'communication', answer: 'I explained the model in plain language.', confidence: 4 }] },
    projectProgress: { returns: [0, 1, 2, 3] },
    projectSubmissions: { returns: { report: 'A documented return analysis.' } },
    researchProjects: [], completedLessons: []
  };
  const result = buildCareerExport(state);
  assert.equal(result.role.id, 'quantitative-analyst');
  assert.equal(result.portfolio.length, 1);
  assert.equal(result.interviewPreparation.length, 1);
  assert.match(buildCareerProfileMarkdown(state), /Evidence-backed competency overview/);
});

test('Stage S career studio renders role selection, competency evidence, portfolio and interview sections safely', async () => {
  globalThis.localStorage = new MemoryStorage({});
  const { careerStudioPage } = await import('../src/pages/career-studio.js?stage-s-career-page');
  const state = {
    profile: { name: '<script>alert(1)</script>', careerGoal: 'Quantitative Analyst', skillRatings: {} },
    careerDevelopment: { targetRole: 'quantitative-analyst', featuredPortfolioItemIds: [], interviewResponses: [] },
    researchProjects: [], projectProgress: {}, projectSubmissions: {}, completedLessons: []
  };
  const html = careerStudioPage(state);
  assert.match(html, /Career pathways &amp; portfolio|Career pathways & portfolio/);
  assert.match(html, /What your learning record demonstrates/);
  assert.match(html, /Show work you have actually completed/);
  assert.match(html, /Prepare to explain your thinking/);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.match(html, /career-target-form/);
});

test('Stage S dashboard includes a compact career-development summary', async () => {
  globalThis.localStorage = new MemoryStorage({});
  const { dashboardPage } = await import('../src/pages/dashboard.js?stage-s-dashboard');
  const html = dashboardPage();
  assert.match(html, /CAREER DEVELOPMENT/);
  assert.match(html, /career pathways/);
});

test('Stage S store migrates Stage R data additively without changing saved course, XP, or research records', async () => {
  const previous = {
    profile: { name: 'Austin', careerGoal: 'Quantitative Researcher', skillRatings: { probability: 4 } },
    completedLessons: ['mathematical-foundations:functions-notation'],
    gamification: { totalXP: 845, achievements: ['first-lesson'] },
    researchProjects: [], projectSubmissions: { returns: { report: 'saved work' } }
  };
  const store = await freshStore(previous);
  const state = store.get();
  assert.equal(state.careerDevelopment.targetRole, 'quantitative-researcher');
  assert.deepEqual(state.careerDevelopment.featuredPortfolioItemIds, []);
  assert.deepEqual(state.careerDevelopment.interviewResponses, []);
  assert.deepEqual(state.completedLessons, previous.completedLessons);
  assert.equal(state.gamification.totalXP, 845);
  assert.deepEqual(state.gamification.achievements, ['first-lesson']);
  assert.equal(state.projectSubmissions.returns.report, 'saved work');
});

test('Stage S store validates target role changes and persists a bounded interview response', async () => {
  const store = await freshStore({});
  assert.equal(store.setCareerTargetRole('quantitative-developer'), true);
  assert.equal(store.setCareerTargetRole('fake-role'), false);
  const saved = store.saveCareerInterviewResponse({ roleId: 'quantitative-developer', questionId: 'numerical-stability', answer: 'I would check conditioning, precision, convergence, and compare against known reference values.', confidence: 4 });
  assert.equal(saved.success, true);
  assert.equal(store.get().careerDevelopment.interviewResponses.length, 1);
  const updated = store.saveCareerInterviewResponse({ roleId: 'quantitative-developer', questionId: 'numerical-stability', answer: 'Updated answer with test cases.', confidence: 5 });
  assert.equal(updated.success, true);
  assert.equal(store.get().careerDevelopment.interviewResponses.length, 1);
  assert.equal(store.get().careerDevelopment.interviewResponses[0].confidence, 5);
  assert.equal(store.saveCareerInterviewResponse({ roleId: 'quantitative-developer', questionId: 'not-a-question', answer: 'x' }).success, false);
  assert.equal(store.saveCareerInterviewResponse({ roleId: 'quantitative-developer', questionId: 'numerical-stability', answer: 'x'.repeat(4001) }).success, false);
});

test('Stage S store toggles valid portfolio items and rejects invalid or excessive identifiers', async () => {
  const store = await freshStore({});
  assert.equal(store.toggleCareerPortfolioItem('guided:returns').featured, true);
  assert.deepEqual(store.get().careerDevelopment.featuredPortfolioItemIds, ['guided:returns']);
  assert.equal(store.toggleCareerPortfolioItem('guided:returns').featured, false);
  assert.equal(store.toggleCareerPortfolioItem('../invalid').success, false);
  for (let i = 0; i < 40; i++) assert.equal(store.toggleCareerPortfolioItem(`course:course-${i}`).success, true);
  assert.equal(store.toggleCareerPortfolioItem('course:course-overflow').success, false);
});

test('Stage S reset clears stale interview answers and portfolio pins but preserves target career role', async () => {
  const seed = {
    careerDevelopment: { targetRole: 'quantitative-risk-analyst', featuredPortfolioItemIds: ['guided:returns'], interviewResponses: [{ roleId: 'quantitative-risk-analyst', questionId: 'var-es', answer: 'Saved answer', confidence: 3 }] },
    gamification: { totalXP: 900, achievements: ['first-lesson'] }
  };
  const store = await freshStore(seed);
  store.resetProgress();
  assert.equal(store.get().careerDevelopment.targetRole, 'quantitative-risk-analyst');
  assert.deepEqual(store.get().careerDevelopment.featuredPortfolioItemIds, []);
  assert.deepEqual(store.get().careerDevelopment.interviewResponses, []);
  assert.equal(store.get().gamification.totalXP, 0);
});
