import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BACKUP_FORMAT, RESTORE_MAX_STATE_CHARS, createBackupEnvelope, validateBackupInput, canonicalJson,
  summarizeBackupState, formatStorageBytes, getLocalStorageDiagnostics
} from '../src/core/data-portability.js';
import {
  isServiceWorkerSupported, registerOfflineWorker, updateConnectionIndicator, getBrowserStorageEstimate
} from '../src/core/platform.js';

class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); this.failWrites = false; }
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { if (this.failWrites) throw new Error('Quota exceeded'); this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}
let importSequence = 0;
async function freshStore(seed = {}) {
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify(seed) });
  return (await import(`../src/core/store.js?stage-v-${++importSequence}`)).store;
}

function sampleState(overrides = {}) {
  return {
    profile: { name: 'Quant Learner', level: 'Intermediate', careerGoal: 'Quantitative Analyst', skillRatings: {} },
    gamification: { totalXP: 125, achievements: ['first-lesson'], hearts: 4 },
    completedLessons: ['math-foundations:lesson-1'],
    startedCourses: ['math-foundations'],
    examAttempts: [{ id: 'exam-1', score: 85 }],
    researchProjects: [{ id: 'research-1', title: 'Volatility Research' }],
    professionalDevelopment: { applications: [{ id: 'application-1' }] },
    ...overrides,
  };
}

test('Stage V backup envelope has a version, timestamp, app version, and SHA-256 checksum', async () => {
  const state = sampleState();
  const backup = await createBackupEnvelope(state, { appVersion: '3.2.0-stage-v', exportedAt: '2026-12-17T04:00:00.000Z' });
  assert.equal(backup.format, BACKUP_FORMAT);
  assert.equal(backup.formatVersion, 1);
  assert.equal(backup.checksumAlgorithm, 'SHA-256');
  assert.match(backup.checksum, /^[a-f0-9]{64}$/);
  assert.equal(backup.appVersion, '3.2.0-stage-v');
  assert.equal(backup.exportedAt, '2026-12-17T04:00:00.000Z');
  assert.equal(backup.state, state);
});

test('Stage V canonical JSON is stable across object key order', () => {
  assert.equal(canonicalJson({ b: 2, a: { z: 1, c: 2 } }), canonicalJson({ a: { c: 2, z: 1 }, b: 2 }));
});

test('Stage V validates a verified backup and returns an honest learner-data preview', async () => {
  const backup = await createBackupEnvelope(sampleState());
  const result = await validateBackupInput(JSON.stringify(backup));
  assert.equal(result.valid, true);
  assert.equal(result.legacy, false);
  assert.equal(result.summary.completedLessons, 1);
  assert.equal(result.summary.totalXP, 125);
  assert.equal(result.summary.researchProjects, 1);
  assert.ok(result.warning.includes('SHA-256'));
});

test('Stage V rejects tampered state and malformed integrity metadata', async () => {
  const backup = await createBackupEnvelope(sampleState());
  backup.state.gamification.totalXP = 999_999;
  const result = await validateBackupInput(backup);
  assert.equal(result.valid, false);
  assert.match(result.reason, /integrity check failed/i);
  const malformed = await createBackupEnvelope(sampleState());
  malformed.checksum = 'not-a-hash';
  assert.equal((await validateBackupInput(malformed)).valid, false);
});

test('Stage V accepts prior-stage raw JSON exports with a visible legacy warning', async () => {
  const state = sampleState();
  const result = await validateBackupInput(JSON.stringify(state));
  assert.equal(result.valid, true);
  assert.equal(result.legacy, true);
  assert.ok(result.warning.includes('no integrity checksum'));
});

test('Stage V rejects invalid, oversized, and unsupported backup inputs', async () => {
  assert.equal((await validateBackupInput('{')).valid, false);
  assert.equal((await validateBackupInput('x'.repeat(8 * 1024 * 1024 + 1))).valid, false);
  assert.equal((await validateBackupInput({ format: BACKUP_FORMAT, formatVersion: 99, state: sampleState() })).valid, false);
  assert.equal((await validateBackupInput({ profile: {}, gamification: {} })).valid, true);
  assert.equal((await validateBackupInput({ profile: {}, gamification: {}, practiceAttempts: new Array(50_001).fill({}) })).valid, false);
});

test('Stage V applies one conservative character cap to backup validation', async () => {
  assert.equal(RESTORE_MAX_STATE_CHARS, 2_200_000);
  const oversized = { profile: {}, gamification: {}, notes: 'x'.repeat(RESTORE_MAX_STATE_CHARS) };
  const result = await validateBackupInput(oversized);
  assert.equal(result.valid, false);
  assert.match(result.reason, /too large/i);
});

test('Stage V rejects dangerous nested keys and missing required learner sections', async () => {
  const dangerous = JSON.parse('{"profile":{},"gamification":{},"nested":{"__proto__":{"polluted":true}}}');
  assert.equal((await validateBackupInput(dangerous)).valid, false);
  assert.equal((await validateBackupInput({ profile: {} })).valid, false);
});

test('Stage V backup summary counts actual saved data only', () => {
  const summary = summarizeBackupState(sampleState());
  assert.deepEqual(summary, {
    completedLessons: 1, startedCourses: 1, researchProjects: 1,
    examAttempts: 1, practiceAttempts: 0, applications: 1, totalXP: 125, displayName: 'Quant Learner'
  });
  assert.equal(summarizeBackupState({}).completedLessons, 0);
});

test('Stage V storage diagnostics measure the application key without exposing stored values', () => {
  const storage = new MemoryStorage({ 'quantcamp.phase1.v1': '{"profile":{}}', 'theme': 'dark' });
  const result = getLocalStorageDiagnostics(storage);
  assert.equal(result.available, true);
  assert.equal(result.keyCount, 2);
  assert.ok(result.appBytes > 0);
  assert.ok(result.totalBytes > result.appBytes);
  assert.equal(getLocalStorageDiagnostics(null).available, false);
  assert.equal(formatStorageBytes(1024), '1.0 KB');
});

test('Stage V store restore replaces learner data only after the browser accepts the write', async () => {
  const store = await freshStore({ profile: { name: 'Current' }, gamification: { totalXP: 10 } });
  const originalStorage = globalThis.localStorage;
  const imported = sampleState();
  const result = store.replaceFromBackup(imported);
  assert.equal(result.success, true);
  assert.equal(store.get().profile.name, 'Quant Learner');
  assert.equal(store.get().gamification.totalXP, 125);
  assert.deepEqual(store.get().completedLessons, ['math-foundations:lesson-1']);
  assert.equal(JSON.parse(originalStorage.getItem('quantcamp.phase1.v1')).profile.name, 'Quant Learner');
});

test('Stage V store refuses invalid backups without changing current progress', async () => {
  const store = await freshStore({ profile: { name: 'Keep Current' }, gamification: { totalXP: 50 } });
  const before = store.get();
  const result = store.replaceFromBackup({ profile: {} });
  assert.equal(result.success, false);
  assert.equal(store.get(), before);
  assert.equal(store.get().profile.name, 'Keep Current');
});

test('Stage V store rejects restored state above the shared capacity cap before writing', async () => {
  const store = await freshStore({ profile: { name: 'Keep Current' }, gamification: { totalXP: 50 } });
  const before = store.get();
  const storageBefore = globalThis.localStorage.getItem('quantcamp.phase1.v1');
  const result = store.replaceFromBackup(sampleState({ notes: 'x'.repeat(RESTORE_MAX_STATE_CHARS) }));
  assert.equal(result.success, false);
  assert.match(result.reason, /too large/i);
  assert.equal(store.get(), before);
  assert.equal(globalThis.localStorage.getItem('quantcamp.phase1.v1'), storageBefore);
});

test('Stage V store preserves the current state if localStorage quota prevents restore', async () => {
  const store = await freshStore({ profile: { name: 'Keep Current' }, gamification: { totalXP: 50 } });
  const before = store.get();
  globalThis.localStorage.failWrites = true;
  const result = store.replaceFromBackup(sampleState());
  assert.equal(result.success, false);
  assert.equal(store.get(), before);
  assert.equal(store.get().profile.name, 'Keep Current');
});

test('Stage V restore migrates older learner data with additive defaults and retains existing achievements', async () => {
  const store = await freshStore({ profile: { name: 'Existing' }, gamification: { totalXP: 90, achievements: ['first-lesson'] } });
  const result = store.replaceFromBackup(sampleState({ professionalDevelopment: undefined }));
  assert.equal(result.success, true);
  assert.equal(store.get().gamification.totalXP, 125);
  assert.deepEqual(store.get().gamification.achievements, ['first-lesson']);
  assert.ok(store.get().professionalDevelopment);
  assert.ok(Array.isArray(store.get().professionalDevelopment.applications));
});

test('Stage V page presents backup, restore, storage diagnostics, and local-first warnings', async () => {
  await freshStore(sampleState());
  const { dataCenterPage } = await import(`../src/pages/data-center.js?stage-v-page-${++importSequence}`);
  const html = dataCenterPage();
  for (const text of ['Data & Offline Center', 'Download verified backup', 'Restore from backup', 'data-backup-file', 'data-restore-confirm', 'Browser storage diagnostics', 'Local-first, with optional account sync', 'Account & Cloud Sync']) {
    assert.ok(html.includes(text), `Missing data center feature: ${text}`);
  }
});

test('Stage V PWA support detects secure contexts and reports unsupported origins', () => {
  assert.equal(isServiceWorkerSupported({ serviceWorker: {} }, { protocol: 'https:', hostname: 'example.com' }), true);
  assert.equal(isServiceWorkerSupported({ serviceWorker: {} }, { protocol: 'http:', hostname: 'localhost' }), true);
  assert.equal(isServiceWorkerSupported({ serviceWorker: {} }, { protocol: 'http:', hostname: 'example.com' }), false);
  assert.equal(isServiceWorkerSupported({}, { protocol: 'https:', hostname: 'example.com' }), false);
});

test('Stage V registers the offline worker with a bounded relative scope', async () => {
  const calls = [];
  const navigatorRef = { serviceWorker: { register: async (...args) => { calls.push(args); return { active: true }; } } };
  const result = await registerOfflineWorker({ navigatorRef, locationRef: { protocol: 'https:', hostname: 'quantcamp.example' }, path: './service-worker.js' });
  assert.equal(result.supported, true);
  assert.equal(calls[0][0], './service-worker.js');
  assert.equal(calls[0][1].scope, './');
});

test('Stage V connection indicator reports and styles offline state accessibly', () => {
  const classes = new Set();
  const attrs = {};
  const indicator = { textContent: '', classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name) }, setAttribute: (key, value) => { attrs[key] = value; } };
  const documentRef = { getElementById: id => id === 'qc-connection-status' ? indicator : null };
  assert.equal(updateConnectionIndicator(documentRef, { onLine: false }), false);
  assert.equal(indicator.textContent, 'Offline');
  assert.ok(classes.has('is-offline'));
  assert.equal(attrs['aria-label'], 'Connection status: offline');
  assert.equal(updateConnectionIndicator(documentRef, { onLine: true }), true);
  assert.equal(indicator.textContent, 'Online');
  assert.ok(!classes.has('is-offline'));
});

test('Stage V browser storage estimate is graceful when unavailable or denied', async () => {
  assert.equal((await getBrowserStorageEstimate({})).supported, false);
  const estimate = await getBrowserStorageEstimate({ estimate: async () => ({ usage: 100, quota: 1000 }) });
  assert.equal(estimate.percent, 10);
  assert.equal((await getBrowserStorageEstimate({ estimate: async () => { throw new Error('denied'); } })).supported, false);
});

test('Stage V manifest, service worker, offline fallback, and icons are present and versioned', () => {
  const root = path.resolve('.');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.icons.length, 2);
  assert.ok(fs.existsSync(path.join(root, 'service-worker.js')));
  assert.ok(fs.existsSync(path.join(root, 'offline.html')));
  assert.ok(fs.statSync(path.join(root, 'icons/quantcamp-192.png')).size > 0);
  assert.ok(fs.statSync(path.join(root, 'icons/quantcamp-512.png')).size > 0);
});
