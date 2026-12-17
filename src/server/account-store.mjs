import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const DATABASE_VERSION = 1;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PASSWORD_BYTES = 64;
const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export const ACCOUNT_LIMITS = Object.freeze({
  email: 254,
  displayName: 60,
  passwordMin: 12,
  passwordMax: 128,
  learnerStateChars: 2_200_000,
  learnerStateBytes: 8 * 1024 * 1024,
  mutationHistory: 100,
});

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function validateRegistration({ email, password, displayName = '' } = {}) {
  const normalizedEmail = normalizeEmail(email);
  const cleanName = String(displayName || '').trim();
  if (normalizedEmail.length > ACCOUNT_LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { valid: false, reason: 'Enter a valid email address.' };
  }
  if (typeof password !== 'string' || password.length < ACCOUNT_LIMITS.passwordMin || password.length > ACCOUNT_LIMITS.passwordMax) {
    return { valid: false, reason: `Password must contain ${ACCOUNT_LIMITS.passwordMin} to ${ACCOUNT_LIMITS.passwordMax} characters.` };
  }
  if (cleanName.length > ACCOUNT_LIMITS.displayName) return { valid: false, reason: `Display name must be ${ACCOUNT_LIMITS.displayName} characters or fewer.` };
  return { valid: true, email: normalizedEmail, displayName: cleanName || normalizedEmail.split('@')[0] };
}

export function hashSessionToken(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}

async function derivePassword(password, salt) {
  return Buffer.from(await scrypt(password, salt, PASSWORD_BYTES, SCRYPT_OPTIONS));
}

export async function createPasswordHash(password) {
  const salt = randomBytes(16);
  const hash = await derivePassword(password, salt);
  return { salt: salt.toString('hex'), hash: hash.toString('hex'), algorithm: 'scrypt-32768-8-1' };
}

export async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || !stored || stored.algorithm !== 'scrypt-32768-8-1'
    || !/^[a-f0-9]{32}$/i.test(stored.salt || '') || !/^[a-f0-9]{128}$/i.test(stored.hash || '')) return false;
  const actual = await derivePassword(password, Buffer.from(stored.salt, 'hex'));
  const expected = Buffer.from(stored.hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function initialDatabase() {
  return { version: DATABASE_VERSION, users: [], sessions: [], syncStates: [], adminDrafts: [], contentReleases: [], contentAttempts: [], classrooms: [], classroomMembers: [], classroomAnnouncements: [], classroomAssignments: [], classroomSubmissions: [] };
}

function normalizeDatabase(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== DATABASE_VERSION
    || !Array.isArray(value.users) || !Array.isArray(value.sessions) || !Array.isArray(value.syncStates)) {
    throw new Error('QuantCamp account database is invalid or uses an unsupported schema version.');
  }
  // Additive Stage X field. Older Stage W databases remain readable.
  if (!Array.isArray(value.adminDrafts)) value.adminDrafts = [];
  // Additive Stage Y publishing records. Existing Stage W/X account files remain readable.
  if (!Array.isArray(value.contentReleases)) value.contentReleases = [];
  if (!Array.isArray(value.contentAttempts)) value.contentAttempts = [];
  // Stage AA classroom data is additive; older Stage W–Z account files remain readable.
  for (const key of ['classrooms', 'classroomMembers', 'classroomAnnouncements', 'classroomAssignments', 'classroomSubmissions']) {
    if (!Array.isArray(value[key])) value[key] = [];
  }
  return value;
}

function clone(value) {
  return value === undefined ? undefined : structuredClone(value);
}

export function createAccountRepository({ dataDir, now = () => Date.now() } = {}) {
  const directory = path.resolve(dataDir || path.join(process.cwd(), 'data'));
  const databasePath = path.join(directory, 'accounts.json');
  let databasePromise = null;
  let writeQueue = Promise.resolve();

  async function loadDatabase() {
    if (!databasePromise) {
      databasePromise = (async () => {
        await fs.mkdir(directory, { recursive: true, mode: 0o700 });
        await fs.chmod(directory, 0o700).catch(() => {});
        try {
          const raw = await fs.readFile(databasePath, 'utf8');
          return normalizeDatabase(JSON.parse(raw));
        } catch (error) {
          if (error.code !== 'ENOENT') throw error;
          const initial = initialDatabase();
          await writeDatabase(initial);
          return initial;
        }
      })();
    }
    return databasePromise;
  }

  async function writeDatabase(database) {
    await fs.mkdir(directory, { recursive: true, mode: 0o700 });
    await fs.chmod(directory, 0o700).catch(() => {});
    const temporaryPath = `${databasePath}.${process.pid}.${randomUUID()}.tmp`;
    const serialized = JSON.stringify(database);
    await fs.writeFile(temporaryPath, serialized, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    await fs.rename(temporaryPath, databasePath);
    await fs.chmod(databasePath, 0o600).catch(() => {});
  }

  async function read(reader) {
    await writeQueue;
    const database = await loadDatabase();
    return clone(await reader(database));
  }

  async function transact(mutator) {
    const operation = writeQueue.then(async () => {
      const database = await loadDatabase();
      const outcome = await mutator(database);
      if (outcome?.write !== false) await writeDatabase(database);
      return clone(outcome?.value);
    });
    writeQueue = operation.catch(() => {});
    return operation;
  }

  function pruneSessions(database) {
    const timestamp = now();
    database.sessions = database.sessions.filter(session => Number(session.expiresAt) > timestamp);
  }

  return {
    databasePath,
    async createUser({ email, displayName, passwordRecord }) {
      return transact(database => {
        if (database.users.some(user => user.email === email)) return { write: false, value: { created: false, reason: 'An account with this email already exists.' } };
        const user = {
          id: randomUUID(), email, displayName, passwordRecord,
          createdAt: new Date(now()).toISOString(), updatedAt: new Date(now()).toISOString()
        };
        database.users.push(user);
        return { value: { created: true, user: { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt } } };
      });
    },
    async findUserByEmail(email) {
      return read(database => database.users.find(user => user.email === email) || null);
    },
    async findUserById(id) {
      return read(database => database.users.find(user => user.id === id) || null);
    },
    async createSession(userId) {
      const token = randomBytes(32).toString('base64url');
      const csrfToken = randomBytes(32).toString('base64url');
      const createdAt = now();
      const session = {
        id: randomUUID(), userId, tokenHash: hashSessionToken(token), csrfToken,
        createdAt: new Date(createdAt).toISOString(), expiresAt: createdAt + SESSION_TTL_MS
      };
      await transact(database => {
        pruneSessions(database);
        database.sessions.push(session);
        return { value: true };
      });
      return { token, csrfToken, expiresAt: session.expiresAt };
    },
    async findSession(token) {
      if (typeof token !== 'string' || token.length < 30 || token.length > 100) return null;
      const tokenHash = hashSessionToken(token);
      return read(database => {
        const session = database.sessions.find(item => item.tokenHash === tokenHash && item.expiresAt > now());
        if (!session) return null;
        const user = database.users.find(item => item.id === session.userId);
        if (!user) return null;
        return {
          session: { id: session.id, userId: session.userId, csrfToken: session.csrfToken, expiresAt: session.expiresAt },
          user: { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt }
        };
      });
    },
    async revokeSession(token) {
      const tokenHash = hashSessionToken(token || '');
      return transact(database => {
        const before = database.sessions.length;
        database.sessions = database.sessions.filter(session => session.tokenHash !== tokenHash);
        return { value: before !== database.sessions.length, write: before !== database.sessions.length };
      });
    },
    async getSyncState(userId) {
      return read(database => database.syncStates.find(item => item.userId === userId) || null);
    },
    async saveSyncState({ userId, state, baseRevision, mutationId }) {
      return transact(database => {
        let entry = database.syncStates.find(item => item.userId === userId);
        if (!entry) {
          if (baseRevision !== 0) return { write: false, value: { saved: false, conflict: true, currentRevision: 0, updatedAt: null } };
          entry = { userId, revision: 0, updatedAt: null, state: null, mutations: [] };
          database.syncStates.push(entry);
        }
        const payloadDigest = createHash('sha256').update(JSON.stringify(state)).digest('hex');
        const previousMutation = entry.mutations.find(item => item.id === mutationId);
        if (previousMutation) {
          if (previousMutation.digest !== payloadDigest) return { write: false, value: { saved: false, conflict: true, mutationIdReused: true, currentRevision: entry.revision, updatedAt: entry.updatedAt } };
          return { write: false, value: { saved: true, duplicate: true, revision: previousMutation.revision, updatedAt: entry.updatedAt } };
        }
        if (entry.revision !== baseRevision) return { write: false, value: { saved: false, conflict: true, currentRevision: entry.revision, updatedAt: entry.updatedAt } };
        entry.revision += 1;
        entry.updatedAt = new Date(now()).toISOString();
        entry.state = state;
        entry.mutations.push({ id: mutationId, revision: entry.revision, digest: payloadDigest });
        entry.mutations = entry.mutations.slice(-ACCOUNT_LIMITS.mutationHistory);
        return { value: { saved: true, revision: entry.revision, updatedAt: entry.updatedAt } };
      });
    },
    async deleteUser(userId) {
      return transact(database => {
        const before = database.users.length;
        database.users = database.users.filter(user => user.id !== userId);
        database.sessions = database.sessions.filter(session => session.userId !== userId);
        database.syncStates = database.syncStates.filter(item => item.userId !== userId);
        return { value: database.users.length !== before };
      });
    },
    async stats() {
      return read(database => ({ users: database.users.length, sessions: database.sessions.length, syncStates: database.syncStates.length }));
    },
    async getAdminAnalytics({ now = Date.now() } = {}) {
      return read(database => {
        const syncByUser = new Map(database.syncStates.map(entry => [entry.userId, entry]));
        const syncedLearners = database.users.map(user => {
          const sync = syncByUser.get(user.id) || null;
          const state = sync?.state && typeof sync.state === 'object' ? sync.state : {};
          const profile = state.profile && typeof state.profile === 'object' ? state.profile : {};
          const game = state.gamification && typeof state.gamification === 'object' ? state.gamification : {};
          const completedLessons = Array.isArray(state.completedLessons) ? state.completedLessons : [];
          const startedCourses = Array.isArray(state.startedCourses) ? state.startedCourses : [];
          const examAttempts = Array.isArray(state.examAttempts) ? state.examAttempts : [];
          const practiceAttempts = Array.isArray(state.practiceAttempts) ? state.practiceAttempts : [];
          const researchProjects = Array.isArray(state.researchProjects) ? state.researchProjects : [];
          const syncedAt = sync?.updatedAt || null;
          const syncedTime = syncedAt ? Date.parse(syncedAt) : NaN;
          const leaderboardOptIn = profile.leaderboardOptIn === true;
          const alias = typeof profile.leaderboardAlias === 'string' ? profile.leaderboardAlias.trim().slice(0, 28) : '';
          return {
            id: user.id,
            email: user.email,
            displayName: user.displayName,
            createdAt: user.createdAt,
            hasCloudSnapshot: Boolean(sync?.state),
            cloudRevision: Number(sync?.revision) || 0,
            lastCloudSyncAt: syncedAt,
            syncedWithinSevenDays: Number.isFinite(syncedTime) && now - syncedTime <= 7 * 24 * 60 * 60 * 1000 && now >= syncedTime,
            completedLessons: completedLessons.length,
            startedCourses: startedCourses.length,
            totalXP: Math.max(0, Number(game.totalXP) || 0),
            achievements: Array.isArray(game.achievements) ? game.achievements.length : 0,
            examAttempts: examAttempts.length,
            practiceAttempts: practiceAttempts.length,
            researchProjects: researchProjects.length,
            careerGoal: typeof profile.careerGoal === 'string' ? profile.careerGoal.slice(0, 100) : '',
            learningLevel: typeof profile.level === 'string' ? profile.level.slice(0, 40) : '',
            leaderboardOptIn,
            leaderboardAlias: alias || 'Quant Learner'
          };
        });
        const synced = syncedLearners.filter(item => item.hasCloudSnapshot);
        const allStates = database.syncStates.map(item => item.state).filter(state => state && typeof state === 'object');
        const sum = (selector) => synced.reduce((total, learner) => total + selector(learner), 0);
        const courseCompletions = new Map();
        for (const state of allStates) {
          for (const key of Array.isArray(state.completedLessons) ? state.completedLessons : []) {
            if (typeof key !== 'string') continue;
            const separator = key.indexOf(':');
            if (separator < 1) continue;
            const courseId = key.slice(0, separator);
            courseCompletions.set(courseId, (courseCompletions.get(courseId) || 0) + 1);
          }
        }
        const registrationsByMonth = new Map();
        for (const user of database.users) {
          const month = String(user.createdAt || '').slice(0, 7);
          if (/^\d{4}-\d{2}$/.test(month)) registrationsByMonth.set(month, (registrationsByMonth.get(month) || 0) + 1);
        }
        const leaderboard = syncedLearners.filter(item => item.hasCloudSnapshot && item.leaderboardOptIn)
          .sort((a, b) => b.totalXP - a.totalXP || b.completedLessons - a.completedLessons)
          .slice(0, 25)
          .map((item, index) => ({ rank: index + 1, alias: item.leaderboardAlias, totalXP: item.totalXP, completedLessons: item.completedLessons }));
        const learners = syncedLearners.map(({ leaderboardOptIn, leaderboardAlias, ...item }) => item);
        return {
          generatedAt: new Date(now).toISOString(),
          registeredAccounts: database.users.length,
          cloudSyncedAccounts: synced.length,
          syncedWithinSevenDays: synced.filter(item => item.syncedWithinSevenDays).length,
          activeSessions: database.sessions.filter(session => session.expiresAt > now).length,
          totalCompletedLessons: sum(item => item.completedLessons),
          totalStartedCourses: sum(item => item.startedCourses),
          totalXP: sum(item => item.totalXP),
          totalExamAttempts: sum(item => item.examAttempts),
          totalPracticeAttempts: sum(item => item.practiceAttempts),
          totalResearchProjects: sum(item => item.researchProjects),
          leaderboardOptIns: leaderboard.length,
          registrationsByMonth: [...registrationsByMonth].sort(([a], [b]) => a.localeCompare(b)).slice(-12).map(([month, count]) => ({ month, count })),
          courseCompletions: [...courseCompletions].map(([courseId, completedLessons]) => ({ courseId, completedLessons })).sort((a, b) => b.completedLessons - a.completedLessons),
          learners,
          leaderboard
        };
      });
    },
    async getAdminLearners({ query = '', page = 1, limit = 25, now = Date.now() } = {}) {
      const analytics = await this.getAdminAnalytics({ now });
      const normalized = String(query || '').trim().toLowerCase();
      const filtered = analytics.learners.filter(item => !normalized || [item.email, item.displayName, item.careerGoal].some(value => String(value || '').toLowerCase().includes(normalized)))
        .sort((a, b) => String(b.lastCloudSyncAt || b.createdAt).localeCompare(String(a.lastCloudSyncAt || a.createdAt)));
      const safeLimit = Math.max(1, Math.min(100, Math.trunc(Number(limit) || 25)));
      const safePage = Math.max(1, Math.trunc(Number(page) || 1));
      const total = filtered.length;
      return { page: safePage, limit: safeLimit, total, pages: Math.max(1, Math.ceil(total / safeLimit)), items: filtered.slice((safePage - 1) * safeLimit, safePage * safeLimit) };
    },
    async getAdminDrafts() {
      return read(database => database.adminDrafts.slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))));
    },
    async submitAdminDraft(id, actor = {}) {
      return transact(database => {
        const draft = database.adminDrafts.find(item => item.id === id);
        if (!draft) return { write: false, value: { success: false, status: 404, reason: 'The instructor draft was not found.' } };
        if (!['draft', 'rejected'].includes(draft.status || 'draft')) return { write: false, value: { success: false, status: 409, reason: 'Only a draft or rejected item can be submitted for review.' } };
        if (!actor.id) return { write: false, value: { success: false, status: 400, reason: 'A verified administrator identity is required.' } };
        // Stage X drafts did not persist author IDs. Attribute a legacy draft to
        // the first verified administrator who submits it for review.
        draft.createdById ||= actor.id;
        draft.createdBy ||= String(actor.email || '').slice(0, 254);
        const timestamp = new Date(now()).toISOString();
        draft.status = 'in-review';
        draft.submittedAt = timestamp;
        draft.submittedById = actor.id;
        draft.submittedBy = String(actor.email || '').slice(0, 254);
        draft.reviewedAt = null; draft.reviewedById = null; draft.reviewedBy = null; draft.reviewDecision = null; draft.reviewNote = '';
        draft.updatedAt = timestamp;
        return { value: { success: true, draft } };
      });
    },
    async reviewAdminDraft({ id, reviewer = {}, decision, note = '' } = {}) {
      return transact(database => {
        const draft = database.adminDrafts.find(item => item.id === id);
        if (!draft) return { write: false, value: { success: false, status: 404, reason: 'The instructor draft was not found.' } };
        if (draft.status !== 'in-review') return { write: false, value: { success: false, status: 409, reason: 'Only submitted content can be reviewed.' } };
        if (!reviewer.id || !draft.createdById || reviewer.id === draft.createdById || reviewer.id === draft.submittedById) {
          return { write: false, value: { success: false, status: 403, reason: 'A different administrator must review content submitted by its author.' } };
        }
        if (!['approve', 'reject'].includes(decision)) return { write: false, value: { success: false, status: 400, reason: 'Choose approve or reject.' } };
        const cleanNote = String(note || '').trim().slice(0, 1200);
        if (decision === 'reject' && cleanNote.length < 10) return { write: false, value: { success: false, status: 400, reason: 'A rejection note of at least 10 characters is required.' } };
        const timestamp = new Date(now()).toISOString();
        draft.status = decision === 'approve' ? 'approved' : 'rejected';
        draft.reviewedAt = timestamp; draft.reviewedById = reviewer.id;
        draft.reviewedBy = String(reviewer.email || '').slice(0, 254);
        draft.reviewDecision = decision; draft.reviewNote = cleanNote;
        draft.updatedAt = timestamp;
        return { value: { success: true, draft } };
      });
    },
    async publishAdminDraft({ id, publisher = {} } = {}) {
      return transact(database => {
        const draft = database.adminDrafts.find(item => item.id === id);
        if (!draft) return { write: false, value: { success: false, status: 404, reason: 'The instructor draft was not found.' } };
        if (draft.status !== 'approved') return { write: false, value: { success: false, status: 409, reason: 'Content must be approved by a second administrator before publishing.' } };
        if (!publisher.id || publisher.id === draft.createdById) return { write: false, value: { success: false, status: 403, reason: 'The original author cannot publish their own content.' } };
        if (!['course-note', 'knowledge-check', 'lesson-blueprint', 'numerical-check', 'written-assessment'].includes(draft.kind)) return { write: false, value: { success: false, status: 400, reason: 'Coding challenges cannot be published until an isolated server-side execution environment is available.' } };
        const timestamp = new Date(now()).toISOString();
        const contentSeriesId = draft.contentSeriesId || draft.id;
        const previousVersions = database.contentReleases.filter(item => (item.contentSeriesId || item.draftId) === contentSeriesId);
        const version = previousVersions.reduce((max, item) => Math.max(max, Number(item.version) || 0), 0) + 1;
        const releaseId = randomUUID();
        // A new approved version becomes active; older versions stay in audit history but are hidden from learners.
        for (const previous of previousVersions) {
          if (!previous.withdrawnAt && !previous.supersededAt) {
            previous.supersededAt = timestamp;
            previous.supersededByReleaseId = releaseId;
          }
        }
        const contentFields = draft.kind === 'course-note' ? { body: draft.body }
          : draft.kind === 'knowledge-check' ? { prompt: draft.prompt, choices: draft.choices, answerIndex: draft.answerIndex, explanation: draft.explanation }
          : draft.kind === 'lesson-blueprint' ? { objectives: draft.objectives, prerequisiteLessonIds: draft.prerequisiteLessonIds, sections: draft.sections }
          : draft.kind === 'numerical-check' ? { prompt: draft.prompt, correctValue: draft.correctValue, tolerance: draft.tolerance, unit: draft.unit, explanation: draft.explanation }
          : { prompt: draft.prompt, rubric: draft.rubric, instructions: draft.instructions };
        const release = {
          id: releaseId, draftId: draft.id, contentSeriesId, version, kind: draft.kind,
          courseId: draft.courseId, lessonId: draft.lessonId, title: draft.title,
          ...contentFields,
          createdById: draft.createdById, createdBy: draft.createdBy || '', reviewedById: draft.reviewedById,
          reviewedBy: draft.reviewedBy || '', publishedById: publisher.id,
          publishedBy: String(publisher.email || '').slice(0, 254), publishedAt: timestamp,
          attemptCount: 0, correctCount: 0, lastAttemptAt: null, withdrawnAt: null, withdrawnById: null, withdrawnBy: '',
          revisionOfReleaseId: draft.revisionOfReleaseId || null, rollbackOfReleaseId: draft.rollbackOfReleaseId || null
        };
        database.contentReleases.unshift(release);
        database.contentReleases = database.contentReleases.slice(0, 500);
        draft.status = 'published'; draft.publishedAt = timestamp; draft.publishedReleaseId = release.id; draft.updatedAt = timestamp;
        return { value: { success: true, release, draft } };
      });
    },
    async withdrawContentRelease({ id, actor = {}, note = '' } = {}) {
      return transact(database => {
        const release = database.contentReleases.find(item => item.id === id);
        if (!release) return { write: false, value: { success: false, status: 404, reason: 'The published release was not found.' } };
        if (release.withdrawnAt) return { write: false, value: { success: false, status: 409, reason: 'This release has already been withdrawn.' } };
        const cleanNote = String(note || '').trim().slice(0, 1200);
        if (cleanNote.length < 10) return { write: false, value: { success: false, status: 400, reason: 'Provide a withdrawal reason of at least 10 characters.' } };
        const timestamp = new Date(now()).toISOString();
        release.withdrawnAt = timestamp; release.withdrawnById = actor.id || null;
        release.withdrawnBy = String(actor.email || '').slice(0, 254); release.withdrawalNote = cleanNote;
        return { value: { success: true, release } };
      });
    },
    async getAdminReleases() {
      return read(database => database.contentReleases.slice().sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt))));
    },
    async createAdminDraftFromRelease({ id, actor = {}, rollback = false } = {}) {
      return transact(database => {
        const release = database.contentReleases.find(item => item.id === id);
        if (!release) return { write: false, value: { success: false, status: 404, reason: 'The selected release was not found.' } };
        if (!actor.id) return { write: false, value: { success: false, status: 400, reason: 'A verified administrator identity is required to create a revision or rollback.' } };
        const timestamp = new Date(now()).toISOString();
        const contentSeriesId = release.contentSeriesId || release.draftId;
        const contentFields = ['body', 'prompt', 'choices', 'answerIndex', 'explanation', 'objectives', 'prerequisiteLessonIds', 'sections', 'correctValue', 'tolerance', 'unit', 'rubric', 'instructions', 'starterCode', 'testCode'];
        const draft = {
          id: randomUUID(), kind: release.kind, courseId: release.courseId, lessonId: release.lessonId,
          title: rollback ? `${release.title} (rollback)` : `${release.title} (revision)`,
          ...Object.fromEntries(contentFields.filter(key => release[key] !== undefined).map(key => [key, structuredClone(release[key])])),
          contentSeriesId, revisionOfReleaseId: release.id, rollbackOfReleaseId: rollback ? release.id : null,
          status: 'draft', createdAt: timestamp, updatedAt: timestamp,
          createdById: actor.id, createdBy: String(actor.email || '').slice(0, 254), updatedBy: String(actor.email || '').slice(0, 254),
          revisionNoteRequired: true
        };
        database.adminDrafts.unshift(draft);
        database.adminDrafts = database.adminDrafts.slice(0, 100);
        return { value: { success: true, draft } };
      });
    },
    async getPublishedLessonContent(courseId, lessonId) {
      return read(database => database.contentReleases.filter(item => item.courseId === courseId && item.lessonId === lessonId && !item.withdrawnAt && !item.supersededAt)
        .sort((a, b) => String(a.publishedAt).localeCompare(String(b.publishedAt)))
        .map(item => {
          const base = { id: item.id, version: item.version, kind: item.kind, title: item.title, courseId: item.courseId, lessonId: item.lessonId, publishedAt: item.publishedAt };
          if (item.kind === 'course-note') return { ...base, body: item.body };
          if (item.kind === 'lesson-blueprint') return { ...base, objectives: item.objectives || [], prerequisiteLessonIds: item.prerequisiteLessonIds || [], sections: item.sections || [] };
          if (item.kind === 'knowledge-check') return { ...base, prompt: item.prompt, choices: item.choices };
          if (item.kind === 'numerical-check') return { ...base, prompt: item.prompt, unit: item.unit || '' };
          if (item.kind === 'written-assessment') return { ...base, prompt: item.prompt, rubric: item.rubric || [], instructions: item.instructions || '' };
          return base;
        }));
    },
    async recordPublishedContentAttempt({ releaseId, userId, attemptId, selectedIndex, numericAnswer } = {}) {
      return transact(database => {
        const previous = database.contentAttempts.find(item => item.userId === userId && item.attemptId === attemptId);
        if (previous) {
          if (previous.releaseId !== releaseId) return { write: false, value: { success: false, status: 409, reason: 'This attempt identifier has already been used for a different question.' } };
          const release = database.contentReleases.find(item => item.id === previous.releaseId);
          return { write: false, value: { success: true, duplicate: true, correct: previous.correct, explanation: previous.correct ? release?.explanation || '' : '', attemptedAt: previous.attemptedAt } };
        }
        const release = database.contentReleases.find(item => item.id === releaseId && ['knowledge-check', 'numerical-check'].includes(item.kind) && !item.withdrawnAt && !item.supersededAt);
        if (!release) return { write: false, value: { success: false, status: 404, reason: 'This published assessment is no longer available.' } };
        let correct;
        if (release.kind === 'knowledge-check') {
          if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) return { write: false, value: { success: false, status: 400, reason: 'Select one of the four answer choices.' } };
          correct = selectedIndex === Number(release.answerIndex);
        } else {
          const answer = Number(numericAnswer);
          if (numericAnswer === '' || numericAnswer === undefined || !Number.isFinite(answer) || Math.abs(answer) > 1e12) return { write: false, value: { success: false, status: 400, reason: 'Enter a finite numeric answer within the supported range.' } };
          correct = Math.abs(answer - Number(release.correctValue)) <= Number(release.tolerance || 0);
        }
        const attemptedAt = new Date(now()).toISOString();
        database.contentAttempts.push({ userId, releaseId, attemptId, correct, attemptedAt });
        database.contentAttempts = database.contentAttempts.slice(-20_000);
        release.attemptCount = (Number(release.attemptCount) || 0) + 1;
        if (correct) release.correctCount = (Number(release.correctCount) || 0) + 1;
        release.lastAttemptAt = attemptedAt;
        return { value: { success: true, duplicate: false, correct, explanation: correct ? release.explanation || '' : '', attemptedAt } };
      });
    },
    async createClassroom({ ownerId, title, description, courseId, joinCodeHash, joinCodeHint }) {
      return transact(database => {
        const owner = database.users.find(user => user.id === ownerId);
        if (!owner) return { write: false, value: { success: false, status: 404, reason: 'Instructor account was not found.' } };
        if (database.classrooms.filter(item => item.ownerId === ownerId && !item.archivedAt).length >= 20) {
          return { write: false, value: { success: false, status: 409, reason: 'An instructor can own up to twenty active classrooms.' } };
        }
        const timestamp = new Date(now()).toISOString();
        const classroom = {
          id: randomUUID(), ownerId, title, description, courseId, joinCodeHash, joinCodeHint,
          createdAt: timestamp, updatedAt: timestamp, archivedAt: null
        };
        database.classrooms.unshift(classroom);
        database.classroomMembers.push({ classroomId: classroom.id, userId: ownerId, role: 'instructor', joinedAt: timestamp });
        return { value: { success: true, classroom: { ...classroom, joinCodeHash: undefined }, memberCount: 0 } };
      });
    },
    async listClassroomsForUser({ userId, isAdmin = false } = {}) {
      return read(database => {
        const memberships = database.classroomMembers.filter(item => item.userId === userId);
        const allowedIds = new Set(memberships.map(item => item.classroomId));
        const items = database.classrooms.filter(item => !item.archivedAt && (isAdmin || item.ownerId === userId || allowedIds.has(item.id)))
          .map(item => {
            const own = memberships.find(member => member.classroomId === item.id);
            const memberCount = database.classroomMembers.filter(member => member.classroomId === item.id && member.role === 'learner').length;
            const assignmentCount = database.classroomAssignments.filter(assignment => assignment.classroomId === item.id && !assignment.archivedAt).length;
            const announcementCount = database.classroomAnnouncements.filter(announcement => announcement.classroomId === item.id).length;
            return { id: item.id, title: item.title, description: item.description, courseId: item.courseId, joinCodeHint: isAdmin || item.ownerId === userId ? item.joinCodeHint : undefined, role: item.ownerId === userId ? 'instructor' : (own?.role || (isAdmin ? 'observer' : 'learner')), canManage: item.ownerId === userId, memberCount, assignmentCount, announcementCount, createdAt: item.createdAt };
          });
        return items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      });
    },
    async joinClassroom({ userId, joinCodeHash } = {}) {
      return transact(database => {
        if (!database.users.some(user => user.id === userId)) return { write: false, value: { success: false, status: 404, reason: 'Learner account was not found.' } };
        const classroom = database.classrooms.find(item => item.joinCodeHash === joinCodeHash && !item.archivedAt);
        if (!classroom) return { write: false, value: { success: false, status: 404, reason: 'That classroom code was not found or is no longer active.' } };
        if (classroom.ownerId === userId) return { write: false, value: { success: false, status: 409, reason: 'You already own this classroom.' } };
        const existing = database.classroomMembers.find(item => item.classroomId === classroom.id && item.userId === userId);
        if (existing) return { write: false, value: { success: true, duplicate: true, classroom: { id: classroom.id, title: classroom.title, courseId: classroom.courseId } } };
        if (database.classroomMembers.filter(item => item.classroomId === classroom.id && item.role === 'learner').length >= 100) return { write: false, value: { success: false, status: 409, reason: 'This classroom has reached its 100-learner limit.' } };
        database.classroomMembers.push({ classroomId: classroom.id, userId, role: 'learner', joinedAt: new Date(now()).toISOString() });
        classroom.updatedAt = new Date(now()).toISOString();
        return { value: { success: true, classroom: { id: classroom.id, title: classroom.title, courseId: classroom.courseId } } };
      });
    },
    async getClassroomDetails({ classroomId, userId, isAdmin = false } = {}) {
      return read(database => {
        const classroom = database.classrooms.find(item => item.id === classroomId && !item.archivedAt);
        if (!classroom) return null;
        const membership = database.classroomMembers.find(item => item.classroomId === classroomId && item.userId === userId);
        const isInstructor = classroom.ownerId === userId || membership?.role === 'instructor';
        if (!membership && !isAdmin && classroom.ownerId !== userId) return null;
        const owner = database.users.find(user => user.id === classroom.ownerId);
        const members = database.classroomMembers.filter(item => item.classroomId === classroomId);
        const learnerCount = members.filter(item => item.role === 'learner').length;
        const roster = isInstructor ? members.filter(member => member.role === 'learner').map(member => {
          const user = database.users.find(entry => entry.id === member.userId);
          return { userId: member.userId, role: member.role, joinedAt: member.joinedAt, displayName: user?.displayName || 'Learner', email: user?.email || '' };
        }) : [];
        const announcements = database.classroomAnnouncements.filter(item => item.classroomId === classroomId)
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 50)
          .map(item => ({ id: item.id, title: item.title, body: item.body, createdAt: item.createdAt, createdBy: item.createdBy }));
        const assignments = database.classroomAssignments.filter(item => item.classroomId === classroomId && !item.archivedAt)
          .sort((a, b) => String(a.dueAt || '9999').localeCompare(String(b.dueAt || '9999')) || String(b.createdAt).localeCompare(String(a.createdAt)))
          .map(item => {
            const base = { id: item.id, title: item.title, instructions: item.instructions, dueAt: item.dueAt, maxPoints: item.maxPoints, lessonId: item.lessonId, rubric: item.rubric || [], createdAt: item.createdAt };
            if (isInstructor) {
              base.submissions = database.classroomSubmissions.filter(submission => submission.assignmentId === item.id).map(submission => {
                const learner = database.users.find(user => user.id === submission.learnerId);
                return { id: submission.id, learnerId: submission.learnerId, learnerName: learner?.displayName || 'Learner', learnerEmail: learner?.email || '', response: submission.response, submittedAt: submission.submittedAt, late: submission.late, status: submission.status, score: submission.score, feedback: submission.feedback, gradedAt: submission.gradedAt };
              }).sort((a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)));
            } else {
              const own = database.classroomSubmissions.find(submission => submission.assignmentId === item.id && submission.learnerId === userId);
              base.submission = own ? { id: own.id, response: own.response, submittedAt: own.submittedAt, late: own.late, status: own.status, score: own.score, feedback: own.feedback, gradedAt: own.gradedAt } : null;
            }
            return base;
          });
        return {
          classroom: { id: classroom.id, title: classroom.title, description: classroom.description, courseId: classroom.courseId, createdAt: classroom.createdAt, role: isInstructor ? 'instructor' : (isAdmin ? 'observer' : 'learner'), canManage: isInstructor, memberCount: learnerCount, joinCodeHint: isInstructor ? classroom.joinCodeHint : undefined, ownerName: owner?.displayName || 'Instructor' },
          announcements, assignments, roster
        };
      });
    },
    async createClassroomAnnouncement({ classroomId, actorId, title, body } = {}) {
      return transact(database => {
        const classroom = database.classrooms.find(item => item.id === classroomId && !item.archivedAt);
        if (!classroom) return { write: false, value: { success: false, status: 404, reason: 'Classroom was not found.' } };
        if (classroom.ownerId !== actorId) return { write: false, value: { success: false, status: 403, reason: 'Only the classroom instructor can publish announcements.' } };
        if (database.classroomAnnouncements.filter(item => item.classroomId === classroomId).length >= 200) return { write: false, value: { success: false, status: 409, reason: 'This classroom has reached its announcement limit.' } };
        const user = database.users.find(item => item.id === actorId);
        const announcement = { id: randomUUID(), classroomId, title, body, createdById: actorId, createdBy: user?.displayName || 'Instructor', createdAt: new Date(now()).toISOString() };
        database.classroomAnnouncements.unshift(announcement);
        return { value: { success: true, announcement: { id: announcement.id, title, body, createdBy: announcement.createdBy, createdAt: announcement.createdAt } } };
      });
    },
    async createClassroomAssignment({ classroomId, actorId, assignment } = {}) {
      return transact(database => {
        const classroom = database.classrooms.find(item => item.id === classroomId && !item.archivedAt);
        if (!classroom) return { write: false, value: { success: false, status: 404, reason: 'Classroom was not found.' } };
        if (classroom.ownerId !== actorId) return { write: false, value: { success: false, status: 403, reason: 'Only the classroom instructor can create assignments.' } };
        if (database.classroomAssignments.filter(item => item.classroomId === classroomId && !item.archivedAt).length >= 100) return { write: false, value: { success: false, status: 409, reason: 'This classroom has reached its assignment limit.' } };
        const timestamp = new Date(now()).toISOString();
        const value = { id: randomUUID(), classroomId, ...assignment, createdById: actorId, createdAt: timestamp, updatedAt: timestamp, archivedAt: null };
        database.classroomAssignments.unshift(value);
        return { value: { success: true, assignment: value } };
      });
    },
    async submitClassroomAssignment({ assignmentId, learnerId, response } = {}) {
      return transact(database => {
        const assignment = database.classroomAssignments.find(item => item.id === assignmentId && !item.archivedAt);
        if (!assignment) return { write: false, value: { success: false, status: 404, reason: 'Assignment was not found.' } };
        const membership = database.classroomMembers.find(item => item.classroomId === assignment.classroomId && item.userId === learnerId && item.role === 'learner');
        if (!membership) return { write: false, value: { success: false, status: 403, reason: 'Join this classroom before submitting its assignments.' } };
        let submission = database.classroomSubmissions.find(item => item.assignmentId === assignmentId && item.learnerId === learnerId);
        if (submission?.status === 'graded') return { write: false, value: { success: false, status: 409, reason: 'This submission has been graded and can no longer be changed.' } };
        const timestamp = new Date(now()).toISOString();
        const dueTime = assignment.dueAt ? Date.parse(assignment.dueAt) : NaN;
        if (submission) {
          submission.response = response; submission.submittedAt = timestamp; submission.updatedAt = timestamp;
          submission.late = Number.isFinite(dueTime) && now() > dueTime; submission.status = 'submitted';
        } else {
          submission = { id: randomUUID(), assignmentId, classroomId: assignment.classroomId, learnerId, response, submittedAt: timestamp, updatedAt: timestamp, late: Number.isFinite(dueTime) && now() > dueTime, status: 'submitted', score: null, feedback: '', gradedAt: null, gradeHistory: [] };
          database.classroomSubmissions.unshift(submission);
        }
        return { value: { success: true, submission: { id: submission.id, submittedAt: submission.submittedAt, late: submission.late, status: submission.status } } };
      });
    },
    async getClassroomSubmissionForGrading(submissionId, instructorId, isAdmin = false) {
      return read(database => {
        const submission = database.classroomSubmissions.find(item => item.id === submissionId);
        if (!submission) return null;
        const classroom = database.classrooms.find(item => item.id === submission.classroomId && !item.archivedAt);
        if (!classroom || classroom.ownerId !== instructorId) return null;
        const assignment = database.classroomAssignments.find(item => item.id === submission.assignmentId);
        return assignment ? { maxPoints: assignment.maxPoints, classroomId: classroom.id, learnerId: submission.learnerId } : null;
      });
    },
    async gradeClassroomSubmission({ submissionId, instructorId, score, feedback } = {}) {
      return transact(database => {
        const submission = database.classroomSubmissions.find(item => item.id === submissionId);
        if (!submission) return { write: false, value: { success: false, status: 404, reason: 'Submission was not found.' } };
        const classroom = database.classrooms.find(item => item.id === submission.classroomId && !item.archivedAt);
        if (!classroom) return { write: false, value: { success: false, status: 404, reason: 'Classroom was not found.' } };
        if (classroom.ownerId !== instructorId) return { write: false, value: { success: false, status: 403, reason: 'Only the classroom instructor can grade this submission.' } };
        const assignment = database.classroomAssignments.find(item => item.id === submission.assignmentId);
        if (!assignment || score < 0 || score > assignment.maxPoints) return { write: false, value: { success: false, status: 400, reason: 'Grade is outside the assignment score range.' } };
        const timestamp = new Date(now()).toISOString();
        submission.gradeHistory ||= [];
        submission.gradeHistory.push({ score, feedback, gradedAt: timestamp, gradedById: instructorId });
        submission.gradeHistory = submission.gradeHistory.slice(-20);
        submission.score = score; submission.feedback = feedback; submission.gradedAt = timestamp; submission.status = 'graded';
        return { value: { success: true, submission: { id: submission.id, score, feedback, gradedAt: timestamp, status: submission.status } } };
      });
    },
    async getLeaderboard({ limit = 25 } = {}) {
      const safeLimit = Math.max(1, Math.min(100, Math.trunc(Number(limit) || 25)));
      return read(database => {
        const records = database.syncStates.flatMap(entry => {
          const state = entry.state && typeof entry.state === 'object' ? entry.state : null;
          const profile = state?.profile && typeof state.profile === 'object' ? state.profile : {};
          if (profile.leaderboardOptIn !== true) return [];
          const user = database.users.find(item => item.id === entry.userId);
          if (!user) return [];
          const alias = typeof profile.leaderboardAlias === 'string' ? profile.leaderboardAlias.trim().slice(0, 28) : '';
          const game = state.gamification && typeof state.gamification === 'object' ? state.gamification : {};
          return [{ alias: alias || 'Quant Learner', totalXP: Math.max(0, Number(game.totalXP) || 0), completedLessons: Array.isArray(state.completedLessons) ? state.completedLessons.length : 0 }];
        });
        records.sort((a, b) => b.totalXP - a.totalXP || b.completedLessons - a.completedLessons);
        return records.slice(0, safeLimit).map((item, index) => ({ rank: index + 1, ...item }));
      });
    },
    async saveAdminDraft(draft, actor = {}) {
      return transact(database => {
        const existingIndex = database.adminDrafts.findIndex(item => item.id === draft.id);
        const existing = existingIndex >= 0 ? database.adminDrafts[existingIndex] : null;
        if (existing && !['draft', 'rejected'].includes(existing.status || 'draft')) return { write: false, value: { error: 'Only draft or rejected content can be edited.', status: 409 } };
        const actorId = typeof actor === 'string' ? '' : String(actor.id || '');
        const actorEmail = typeof actor === 'string' ? actor : String(actor.email || '');
        const timestamp = new Date(now()).toISOString();
        const value = {
          ...draft,
          id: existingIndex >= 0 ? draft.id : randomUUID(),
          status: 'draft',
          createdAt: existing?.createdAt || timestamp,
          createdById: existing?.createdById || actorId,
          createdBy: existing?.createdBy || actorEmail.slice(0, 254),
          updatedAt: timestamp,
          updatedBy: actorEmail.slice(0, 254),
          version: Math.max(0, Number(existing?.version) || 0) + 1
        };
        if (existing) database.adminDrafts[existingIndex] = value;
        else database.adminDrafts.unshift(value);
        database.adminDrafts = database.adminDrafts.slice(0, 100);
        return { value };
      });
    },
    async deleteAdminDraft(id) {
      return transact(database => {
        const draft = database.adminDrafts.find(item => item.id === id);
        if (draft && !['draft', 'rejected'].includes(draft.status || 'draft')) return { write: false, value: false };
        const before = database.adminDrafts.length;
        database.adminDrafts = database.adminDrafts.filter(item => item.id !== id);
        return { value: database.adminDrafts.length !== before, write: database.adminDrafts.length !== before };
      });
    }
  };
}
