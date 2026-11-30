const STORAGE_KEY = 'quantcamp.phase1.v1';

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
  codingAttempts: [],
  projectProgress: {},
  projectSubmissions: {},
  examAttempts: [],
  tutorMessages: []
};

function safeParse(raw) {
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

function loadState() {
  const saved = safeParse(localStorage.getItem(STORAGE_KEY));
  if (!saved || typeof saved !== 'object') return structuredClone(defaultState);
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
    codingAttempts: Array.isArray(saved.codingAttempts) ? saved.codingAttempts : [],
    projectProgress: saved.projectProgress && typeof saved.projectProgress === 'object' ? saved.projectProgress : {},
    projectSubmissions: saved.projectSubmissions && typeof saved.projectSubmissions === 'object' ? saved.projectSubmissions : {},
    examAttempts: Array.isArray(saved.examAttempts) ? saved.examAttempts : [],
    tutorMessages: Array.isArray(saved.tutorMessages) ? saved.tutorMessages.slice(-20) : []
  };
}

let state = loadState();
const listeners = new Set();

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { console.warn('QuantCamp could not persist data in this browser.', error); }
  listeners.forEach(listener => listener(state));
}

export const store = {
  get() { return state; },
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  updateProfile(patch) {
    state.profile = { ...state.profile, ...patch };
    persist();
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
  completeLesson(courseId, lessonId) {
    const key = `${courseId}:${lessonId}`;
    if (!state.completedLessons.includes(key)) state.completedLessons.push(key);
    const today = new Date().toISOString().slice(0, 10);
    if (!state.activity.includes(today)) state.activity.push(today);
    this.setLastVisited(courseId, lessonId);
  },
  isLessonComplete(courseId, lessonId) {
    return state.completedLessons.includes(`${courseId}:${lessonId}`);
  },
  recordPracticeAttempt(attempt) {
    state.practiceAttempts.push(attempt);
    persist();
  },
  recordLessonCheck(attempt) { state.lessonChecks.push(attempt); persist(); },
  recordCodingAttempt(attempt) { state.codingAttempts.push(attempt); persist(); },
  saveProjectSubmission(projectId, submission) {
    state.projectSubmissions[projectId] = { ...submission, updatedAt: new Date().toISOString() };
    persist();
  },
  setProjectStep(projectId, step, checked) {
    const steps = new Set(state.projectProgress[projectId] || []);
    checked ? steps.add(step) : steps.delete(step);
    state.projectProgress[projectId] = [...steps].sort((a,b)=>a-b);
    persist();
  },
  recordExamAttempt(attempt) { state.examAttempts.push(attempt); persist(); },
  saveTutorMessages(messages) { state.tutorMessages = Array.isArray(messages) ? messages.slice(-20) : []; persist(); },
  clearTutorMessages() { state.tutorMessages = []; persist(); },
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
    state.codingAttempts = [];
    state.projectProgress = {};
    state.projectSubmissions = {};
    state.examAttempts = [];
    state.tutorMessages = [];
    persist();
  },
  exportData() {
    return JSON.stringify(state, null, 2);
  }
};
