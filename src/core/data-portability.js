export const BACKUP_FORMAT = 'quantcamp-full-backup';
export const BACKUP_FORMAT_VERSION = 1;
export const BACKUP_MAX_BYTES = 8 * 1024 * 1024;
export const RESTORE_MAX_STATE_CHARS = 2_200_000;

const ARRAY_LIMITS = {
  completedLessons: 20_000,
  startedCourses: 500,
  activity: 20_000,
  bookmarks: 500,
  practiceAttempts: 50_000,
  lessonChecks: 50_000,
  interactiveExerciseAttempts: 50_000,
  codingAttempts: 50_000,
  examAttempts: 2_000,
  researchProjects: 6,
  studyPlanHistory: 100,
  tutorMessages: 500,
  mathWorkspaceHistory: 100,
  financeLabHistory: 100,
  researchStudioHistory: 100,
};

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, stableValue(value[key])]));
}

export function canonicalJson(value) {
  return JSON.stringify(stableValue(value));
}

async function sha256Hex(value, cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider?.subtle || typeof TextEncoder === 'undefined') {
    throw new Error('SHA-256 backup verification is unavailable in this browser. Use a modern browser over HTTPS or localhost.');
  }
  const digest = await cryptoProvider.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function encodedByteLength(value) {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(value).byteLength;
  return value.length * 2;
}

function containsDangerousKeys(value, seen = new Set()) {
  if (!value || typeof value !== 'object') return false;
  if (seen.has(value)) return true;
  seen.add(value);
  for (const [key, child] of Object.entries(value)) {
    if (['__proto__', 'prototype', 'constructor'].includes(key)) return true;
    if (containsDangerousKeys(child, seen)) return true;
  }
  seen.delete(value);
  return false;
}

export function validateLearnerStateShape(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return { valid: false, reason: 'Backup data must contain a learner state object.' };
  if (containsDangerousKeys(state)) return { valid: false, reason: 'The backup contains unsupported object keys or cyclic data.' };
  if (!state.profile || typeof state.profile !== 'object' || Array.isArray(state.profile)) return { valid: false, reason: 'The backup is missing its learner profile.' };
  if (!state.gamification || typeof state.gamification !== 'object' || Array.isArray(state.gamification)) return { valid: false, reason: 'The backup is missing its gamification data.' };
  for (const [field, limit] of Object.entries(ARRAY_LIMITS)) {
    if (state[field] !== undefined && (!Array.isArray(state[field]) || state[field].length > limit)) {
      return { valid: false, reason: `The backup contains an invalid or oversized ${field} collection.` };
    }
  }
  for (const field of ['lessonMastery', 'reviewSchedule', 'projectProgress', 'projectSubmissions']) {
    if (state[field] !== undefined && (!state[field] || typeof state[field] !== 'object' || Array.isArray(state[field]))) {
      return { valid: false, reason: `The backup contains invalid ${field} data.` };
    }
  }
  let serialized;
  try { serialized = JSON.stringify(state); }
  catch { return { valid: false, reason: 'The backup contains data that cannot be serialized.' }; }
  if (serialized.length > RESTORE_MAX_STATE_CHARS) return { valid: false, reason: 'The learner data is too large to restore safely on this browser.' };
  return { valid: true, serialized };
}

export function summarizeBackupState(state = {}) {
  const count = field => Array.isArray(state[field]) ? state[field].length : 0;
  const completedLessons = count('completedLessons');
  const researchProjects = count('researchProjects');
  const examAttempts = count('examAttempts');
  const applications = Array.isArray(state.professionalDevelopment?.applications) ? state.professionalDevelopment.applications.length : 0;
  const practiceAttempts = count('practiceAttempts') + count('lessonChecks') + count('interactiveExerciseAttempts') + count('codingAttempts');
  return {
    completedLessons,
    startedCourses: count('startedCourses'),
    researchProjects,
    examAttempts,
    practiceAttempts,
    applications,
    totalXP: Math.max(0, Number(state.gamification?.totalXP) || 0),
    displayName: String(state.profile?.name || 'Learner').slice(0, 80),
  };
}

export async function createBackupEnvelope(state, {
  appVersion = '3.2.0',
  exportedAt = new Date().toISOString(),
  cryptoProvider = globalThis.crypto,
} = {}) {
  const validation = validateLearnerStateShape(state);
  if (!validation.valid) throw new Error(validation.reason);
  const checksum = await sha256Hex(canonicalJson(state), cryptoProvider);
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    appVersion: String(appVersion).slice(0, 40),
    exportedAt: new Date(exportedAt).toISOString(),
    checksumAlgorithm: 'SHA-256',
    checksum,
    state,
  };
}

export async function validateBackupInput(input, { cryptoProvider = globalThis.crypto } = {}) {
  let parsed = input;
  let sourceBytes = 0;
  if (typeof input === 'string') {
    sourceBytes = encodedByteLength(input);
    if (sourceBytes > BACKUP_MAX_BYTES) return { valid: false, reason: 'Backup file exceeds the 8 MB import limit.' };
    try { parsed = JSON.parse(input); }
    catch { return { valid: false, reason: 'The selected file is not valid JSON.' }; }
  } else {
    try { sourceBytes = encodedByteLength(JSON.stringify(input)); }
    catch { return { valid: false, reason: 'The selected backup cannot be read as JSON.' }; }
    if (sourceBytes > BACKUP_MAX_BYTES) return { valid: false, reason: 'Backup file exceeds the 8 MB import limit.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { valid: false, reason: 'Select a QuantCamp backup JSON file.' };
  let state;
  let legacy = false;
  let exportedAt = null;
  let appVersion = 'Earlier version';

  if (parsed.format === BACKUP_FORMAT) {
    if (parsed.formatVersion !== BACKUP_FORMAT_VERSION) return { valid: false, reason: `Backup format version ${parsed.formatVersion} is not supported by this release.` };
    if (parsed.checksumAlgorithm !== 'SHA-256' || !/^[a-f0-9]{64}$/i.test(String(parsed.checksum || ''))) return { valid: false, reason: 'The backup integrity metadata is missing or unsupported.' };
    state = parsed.state;
    exportedAt = typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null;
    appVersion = typeof parsed.appVersion === 'string' ? parsed.appVersion : appVersion;
  } else {
    // Backward compatibility with the raw JSON export produced by Stages A–U.
    state = parsed;
    legacy = true;
  }

  const shape = validateLearnerStateShape(state);
  if (!shape.valid) return shape;
  if (!legacy) {
    let actual;
    try { actual = await sha256Hex(canonicalJson(state), cryptoProvider); }
    catch (error) { return { valid: false, reason: error.message }; }
    if (actual.toLowerCase() !== String(parsed.checksum).toLowerCase()) {
      return { valid: false, reason: 'Backup integrity check failed. The file may be incomplete or modified.' };
    }
  }

  return {
    valid: true,
    legacy,
    state,
    exportedAt,
    appVersion,
    sourceBytes,
    summary: summarizeBackupState(state),
    warning: legacy ? 'This is an older raw QuantCamp export. It has no integrity checksum, so review the preview carefully before restoring.' : 'SHA-256 integrity check passed. Restoring will replace the learner data stored in this browser.',
  };
}

export function formatStorageBytes(bytes) {
  const value = Math.max(0, Number(bytes) || 0);
  if (value < 1024) return `${Math.round(value)} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(2)} MB`;
}

export function getLocalStorageDiagnostics(storage = globalThis.localStorage, appKey = 'quantcamp.phase1.v1') {
  if (!storage) return { available: false, appBytes: 0, totalBytes: 0, keyCount: 0 };
  let appBytes = 0;
  let totalBytes = 0;
  let keyCount = 0;
  try {
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key === null) continue;
      const value = storage.getItem(key) || '';
      const size = encodedByteLength(`${key}${value}`);
      totalBytes += size;
      keyCount++;
      if (key === appKey) appBytes = encodedByteLength(`${key}${value}`);
    }
  } catch {
    return { available: false, appBytes: 0, totalBytes: 0, keyCount: 0 };
  }
  return { available: true, appBytes, totalBytes, keyCount };
}
