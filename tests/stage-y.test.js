import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { createServer } from '../server.mjs';
import { createAccountRepository } from '../src/server/account-store.mjs';
import { courseCatalog } from '../src/data/curriculum.js';
globalThis.localStorage = globalThis.localStorage || { getItem() { return null; }, setItem() {}, removeItem() {} };
const { adminWorkspaceMarkup } = await import('../src/pages/admin.js');
const { publishedLessonContentMarkup } = await import('../src/pages/published-content.js');
import { loadAdminWorkspace, submitAdminContentDraft, reviewAdminContentDraft, publishAdminContentDraft, withdrawAdminContentRelease } from '../src/core/admin-client.js';

async function tempDir() { return fs.mkdtemp(path.join(os.tmpdir(), 'quantcamp-stage-y-')); }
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
  const result = await request(origin, '/api/auth/register', { method: 'POST', body: { email, password: 'quantcamp-stage-y-strong-pass', displayName: email.split('@')[0] } });
  assert.equal(result.response.status, 201, result.data.error);
  const token = result.cookie.match(/qc_session=([^;]+)/)?.[1];
  return { cookie: `qc_session=${token}`, csrf: result.data.csrfToken, user: result.data.user };
}
const course = courseCatalog.find(item => item.lessons.length > 0);
const lesson = course.lessons[0];
const noteDraft = () => ({ kind: 'course-note', courseId: course.id, lessonId: lesson.id, title: 'Instructor explanation', body: 'This supplemental note provides a worked explanation and a practical interpretation for the lesson.' });
const quizDraft = () => ({ kind: 'knowledge-check', courseId: course.id, lessonId: lesson.id, title: 'Instructor knowledge check', prompt: 'Which statement correctly describes the lesson concept?', choices: ['First option', 'Second option', 'Third option', 'Fourth option'], answerIndex: 2, explanation: 'The third option is correct because it follows the definition and the stated assumptions.' });

async function createAndSubmit(origin, admin, adminIds, draft) {
  const saved = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: admin.cookie, csrf: admin.csrf, body: draft });
  assert.equal(saved.response.status, 200, saved.data.error);
  const submitted = await request(origin, `/api/admin/drafts/${saved.data.draft.id}/submit`, { method: 'POST', cookie: admin.cookie, csrf: admin.csrf, body: {} });
  assert.equal(submitted.response.status, 200, submitted.data.error);
  return saved.data.draft.id;
}

test('Stage Y migration adds release and attempt arrays without changing Stage W/X data', async () => {
  const dataDir = await tempDir();
  await fs.writeFile(path.join(dataDir, 'accounts.json'), JSON.stringify({ version: 1, users: [], sessions: [], syncStates: [], adminDrafts: [{ id: 'legacy', title: 'Legacy draft', status: 'draft' }] }));
  const repo = createAccountRepository({ dataDir });
  assert.equal((await repo.getAdminDrafts()).length, 1);
  assert.deepEqual(await repo.getAdminReleases(), []);
  await repo.saveAdminDraft({ kind: 'course-note', title: 'Migration check', courseId: course.id, lessonId: lesson.id, body: 'A migration write stores new metadata without altering legacy data.' }, { id: randomUUID(), email: 'admin@example.com' });
  const saved = JSON.parse(await fs.readFile(repo.databasePath, 'utf8'));
  assert.deepEqual(saved.contentReleases, []);
  assert.deepEqual(saved.contentAttempts, []);
  assert.equal(saved.version, 1);
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y publishing requires an independent reviewer and an approved state transition', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'reviewer@example.com'); adminIds.add(reviewer.user.id);
    const draftId = await createAndSubmit(origin, author, adminIds, noteDraft());
    const selfReview = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: author.cookie, csrf: author.csrf, body: { decision: 'approve' } });
    assert.equal(selfReview.response.status, 403);
    const badReview = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'publish' } });
    assert.equal(badReview.response.status, 400);
    const approval = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'Reviewed for accuracy and instructional clarity.' } });
    assert.equal(approval.response.status, 200, approval.data.error);
    const authorPublish = await request(origin, `/api/admin/drafts/${draftId}/publish`, { method: 'POST', cookie: author.cookie, csrf: author.csrf, body: {} });
    assert.equal(authorPublish.response.status, 403);
    const published = await request(origin, `/api/admin/drafts/${draftId}/publish`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: {} });
    assert.equal(published.response.status, 200, published.data.error);
    assert.equal(published.data.release.kind, 'course-note');
    const draft = (await request(origin, '/api/admin/drafts', { cookie: reviewer.cookie })).data.items.find(item => item.id === draftId);
    assert.equal(draft.status, 'published');
    const cannotEdit = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: author.cookie, csrf: author.csrf, body: { ...noteDraft(), id: draftId } });
    assert.equal(cannotEdit.response.status, 409);
    const cannotDelete = await request(origin, `/api/admin/drafts/${draftId}`, { method: 'DELETE', cookie: author.cookie, csrf: author.csrf });
    assert.equal(cannotDelete.response.status, 404);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y publishes learner-safe content and never returns a knowledge-check answer key', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'quiz-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'quiz-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const learner = await register(origin, 'quiz-learner@example.com');
    const draftId = await createAndSubmit(origin, author, adminIds, quizDraft());
    const approve = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'The answer key and explanation are consistent with the stated objective.' } });
    assert.equal(approve.response.status, 200);
    const publish = await request(origin, `/api/admin/drafts/${draftId}/publish`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: {} });
    assert.equal(publish.response.status, 200, publish.data.error);
    const route = `/api/content/lesson?courseId=${encodeURIComponent(course.id)}&lessonId=${encodeURIComponent(lesson.id)}`;
    const publicPayload = await request(origin, route);
    assert.equal(publicPayload.response.status, 200);
    assert.equal(publicPayload.data.items.length, 1);
    const question = publicPayload.data.items[0];
    assert.equal(question.kind, 'knowledge-check');
    assert.equal('answerIndex' in question, false);
    assert.equal('explanation' in question, false);
    assert.equal(JSON.stringify(publicPayload.data).includes('Third option'), true);
    assert.equal((await request(origin, '/api/admin/releases')).response.status, 401);

    const noAuth = await request(origin, '/api/content/attempt', { method: 'POST', body: { releaseId: question.id, selectedIndex: 2, attemptId: randomUUID() } });
    assert.equal(noAuth.response.status, 401);
    const crossOrigin = await fetch(`${origin}/api/content/attempt`, { method: 'POST', headers: { origin: 'https://attacker.example', cookie: learner.cookie, 'x-csrf-token': learner.csrf, 'content-type': 'application/json' }, body: JSON.stringify({ releaseId: question.id, selectedIndex: 2, attemptId: randomUUID() }) });
    assert.equal(crossOrigin.status, 403);
    const wrongId = randomUUID();
    const wrong = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: question.id, selectedIndex: 0, attemptId: wrongId } });
    assert.equal(wrong.response.status, 200);
    assert.equal(wrong.data.correct, false);
    assert.equal(wrong.data.explanation, '');
    const rightId = randomUUID();
    const right = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: question.id, selectedIndex: 2, attemptId: rightId } });
    assert.equal(right.response.status, 200);
    assert.equal(right.data.correct, true);
    assert.match(right.data.explanation, /third option is correct/i);
    const duplicate = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: question.id, selectedIndex: 0, attemptId: rightId } });
    assert.equal(duplicate.data.duplicate, true);
    assert.equal(duplicate.data.correct, true);
    const releases = await request(origin, '/api/admin/releases', { cookie: reviewer.cookie });
    assert.equal(releases.data.items[0].attemptCount, 2);
    assert.equal(releases.data.items[0].correctCount, 1);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y rejects publishing coding challenges without an isolated execution sandbox', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'code-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'code-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const draft = { kind: 'coding-challenge', courseId: course.id, lessonId: lesson.id, title: 'Python challenge draft', prompt: 'Write a function that computes a sample return.', starterCode: 'def calculate_return(start, end):\n    pass', testCode: 'assert calculate_return(100, 105) == 0.05' };
    const draftId = await createAndSubmit(origin, author, adminIds, draft);
    const review = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'Reviewed problem scope and acceptance criteria.' } });
    assert.equal(review.response.status, 200);
    const publish = await request(origin, `/api/admin/drafts/${draftId}/publish`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: {} });
    assert.equal(publish.response.status, 400);
    assert.match(publish.data.error, /isolated server-side execution environment/i);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y rejection needs a reason, rejected drafts can be revised, and withdrawn releases disappear from lesson content', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'workflow-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'workflow-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const draftId = await createAndSubmit(origin, author, adminIds, noteDraft());
    const shortReason = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'reject', note: 'No' } });
    assert.equal(shortReason.response.status, 400);
    const rejection = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'reject', note: 'Please correct the formula notation and clarify the units.' } });
    assert.equal(rejection.response.status, 200);
    const revised = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: author.cookie, csrf: author.csrf, body: { ...noteDraft(), id: draftId, title: 'Revised instructor explanation' } });
    assert.equal(revised.response.status, 200);
    assert.equal(revised.data.draft.status, 'draft');
    assert.equal(revised.data.draft.version, 2);
    await request(origin, `/api/admin/drafts/${draftId}/submit`, { method: 'POST', cookie: author.cookie, csrf: author.csrf, body: {} });
    const approve = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'The revised supplement is clear and suitable.' } });
    assert.equal(approve.response.status, 200);
    const published = await request(origin, `/api/admin/drafts/${draftId}/publish`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: {} });
    assert.equal(published.response.status, 200);
    const releaseId = published.data.release.id;
    const lessonRoute = `/api/content/lesson?courseId=${course.id}&lessonId=${lesson.id}`;
    assert.equal((await request(origin, lessonRoute)).data.items.length, 1);
    const withdrawn = await request(origin, `/api/admin/releases/${releaseId}/withdraw`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { note: 'This supplement contains an outdated explanation.' } });
    assert.equal(withdrawn.response.status, 200);
    assert.equal((await request(origin, lessonRoute)).data.items.length, 0);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y module markup escapes published instructor content and displays sign-in requirement', () => {
  const content = publishedLessonContentMarkup([
    { id: randomUUID(), version: 1, kind: 'course-note', title: '<script>alert(1)</script>', body: 'A & B are different.\n\nKeep the units consistent.' },
    { id: randomUUID(), version: 1, kind: 'knowledge-check', title: 'Check', prompt: 'Which choice is safe?', choices: ['<img src=x>', 'B', 'C', 'D'] }
  ], { authenticated: false });
  assert.doesNotMatch(content, /<script>alert/);
  assert.match(content, /&lt;script&gt;/);
  assert.match(content, /Sign in to submit this instructor knowledge check/);
  assert.match(content, /&lt;img src=x&gt;/);
});

test('Stage Y admin workspace shows review states, reviewer actions, release versions, and attempt metrics', () => {
  const html = adminWorkspaceMarkup({
    overview: { summary: {}, leaderboard: [] }, learners: { items: [] }, catalog: { items: [] }, questions: { items: [] },
    drafts: { items: [{ id: randomUUID(), status: 'in-review', kind: 'knowledge-check', title: 'Review me', courseId: course.id, lessonId: lesson.id, updatedAt: new Date().toISOString() }] },
    releases: { items: [{ id: randomUUID(), version: 2, kind: 'course-note', title: 'Live note', courseId: course.id, lessonId: lesson.id, publishedAt: new Date().toISOString(), attemptCount: 5, correctCount: 3 }] }
  });
  assert.match(html, /Submit for review|IN-REVIEW/);
  assert.match(html, /Approve/);
  assert.match(html, /Published lesson supplements/);
  assert.match(html, /5 learner attempts/);
  assert.match(html, /Withdraw/);
});

test('Stage Y admin client loads release inventory and sends CSRF-protected lifecycle requests', async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ items: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const result = await loadAdminWorkspace({ csrfToken: 'csrf-stage-y', fetchImpl });
  assert.deepEqual(result.releases.items, []);
  await submitAdminContentDraft(randomUUID(), { csrfToken: 'csrf-stage-y', fetchImpl });
  await reviewAdminContentDraft(randomUUID(), 'approve', 'Reviewed thoroughly.', { csrfToken: 'csrf-stage-y', fetchImpl });
  await publishAdminContentDraft(randomUUID(), { csrfToken: 'csrf-stage-y', fetchImpl });
  await withdrawAdminContentRelease(randomUUID(), 'Outdated supplement.', { csrfToken: 'csrf-stage-y', fetchImpl });
  assert.equal(calls.length, 10);
  assert.ok(calls.slice(6).every(call => call.options.headers.get('x-csrf-token') === 'csrf-stage-y'));
  assert.ok(calls.slice(6).every(call => call.options.credentials === 'same-origin'));
});

test('Stage Y attributes legacy Stage X drafts to their first submitter for independent review', async () => {
  const dataDir = await tempDir();
  const authorId = randomUUID();
  const reviewerId = randomUUID();
  await fs.writeFile(path.join(dataDir, 'accounts.json'), JSON.stringify({
    version: 1, users: [], sessions: [], syncStates: [],
    adminDrafts: [{ id: 'legacy-stage-x-draft', status: 'draft', kind: 'course-note', courseId: course.id, lessonId: lesson.id, title: 'Legacy note', body: 'A legacy note migrated into the reviewed content workflow.' }]
  }));
  const repo = createAccountRepository({ dataDir });
  const submitted = await repo.submitAdminDraft('legacy-stage-x-draft', { id: authorId, email: 'legacy-author@example.com' });
  assert.equal(submitted.success, true);
  assert.equal(submitted.draft.createdById, authorId);
  const reviewed = await repo.reviewAdminDraft({ id: 'legacy-stage-x-draft', reviewer: { id: reviewerId, email: 'reviewer@example.com' }, decision: 'approve', note: 'Legacy material reviewed for correctness and relevance.' });
  assert.equal(reviewed.success, true);
  const published = await repo.publishAdminDraft({ id: 'legacy-stage-x-draft', publisher: { id: reviewerId, email: 'reviewer@example.com' } });
  assert.equal(published.success, true);
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y publishing workflow rejects missing CSRF and cross-origin review requests', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'csrf-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'csrf-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const draftId = await createAndSubmit(origin, author, adminIds, noteDraft());
    const missingCsrf = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, body: { decision: 'approve', note: 'A sufficiently detailed review note.' } });
    assert.equal(missingCsrf.response.status, 403);
    const crossOrigin = await fetch(`${origin}/api/admin/drafts/${draftId}/review`, {
      method: 'POST',
      headers: { origin: 'https://attacker.invalid', cookie: reviewer.cookie, 'x-csrf-token': reviewer.csrf, 'content-type': 'application/json' },
      body: JSON.stringify({ decision: 'approve', note: 'A sufficiently detailed review note.' })
    });
    assert.equal(crossOrigin.status, 403);
    const valid = await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'A sufficiently detailed review note.' } });
    assert.equal(valid.response.status, 200);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Y rate limits published knowledge-check submissions per learner', async () => {
  const dataDir = await tempDir();
  const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'rate-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'rate-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const learner = await register(origin, 'rate-learner@example.com');
    const draftId = await createAndSubmit(origin, author, adminIds, quizDraft());
    await request(origin, `/api/admin/drafts/${draftId}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'The question and answer key were reviewed.' } });
    const published = await request(origin, `/api/admin/drafts/${draftId}/publish`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: {} });
    assert.equal(published.response.status, 200);
    for (let index = 0; index < 30; index += 1) {
      const attempt = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: published.data.release.id, selectedIndex: index % 4, attemptId: randomUUID() } });
      assert.equal(attempt.response.status, 200, attempt.data.error);
    }
    const limited = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: published.data.release.id, selectedIndex: 0, attemptId: randomUUID() } });
    assert.equal(limited.response.status, 429);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});
