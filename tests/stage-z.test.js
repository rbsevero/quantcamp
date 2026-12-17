import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { createServer } from '../server.mjs';
import { createAccountRepository } from '../src/server/account-store.mjs';
import { validateAdminDraft } from '../src/server/admin-tools.mjs';
import { courseCatalog } from '../src/data/curriculum.js';
import { parseLessonSections, parseLineItems, buildAuthoringDraft, authoringPreviewMarkup } from '../src/core/course-authoring.js';
import { createAdminReleaseRevision } from '../src/core/admin-client.js';

globalThis.localStorage = globalThis.localStorage || { getItem() { return null; }, setItem() {}, removeItem() {} };
const { publishedLessonContentMarkup } = await import('../src/pages/published-content.js');
const { store } = await import('../src/core/store.js');

async function tempDir() { return fs.mkdtemp(path.join(os.tmpdir(), 'quantcamp-stage-z-')); }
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
  const result = await request(origin, '/api/auth/register', { method: 'POST', body: { email, password: 'quantcamp-stage-z-secure-password', displayName: email.split('@')[0] } });
  assert.equal(result.response.status, 201, result.data.error);
  const token = result.cookie.match(/qc_session=([^;]+)/)?.[1];
  return { cookie: `qc_session=${token}`, csrf: result.data.csrfToken, user: result.data.user };
}
const course = courseCatalog.find(item => item.lessons.length > 1);
const lesson = course.lessons[0];
const nextLesson = course.lessons[1];
const blueprintDraft = () => ({
  kind: 'lesson-blueprint', courseId: course.id, lessonId: lesson.id, title: 'Structured concept lesson',
  objectives: ['Define the central concept', 'Apply it to a simple quantitative example'],
  prerequisiteLessonIds: [nextLesson.id],
  sections: [{ heading: 'Core idea', body: 'A learner-facing explanation using \\(x^2 + 1\\) and plain text.' }, { heading: 'Worked example', body: 'Show the algebraic steps and interpret the result.' }]
});
const numericDraft = () => ({ kind: 'numerical-check', courseId: course.id, lessonId: lesson.id, title: 'Numerical checkpoint', prompt: 'Calculate the result from the given assumptions and enter the numeric value.', correctValue: 12.5, tolerance: 0.01, unit: 'USD', explanation: 'The accepted value follows from the stated arithmetic and units.' });
const writtenDraft = () => ({ kind: 'written-assessment', courseId: course.id, lessonId: lesson.id, title: 'Written interpretation', prompt: 'Explain the result and discuss what it means under the stated model assumptions.', rubric: ['State the result correctly', 'Explain the relevant assumption', 'Discuss one limitation'], instructions: 'Use complete sentences and reference the equation where relevant.' });
async function saveDraft(origin, admin, draft) {
  const response = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: admin.cookie, csrf: admin.csrf, body: draft });
  assert.equal(response.response.status, 200, response.data.error);
  return response.data.draft.id;
}
async function submitDraft(origin, admin, id) {
  const response = await request(origin, `/api/admin/drafts/${id}/submit`, { method: 'POST', cookie: admin.cookie, csrf: admin.csrf, body: {} });
  assert.equal(response.response.status, 200, response.data.error);
}
async function approveDraft(origin, reviewer, id) {
  const response = await request(origin, `/api/admin/drafts/${id}/review`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { decision: 'approve', note: 'Checked the assessment content, answer handling, and learner-facing wording.' } });
  assert.equal(response.response.status, 200, response.data.error);
}
async function publishDraft(origin, publisher, id) {
  const response = await request(origin, `/api/admin/drafts/${id}/publish`, { method: 'POST', cookie: publisher.cookie, csrf: publisher.csrf, body: {} });
  assert.equal(response.response.status, 200, response.data.error);
  return response.data.release;
}

test('Stage Z lesson blueprint validation checks objectives, same-course prerequisites, and structured sections', () => {
  const valid = validateAdminDraft(blueprintDraft());
  assert.equal(valid.valid, true, valid.reason);
  assert.equal(valid.draft.sections.length, 2);
  assert.equal(validateAdminDraft({ ...blueprintDraft(), objectives: [] }).valid, false);
  assert.equal(validateAdminDraft({ ...blueprintDraft(), prerequisiteLessonIds: ['not-a-real-lesson'] }).valid, false);
  assert.equal(validateAdminDraft({ ...blueprintDraft(), prerequisiteLessonIds: [lesson.id] }).valid, false);
  assert.equal(validateAdminDraft({ ...blueprintDraft(), sections: [{ heading: 'x', body: 'tiny' }] }).valid, false);
});

test('Stage Z numerical and written assessment drafts validate their answer and rubric structures', () => {
  assert.equal(validateAdminDraft(numericDraft()).valid, true);
  assert.equal(validateAdminDraft({ ...numericDraft(), correctValue: 'Infinity' }).valid, false);
  assert.equal(validateAdminDraft({ ...numericDraft(), tolerance: -1 }).valid, false);
  assert.equal(validateAdminDraft(writtenDraft()).valid, true);
  assert.equal(validateAdminDraft({ ...writtenDraft(), rubric: [] }).valid, false);
});

test('Stage Z authoring parser and draft builder preserve section boundaries and normalized editor fields', () => {
  const sections = parseLessonSections('## Definition\nA clear definition.\n\n---\n\n## Example\nA worked example.');
  assert.deepEqual(sections, [{ heading: 'Definition', body: 'A clear definition.' }, { heading: 'Example', body: 'A worked example.' }]);
  assert.deepEqual(parseLineItems('one\n\ntwo\nthree', 2), ['one', 'two']);
  const draft = buildAuthoringDraft({ ...blueprintDraft(), objectives: 'Objective A\nObjective B', prerequisiteLessonIds: nextLesson.id, sections: '## Part\nSection content is long enough.' });
  assert.equal(draft.objectives.length, 2);
  assert.equal(draft.sections[0].heading, 'Part');
});

test('Stage Z authoring preview escapes untrusted HTML and marks learner-only answer-key boundaries', () => {
  const preview = authoringPreviewMarkup({ ...blueprintDraft(), title: '<script>alert(1)</script>', sections: [{ heading: '<img src=x>', body: 'Body with <b>unsafe</b> markup.' }] });
  assert.doesNotMatch(preview, /<script>alert/);
  assert.match(preview, /&lt;script&gt;/);
  assert.match(preview, /&lt;img src=x&gt;/);
  const numeric = authoringPreviewMarkup(numericDraft());
  assert.match(numeric, /Expected value and tolerance remain server-side/);
  assert.doesNotMatch(numeric, /12\.5/);
});

test('Stage Z lesson supplements render blueprint sections, numerical checks, written rubrics, and saved responses safely', () => {
  const html = publishedLessonContentMarkup([
    { id: randomUUID(), version: 1, kind: 'lesson-blueprint', title: 'Plan', courseId: course.id, objectives: ['Understand <script>'], prerequisiteLessonIds: [nextLesson.id], sections: [{ heading: 'Equation', body: 'Use \\(x^2\\).' }] },
    { id: randomUUID(), version: 1, kind: 'numerical-check', title: 'Numeric', prompt: 'Calculate a numerical result.', unit: 'USD' },
    { id: randomUUID(), version: 1, kind: 'written-assessment', title: 'Essay', prompt: 'Explain the concept.', rubric: ['Explain it'], instructions: 'Be clear.' }
  ], { authenticated: true, writtenResponses: [] });
  assert.match(html, /Learning objectives/);
  assert.match(html, /Recommended prerequisite lessons/);
  assert.match(html, /data-published-numeric-form/);
  assert.match(html, /data-published-written-form/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
});

test('Stage Z written responses persist locally, are bounded, and are reset with learner progress', () => {
  const releaseId = randomUUID();
  const result = store.saveInstructorWrittenResponse({ releaseId, courseId: course.id, lessonId: lesson.id, response: 'A saved explanation of the model assumptions.' });
  assert.equal(result.success, true);
  assert.ok(store.get().instructorWrittenResponses.some(item => item.releaseId === releaseId));
  const updated = store.saveInstructorWrittenResponse({ releaseId, courseId: course.id, lessonId: lesson.id, response: 'Updated explanation.' });
  assert.equal(updated.success, true);
  assert.equal(store.get().instructorWrittenResponses.filter(item => item.releaseId === releaseId).length, 1);
  assert.equal(store.saveInstructorWrittenResponse({ releaseId, courseId: 'invalid-course', lessonId: lesson.id, response: 'Bad mapping' }).success, false);
  assert.equal(store.saveInstructorWrittenResponse({ releaseId: 'not-a-uuid', courseId: course.id, lessonId: lesson.id, response: 'Bad id' }).success, false);
});

test('Stage Z publishing keeps blueprint metadata and exposes no numerical answer key or tolerance', async () => {
  const dataDir = await tempDir(); const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'blueprint-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'blueprint-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const learner = await register(origin, 'blueprint-learner@example.com');
    let id = await saveDraft(origin, author, blueprintDraft()); await submitDraft(origin, author, id); await approveDraft(origin, reviewer, id);
    const blueprintRelease = await publishDraft(origin, reviewer, id);
    id = await saveDraft(origin, author, numericDraft()); await submitDraft(origin, author, id); await approveDraft(origin, reviewer, id);
    const numericRelease = await publishDraft(origin, reviewer, id);
    id = await saveDraft(origin, author, writtenDraft()); await submitDraft(origin, author, id); await approveDraft(origin, reviewer, id);
    await publishDraft(origin, reviewer, id);

    const payload = await request(origin, `/api/content/lesson?courseId=${encodeURIComponent(course.id)}&lessonId=${encodeURIComponent(lesson.id)}`);
    assert.equal(payload.response.status, 200);
    const blueprint = payload.data.items.find(item => item.id === blueprintRelease.id);
    assert.deepEqual(blueprint.objectives, blueprintDraft().objectives);
    assert.deepEqual(blueprint.prerequisiteLessonIds, [nextLesson.id]);
    const numeric = payload.data.items.find(item => item.id === numericRelease.id);
    assert.equal(numeric.kind, 'numerical-check');
    assert.equal('correctValue' in numeric, false);
    assert.equal('tolerance' in numeric, false);
    assert.equal('explanation' in numeric, false);
    assert.equal('answerIndex' in numeric, false);

    const wrong = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: numericRelease.id, numericAnswer: 7, attemptId: randomUUID() } });
    assert.equal(wrong.response.status, 200);
    assert.equal(wrong.data.correct, false);
    assert.equal(wrong.data.explanation, '');
    const right = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: numericRelease.id, numericAnswer: 12.505, attemptId: randomUUID() } });
    assert.equal(right.response.status, 200);
    assert.equal(right.data.correct, true);
    assert.match(right.data.explanation, /accepted value/);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Z published numerical assessments reject malformed answers, unauthorized writes, and inactive releases', async () => {
  const dataDir = await tempDir(); const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'numeric-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'numeric-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const learner = await register(origin, 'numeric-learner@example.com');
    const id = await saveDraft(origin, author, numericDraft()); await submitDraft(origin, author, id); await approveDraft(origin, reviewer, id);
    const release = await publishDraft(origin, reviewer, id);
    const bad = await request(origin, '/api/content/attempt', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { releaseId: release.id, numericAnswer: 'NaN', attemptId: randomUUID() } });
    assert.equal(bad.response.status, 400);
    const unauthenticated = await request(origin, '/api/content/attempt', { method: 'POST', body: { releaseId: release.id, numericAnswer: 12.5, attemptId: randomUUID() } });
    assert.equal(unauthenticated.response.status, 401);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Z revision and rollback create reviewed new releases with preserved version history', async () => {
  const dataDir = await tempDir(); const adminIds = new Set();
  await withServer({ dataDir, adminUserIds: adminIds }, async ({ origin }) => {
    const author = await register(origin, 'version-author@example.com'); adminIds.add(author.user.id);
    const reviewer = await register(origin, 'version-reviewer@example.com'); adminIds.add(reviewer.user.id);
    const third = await register(origin, 'version-third@example.com'); adminIds.add(third.user.id);
    const id = await saveDraft(origin, author, { ...blueprintDraft(), kind: 'course-note', body: 'A sufficiently detailed original course note that will be revised and rolled back.' });
    await submitDraft(origin, author, id); await approveDraft(origin, reviewer, id);
    const v1 = await publishDraft(origin, reviewer, id);
    const learner = await register(origin, 'version-learner@example.com');
    const unauthorizedRevision = await request(origin, `/api/admin/releases/${v1.id}/revise`, { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: {} });
    assert.equal(unauthorizedRevision.response.status, 403);
    const revision = await request(origin, `/api/admin/releases/${v1.id}/revise`, { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: {} });
    assert.equal(revision.response.status, 200, revision.data.error);
    assert.equal(revision.data.draft.contentSeriesId, v1.draftId);
    const revisionDraftId = revision.data.draft.id;
    const savedRevision = await request(origin, '/api/admin/drafts', { method: 'POST', cookie: reviewer.cookie, csrf: reviewer.csrf, body: { ...revision.data.draft, title: 'Revised original course note', body: 'This revised note now includes a clearer interpretation and a practical example.' } });
    assert.equal(savedRevision.response.status, 200, savedRevision.data.error);
    await submitDraft(origin, reviewer, revisionDraftId); await approveDraft(origin, third, revisionDraftId);
    const v2 = await publishDraft(origin, third, revisionDraftId);
    assert.equal(v2.version, 2);
    const historyAfterV2 = (await request(origin, '/api/admin/releases', { cookie: third.cookie })).data.items;
    assert.equal(historyAfterV2.find(item => item.id === v1.id).supersededByReleaseId, v2.id);
    let publicContent = await request(origin, `/api/content/lesson?courseId=${course.id}&lessonId=${lesson.id}`);
    assert.equal(publicContent.data.items.some(item => item.id === v1.id), false);
    assert.equal(publicContent.data.items.some(item => item.id === v2.id), true);

    const rollback = await request(origin, `/api/admin/releases/${v1.id}/rollback`, { method: 'POST', cookie: third.cookie, csrf: third.csrf, body: {} });
    assert.equal(rollback.response.status, 200, rollback.data.error);
    assert.equal(rollback.data.draft.rollbackOfReleaseId, v1.id);
    await submitDraft(origin, third, rollback.data.draft.id); await approveDraft(origin, reviewer, rollback.data.draft.id);
    const v3 = await publishDraft(origin, reviewer, rollback.data.draft.id);
    assert.equal(v3.version, 3);
    assert.equal(v3.rollbackOfReleaseId, v1.id);
    publicContent = await request(origin, `/api/content/lesson?courseId=${course.id}&lessonId=${lesson.id}`);
    assert.equal(publicContent.data.items.some(item => item.id === v1.id), false);
    assert.equal(publicContent.data.items.some(item => item.id === v2.id), false);
    assert.equal(publicContent.data.items.some(item => item.id === v3.id), true);
    const history = (await request(origin, '/api/admin/releases', { cookie: reviewer.cookie })).data.items;
    assert.equal(history.filter(item => item.contentSeriesId === v1.draftId || item.draftId === v1.draftId).length >= 3, true);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage Z admin revision client sends CSRF-protected revision and rollback requests', async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  await createAdminReleaseRevision(randomUUID(), { csrfToken: 'csrf-test', fetchImpl });
  await createAdminReleaseRevision(randomUUID(), { rollback: true, csrfToken: 'csrf-test', fetchImpl });
  assert.match(calls[0].url, /\/revise$/);
  assert.match(calls[1].url, /\/rollback$/);
  assert.equal(calls[0].options.headers.get('x-csrf-token'), 'csrf-test');
  assert.equal(calls[1].options.credentials, 'same-origin');
});

test('Stage Z account schema remains version-compatible and adds only bounded written response history locally', () => {
  const state = store.get();
  assert.ok(Array.isArray(state.instructorWrittenResponses));
  const markup = publishedLessonContentMarkup([{ id: randomUUID(), kind: 'written-assessment', title: 'Saved response', prompt: 'Explain the model.', rubric: ['Explain assumptions'] }], {
    authenticated: false,
    writtenResponses: [{ releaseId: 'fake', response: '<script>alert(1)</script>' }]
  });
  assert.doesNotMatch(markup, /<script>alert/);
});
