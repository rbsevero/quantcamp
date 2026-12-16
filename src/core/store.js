import { getCourse } from '../data/curriculum.js';
import { addLocalDays, collectLessonEvidence, getReviewInterval, isLessonUnlocked, localDateKey as progressionDateKey, masteryFromEvidence, LEARNING_CONFIG } from './learning-progression.js';
import { attachAnalysisToProject, updateProjectDatasetSnapshot, updateResearchProjectRecord, validateResearchProject } from './research-projects.js';
import { addReferenceToProject, removeReferenceFromProject, updateCitationStyle, updateDocumentTemplate, migrateProjectPublicationFields } from './publication-center.js';

const STORAGE_KEY = 'quantcamp.phase1.v1';

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateFrom(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  const parsed = value ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function currentStreakFor(activity, date = new Date()) {
  const active = new Set(Array.isArray(activity) ? activity : []);
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayKey = localDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = localDateKey(yesterday);
  let cursor = active.has(todayKey) ? today : active.has(yesterdayKey) ? yesterday : null;
  if (!cursor) return 0;
  let count = 0;
  while (active.has(localDateKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export const achievementCatalog = [
  { id: 'first-lesson', title: 'First Lesson Completed', description: 'Complete your first lesson.', icon: '🎓', xp: 10 },
  { id: 'math-beginner', title: 'Mathematics Beginner', description: 'Complete five lessons in the mathematics pathway.', icon: '∑', xp: 20 },
  { id: 'calculus-explorer', title: 'Calculus Explorer', description: 'Complete three calculus or differential-equation lessons.', icon: '∫', xp: 20 },
  { id: 'probability-master', title: 'Probability Master', description: 'Complete five probability lessons.', icon: 'σ', xp: 25 },
  { id: 'statistics-specialist', title: 'Statistics Specialist', description: 'Complete five statistics lessons.', icon: '▥', xp: 25 },
  { id: 'python-programmer', title: 'Python Programmer', description: 'Complete four programming lessons.', icon: '⌘', xp: 25 },
  { id: 'stochastic-expert', title: 'Stochastic Processes Expert', description: 'Complete four stochastic-process or Brownian-motion lessons.', icon: '〰', xp: 30 },
  { id: 'pricing-specialist', title: 'Derivatives Pricing Specialist', description: 'Complete four derivatives-pricing lessons.', icon: '◇', xp: 30 },
  { id: 'risk-analyst', title: 'Quantitative Risk Analyst', description: 'Complete four quantitative-risk lessons.', icon: '△', xp: 30 },
  { id: 'streak-7', title: '7-Day Streak', description: 'Study on seven consecutive local calendar days.', icon: '🔥', xp: 35 },
  { id: 'streak-30', title: '30-Day Streak', description: 'Study on thirty consecutive local calendar days.', icon: '🏆', xp: 100 }
];

const defaultState = {
  profile: {
    name: 'Learner',
    level: 'Beginner',
    careerGoal: 'Quantitative Analyst',
    weeklyHours: 6,
    skillRatings: {},
    theme: 'dark',
    onboardingComplete: false
  },
  completedLessons: [],
  startedCourses: [],
  lastVisited: null,
  activity: [],
  bookmarks: [],
  practiceAttempts: [],
  lessonChecks: [],
  interactiveExerciseAttempts: [],
  codingAttempts: [],
  projectProgress: {},
  projectSubmissions: {},
  examAttempts: [],
  lessonMastery: {},
  reviewSchedule: {},
  activeReviewSession: null,
  adaptivePracticeSessions: [],
  activeAdaptivePracticeSession: null,
  checkpointConfig: { defaultPassingScore: LEARNING_CONFIG.checkpoint.defaultPassingScore, coursePassingScores: {} },
  studyPlan: null,
  studyPlanHistory: [],
  tutorMessages: [],
  mathWorkspaceHistory: [],
  financeLabHistory: [],
  researchStudioDataset: null,
  researchStudioSourceId: 'market-prices',
  researchStudioHistory: [],
  researchProjects: [],
  tutorContextSelection: { courseId: null, lessonId: null },
  gamification: {
    totalXP: 0,
    dailyXP: {},
    dailyGoal: 20,
    hearts: 5,
    maxHearts: 5,
    heartsEnabled: true,
    xpClaims: [],
    xpLedger: [],
    achievements: [],
    streakBest: 0
  }
};

function safeParse(raw) {
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

function isValidSavedStudyPlan(plan) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan) || !Array.isArray(plan.tasks)) return false;
  if (typeof plan.courseId !== 'string' || !getCourse(plan.courseId) || !/^\d{4}-\d{2}-\d{2}$/.test(String(plan.startDate || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(plan.targetDate || ''))) return false;
  if (!['active', 'paused', 'completed'].includes(plan.status)) return false;
  return plan.tasks.every(task => task && typeof task === 'object' && !Array.isArray(task)
    && ['lesson', 'review'].includes(task.type)
    && typeof task.courseId === 'string' && Boolean(getCourse(task.courseId))
    && typeof task.lessonId === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(String(task.date || '')));
}

function isValidResearchStudioDataset(dataset) {
  if (!dataset || typeof dataset !== 'object' || Array.isArray(dataset)) return false;
  if (!Array.isArray(dataset.columns) || dataset.columns.length < 1 || dataset.columns.length > 30) return false;
  if (!Array.isArray(dataset.rows) || dataset.rows.length < 1 || dataset.rows.length > 5000) return false;
  if (!dataset.columns.every(column => typeof column === 'string' && column.length <= 80)) return false;
  if (!dataset.rows.every(row => Array.isArray(row) && row.length === dataset.columns.length && row.every(value => typeof value === 'string' && value.length <= 2000))) return false;
  if (dataset.originalRows !== undefined && (!Array.isArray(dataset.originalRows) || dataset.originalRows.length > 5000 || !dataset.originalRows.every(row => Array.isArray(row) && row.length === dataset.columns.length && row.every(value => typeof value === 'string' && value.length <= 2000)))) return false;
  try { if (JSON.stringify(dataset).length > 900_000) return false; } catch { return false; }
  return true;
}

function loadState() {
  const saved = safeParse(localStorage.getItem(STORAGE_KEY));
  if (!saved || typeof saved !== 'object') return structuredClone(defaultState);
  const savedGamification = saved.gamification && typeof saved.gamification === 'object' ? saved.gamification : {};
  return {
    ...structuredClone(defaultState),
    ...saved,
    profile: { ...defaultState.profile, ...(saved.profile || {}), skillRatings: saved.profile?.skillRatings && typeof saved.profile.skillRatings === 'object' ? saved.profile.skillRatings : {} },
    completedLessons: Array.isArray(saved.completedLessons) ? saved.completedLessons : [],
    startedCourses: Array.isArray(saved.startedCourses) ? saved.startedCourses : [],
    activity: Array.isArray(saved.activity) ? saved.activity : [],
    bookmarks: Array.isArray(saved.bookmarks) ? saved.bookmarks : [],
    practiceAttempts: Array.isArray(saved.practiceAttempts) ? saved.practiceAttempts : [],
    lessonChecks: Array.isArray(saved.lessonChecks) ? saved.lessonChecks : [],
    interactiveExerciseAttempts: Array.isArray(saved.interactiveExerciseAttempts) ? saved.interactiveExerciseAttempts : [],
    codingAttempts: Array.isArray(saved.codingAttempts) ? saved.codingAttempts : [],
    projectProgress: saved.projectProgress && typeof saved.projectProgress === 'object' ? saved.projectProgress : {},
    projectSubmissions: saved.projectSubmissions && typeof saved.projectSubmissions === 'object' ? saved.projectSubmissions : {},
    examAttempts: Array.isArray(saved.examAttempts) ? saved.examAttempts : [],
    lessonMastery: saved.lessonMastery && typeof saved.lessonMastery === 'object' ? saved.lessonMastery : {},
    reviewSchedule: saved.reviewSchedule && typeof saved.reviewSchedule === 'object' ? saved.reviewSchedule : {},
    activeReviewSession: saved.activeReviewSession && typeof saved.activeReviewSession === 'object' ? saved.activeReviewSession : null,
    adaptivePracticeSessions: Array.isArray(saved.adaptivePracticeSessions) ? saved.adaptivePracticeSessions.slice(-50) : [],
    activeAdaptivePracticeSession: saved.activeAdaptivePracticeSession && typeof saved.activeAdaptivePracticeSession === 'object'
      && typeof saved.activeAdaptivePracticeSession.id === 'string'
      && Array.isArray(saved.activeAdaptivePracticeSession.questionIds)
      && saved.activeAdaptivePracticeSession.questionIds.every(id => typeof id === 'string')
      && saved.activeAdaptivePracticeSession.questionIds.length > 0
      ? { ...saved.activeAdaptivePracticeSession, currentIndex: Math.max(0, Math.min(saved.activeAdaptivePracticeSession.questionIds.length, Number(saved.activeAdaptivePracticeSession.currentIndex) || 0)), responses: Array.isArray(saved.activeAdaptivePracticeSession.responses) ? saved.activeAdaptivePracticeSession.responses : [] }
      : null,
    studyPlan: isValidSavedStudyPlan(saved.studyPlan) ? saved.studyPlan : null,
    studyPlanHistory: Array.isArray(saved.studyPlanHistory) ? saved.studyPlanHistory.slice(-20) : [],
    checkpointConfig: {
      defaultPassingScore: Number.isFinite(Number(saved.checkpointConfig?.defaultPassingScore)) ? Math.max(LEARNING_CONFIG.checkpoint.minimumPassingScore, Math.min(LEARNING_CONFIG.checkpoint.maximumPassingScore, Number(saved.checkpointConfig.defaultPassingScore))) : LEARNING_CONFIG.checkpoint.defaultPassingScore,
      coursePassingScores: saved.checkpointConfig?.coursePassingScores && typeof saved.checkpointConfig.coursePassingScores === 'object' ? Object.fromEntries(Object.entries(saved.checkpointConfig.coursePassingScores).filter(([, value]) => Number.isFinite(Number(value)) && Number(value) >= 50 && Number(value) <= 100).map(([key, value]) => [key, Math.round(Number(value))])) : {}
    },
    tutorMessages: Array.isArray(saved.tutorMessages) ? saved.tutorMessages.slice(-20) : [],
    mathWorkspaceHistory: Array.isArray(saved.mathWorkspaceHistory) ? saved.mathWorkspaceHistory.filter(item => item && typeof item === 'object' && typeof item.kind === 'string' && typeof item.result === 'string').slice(-40) : [],
    financeLabHistory: Array.isArray(saved.financeLabHistory) ? saved.financeLabHistory.filter(item => item && typeof item === 'object' && typeof item.kind === 'string' && typeof item.result === 'string').slice(-40) : [],
    researchStudioDataset: isValidResearchStudioDataset(saved.researchStudioDataset) ? saved.researchStudioDataset : null,
    researchStudioSourceId: typeof saved.researchStudioSourceId === 'string' ? saved.researchStudioSourceId : 'market-prices',
    researchStudioHistory: Array.isArray(saved.researchStudioHistory) ? saved.researchStudioHistory.filter(item => item && typeof item === 'object' && typeof item.method === 'string' && typeof item.summary === 'string').slice(-25).map((item, index) => ({ ...item, id: typeof item.id === 'string' ? item.id : `legacy-run-${index}-${String(item.at || '').replace(/[^0-9]/g, '').slice(0, 14)}`, datasetFingerprint: typeof item.datasetFingerprint === 'string' ? item.datasetFingerprint : null })) : [],
    researchProjects: Array.isArray(saved.researchProjects) ? saved.researchProjects.filter(validateResearchProject).slice(0, 6).map(migrateProjectPublicationFields) : [],
    tutorContextSelection: saved.tutorContextSelection && typeof saved.tutorContextSelection.courseId === 'string' && typeof saved.tutorContextSelection.lessonId === 'string' ? { courseId: saved.tutorContextSelection.courseId, lessonId: saved.tutorContextSelection.lessonId } : { courseId: null, lessonId: null },
    gamification: {
      ...structuredClone(defaultState.gamification),
      ...savedGamification,
      dailyXP: savedGamification.dailyXP && typeof savedGamification.dailyXP === 'object' ? savedGamification.dailyXP : {},
      xpClaims: Array.isArray(savedGamification.xpClaims) ? savedGamification.xpClaims : [],
      xpLedger: Array.isArray(savedGamification.xpLedger) ? savedGamification.xpLedger : [],
      achievements: Array.isArray(savedGamification.achievements) ? savedGamification.achievements : [],
      hearts: Number.isFinite(savedGamification.hearts) ? Math.max(0, Math.min(5, savedGamification.hearts)) : 5,
      dailyGoal: [10, 20, 30, 50].includes(savedGamification.dailyGoal) ? savedGamification.dailyGoal : 20
    }
  };
}

let state = loadState();
const listeners = new Set();

function lessonKey(courseId, lessonId) { return `${courseId}:${lessonId}`; }

function refreshLessonEvidence(courseId, lessonId, at = new Date().toISOString()) {
  if (!courseId || !lessonId) return null;
  const key = lessonKey(courseId, lessonId);
  const evidence = collectLessonEvidence(state, courseId, lessonId);
  const mastery = masteryFromEvidence(evidence);
  state.lessonMastery[key] = { ...mastery, courseId, lessonId, updatedAt: at };
  if (evidence.length && !state.reviewSchedule[key]) {
    const date = progressionDateKey(at);
    state.reviewSchedule[key] = {
      courseId, lessonId, lastReviewDate: date,
      nextReviewDate: addLocalDays(date, LEARNING_CONFIG.spacedRepetition.intervalsDays[0]),
      currentReviewInterval: LEARNING_CONFIG.spacedRepetition.intervalsDays[0],
      successfulReviews: 0,
      latestPerformance: mastery.score,
      masteryLevel: mastery.level
    };
  } else if (state.reviewSchedule[key]) {
    state.reviewSchedule[key] = { ...state.reviewSchedule[key], latestPerformance: mastery.score, masteryLevel: mastery.level };
  }
  return mastery;
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { console.warn('QuantCamp could not persist data in this browser.', error); }
  listeners.forEach(listener => listener(state));
}

// Backfill Stage H summaries from genuine Stage G assessment history without resetting it.
// Existing lesson-linked records can therefore participate in mastery and spaced repetition immediately.
function hydrateLegacyLearningRecords() {
  const linkedLessons = new Set();
  const collect = items => {
    for (const item of Array.isArray(items) ? items : []) {
      if (item?.courseId && item?.lessonId) linkedLessons.add(lessonKey(item.courseId, item.lessonId));
    }
  };
  collect(state.lessonChecks);
  collect(state.interactiveExerciseAttempts);
  collect(state.codingAttempts);
  collect(state.practiceAttempts);
  for (const attempt of Array.isArray(state.examAttempts) ? state.examAttempts : []) {
    collect(attempt.responses);
  }

  let changed = false;
  for (const key of linkedLessons) {
    const separator = key.indexOf(':');
    const courseId = key.slice(0, separator);
    const lessonId = key.slice(separator + 1);
    const evidence = collectLessonEvidence(state, courseId, lessonId);
    if (!evidence.length) continue;
    const mastery = masteryFromEvidence(evidence);
    if (!state.lessonMastery[key]) {
      state.lessonMastery[key] = { ...mastery, courseId, lessonId, updatedAt: mastery.latestEvidenceAt || new Date().toISOString() };
      changed = true;
    }
    if (!state.reviewSchedule[key]) {
      const lastEvidenceDate = progressionDateKey(mastery.latestEvidenceAt || new Date());
      const interval = LEARNING_CONFIG.spacedRepetition.intervalsDays[0];
      state.reviewSchedule[key] = {
        courseId, lessonId,
        lastReviewDate: lastEvidenceDate,
        nextReviewDate: addLocalDays(lastEvidenceDate, interval),
        currentReviewInterval: interval,
        successfulReviews: 0,
        latestPerformance: mastery.score,
        masteryLevel: mastery.level
      };
      changed = true;
    }
  }
  if (changed) persist();
}

hydrateLegacyLearningRecords();

function addActivity(value = new Date()) {
  const key = localDateKey(dateFrom(value));
  if (!state.activity.includes(key)) state.activity.push(key);
  state.activity.sort();
  const streak = currentStreakFor(state.activity);
  state.gamification.streakBest = Math.max(state.gamification.streakBest || 0, streak);
  return { key, streak };
}

function courseGroupCount(keywords) {
  const ids = new Set(state.completedLessons.map(key => key.split(':')[0]));
  return state.completedLessons.filter(key => keywords.some(keyword => key.split(':')[0].includes(keyword))).length;
}

function awardXPInternal(amount, claimId, reason, at = new Date()) {
  const gamification = state.gamification;
  const points = Math.max(0, Math.round(Number(amount) || 0));
  if (!points || !claimId || gamification.xpClaims.includes(claimId)) return false;
  const date = dateFrom(at);
  const day = localDateKey(date);
  gamification.xpClaims.push(claimId);
  gamification.totalXP += points;
  gamification.dailyXP[day] = (gamification.dailyXP[day] || 0) + points;
  gamification.xpLedger.push({ claimId, amount: points, reason: String(reason || 'Learning activity'), date: date.toISOString() });
  if (gamification.xpLedger.length > 1500) gamification.xpLedger.splice(0, gamification.xpLedger.length - 1500);
  return true;
}

function unlockEligibleAchievements() {
  const completed = state.completedLessons.length;
  const streak = currentStreakFor(state.activity);
  const conditions = {
    'first-lesson': completed >= 1,
    'math-beginner': courseGroupCount(['mathematical-foundations', 'calculus', 'multivariable', 'linear-algebra', 'differential', 'numerical-analysis', 'optimization', 'real-analysis']) >= 5,
    'calculus-explorer': courseGroupCount(['calculus', 'differential']) >= 3,
    'probability-master': courseGroupCount(['probability', 'random-variable', 'joint-distribution', 'conditional-probability']) >= 5,
    'statistics-specialist': courseGroupCount(['statistical', 'statistics', 'regression', 'time-series', 'bayesian', 'multivariate']) >= 5,
    'python-programmer': courseGroupCount(['python', 'numpy', 'pandas', 'matplotlib', 'scipy', 'programming']) >= 4,
    'stochastic-expert': courseGroupCount(['stochastic', 'brownian', 'ito']) >= 4,
    'pricing-specialist': courseGroupCount(['black-scholes', 'derivatives-pricing', 'option-pricing', 'options', 'pricing']) >= 4,
    'risk-analyst': courseGroupCount(['risk', 'value-at-risk', 'credit-risk']) >= 4,
    'streak-7': streak >= 7,
    'streak-30': streak >= 30
  };
  const unlocked = [];
  for (const achievement of achievementCatalog) {
    if (conditions[achievement.id] && !state.gamification.achievements.includes(achievement.id)) {
      state.gamification.achievements.push(achievement.id);
      awardXPInternal(achievement.xp, `achievement:${achievement.id}`, `${achievement.title} achievement`);
      unlocked.push(achievement);
    }
  }
  return unlocked;
}

function applyStreakMilestoneBonus(streak) {
  for (const milestone of [3, 7, 14, 30]) {
    if (streak >= milestone) awardXPInternal(milestone === 30 ? 50 : 10, `streak-milestone:${milestone}`, `${milestone}-day streak milestone`);
  }
}

function weekStartKey(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return localDateKey(start);
}

function weeklyXPFor(date = new Date()) {
  const start = new Date(`${weekStartKey(date)}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return state.gamification.xpLedger.reduce((total, item) => {
    const when = dateFrom(item.date);
    return when >= start && when < end ? total + item.amount : total;
  }, 0);
}

export const store = {
  get() { return state; },
  isLessonUnlocked(courseId, lessonId) {
    return isLessonUnlocked(getCourse(courseId), state.completedLessons, lessonId);
  },
  getCheckpointPassingScore(courseId = null) {
    if (!courseId) return state.checkpointConfig.defaultPassingScore;
    const configured = state.checkpointConfig.coursePassingScores?.[courseId];
    if (configured === null || configured === undefined || configured === '') return state.checkpointConfig.defaultPassingScore;
    const parsed = Number(configured);
    return Number.isFinite(parsed) ? parsed : state.checkpointConfig.defaultPassingScore;
  },
  setCheckpointPassingScore(courseId, value) {
    const score = Math.round(Number(value));
    if (!courseId || !Number.isFinite(score) || score < LEARNING_CONFIG.checkpoint.minimumPassingScore || score > LEARNING_CONFIG.checkpoint.maximumPassingScore) return false;
    state.checkpointConfig.coursePassingScores[courseId] = score;
    persist();
    return true;
  },
  startReview(courseId, lessonId) {
    const course = getCourse(courseId);
    if (!course?.lessons.some(lesson => lesson.id === lessonId) || !this.isLessonUnlocked(courseId, lessonId)) return false;
    const evidenceCount = collectLessonEvidence(state, courseId, lessonId).length;
    state.activeReviewSession = { courseId, lessonId, startedAt: new Date().toISOString(), evidenceCount };
    persist();
    return true;
  },
  isReviewInProgress(courseId, lessonId) {
    const active = state.activeReviewSession;
    return Boolean(active && active.courseId === courseId && active.lessonId === lessonId);
  },
  completeReview(courseId, lessonId) {
    const active = state.activeReviewSession;
    if (!active || active.courseId !== courseId || active.lessonId !== lessonId) return { success: false, reason: 'No matching review session is active.' };
    const evidence = collectLessonEvidence(state, courseId, lessonId);
    const added = evidence.slice(Math.max(0, Number(active.evidenceCount) || 0));
    if (!added.length) return { success: false, reason: 'Complete at least one linked knowledge check or exercise before finishing this review.' };
    const totalWeight = added.reduce((sum, item) => sum + (item.weight || 1), 0);
    const performance = Math.round(added.reduce((sum, item) => sum + item.score * (item.weight || 1), 0) / totalWeight * 100);
    const key = lessonKey(courseId, lessonId);
    const prior = state.reviewSchedule[key] || { successfulReviews: 0 };
    const success = performance >= LEARNING_CONFIG.spacedRepetition.minimumSuccessScore;
    const successfulReviews = success ? (Number(prior.successfulReviews) || 0) + 1 : 0;
    const interval = success ? getReviewInterval(successfulReviews) : LEARNING_CONFIG.spacedRepetition.failedReviewIntervalDays;
    const today = progressionDateKey(new Date());
    const mastery = refreshLessonEvidence(courseId, lessonId, new Date().toISOString());
    state.reviewSchedule[key] = {
      ...prior, courseId, lessonId,
      lastReviewDate: today,
      nextReviewDate: addLocalDays(today, interval),
      currentReviewInterval: interval,
      successfulReviews,
      latestPerformance: performance,
      masteryLevel: mastery?.level || 'Beginning'
    };
    state.activeReviewSession = null;
    const { streak } = addActivity();
    applyStreakMilestoneBonus(streak);
    awardXPInternal(5, `lesson-review:${key}:${today}`, 'Spaced-repetition review completed');
    unlockEligibleAchievements();
    persist();
    return { success: true, passed: success, performance, interval, nextReviewDate: state.reviewSchedule[key].nextReviewDate, successfulReviews };
  },
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  updateProfile(patch) {
    state.profile = { ...state.profile, ...patch };
    persist();
  },
  saveStudyPlan(plan) {
    if (!plan || !Array.isArray(plan.tasks) || !plan.courseId || !plan.targetDate) return false;
    if (state.studyPlan) {
      const previous = state.studyPlan;
      const completedTasks = (previous.tasks || []).filter(task => {
        if (task.type === 'lesson') return state.completedLessons.includes(lessonKey(task.courseId, task.lessonId));
        const record = state.reviewSchedule?.[lessonKey(task.courseId, task.lessonId)];
        return Boolean(record?.lastReviewDate && String(record.lastReviewDate) >= String(task.date));
      }).length;
      state.studyPlanHistory.push({
        id: previous.id, courseId: previous.courseId, courseTitle: previous.courseTitle,
        targetDate: previous.targetDate, status: previous.status || 'archived',
        totalTasks: (previous.tasks || []).length, completedTasks, archivedAt: new Date().toISOString()
      });
      if (state.studyPlanHistory.length > 20) state.studyPlanHistory.splice(0, state.studyPlanHistory.length - 20);
    }
    state.studyPlan = structuredClone(plan);
    persist();
    return true;
  },
  setStudyPlanStatus(status) {
    if (!state.studyPlan || !['active', 'paused'].includes(status)) return false;
    state.studyPlan = { ...state.studyPlan, status, updatedAt: new Date().toISOString() };
    persist();
    return true;
  },
  markCourseStarted(courseId) {
    if (!state.startedCourses.includes(courseId)) state.startedCourses.push(courseId);
    persist();
  },
  setLastVisited(courseId, lessonId) {
    state.lastVisited = { courseId, lessonId };
    if (!state.startedCourses.includes(courseId)) state.startedCourses.push(courseId);
    persist();
  },
  recordLearningActivity(at = new Date()) {
    const { streak } = addActivity(at);
    applyStreakMilestoneBonus(streak);
    const unlocked = unlockEligibleAchievements();
    persist();
    return { streak, unlocked };
  },
  awardXP(amount, claimId, reason = 'Learning activity', at = new Date()) {
    const awarded = awardXPInternal(amount, claimId, reason, at);
    if (awarded) persist();
    return awarded;
  },
  getCurrentStreak(date = new Date()) { return currentStreakFor(state.activity, date); },
  getWeeklyXP(date = new Date()) { return weeklyXPFor(date); },
  getDailyXP(date = new Date()) { return state.gamification.dailyXP[localDateKey(date)] || 0; },
  setDailyGoal(value) {
    const goal = Number(value);
    if (![10, 20, 30, 50].includes(goal)) return false;
    state.gamification.dailyGoal = goal;
    persist();
    return true;
  },
  setHeartsEnabled(enabled) {
    state.gamification.heartsEnabled = Boolean(enabled);
    persist();
  },
  completeLesson(courseId, lessonId, metadata = {}) {
    if (!this.isLessonUnlocked(courseId, lessonId)) return { awarded: false, unlocked: [], blocked: true };
    const key = `${courseId}:${lessonId}`;
    const isNew = !state.completedLessons.includes(key);
    if (isNew) state.completedLessons.push(key);
    const { streak } = addActivity();
    if (isNew) {
      const difficultyBonus = /advanced|expert/i.test(metadata.level || '') ? 5 : 0;
      const durationBonus = Math.min(10, Math.max(0, Math.floor((Number(metadata.minutes) || 10) / 5)));
      awardXPInternal(15 + durationBonus + difficultyBonus, `lesson:${key}`, 'Lesson completed');
    }
    applyStreakMilestoneBonus(streak);
    const unlocked = unlockEligibleAchievements();
    this.setLastVisited(courseId, lessonId);
    persist();
    return { awarded: isNew, unlocked };
  },
  isLessonComplete(courseId, lessonId) {
    return state.completedLessons.includes(`${courseId}:${lessonId}`);
  },
  startAdaptivePracticeSession(session) {
    if (!session || typeof session.id !== 'string' || !Array.isArray(session.questionIds) || !session.questionIds.length) return false;
    const uniqueQuestionIds = [...new Set(session.questionIds.filter(id => typeof id === 'string' && id.trim()))];
    if (!uniqueQuestionIds.length) return false;
    if (state.activeAdaptivePracticeSession) {
      const abandoned = { ...state.activeAdaptivePracticeSession, status: 'abandoned', endedAt: new Date().toISOString() };
      state.adaptivePracticeSessions.push(abandoned);
      if (state.adaptivePracticeSessions.length > 50) state.adaptivePracticeSessions.splice(0, state.adaptivePracticeSessions.length - 50);
    }
    state.activeAdaptivePracticeSession = {
      ...structuredClone(session),
      questionIds: uniqueQuestionIds,
      plannedCount: uniqueQuestionIds.length,
      currentIndex: 0,
      answered: 0,
      correct: 0,
      responses: [],
      status: 'active',
      startedAt: new Date().toISOString()
    };
    persist();
    return structuredClone(state.activeAdaptivePracticeSession);
  },
  recordAdaptivePracticeResponse(questionId, correct, at = new Date().toISOString()) {
    const active = state.activeAdaptivePracticeSession;
    if (!active || active.status !== 'active') return { success: false, reason: 'There is no active adaptive practice session.' };
    const expectedId = active.questionIds[active.currentIndex];
    if (expectedId !== questionId) return { success: false, reason: 'This answer does not match the current session question.' };
    if (active.responses.some(response => response.questionId === questionId && response.index === active.currentIndex)) return { success: false, reason: 'This session question has already been answered.' };
    const response = { questionId, index: active.currentIndex, correct: Boolean(correct), at: dateFrom(at).toISOString() };
    active.responses.push(response);
    active.answered = active.responses.length;
    if (response.correct) active.correct++;
    active.currentIndex++;
    if (active.currentIndex >= active.questionIds.length) {
      active.status = 'completed';
      active.endedAt = dateFrom(at).toISOString();
      active.score = active.answered ? Math.round(active.correct / active.answered * 1000) / 10 : 0;
      const completed = structuredClone(active);
      state.adaptivePracticeSessions.push(completed);
      if (state.adaptivePracticeSessions.length > 50) state.adaptivePracticeSessions.splice(0, state.adaptivePracticeSessions.length - 50);
      state.activeAdaptivePracticeSession = null;
      persist();
      return { success: true, completed: true, session: completed, answered: completed.answered, correct: completed.correct, score: completed.score };
    }
    persist();
    return { success: true, completed: false, session: structuredClone(active), answered: active.answered, correct: active.correct };
  },
  abandonAdaptivePracticeSession() {
    const active = state.activeAdaptivePracticeSession;
    if (!active) return false;
    state.adaptivePracticeSessions.push({ ...active, status: 'abandoned', endedAt: new Date().toISOString() });
    if (state.adaptivePracticeSessions.length > 50) state.adaptivePracticeSessions.splice(0, state.adaptivePracticeSessions.length - 50);
    state.activeAdaptivePracticeSession = null;
    persist();
    return true;
  },
  recordPracticeAttempt(attempt) {
    const recorded = { ...attempt, review: Boolean(attempt.review) };
    state.practiceAttempts.push(recorded);
    const when = dateFrom(attempt.at);
    if (attempt.courseId && attempt.lessonId) refreshLessonEvidence(attempt.courseId, attempt.lessonId, when.toISOString());
    const { key, streak } = addActivity(when);
    const gamification = state.gamification;
    if (!attempt.correct && gamification.heartsEnabled && gamification.hearts > 0) {
      gamification.hearts = Math.max(0, gamification.hearts - 1);
    }
    if (attempt.correct) {
      awardXPInternal(5, `practice-correct:${attempt.questionId}`, 'Correct practice answer', when);
      if (attempt.review) {
        if (gamification.hearts < gamification.maxHearts) gamification.hearts = Math.min(gamification.maxHearts, gamification.hearts + 1);
        awardXPInternal(5, `review-session:${key}`, 'Mistake review session', when);
      }
    }
    applyStreakMilestoneBonus(streak);
    unlockEligibleAchievements();
    persist();
  },
  recordLessonCheck(attempt) {
    state.lessonChecks.push(attempt);
    const when = dateFrom(attempt.at);
    refreshLessonEvidence(attempt.courseId, attempt.lessonId, when.toISOString());
    const { streak } = addActivity(when);
    if (attempt.correct) awardXPInternal(4, `lesson-check:${attempt.courseId}:${attempt.lessonId}:${attempt.checkIndex || 0}`, 'Lesson knowledge check passed', when);
    applyStreakMilestoneBonus(streak);
    unlockEligibleAchievements();
    persist();
  },
  recordInteractiveExerciseAttempt(attempt) {
    state.interactiveExerciseAttempts.push(attempt);
    const when = dateFrom(attempt.at);
    refreshLessonEvidence(attempt.courseId, attempt.lessonId, when.toISOString());
    const { streak } = addActivity(when);
    if (attempt.correct) awardXPInternal(6, `interactive-exercise:${attempt.courseId}:${attempt.exerciseId}`, 'Interactive lesson exercise passed', when);
    else if (state.gamification.heartsEnabled && state.gamification.hearts > 0) state.gamification.hearts = Math.max(0, state.gamification.hearts - 1);
    applyStreakMilestoneBonus(streak);
    unlockEligibleAchievements();
    persist();
  },
  recordCodingAttempt(attempt) {
    state.codingAttempts.push(attempt);
    const when = dateFrom(attempt.at);
    refreshLessonEvidence(attempt.courseId, attempt.lessonId, when.toISOString());
    const { streak } = addActivity(when);
    if (attempt.correct) awardXPInternal(15, `coding:${attempt.courseId}:${attempt.lessonId}`, 'Coding challenge passed', when);
    applyStreakMilestoneBonus(streak);
    unlockEligibleAchievements();
    persist();
  },
  saveProjectSubmission(projectId, submission) {
    state.projectSubmissions[projectId] = { ...submission, updatedAt: new Date().toISOString() };
    this.recordLearningActivity();
    persist();
  },
  setProjectStep(projectId, step, checked) {
    const steps = new Set(state.projectProgress[projectId] || []);
    checked ? steps.add(step) : steps.delete(step);
    state.projectProgress[projectId] = [...steps].sort((a,b)=>a-b);
    if (checked) this.recordLearningActivity();
    persist();
  },
  recordExamAttempt(attempt) {
    state.examAttempts.push(attempt);
    const when = dateFrom(attempt.date || attempt.at);
    const { streak } = addActivity(when);
    const score = Number(attempt.score) || 0;
    const total = Number(attempt.total) || 0;
    const courseId = String(attempt.scope || '').startsWith('course:') ? String(attempt.scope).slice(7) : null;
    const passingScore = this.getCheckpointPassingScore(courseId);
    const linkedLessons = new Set((attempt.responses || []).filter(response => response.courseId && response.lessonId).map(response => lessonKey(response.courseId, response.lessonId)));
    linkedLessons.forEach(key => { const [cid, ...rest] = key.split(':'); refreshLessonEvidence(cid, rest.join(':'), when.toISOString()); });
    if (total > 0 && score / total * 100 >= passingScore) {
      awardXPInternal(30, `exam-pass:${attempt.scope || 'general'}`, 'Assessment passed', when);
    }
    applyStreakMilestoneBonus(streak);
    unlockEligibleAchievements();
    persist();
  },
  saveTutorMessages(messages) { state.tutorMessages = Array.isArray(messages) ? messages.slice(-20) : []; persist(); },
  setTutorContextSelection(selection = {}) {
    state.tutorContextSelection = {
      courseId: typeof selection.courseId === 'string' ? selection.courseId : null,
      lessonId: typeof selection.lessonId === 'string' ? selection.lessonId : null
    };
    persist();
    return structuredClone(state.tutorContextSelection);
  },
  clearTutorMessages() { state.tutorMessages = []; persist(); },
  recordMathWorkspaceCalculation(entry = {}) {
    const kind = String(entry.kind || 'calculation').slice(0, 40);
    const label = String(entry.label || kind).slice(0, 80);
    const expression = String(entry.expression || entry.summary || '').slice(0, 240);
    const result = String(entry.result || '').slice(0, 160);
    if (!result) return false;
    state.mathWorkspaceHistory.push({ kind, label, expression, result, at: new Date().toISOString() });
    if (state.mathWorkspaceHistory.length > 40) state.mathWorkspaceHistory.splice(0, state.mathWorkspaceHistory.length - 40);
    persist();
    return true;
  },
  clearMathWorkspaceHistory() { state.mathWorkspaceHistory = []; persist(); },
  recordFinanceLabRun(entry = {}) {
    const kind = String(entry.kind || 'simulation').slice(0, 40);
    const label = String(entry.label || kind).slice(0, 80);
    const summary = String(entry.summary || '').slice(0, 220);
    const result = String(entry.result || '').slice(0, 100);
    if (!result) return false;
    state.financeLabHistory.push({ kind, label, summary, result, at: new Date().toISOString() });
    if (state.financeLabHistory.length > 40) state.financeLabHistory.splice(0, state.financeLabHistory.length - 40);
    persist();
    return true;
  },
  clearFinanceLabHistory() { state.financeLabHistory = []; persist(); },
  setResearchStudioDataset(dataset, sourceId = null) {
    if (dataset === null) {
      state.researchStudioDataset = null;
      state.researchStudioSourceId = typeof sourceId === 'string' ? sourceId : 'market-prices';
      persist();
      return true;
    }
    if (!isValidResearchStudioDataset(dataset) || JSON.stringify(dataset).length > 900_000) return false;
    state.researchStudioDataset = structuredClone(dataset);
    state.researchStudioSourceId = null;
    persist();
    return true;
  },
  restoreResearchStudioDataset() {
    const dataset = state.researchStudioDataset;
    if (!dataset || !Array.isArray(dataset.originalRows)) return false;
    dataset.rows = dataset.originalRows.map(row => [...row]);
    dataset.cleaningLog = [];
    delete dataset.lastCleaning;
    persist();
    return true;
  },
  saveResearchStudioRun(entry = {}) {
    const method = String(entry.method || 'Analysis').slice(0, 80);
    const summary = String(entry.summary || '').slice(0, 180);
    if (!summary) return false;
    state.researchStudioHistory.push({ id: String(entry.id || `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`).slice(0, 100), datasetId: String(entry.datasetId || '').slice(0, 100), datasetName: String(entry.datasetName || '').slice(0, 100), datasetFingerprint: typeof entry.datasetFingerprint === 'string' ? entry.datasetFingerprint : null, method, summary, result: entry.result && typeof entry.result === 'object' ? structuredClone(entry.result) : null, at: entry.at || new Date().toISOString() });
    if (state.researchStudioHistory.length > 25) state.researchStudioHistory.splice(0, state.researchStudioHistory.length - 25);
    persist();
    return true;
  },
  clearResearchStudioHistory() { state.researchStudioHistory = []; persist(); },
  createResearchProject(project) {
    if (!validateResearchProject(project)) return { success: false, reason: 'The project record is invalid or exceeds the local save limit.' };
    if (state.researchProjects.length >= 5) return { success: false, reason: 'You can save up to five research projects. Delete an old project before creating another.' };
    if (state.researchProjects.some(item => item.id === project.id)) return { success: false, reason: 'A project with this identifier already exists.' };
    state.researchProjects.unshift(structuredClone(project));
    persist();
    return { success: true, projectId: project.id };
  },
  updateResearchProject(id, patch = {}) {
    const index = state.researchProjects.findIndex(item => item.id === id);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = updateResearchProjectRecord(state.researchProjects[index], patch);
      if (!validateResearchProject(updated)) return { success: false, reason: 'The updated project failed validation or exceeds the local save limit.' };
      state.researchProjects[index] = updated;
      persist();
      return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'The project could not be updated.' }; }
  },
  refreshResearchProjectDataset(id, dataset) {
    const index = state.researchProjects.findIndex(item => item.id === id);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = updateProjectDatasetSnapshot(state.researchProjects[index], dataset);
      if (!validateResearchProject(updated)) return { success: false, reason: 'The updated dataset snapshot exceeds the local save limit.' };
      state.researchProjects[index] = updated;
      persist();
      return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'The dataset snapshot could not be refreshed.' }; }
  },
  attachResearchProjectAnalysis(projectId, analysis) {
    const index = state.researchProjects.findIndex(item => item.id === projectId);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = attachAnalysisToProject(state.researchProjects[index], analysis);
      if (!validateResearchProject(updated)) return { success: false, reason: 'Attaching this result would exceed the local project save limit.' };
      state.researchProjects[index] = updated;
      persist();
      return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'The analysis could not be attached.' }; }
  },
  addResearchProjectReference(projectId, reference) {
    const index = state.researchProjects.findIndex(item => item.id === projectId);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = addReferenceToProject(migrateProjectPublicationFields(state.researchProjects[index]), reference);
      if (!validateResearchProject(updated)) return { success: false, reason: 'Adding this reference would exceed the local project save limit.' };
      state.researchProjects[index] = updated; persist(); return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'The reference could not be added.' }; }
  },
  removeResearchProjectReference(projectId, referenceId) {
    const index = state.researchProjects.findIndex(item => item.id === projectId);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = removeReferenceFromProject(migrateProjectPublicationFields(state.researchProjects[index]), referenceId);
      state.researchProjects[index] = updated; persist(); return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'The reference could not be removed.' }; }
  },
  setResearchProjectCitationStyle(projectId, style) {
    const index = state.researchProjects.findIndex(item => item.id === projectId);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = updateCitationStyle(migrateProjectPublicationFields(state.researchProjects[index]), style);
      state.researchProjects[index] = updated; persist(); return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'Citation style could not be updated.' }; }
  },
  setResearchProjectDocumentTemplate(projectId, template) {
    const index = state.researchProjects.findIndex(item => item.id === projectId);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    try {
      const updated = updateDocumentTemplate(migrateProjectPublicationFields(state.researchProjects[index]), template);
      state.researchProjects[index] = updated; persist(); return { success: true };
    } catch (error) { return { success: false, reason: error.message || 'Document template could not be updated.' }; }
  },
  markResearchReferenceChecked(projectId, referenceId, checked = true) {
    const index = state.researchProjects.findIndex(item => item.id === projectId);
    if (index < 0) return { success: false, reason: 'Research project not found.' };
    const project = migrateProjectPublicationFields(state.researchProjects[index]);
    const references = project.references.map(reference => reference.id === referenceId
      ? { ...reference, sourceChecked: Boolean(checked), checkedAt: checked ? new Date().toISOString() : null } : reference);
    if (references.every((reference, i) => reference === project.references[i])) return { success: false, reason: 'Reference not found.' };
    const updated = { ...project, references, updatedAt: new Date().toISOString() };
    if (!validateResearchProject(updated)) return { success: false, reason: 'The project could not be saved.' };
    state.researchProjects[index] = updated; persist(); return { success: true };
  },
  deleteResearchProject(id) {
    const before = state.researchProjects.length;
    state.researchProjects = state.researchProjects.filter(item => item.id !== id);
    if (state.researchProjects.length === before) return false;
    persist();
    return true;
  },
  toggleBookmark(courseId) {
    state.bookmarks = state.bookmarks.includes(courseId)
      ? state.bookmarks.filter(id => id !== courseId)
      : [...state.bookmarks, courseId];
    persist();
  },
  resetProgress() {
    state.completedLessons = [];
    state.startedCourses = [];
    state.lastVisited = null;
    state.activity = [];
    state.bookmarks = [];
    state.practiceAttempts = [];
    state.lessonChecks = [];
    state.interactiveExerciseAttempts = [];
    state.codingAttempts = [];
    state.projectProgress = {};
    state.projectSubmissions = {};
    state.examAttempts = [];
    state.lessonMastery = {};
    state.reviewSchedule = {};
    state.activeReviewSession = null;
    state.adaptivePracticeSessions = [];
    state.activeAdaptivePracticeSession = null;
    state.checkpointConfig = structuredClone(defaultState.checkpointConfig);
    state.studyPlan = null;
    state.studyPlanHistory = [];
    state.tutorMessages = [];
    state.mathWorkspaceHistory = [];
    state.financeLabHistory = [];
    state.researchStudioDataset = null;
    state.researchStudioHistory = [];
    state.researchStudioSourceId = 'market-prices';
    state.gamification = structuredClone(defaultState.gamification);
    persist();
  },
  exportData() {
    return JSON.stringify(state, null, 2);
  }
};
