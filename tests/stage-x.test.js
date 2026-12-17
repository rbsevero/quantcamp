import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { createServer } from '../server.mjs';
import { createAccountRepository, createPasswordHash } from '../src/server/account-store.mjs';
import { buildAdminCatalog, buildAdminQuestionBank, validateAdminDraft } from '../src/server/admin-tools.mjs';
import { courseCatalog } from '../src/data/curriculum.js';
globalThis.localStorage = globalThis.localStorage || {
  getItem() { return null; },
  setItem() {},
  removeItem() {}
};
const { adminPage, adminWorkspaceMarkup, leaderboardPage } = await import('../src/pages/admin.js');
const { profilePage } = await import('../src/pages/profile.js');
const { store } = await import('../src/core/store.js');
import { loadAdminWorkspace, saveAdminContentDraft, removeAdminContentDraft, loadLearnerLeaderboard } from '../src/core/admin-client.js';

async function tempDir() { return fs.mkdtemp(path.join(os.tmpdir(), 'quantcamp-stage-x-')); }
async function withServer(options, callback) {
  const server = createServer(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  try { await callback({ server, origin }); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
async function request(origin, route, { method = 'GET', body, cookie, csrf, headers = {} } = {}) {
  const requestHeaders = { ...headers };
  if (['POST', 'PUT', 'DELETE'].includes(method)) requestHeaders.origin = origin;
  if (body !== undefined) requestHeaders['content-type'] = 'application/json';
  if (cookie) requestHeaders.cookie = cookie;
  if (csrf) requestHeaders['x-csrf-token'] = csrf;
  const response = await fetch(`${origin}${route}`, { method, headers: requestHeaders, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  return { response, data, cookie: response.headers.get('set-cookie') };
}
async function register(origin, email) {
  const result = await request(origin, '/api/auth/register', { method: 'POST', body: { email, password: 'quantcamp-stage-x-strong-pass', displayName: email.split('@')[0] } });
  assert.equal(result.response.status, 201, result.data.error);
  const cookieValue = result.cookie.match(/qc_session=([^;]+)/)?.[1];
  return { cookie: `qc_session=${cookieValue}`, csrf: result.data.csrfToken, user: result.data.user, isAdmin: result.data.isAdmin };
}
function sampleState({ alias = '', optIn = false, xp = 120, completed = ['mathematical-foundations:functions-notation'] } = {}) {
  return {
    profile: { name: 'Private Learner Name', careerGoal: 'Quantitative Analyst', level: 'Intermediate', leaderboardOptIn: optIn, leaderboardAlias: alias },
    completedLessons: completed,
    startedCourses: ['mathematical-foundations'],
    practiceAttempts: [{ id: 'practice-1', correct: true }],
    examAttempts: [{ score: 8, total: 10, date: '2026-12-01T00:00:00.000Z' }],
    researchProjects: [{ id: 'project-1' }],
    gamification: { totalXP: xp, achievements: ['first-lesson'] }
  };
}

const course = courseCatalog.find(item => item.lessons.length > 0);
const lesson = course.lessons[0];

 test('Stage X administrator allowlist is server controlled and never self-assigned', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    assert.equal((await request(origin, '/api/admin/overview')).response.status, 401);
    const learner = await register(origin, 'learner@example.com');
    const denied = await request(origin, '/api/admin/overview', { cookie: learner.cookie });
    assert.equal(denied.response.status, 403);
    assert.equal(learner.isAdmin, false);
    const admin = await register(origin, 'admin@example.com');
    assert.equal(admin.isAdmin, false);
    adminIds.add(admin.user.id);
    const promoted = await request(origin, '/api/auth/me', { cookie: admin.cookie });
    assert.equal(promoted.data.isAdmin, true);
    const me = await request(origin, '/api/auth/me', { cookie: admin.cookie });
    assert.equal(me.data.isAdmin, true);
    assert.equal(me.data.user.email, 'admin@example.com');
    assert.equal((await request(origin, '/api/admin/overview', { cookie: admin.cookie })).response.status, 200);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage X admin analytics summarize cloud snapshots without exposing raw learner state', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const admin = await register(origin, 'admin@example.com');
    adminIds.add(admin.user.id);
    const learner = await register(origin, 'learner@example.com');
    const saved = await request(origin, '/api/sync/state', {
      method: 'PUT', cookie: learner.cookie, csrf: learner.csrf,
      body: { state: sampleState({ xp: 345 }), baseRevision: 0, mutationId: 'stage-x-mutation-001' }
    });
    assert.equal(saved.response.status, 200, saved.data.error);
    const overview = await request(origin, '/api/admin/overview', { cookie: admin.cookie });
    assert.equal(overview.response.status, 200);
    assert.equal(overview.data.summary.registeredAccounts, 2);
    assert.equal(overview.data.summary.cloudSyncedAccounts, 1);
    assert.equal(overview.data.summary.totalXP, 345);
    assert.equal(overview.data.summary.totalCompletedLessons, 1);
    assert.equal(overview.data.summary.totalExamAttempts, 1);
    assert.equal(JSON.stringify(overview.data).includes('Private Learner Name'), false);
    const learners = await request(origin, '/api/admin/learners?q=learner@example.com', { cookie: admin.cookie });
    assert.equal(learners.data.total, 1);
    assert.equal(learners.data.items[0].email, 'learner@example.com');
    assert.equal('practiceAttempts' in learners.data.items[0] ? Array.isArray(learners.data.items[0].practiceAttempts) : false, false);
    assert.equal(JSON.stringify(learners.data).includes('Private Learner Name'), false);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage X admin draft APIs require admin authentication, same-origin and CSRF', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const admin = await register(origin, 'admin@example.com');
    adminIds.add(admin.user.id);
    const validDraft = {
      kind: 'knowledge-check', courseId: course.id, lessonId: lesson.id,
      title: 'Draft question', prompt: 'Which statement best describes this topic?',
      choices: ['Choice A', 'Choice B', 'Choice C', 'Choice D'], answerIndex: 1,
      explanation: 'This explanation identifies the governing concept and its assumption.'
    };
    const noCsrf = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: admin.cookie, body: validDraft });
    assert.equal(noCsrf.response.status, 403);
    const cross = await fetch(`${origin}/api/admin/drafts`, { method: 'POST', headers: { origin: 'https://attacker.example', cookie: admin.cookie, 'x-csrf-token': admin.csrf, 'content-type': 'application/json' }, body: JSON.stringify(validDraft) });
    assert.equal(cross.status, 403);
    const invalid = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: admin.cookie, csrf: admin.csrf, body: { ...validDraft, lessonId: 'not-this-course' } });
    assert.equal(invalid.response.status, 400);
    const created = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: admin.cookie, csrf: admin.csrf, body: validDraft });
    assert.equal(created.response.status, 200, created.data.error);
    assert.equal(created.data.draft.status, 'draft');
    assert.equal(created.data.draft.kind, 'knowledge-check');
    const listed = await request(origin, '/api/admin/drafts', { cookie: admin.cookie });
    assert.equal(listed.data.items.length, 1);
    const blockedDelete = await request(origin, `/api/admin/drafts/${created.data.draft.id}`, { method: 'DELETE', cookie: admin.cookie });
    assert.equal(blockedDelete.response.status, 403);
    const deleted = await request(origin, `/api/admin/drafts/${created.data.draft.id}`, { method: 'DELETE', cookie: admin.cookie, csrf: admin.csrf });
    assert.equal(deleted.response.status, 200);
    assert.equal((await request(origin, '/api/admin/drafts', { cookie: admin.cookie })).data.items.length, 0);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage X question and course draft validation enforces curriculum ownership and field limits', () => {
  const valid = validateAdminDraft({ kind: 'knowledge-check', courseId: course.id, lessonId: lesson.id, title: 'A valid title', prompt: 'A sufficiently detailed question?', choices: ['A','B','C','D'], answerIndex: 2, explanation: 'An explanation that has enough detail.' });
  assert.equal(valid.valid, true);
  assert.equal(valid.draft.status, undefined);
  assert.equal(validateAdminDraft({ kind: 'course-note', courseId: course.id, lessonId: lesson.id, title: 'Note', body: 'Too short.' }).valid, false);
  assert.equal(validateAdminDraft({ kind: 'knowledge-check', courseId: course.id, lessonId: lesson.id, title: 'Question', prompt: 'A valid question prompt?', choices: ['A','B'], answerIndex: 0, explanation: 'Enough explanation text.' }).valid, false);
  assert.equal(validateAdminDraft({ kind: 'coding-challenge', courseId: course.id, lessonId: lesson.id, title: 'Code task', prompt: 'Write a function to calculate returns.', starterCode: 'x = 1', testCode: 'assert x == 1' }).valid, true);
  assert.equal(validateAdminDraft({ kind: 'untrusted', courseId: course.id, lessonId: lesson.id, title: 'Bad', body: 'Long enough text is here.' }).valid, false);
});

test('Stage X curriculum inventory reports actual registered courses and authored question counts', () => {
  const catalog = buildAdminCatalog();
  const questions = buildAdminQuestionBank();
  assert.equal(catalog.length, courseCatalog.length);
  assert.equal(catalog.length, 90);
  assert.ok(catalog.every(item => item.lessons >= 0 && item.knowledgeChecks >= 0 && item.codingChallenges >= 0));
  assert.ok(questions.length > 0);
  assert.ok(questions.every(item => courseCatalog.find(c => c.id === item.courseId)?.lessons.some(l => l.id === item.lessonId)));
  const html = adminWorkspaceMarkup({ overview: { summary: { registeredAccounts: 0 }, leaderboard: [] }, learners: { total: 0, items: [] }, catalog: { total: catalog.length, items: catalog }, questions: { total: questions.length, items: questions }, drafts: { items: [] } });
  assert.match(html, /Curriculum catalog/);
  assert.match(html, /Create content draft/);
});

test('Stage X leaderboard only includes explicitly opted-in cloud snapshots and omits identifying details', async () => {
  const dataDir = await tempDir();
  const repository = createAccountRepository({ dataDir });
  const passwordRecord = await createPasswordHash('quantcamp-stage-x-strong-pass');
  const one = await repository.createUser({ email: 'one@example.com', displayName: 'One Private Name', passwordRecord });
  const two = await repository.createUser({ email: 'two@example.com', displayName: 'Two Private Name', passwordRecord });
  await repository.saveSyncState({ userId: one.user.id, state: sampleState({ alias: 'Alpha Quant', optIn: true, xp: 500 }), baseRevision: 0, mutationId: 'leaderboard-mutation-001' });
  await repository.saveSyncState({ userId: two.user.id, state: sampleState({ alias: 'Hidden User', optIn: false, xp: 900 }), baseRevision: 0, mutationId: 'leaderboard-mutation-002' });
  const leaderboard = await repository.getLeaderboard();
  assert.equal(leaderboard.length, 1);
  assert.equal(leaderboard[0].alias, 'Alpha Quant');
  assert.equal(leaderboard[0].totalXP, 500);
  assert.equal(JSON.stringify(leaderboard).includes('one@example.com'), false);
  assert.equal(JSON.stringify(leaderboard).includes('One Private Name'), false);
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage X learner leaderboard API requires sign-in and returns only opt-in aliases', async () => {
  const dataDir = await tempDir();
  await withServer({ dataDir }, async ({ origin }) => {
    assert.equal((await request(origin, '/api/leaderboard')).response.status, 401);
    const learner = await register(origin, 'learner@example.com');
    const initial = await request(origin, '/api/leaderboard', { cookie: learner.cookie });
    assert.equal(initial.response.status, 200);
    assert.equal(initial.data.items.length, 0);
    const state = sampleState({ alias: 'Curve Builder', optIn: true, xp: 255 });
    await request(origin, '/api/sync/state', { method: 'PUT', cookie: learner.cookie, csrf: learner.csrf, body: { state, baseRevision: 0, mutationId: 'leaderboard-api-mutation' } });
    const updated = await request(origin, '/api/leaderboard', { cookie: learner.cookie });
    assert.equal(updated.data.items.length, 1);
    assert.equal(updated.data.items[0].alias, 'Curve Builder');
    assert.equal('email' in updated.data.items[0], false);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage X administrator and leaderboard page render access states and privacy messaging', () => {
  assert.match(adminPage({ authenticated: false }), /Administrator sign-in required/);
  assert.match(adminPage({ authenticated: true, isAdmin: false }), /Access restricted/);
  assert.match(adminPage({ authenticated: true, isAdmin: true }), /admin-console-content/);
  assert.match(leaderboardPage({ items: [] }), /Only opted-in learners/);
  assert.match(leaderboardPage(null, 'Please sign in.'), /Please sign in/);
});

test('Stage X admin browser client sends same-origin credentials and CSRF to write endpoints', async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ saved: true, items: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  await loadAdminWorkspace({ csrfToken: 'csrf', fetchImpl });
  await saveAdminContentDraft({ title: 'Draft' }, { csrfToken: 'csrf', fetchImpl });
  await removeAdminContentDraft('draft-123', { csrfToken: 'csrf', fetchImpl });
  await loadLearnerLeaderboard({ fetchImpl });
  assert.equal(calls.length, 9);
  const writes = calls.filter(call => ['POST','DELETE'].includes(call.options.method));
  assert.ok(writes.every(call => call.options.credentials === 'same-origin'));
  assert.ok(writes.every(call => call.options.headers.get('x-csrf-token') === 'csrf'));
  assert.equal(calls.at(-1).url, '/api/leaderboard');
});

test('Stage X repository safely migrates an existing Stage W database without admin draft metadata', async () => {
  const dataDir = await tempDir();
  await fs.writeFile(path.join(dataDir, 'accounts.json'), JSON.stringify({ version: 1, users: [], sessions: [], syncStates: [] }));
  const repository = createAccountRepository({ dataDir });
  assert.deepEqual(await repository.getAdminDrafts(), []);
  const saved = await repository.saveAdminDraft({ kind: 'course-note', title: 'A new note', courseId: course.id, lessonId: lesson.id, body: 'A long note with enough detail to be useful to an instructor.' }, 'admin@example.com');
  assert.ok(saved.id);
  const database = JSON.parse(await fs.readFile(repository.databasePath, 'utf8'));
  assert.equal(database.version, 1);
  assert.equal(database.adminDrafts.length, 1);
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage X learner profile defaults to private leaderboard participation and offers an alias opt-in', () => {
  assert.equal(store.get().profile.leaderboardOptIn, false);
  assert.equal(store.get().profile.leaderboardAlias, '');
  const html = profilePage();
  assert.match(html, /name=\"leaderboardOptIn\"/);
  assert.match(html, /name=\"leaderboardAlias\"/);
  assert.match(html, /upload your latest cloud snapshot/i);
});

test('Stage X server-only administration tools are not served as public static modules', async () => {
  await withServer({}, async ({ origin }) => {
    const toolsModule = await fetch(`${origin}/src/server/admin-tools.mjs`);
    assert.equal(toolsModule.status, 404);
    const accountModule = await fetch(`${origin}/src/server/account-store.mjs`);
    assert.equal(accountModule.status, 404);
  });
});
