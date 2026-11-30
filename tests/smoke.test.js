import test from 'node:test';
import assert from 'node:assert/strict';
import { learningPaths, courseCatalog } from '../src/data/curriculum.js';
import { phase5Courses, phase5CourseIds } from '../src/data/courses/registry.js';
import { datasets } from '../src/data/datasets.js';

class MemoryStorage {
  constructor() { this.data = new Map(); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

test('curriculum includes all seven learning paths and 90 unique courses', () => {
  assert.equal(learningPaths.length, 7);
  assert.equal(courseCatalog.length, 90);
  assert.equal(new Set(courseCatalog.map(course => course.id)).size, 90);
  for (const course of courseCatalog) {
    assert.ok(learningPaths.some(path => path.id === course.pathId), `Unknown path for ${course.id}`);
  }
});

test('Phase 1 starter courses remain available with three instructional lessons each', () => {
  const starterIds = ['mathematical-foundations','probability-introduction','python-fundamentals','financial-markets-introduction','quant-finance-introduction','financial-data-analysis','market-risk-foundations'];
  for (const id of starterIds) {
    const course = courseCatalog.find(item => item.id === id);
    assert.equal(course.status, 'available');
    assert.equal(course.lessons.length, 3, `${course.id} should have three lessons`);
    for (const lesson of course.lessons) {
      assert.ok(lesson.title);
      assert.ok(lesson.sections.length >= 2);
      assert.ok(lesson.sections.some(section => (section.body || []).length > 0));
    }
  }
});

test('All authored course batches open 83 courses with 249 instructional lessons, checks, and coding exercises', () => {
  assert.equal(phase5CourseIds.length, 83);
  let lessonCount = 0;
  for (const [id, module] of Object.entries(phase5Courses)) {
    const course = courseCatalog.find(item => item.id === id);
    assert.ok(course, `Missing catalog course ${id}`);
    assert.equal(course.status, 'available');
    assert.equal(course.lessons.length, 3);
    lessonCount += module.lessons.length;
    for (const lesson of module.lessons) {
      assert.ok(lesson.sections.length >= 2, `${id}/${lesson.id} should have at least two sections`);
      assert.ok(lesson.sections.every(section => section.body.length >= 2));
      assert.ok(lesson.knowledgeCheck.choices.length >= 4);
      assert.ok(lesson.knowledgeCheck.answer < lesson.knowledgeCheck.choices.length);
      assert.ok(lesson.codingExercise.starterCode.length > 0);
      assert.ok(lesson.codingExercise.testCode.includes('assert'));
      assert.ok(lesson.codingExercise.solutionCode.length > lesson.codingExercise.starterCode.length / 3);
    }
  }
  assert.equal(lessonCount, 249);
  assert.equal(courseCatalog.filter(course => course.status === 'available').length, 90);
  assert.equal(courseCatalog.filter(course => course.status === 'planned').length, 0);
});

test('Authored coding challenges include imports required by their starter, test, and solution code', () => {
  for (const [courseId, module] of Object.entries(phase5Courses)) {
    for (const lesson of module.lessons) {
      const coding = lesson.codingExercise;
      const executable = `${coding.starterCode}\n${coding.testCode}\n${coding.solutionCode}`;
      if (/\bnp\./.test(executable)) assert.match(coding.starterCode, /import\s+numpy\s+as\s+np/, `${courseId}/${lesson.id} must import NumPy`);
      if (/\bmath\./.test(executable)) assert.match(coding.starterCode, /import\s+math\b/, `${courseId}/${lesson.id} must import math`);
    }
  }
});

test('local progress store persists lesson completion and bookmarks', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.completeLesson('mathematical-foundations', 'functions-notation');
  assert.equal(store.isLessonComplete('mathematical-foundations', 'functions-notation'), true);
  assert.ok(store.get().startedCourses.includes('mathematical-foundations'));
  store.toggleBookmark('mathematical-foundations');
  assert.ok(store.get().bookmarks.includes('mathematical-foundations'));
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.completedLessons.length, 1);
  assert.deepEqual(saved.bookmarks, ['mathematical-foundations']);
});

test('practice attempt history is stored and reset with learning progress', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.recordPracticeAttempt({ questionId: 'p1', correct: true, subject: 'Probability', at: '2026-11-30T00:00:00.000Z' });
  assert.equal(store.get().practiceAttempts.length, 1);
  assert.equal(JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1')).practiceAttempts[0].correct, true);
  store.resetProgress();
  assert.equal(store.get().practiceAttempts.length, 0);
});


test('Phase 5 mock exam bank supports multiple choice, numeric, written, and executable coding questions', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { bank: examBank, examsPage, examQuestionMarkup } = await import('../src/pages/exams.js');
  assert.ok(examBank.length >= 12);
  assert.deepEqual(new Set(examBank.map(q => q.type)), new Set(['mcq','numeric','written','coding']));
  for (const q of examBank) {
    assert.ok(q.topic && q.q && q.why.length > 20);
    if (q.type === 'mcq') assert.ok(q.a >= 0 && q.a < q.opts.length);
    if (q.type === 'numeric') assert.ok(Number.isFinite(q.answer) && q.tolerance > 0);
    if (q.type === 'written') assert.ok(q.criteria.length >= 3 && q.reference.length > 20);
    if (q.type === 'coding') assert.ok(q.starterCode && q.testCode.includes('assert'));
    assert.match(examQuestionMarkup(q, 0, 5, 'timed'), /QUESTION 1 OF 5/);
  }
  const html = examsPage({ examAttempts: [] });
  assert.match(html, /Timed examination/);
  assert.match(html, /Question count/);
});

test('Phase 5 examination grading handles numerical tolerances, written rubrics, and topic diagnostics', async () => {
  const { gradeNumericAnswer, gradeWrittenAnswer, buildExamDiagnostics } = await import('../src/core/exam-grading.js');
  const numericQuestion = { answer: 0.05, tolerance: 0.0001, why: 'Simple return.' };
  assert.equal(gradeNumericAnswer(numericQuestion, '0.05005').score, 1);
  assert.equal(gradeNumericAnswer(numericQuestion, '0.051').score, 0);
  assert.equal(gradeNumericAnswer(numericQuestion, '').valid, false);
  const writtenQuestion = { criteria: ['quantile', 'threshold', 'tail'], reference: 'Reference text.', why: 'Explain tail severity.' };
  const written = gradeWrittenAnswer(writtenQuestion, 'VaR is a quantile threshold and does not describe the tail.');
  assert.equal(written.score, 1);
  assert.equal(gradeWrittenAnswer(writtenQuestion, 'too brief').valid, false);
  const diagnostic = buildExamDiagnostics(
    [{id:'a',topic:'Risk'},{id:'b',topic:'Risk'},{id:'c',topic:'Statistics'}],
    [{questionId:'a',score:1},{questionId:'b',score:0.5},{questionId:'c',score:0}]
  );
  assert.equal(diagnostic.find(item=>item.topic==='Risk').percent, 75);
  assert.equal(diagnostic.find(item=>item.topic==='Statistics').percent, 0);
});

test('Phase 5 lesson pages render the knowledge checkpoint and real Python challenge controls', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { lessonPage, coursePage } = await import('../src/pages/course.js');
  const html = lessonPage('black-scholes', 'bs-setup-pde');
  assert.match(html, /KNOWLEDGE CHECK/);
  assert.match(html, /EXECUTABLE PYTHON CHALLENGE/);
  assert.match(html, /run-lesson-code/);
  const overview = coursePage('black-scholes');
  assert.match(overview, /INTERACTIVE COURSE/);
  assert.match(overview, /3 LESSONS/);
});

test('reference library contains formulas with assumptions and explanations', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { refs: referenceItems } = await import('../src/pages/library.js');
  assert.ok(referenceItems.length >= 6);
  assert.ok(referenceItems.every(x => x.formula && x.detail));
});

test('project catalog renders guided project cards', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { projectsPage } = await import('../src/pages/projects.js');
  const html = projectsPage({ projectProgress: {} });
  assert.match(html, /Analyze Historical Stock Returns/);
  assert.match(html, /Markowitz Portfolio Optimizer/);
  assert.match(html, /Black–Scholes Calculator/);
});

test('Phase 4 adaptive roadmap ranks low-readiness career-relevant skills and maps real courses', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { buildAdaptivePlan, getSkillBand, skillDomains } = await import('../src/core/adaptive.js');
  const state = {
    profile: {
      level: 'Beginner', careerGoal: 'Quantitative Risk Analyst', weeklyHours: 8,
      skillRatings: { mathematics: 1, probability: 2, programming: 4, markets: 3, quantFinance: 2, risk: 1, research: 3 }
    },
    practiceAttempts: [
      { subject: 'Probability', correct: true },
      { subject: 'Statistics', correct: false },
      { subject: 'Probability', correct: false }
    ]
  };
  const plan = buildAdaptivePlan(state);
  assert.equal(plan.hours, 8);
  assert.equal(plan.metrics.length, skillDomains.length);
  assert.ok(plan.recommended.every(item => item.course && item.path));
  assert.ok(plan.recommended.some(item => item.id === 'risk'));
  assert.equal(plan.metrics.find(item => item.id === 'probability').attempts, 3);
  assert.equal(getSkillBand(20), 'Foundation');
});

test('Phase 4 roadmap and tutor render an assessment form and transparent AI setup state', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { roadmapPage } = await import('../src/pages/roadmap.js');
  const { tutorPage } = await import('../src/pages/tutor.js');
  const roadmap = roadmapPage();
  const tutor = tutorPage();
  assert.match(roadmap, /Complete your skills check/);
  assert.match(roadmap, /Update my roadmap/);
  assert.match(tutor, /Live AI responses require a server-side API key/);
  assert.match(tutor, /tutor-form/);
  assert.match(tutor, /Mathematical derivation/);
});

test('Phase 4 Node server exposes status and returns a truthful unconfigured tutor response', async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldModel = process.env.OPENAI_MODEL;
  delete process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_MODEL;
  const { createServer } = await import('../server.mjs');
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const address = server.address();
    const base = `http://127.0.0.1:${address.port}`;
    const statusResponse = await fetch(`${base}/api/status`);
    const status = await statusResponse.json();
    assert.equal(status.tutorAvailable, false);
    assert.equal(status.provider, 'OpenAI Responses API');
    const tutorResponse = await fetch(`${base}/api/tutor`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Explain conditional expectation.' })
    });
    assert.equal(tutorResponse.status, 503);
    const body = await tutorResponse.json();
    assert.match(body.error, /not configured/i);
    const staticResponse = await fetch(`${base}/`);
    assert.equal(staticResponse.status, 200);
    const hiddenFileResponse = await fetch(`${base}/.env.example`);
    assert.equal(hiddenFileResponse.status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    if (oldKey !== undefined) process.env.OPENAI_API_KEY = oldKey;
    if (oldModel !== undefined) process.env.OPENAI_MODEL = oldModel;
  }
});

test('Phase 4 skill ratings and bounded tutor history persist in the browser store', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.updateProfile({ skillRatings: { mathematics: 2, probability: 4 } });
  store.saveTutorMessages([
    { role: 'user', content: 'Explain a conditional expectation.' },
    { role: 'assistant', content: 'It is a random variable...' }
  ]);
  store.recordLessonCheck({ courseId: 'black-scholes', lessonId: 'bs-formula-greeks', correct: true });
  store.recordCodingAttempt({ courseId: 'black-scholes', lessonId: 'bs-formula-greeks', correct: true });
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.profile.skillRatings.probability, 4);
  assert.equal(saved.tutorMessages.length, 2);
  assert.equal(saved.lessonChecks.length, 1);
  assert.equal(saved.codingAttempts.length, 1);
  store.clearTutorMessages();
  assert.equal(store.get().tutorMessages.length, 0);
});


test('Phase 8 opens eight applied quantitative finance courses with three lessons each', () => {
  const phase8Ids = ['options','portfolio-theory','geometric-brownian-motion','interest-rate-modeling','credit-risk-modeling','numerical-methods-finance','risk-var','stress-testing'];
  for (const id of phase8Ids) {
    assert.equal(courseCatalog.find(course => course.id === id)?.status, 'available', `${id} should be available`);
    assert.equal(phase5Courses[id]?.lessons.length, 3, `${id} should have three lessons`);
  }
});


test('Phase 9 opens eight advanced risk and performance courses with three lessons each', () => {
  const phase9Ids = ['risk-expected-shortfall','liquidity-risk','operational-risk','scenario-analysis','credit-scoring','counterparty-risk','financial-risk-modeling','risk-adjusted-performance'];
  for (const id of phase9Ids) {
    assert.equal(courseCatalog.find(course => course.id === id)?.status, 'available', `${id} should be available`);
    assert.equal(phase5Courses[id]?.lessons.length, 3, `${id} should have three lessons`);
  }
});


test('Phase 10 opens eight systematic research and trading courses with three lessons each', () => {
  const phase10Ids = ['statistical-arbitrage','mean-reversion','momentum-strategies','factor-models','pairs-trading','research-portfolio-optimization','backtesting-strategies','transaction-costs'];
  for (const id of phase10Ids) {
    assert.equal(courseCatalog.find(course => course.id === id)?.status, 'available', `${id} should be available`);
    assert.equal(phase5Courses[id]?.lessons.length, 3, `${id} should have three lessons`);
  }
});

 test('Phase 11 includes six integrated quantitative research capstones with starter templates and rubrics', async () => {
  const { projectCatalog, projectStarterCode, projectDetail } = await import('../src/pages/projects.js');
  const ids = ['stat-arb-capstone','momentum-capstone','factor-capstone','event-backtest-capstone','execution-cost-capstone','strategy-review-capstone'];
  for (const id of ids) {
    const project = projectCatalog.find(item => item.id === id);
    assert.ok(project, `${id} should be registered`);
    assert.ok(project.steps.length >= 5, `${id} should have a substantive workflow`);
    assert.ok(project.deliverables.length >= 3, `${id} should define deliverables`);
    assert.equal(project.rubric.reduce((sum, row) => sum + row[1], 0), 100);
    assert.ok(projectStarterCode(id).length > 100, `${id} should have a starter template`);
    const html = projectDetail(id, { projectProgress: {} });
    assert.match(html, /Research brief/);
    assert.match(html, /Python starter template/);
    assert.match(html, /Copy starter code/);
  }
  assert.equal(projectCatalog.length, 11);
 });

test('Phase 12 research datasets are deterministic, labeled synthetic CSVs with valid headers and row counts', async () => {
  const { datasets, getDataset } = await import('../src/data/datasets.js');
  assert.equal(datasets.length, 3);
  for (const dataset of datasets) {
    assert.ok(dataset.csv.startsWith(dataset.columns.join(',')));
    assert.equal(dataset.csv.split('\n').length - 1, dataset.rows);
    assert.equal(getDataset(dataset.id).filename, dataset.filename);
    assert.match(dataset.description, /synthetic/i);
  }
});

test('Phase 12 project submissions persist, export with milestone context, and clear on reset', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { store } = await import('../src/core/store.js');
  store.resetProgress();
  store.saveProjectSubmission('stat-arb-capstone', { report: 'The spread was unstable out of sample.', artifact: 'research.ipynb' });
  store.setProjectStep('stat-arb-capstone', 0, true);
  const saved = JSON.parse(globalThis.localStorage.getItem('quantcamp.phase1.v1'));
  assert.equal(saved.projectSubmissions['stat-arb-capstone'].report, 'The spread was unstable out of sample.');
  assert.deepEqual(saved.projectProgress['stat-arb-capstone'], [0]);
  const { projectDetail, projectsPage } = await import('../src/pages/projects.js');
  assert.match(projectDetail('stat-arb-capstone', store.get()), /The spread was unstable out of sample/);
  assert.match(projectsPage(store.get()), /Submission saved locally/);
  store.resetProgress();
  assert.deepEqual(store.get().projectSubmissions, {});
});


test('Phase 13 dataset explorer renders previews, descriptive statistics, and correlations for each dataset', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { datasetExplorerMarkup } = await import('../src/pages/projects.js');
  assert.equal(datasets.length, 3);
  for (const dataset of datasets) {
    const markup = datasetExplorerMarkup(dataset.id);
    assert.match(markup, /Descriptive statistics/);
    assert.match(markup, /Correlation matrix/);
    assert.match(markup, new RegExp(dataset.columns[0]));
    assert.match(markup, /Download this dataset/);
  }
});

test('Phase 14 return and risk analytics calculate standard return, tail-risk, and drawdown measures', async () => {
  const { calculateReturnRisk, quantile, dataQuality } = await import('../src/core/research-analytics.js');
  const result = calculateReturnRisk([100, 110, 99, 108.9]);
  assert.equal(result.observations, 3);
  assert.ok(Math.abs(result.simple[0] - 0.1) < 1e-12);
  assert.ok(Math.abs(result.simple[1] + 0.1) < 1e-12);
  assert.ok(Math.abs(result.finalWealth - 1.089) < 1e-12);
  assert.ok(Math.abs(result.maxDrawdown + 0.1) < 1e-12);
  assert.equal(result.rollingVol.length, 3);
  assert.equal(quantile([1, 2, 3, 4, 5], .5), 3);
  assert.throws(() => calculateReturnRisk([100, 0, 105]), /positive/);
  assert.deepEqual(dataQuality([{date:'a',x:'1'},{date:'a',x:''}], ['date','x']), {rows:2,missingCells:1,duplicateKeys:1,key:'date'});
});

test('Phase 14 research lab renders return-risk analytics and export controls for synthetic prices', async () => {
  const { datasetExplorerMarkup, returnRiskMarkup } = await import('../src/pages/projects.js');
  const html = datasetExplorerMarkup('market-prices');
  assert.match(html, /Return and risk analytics/);
  assert.match(html, /research-asset/);
  assert.match(html, /Historical VaR/);
  assert.match(html, /Expected Shortfall/);
  assert.match(html, /Maximum drawdown/);
  assert.match(html, /research-export/);
  assert.match(html, /Data quality checks/);
  assert.match(returnRiskMarkup([100,101,99,102]), /Cumulative wealth/);
});
