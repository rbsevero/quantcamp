import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { createServer } from '../server.mjs';
import {
  ACCOUNT_LIMITS, createAccountRepository, createPasswordHash, hashSessionToken,
  normalizeEmail, validateRegistration, verifyPassword
} from '../src/server/account-store.mjs';
import { getCloudAccountSnapshot, refreshCloudAccount } from '../src/core/cloud-account.js';

async function tempDir() { return fs.mkdtemp(path.join(os.tmpdir(), 'quantcamp-stage-w-')); }

function learnerState(name = 'Learner') {
  return {
    profile: { name, careerGoal: 'Quantitative Analyst' },
    completedLessons: ['math-foundations:lesson-1'],
    researchProjects: [], examAttempts: [],
    gamification: { totalXP: 123, achievements: ['first-lesson'] }
  };
}

async function withServer(options, callback) {
  const server = createServer(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;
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

async function register(origin, email = 'learner@example.com') {
  const result = await request(origin, '/api/auth/register', {
    method: 'POST', body: { email, password: 'a-unique-strong-password-123', displayName: 'Test Learner' }
  });
  assert.equal(result.response.status, 201, result.data.error);
  const cookie = result.cookie.match(/qc_session=([^;]+)/)?.[1];
  return { cookie: `qc_session=${cookie}`, csrf: result.data.csrfToken, user: result.data.user };
}

test('Stage W registration normalization and password policy reject invalid input', () => {
  assert.equal(normalizeEmail('  LEARNER@Example.COM '), 'learner@example.com');
  assert.equal(validateRegistration({ email: 'bad', password: 'long-enough-password' }).valid, false);
  assert.equal(validateRegistration({ email: 'good@example.com', password: 'short' }).valid, false);
  assert.equal(validateRegistration({ email: 'good@example.com', password: 'a-unique-strong-password' }).valid, true);
  assert.equal(ACCOUNT_LIMITS.learnerStateChars, 2_200_000);
});

test('Stage W passwords use salted scrypt hashes and verify without storing plaintext', async () => {
  const record = await createPasswordHash('a-unique-strong-password');
  assert.equal(record.algorithm, 'scrypt-32768-8-1');
  assert.notEqual(record.hash, 'a-unique-strong-password');
  assert.notEqual(record.salt, record.hash);
  assert.equal(await verifyPassword('a-unique-strong-password', record), true);
  assert.equal(await verifyPassword('wrong-password', record), false);
  assert.equal(await verifyPassword('a-unique-strong-password', { ...record, salt: 'bad' }), false);
});

test('Stage W repository isolates users, hashes session tokens, and persists sync revisions', async () => {
  const dataDir = await tempDir();
  let clock = Date.now();
  const repo = createAccountRepository({ dataDir, now: () => clock });
  const passwordRecord = await createPasswordHash('a-unique-strong-password');
  const first = await repo.createUser({ email: 'one@example.com', displayName: 'One', passwordRecord });
  const second = await repo.createUser({ email: 'two@example.com', displayName: 'Two', passwordRecord });
  assert.equal(first.created, true);
  assert.equal(second.created, true);
  assert.equal((await repo.createUser({ email: 'one@example.com', displayName: 'Duplicate', passwordRecord })).created, false);
  const session = await repo.createSession(first.user.id);
  assert.equal(session.token.length > 30, true);
  const dbRaw = await fs.readFile(repo.databasePath, 'utf8');
  assert.equal(dbRaw.includes(session.token), false);
  assert.equal(dbRaw.includes('a-unique-strong-password'), false);
  assert.equal(dbRaw.includes(hashSessionToken(session.token)), true);
  assert.equal((await repo.findSession(session.token)).user.email, 'one@example.com');
  const firstSave = await repo.saveSyncState({ userId: first.user.id, state: learnerState('One'), baseRevision: 0, mutationId: 'mutation-0000001' });
  assert.equal(firstSave.revision, 1);
  const conflict = await repo.saveSyncState({ userId: first.user.id, state: learnerState('Stale'), baseRevision: 0, mutationId: 'mutation-0000002' });
  assert.equal(conflict.conflict, true);
  const secondUser = await repo.getSyncState(second.user.id);
  assert.equal(secondUser, null);
  const duplicateRetry = await repo.saveSyncState({ userId: first.user.id, state: learnerState('One'), baseRevision: 0, mutationId: 'mutation-0000001' });
  assert.equal(duplicateRetry.duplicate, true);
  const mutationReuse = await repo.saveSyncState({ userId: first.user.id, state: learnerState('Altered'), baseRevision: 0, mutationId: 'mutation-0000001' });
  assert.equal(mutationReuse.conflict, true);
  assert.equal(mutationReuse.mutationIdReused, true);
  clock += 31 * 24 * 60 * 60 * 1000;
  assert.equal(await repo.findSession(session.token), null);
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage W account API registers, reports session, logs in, and logs out with secure cookie attributes', async () => {
  const dataDir = await tempDir();
  await withServer({ dataDir, secureCookies: true }, async ({ origin }) => {
    const created = await request(origin, '/api/auth/register', {
      method: 'POST', body: { email: '  learner@example.com ', password: 'a-unique-strong-password-123', displayName: 'Learner' }
    });
    assert.equal(created.response.status, 201, created.data.error);
    assert.match(created.cookie, /HttpOnly/);
    assert.match(created.cookie, /SameSite=Lax/);
    assert.match(created.cookie, /Secure/);
    const cookie = `qc_session=${created.cookie.match(/qc_session=([^;]+)/)[1]}`;
    const me = await request(origin, '/api/auth/me', { cookie });
    assert.equal(me.data.authenticated, true);
    assert.equal(me.data.user.email, 'learner@example.com');
    assert.equal(typeof me.data.csrfToken, 'string');
    const logout = await request(origin, '/api/auth/logout', { method: 'POST', cookie, csrf: me.data.csrfToken });
    assert.equal(logout.response.status, 200);
    const after = await request(origin, '/api/auth/me', { cookie });
    assert.equal(after.data.authenticated, false);
    const login = await request(origin, '/api/auth/login', { method: 'POST', body: { email: 'learner@example.com', password: 'a-unique-strong-password-123' } });
    assert.equal(login.response.status, 200);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage W account endpoints reject cross-origin writes, invalid CSRF, bad passwords, and duplicate email', async () => {
  const dataDir = await tempDir();
  await withServer({ dataDir }, async ({ origin }) => {
    const cross = await fetch(`${origin}/api/auth/register`, { method: 'POST', headers: { origin: 'https://attacker.example', 'content-type': 'application/json' }, body: JSON.stringify({ email: 'bad@example.com', password: 'a-unique-strong-password' }) });
    assert.equal(cross.status, 403);
    const created = await register(origin);
    const duplicate = await request(origin, '/api/auth/register', { method: 'POST', body: { email: 'learner@example.com', password: 'another-unique-password-123' } });
    assert.equal(duplicate.response.status, 409);
    const badLogin = await request(origin, '/api/auth/login', { method: 'POST', body: { email: 'learner@example.com', password: 'not-the-password' } });
    assert.equal(badLogin.response.status, 401);
    const badLogout = await request(origin, '/api/auth/logout', { method: 'POST', cookie: created.cookie, csrf: 'wrong-token' });
    assert.equal(badLogout.response.status, 403);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage W sync enforces authentication, CSRF, per-user isolation, and compare-and-swap revisions', async () => {
  const dataDir = await tempDir();
  await withServer({ dataDir }, async ({ origin }) => {
    const unauth = await request(origin, '/api/sync/state');
    assert.equal(unauth.response.status, 401);
    const one = await register(origin, 'one@example.com');
    const noCsrf = await request(origin, '/api/sync/state', { method: 'PUT', cookie: one.cookie, body: { state: learnerState(), baseRevision: 0, mutationId: 'mutation-0000001' } });
    assert.equal(noCsrf.response.status, 403);
    const saved = await request(origin, '/api/sync/state', { method: 'PUT', cookie: one.cookie, csrf: one.csrf, body: { state: learnerState('One'), baseRevision: 0, mutationId: 'mutation-0000001' } });
    assert.equal(saved.response.status, 200, saved.data.error);
    assert.equal(saved.data.revision, 1);
    const duplicate = await request(origin, '/api/sync/state', { method: 'PUT', cookie: one.cookie, csrf: one.csrf, body: { state: learnerState('One'), baseRevision: 0, mutationId: 'mutation-0000001' } });
    assert.equal(duplicate.response.status, 200);
    assert.equal(duplicate.data.duplicate, true);
    const conflict = await request(origin, '/api/sync/state', { method: 'PUT', cookie: one.cookie, csrf: one.csrf, body: { state: learnerState('Stale'), baseRevision: 0, mutationId: 'mutation-0000002' } });
    assert.equal(conflict.response.status, 409);
    const remote = await request(origin, '/api/sync/state', { cookie: one.cookie });
    assert.equal(remote.data.state.profile.name, 'One');
    const two = await register(origin, 'two@example.com');
    const twoRemote = await request(origin, '/api/sync/state', { cookie: two.cookie });
    assert.equal(twoRemote.data.hasState, false);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage W server rejects oversized and dangerous sync state without overwriting cloud data', async () => {
  const dataDir = await tempDir();
  await withServer({ dataDir }, async ({ origin }) => {
    const account = await register(origin);
    const bad = learnerState();
    bad.constructor = { prototype: { polluted: true } };
    const invalid = await request(origin, '/api/sync/state', { method: 'PUT', cookie: account.cookie, csrf: account.csrf, body: { state: bad, baseRevision: 0, mutationId: 'mutation-0000001' } });
    assert.equal(invalid.response.status, 400);
    const oversized = learnerState();
    oversized.extra = 'x'.repeat(2_200_001);
    const tooLarge = await request(origin, '/api/sync/state', { method: 'PUT', cookie: account.cookie, csrf: account.csrf, body: { state: oversized, baseRevision: 0, mutationId: 'mutation-0000002' } });
    assert.equal(tooLarge.response.status, 413);
    const check = await request(origin, '/api/sync/state', { cookie: account.cookie });
    assert.equal(check.data.hasState, false);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage W account page renders sign-in forms and safely escaped account details', async () => {
  const snapshot = getCloudAccountSnapshot();
  assert.equal(snapshot.authenticated, false);
  await refreshCloudAccount().catch(() => {});
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, get length() { return 0; } };
  const { accountPage } = await import('../src/pages/account.js?stage-w-page');
  const page = accountPage();
  assert.match(page, /account-register-form/);
  assert.match(page, /account-login-form/);
  assert.match(page, /12 characters/);
  assert.doesNotMatch(page, /<script/);
});


test('Stage W private account database is never exposed by static file serving', async () => {
  const dataDir = path.join(process.cwd(), 'stage-w-private-test-data');
  await fs.rm(dataDir, { recursive: true, force: true });
  await withServer({ dataDir }, async ({ origin }) => {
    const account = await register(origin);
    const accountFile = await fetch(`${origin}/stage-w-private-test-data/accounts.json`);
    assert.equal(accountFile.status, 404);
    const me = await request(origin, '/api/auth/me', { cookie: account.cookie });
    assert.equal(me.data.authenticated, true);
    const serverImplementation = await fetch(`${origin}/src/server/account-store.mjs`);
    assert.equal(serverImplementation.status, 404);
  });
  await fs.rm(dataDir, { recursive: true, force: true });
});

test('Stage W production account writes fail closed unless PUBLIC_ORIGIN is configured', async () => {
  const previousMode = process.env.NODE_ENV;
  const previousOrigin = process.env.PUBLIC_ORIGIN;
  delete process.env.PUBLIC_ORIGIN;
  process.env.NODE_ENV = 'production';
  const dataDir = await tempDir();
  try {
    await withServer({ dataDir, secureCookies: true }, async ({ origin }) => {
      const attempt = await request(origin, '/api/auth/register', {
        method: 'POST', body: { email: 'production@example.com', password: 'a-unique-strong-password' }
      });
      assert.equal(attempt.response.status, 403);
    });
  } finally {
    if (previousMode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousMode;
    if (previousOrigin === undefined) delete process.env.PUBLIC_ORIGIN; else process.env.PUBLIC_ORIGIN = previousOrigin;
    await fs.rm(dataDir, { recursive: true, force: true });
  }
});

test('Stage W browser client refreshes account state and sends CSRF-protected revisioned sync requests', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  let revision = 4;
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url, options });
    if (url === '/api/auth/login') return new Response(JSON.stringify({ authenticated: true, user: { id: 'user-1', email: 'client@example.com', displayName: 'Client', createdAt: new Date().toISOString() }, csrfToken: 'csrf-token-for-tests' }), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url === '/api/sync/state' && options.method !== 'PUT') return new Response(JSON.stringify({ hasState: revision > 0, revision, updatedAt: new Date().toISOString(), state: learnerState('Cloud') }), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url === '/api/sync/state' && options.method === 'PUT') {
      const body = JSON.parse(options.body);
      assert.equal(body.baseRevision, revision);
      revision++;
      return new Response(JSON.stringify({ saved: true, revision, updatedAt: new Date().toISOString() }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (url === '/api/auth/logout') return new Response(JSON.stringify({ authenticated: false }), { status: 200, headers: { 'content-type': 'application/json' } });
    return new Response(JSON.stringify({ error: 'Unexpected request' }), { status: 404, headers: { 'content-type': 'application/json' } });
  };
  try {
    const client = await import('../src/core/cloud-account.js?stage-w-client');
    const signedIn = await client.loginCloudAccount({ email: 'client@example.com', password: 'a-unique-strong-password' });
    assert.equal(signedIn.authenticated, true);
    assert.equal(signedIn.cloud.revision, 4);
    const uploaded = await client.uploadLearnerStateToCloud(learnerState('Device'));
    assert.equal(uploaded.revision, 5);
    const putCall = calls.find(call => call.url === '/api/sync/state' && call.options.method === 'PUT');
    assert.equal(putCall.options.headers.get('x-csrf-token'), 'csrf-token-for-tests');
    assert.equal(putCall.options.credentials, 'same-origin');
    const after = await client.logoutCloudAccount();
    assert.equal(after.authenticated, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test('Stage W static server blocks symlinks that point into the private account data directory', async () => {
  const privateDir = await tempDir();
  const linkPath = path.join(process.cwd(), 'stage-w-private-link-test');
  await fs.rm(linkPath, { recursive: true, force: true });
  await fs.symlink(privateDir, linkPath, 'dir');
  try {
    await withServer({ dataDir: privateDir }, async ({ origin }) => {
      const account = await register(origin, 'symlink@example.com');
      const response = await fetch(`${origin}/stage-w-private-link-test/accounts.json`);
      assert.equal(response.status, 404);
      const me = await request(origin, '/api/auth/me', { cookie: account.cookie });
      assert.equal(me.data.authenticated, true);
    });
  } finally {
    await fs.rm(linkPath, { recursive: true, force: true });
    await fs.rm(privateDir, { recursive: true, force: true });
  }
});
