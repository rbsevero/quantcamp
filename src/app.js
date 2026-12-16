import { store } from './core/store.js';
import { parseRoute, initRouter, navigate } from './core/router.js';
import { courseCatalog, learningPaths, getCourse } from './data/curriculum.js';
import { renderShell } from './components/layout.js';
import { dashboardPage } from './pages/dashboard.js';
import { pathsPage } from './pages/paths.js';
import { coursesPage } from './pages/courses.js';
import { coursePage, lessonPage } from './pages/course.js';
import { progressPage } from './pages/progress.js';
import { studyPlanPage, studyPlanFormToPlan } from './pages/study-plan.js';
import { generateStudyPlan } from './core/study-planner.js';
import { profilePage } from './pages/profile.js';
import { practicePage, practiceBank, renderPracticeQuestion, submitPractice, practiceHint, nextPractice, nextReviewPractice, renderAdaptivePracticeQuestion, renderAdaptivePracticeFeedback } from './pages/practice.js';
import { buildAdaptivePracticeSession } from './core/adaptive-practice.js';
import { playgroundPage } from './pages/playground.js';
import { projectsPage, projectDetail, projectStarterCode, datasetExplorerMarkup, returnRiskMarkup } from './pages/projects.js';
import { getDataset } from './data/datasets.js';
import { calculateReturnRisk } from './core/research-analytics.js';
import { examsPage, examQuestionMarkup, bank as examBank, assessmentPoolForScope, buildRemediation } from './pages/exams.js';
import { gradeNumericAnswer, gradeWrittenAnswer, buildExamDiagnostics } from './core/exam-grading.js';
import { libraryPage, refs as referenceItems } from './pages/library.js';
import { roadmapPage } from './pages/roadmap.js';
import { tutorPage, starters as tutorStarters } from './pages/tutor.js';
import { interactiveExercises } from './data/interactive-exercises.js';
import { validateInteractiveExercise } from './core/lesson-engine.js';

const root = document.getElementById('app');

function toast(message, type = 'success') {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const node = document.createElement('div');
  node.className = `toast toast-${type}`;
  node.innerHTML = `<span>${type === 'success' ? '✓' : 'ⓘ'}</span>${message}`;
  region.append(node);
  window.setTimeout(() => node.remove(), 3200);
}

function onboardingMarkup() {
  const p = store.get().profile;
  return `<div class="modal-backdrop"><section class="modal-card onboarding-modal" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><div class="modal-kicker"><span class="brand-mark mini-brand">Q<span>·</span></span> YOUR QUANTCAMP WORKSPACE</div><h2 id="onboarding-title">Start with a learning plan.</h2><p class="modal-lead">A few details help organize your first steps. You can change these preferences any time.</p><form id="onboarding-form"><label class="field-label">What should we call you?<input name="name" value="${escapeHtml(p.name === 'Learner' ? '' : p.name)}" placeholder="Your name" maxlength="50"></label><div class="form-grid-two"><label class="field-label">Current level<select name="level"><option ${p.level === 'Beginner' ? 'selected' : ''}>Beginner</option><option ${p.level === 'Intermediate' ? 'selected' : ''}>Intermediate</option><option ${p.level === 'Advanced' ? 'selected' : ''}>Advanced</option></select></label><label class="field-label">Career objective<select name="careerGoal"><option>Quantitative Analyst</option><option>Quantitative Researcher</option><option>Quantitative Developer</option><option>Quantitative Risk Analyst</option><option>Learning / Exploration</option></select></label></div><label class="field-label">Study time available per week <span class="field-value" id="onboarding-hours-value">${p.weeklyHours} hours</span><input type="range" name="weeklyHours" min="1" max="25" value="${p.weeklyHours}" id="onboarding-hours"></label><div class="onboarding-note"><span>ⓘ</span><p>This sets your initial preferences. You can complete a seven-domain skills assessment and refine your adaptive roadmap after setup.</p></div><div class="modal-actions"><button type="button" class="button button-ghost" data-action="skip-onboarding">Explore first</button><button type="submit" class="button button-primary">Create my learning plan <span>→</span></button></div></form></section></div>`;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function getAdaptivePracticePool() {
  const curriculumQuestions = assessmentPoolForScope('all', false)
    .filter(question => question.type === 'mcq' && question.courseId && question.lessonId);
  const starterQuestions = practiceBank.map(question => {
    const course = getCourse(question.courseId);
    const lesson = course?.lessons.find(item => item.id === question.lessonId);
    if (!course || !lesson) return null;
    return {
      id: `starter:${question.id}`, type: 'mcq', topic: question.topic,
      q: question.q, opts: question.choices, a: question.answer, why: question.explain,
      courseId: course.id, courseTitle: course.title,
      lessonId: lesson.id, lessonTitle: lesson.title,
      difficulty: question.level, subject: question.subject
    };
  }).filter(Boolean);
  const merged = [...curriculumQuestions, ...starterQuestions];
  return [...new Map(merged.map(question => [question.id, question])).values()];
}

function adaptiveQuestionById(questionId) {
  return getAdaptivePracticePool().find(question => question.id === questionId) || null;
}

function renderCurrentAdaptiveQuestion() {
  const active = store.get().activeAdaptivePracticeSession;
  if (!active) return;
  // Remove the launcher while a session is active so a second click cannot
  // accidentally abandon and replace the learner's current session.
  document.querySelector('.adaptive-session-controls, .adaptive-session-resume')?.remove();
  const questionId = active.questionIds?.[active.currentIndex];
  const question = questionId ? adaptiveQuestionById(questionId) : null;
  if (!question) {
    store.abandonAdaptivePracticeSession();
    toast('The saved session could not be restored because a question is no longer available. Start a new session.', 'info');
    renderCurrent();
    return;
  }
  renderAdaptivePracticeQuestion(question, active, active.currentIndex);
}

function startAdaptivePractice() {
  const count = Number(document.getElementById('adaptive-session-count')?.value || 5);
  const result = buildAdaptivePracticeSession(store.get(), getAdaptivePracticePool(), { count });
  if (!result.valid) { toast(result.reason || 'No adaptive practice questions are currently available.', 'info'); return; }
  store.startAdaptivePracticeSession(result.session);
  renderCurrentAdaptiveQuestion();
}

function submitAdaptivePractice(questionId) {
  const active = store.get().activeAdaptivePracticeSession;
  if (!active || active.questionIds?.[active.currentIndex] !== questionId) return;
  const question = adaptiveQuestionById(questionId);
  const selected = document.querySelector('input[name="adaptive-practice-answer"]:checked');
  const feedback = document.getElementById('adaptive-practice-feedback');
  if (!question || !feedback) return;
  if (!selected) { feedback.innerHTML = '<p class="feedback-wrong">Select an answer before submitting.</p>'; return; }
  if (selected.disabled) return;
  const game = store.get().gamification;
  if (game.heartsEnabled && game.hearts <= 0) {
    feedback.innerHTML = '<p class="feedback-wrong">You are out of hearts for graded practice. Turn hearts off or use mistake review to earn one back.</p>';
    return;
  }
  const correct = Number(selected.value) === Number(question.a);
  const at = new Date().toISOString();
  store.recordPracticeAttempt({
    questionId: question.id, courseId: question.courseId, lessonId: question.lessonId,
    topic: question.topic || question.lessonTitle, subject: question.subject || getCourse(question.courseId)?.pathId,
    correct, review: false, adaptive: true, sessionId: active.id, at
  });
  const result = store.recordAdaptivePracticeResponse(questionId, correct, at);
  if (!result.success) { toast(result.reason || 'The answer could not be added to this session.', 'info'); return; }
  renderAdaptivePracticeFeedback(question, correct, result);
}

function renderCurrent(route = parseRoute()) {
  const [a, b] = route.params;
  let page = '';
  let active = route.page;
  switch (route.page) {
    case 'dashboard': page = dashboardPage(); break;
    case 'paths': page = pathsPage(); break;
    case 'courses': page = coursesPage(); active = 'courses'; break;
    case 'course': page = coursePage(a); active = 'courses'; break;
    case 'lesson': {
      const targetCourse = getCourse(a);
      if (targetCourse?.lessons?.some(lesson => lesson.id === b) && !store.isLessonUnlocked(a, b)) {
        navigate(`/course/${a}`);
        return;
      }
      page = lessonPage(a, b);
      active = 'courses';
      if (targetCourse?.lessons?.some(lesson => lesson.id === b)) store.setLastVisited(a, b);
      break;
    }
    case 'practice': page = practicePage(); break;
    case 'playground': page = playgroundPage(); break;
    case 'projects': page = projectsPage(store.get()); break;
    case 'exams': page = examsPage(store.get(), a); break;
    case 'library': page = libraryPage(); break;
    case 'roadmap': page = roadmapPage(); break;
    case 'tutor': page = tutorPage(); break;
    case 'progress': page = progressPage(); break;
    case 'plan': page = studyPlanPage(a); active = 'plan'; break;
    case 'profile': page = profilePage(); break;
    default: page = dashboardPage(); active = 'dashboard';
  }
  root.innerHTML = renderShell(page, active);
  document.documentElement.dataset.theme = store.get().profile.theme || 'dark';
  if (!store.get().profile.onboardingComplete) {
    document.getElementById('modal-root').innerHTML = onboardingMarkup();
  }
  if (route.page === 'courses') applyCourseFilters();
  if (route.page === 'playground') setupPlayground();
  if (route.page === 'tutor') setupTutor();
}

function applyCourseFilters() {
  const grid = document.getElementById('course-grid');
  if (!grid) return;
  const search = (document.getElementById('course-search')?.value || '').trim().toLowerCase();
  const path = document.getElementById('path-filter')?.value || 'all';
  const level = document.getElementById('level-filter')?.value || 'all';
  const status = document.getElementById('status-filter')?.value || 'all';
  let shown = 0;
  grid.querySelectorAll('.catalog-item').forEach(item => {
    const match = (!search || item.dataset.search.includes(search)) && (path === 'all' || item.dataset.path === path) && (level === 'all' || item.dataset.level === level) && (status === 'all' || item.dataset.status === status);
    item.classList.toggle('hidden', !match);
    if (match) shown++;
  });
  const count = document.getElementById('catalog-result-count');
  if (count) count.textContent = `Showing ${shown} course${shown === 1 ? '' : 's'}`;
  document.getElementById('course-empty')?.classList.toggle('hidden', shown !== 0);
}

function downloadFile(name, contents, type = 'application/json') {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; anchor.click();
  URL.revokeObjectURL(url);
}

function showResetModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  modalRoot.innerHTML = `<div class="modal-backdrop"><section class="modal-card confirm-modal" role="dialog" aria-modal="true"><div class="modal-kicker">RESET LEARNING DATA</div><h2>Clear your course progress?</h2><p class="modal-lead">This removes completed lessons, started courses, bookmarks, practice and exam history, project checklists, and tutor conversation history from this browser, including XP, streaks, hearts, achievements, and weekly league points. Your profile preferences and skill ratings will remain.</p><div class="modal-actions"><button class="button button-ghost" data-action="close-modal">Cancel</button><button class="button button-danger" data-action="reset-progress">Reset progress</button></div></section></div>`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Code copied to clipboard.');
  } catch {
    const temp = document.createElement('textarea');
    temp.value = text; document.body.append(temp); temp.select();
    const ok = document.execCommand('copy'); temp.remove();
    toast(ok ? 'Code copied to clipboard.' : 'Clipboard access is unavailable in this browser.', ok ? 'success' : 'info');
  }
}


let pyodideInstance = null;
let activePythonOutputId = 'python-output';
let currentExam = null;
let examIndex = 0;
let examScore = 0;
let examTimer = null;
let examResponses = [];
let examDeadline = null;
const pyExamples = {
  returns: 'import numpy as np\n\nprices = np.array([100, 102, 101, 105, 108], dtype=float)\nreturns = prices[1:] / prices[:-1] - 1\nprint("Daily returns:", returns)\nprint("Mean return:", returns.mean())\nprint("Volatility:", returns.std(ddof=1))',
  bond: 'import numpy as np\n\nface = 1000\ncoupon = 0.05 * face\nyield_rate = 0.06\nn = 3\nprice = sum(coupon / (1 + yield_rate)**t for t in range(1, n+1)) + face / (1 + yield_rate)**n\nprint(f"Bond price: ${price:,.2f}")',
  montecarlo: 'import numpy as np\n\nrng = np.random.default_rng(42)\nn = 100_000\nx = rng.uniform(0, 1, n)\ny = rng.uniform(0, 1, n)\ninside = (x*x + y*y) <= 1\npi_estimate = 4 * inside.mean()\nprint("Estimated pi:", pi_estimate)\nprint("Absolute error:", abs(np.pi - pi_estimate))',
  statistics: 'import numpy as np\n\nreturns = np.array([0.012, -0.008, 0.015, 0.004, -0.003, 0.009])\nprint("Mean:", returns.mean())\nprint("Sample standard deviation:", returns.std(ddof=1))\nprint("Minimum:", returns.min())\nprint("Maximum:", returns.max())'
};
function setupPlayground(){
 const code=document.getElementById('python-code'); if(!code)return;
 const projectCode=localStorage.getItem('quantcamp.python.code'); if(projectCode){code.value=projectCode;localStorage.removeItem('quantcamp.python.code');}
 document.getElementById('py-example')?.addEventListener('change',e=>{code.value=pyExamples[e.target.value]||pyExamples.returns;});
 document.getElementById('py-load')?.addEventListener('click',loadPythonRuntime);
 document.getElementById('py-run')?.addEventListener('click',runPythonCode);
 document.getElementById('py-reset')?.addEventListener('click',()=>{code.value=pyExamples.returns;document.getElementById('python-output').textContent='Editor reset.';});
 document.getElementById('py-download')?.addEventListener('click',()=>downloadFile('quantcamp-analysis.py',code.value,'text/x-python'));
 document.getElementById('py-save')?.addEventListener('click',()=>{localStorage.setItem('quantcamp.python.code',code.value);document.getElementById('python-output').textContent='Code saved in this browser.';});
 document.getElementById('py-restore')?.addEventListener('click',()=>{const saved=localStorage.getItem('quantcamp.python.code');if(saved){code.value=saved;document.getElementById('python-output').textContent='Saved code loaded.';}else document.getElementById('python-output').textContent='No saved code was found.';});
}
async function ensurePythonRuntime(outputId = 'python-output'){
 activePythonOutputId = outputId;
 const status=document.getElementById('py-status');
 if(pyodideInstance){if(status)status.textContent='Runtime ready';return pyodideInstance;}
 if(status)status.textContent='Loading…';
 const output=document.getElementById(outputId);
 if(output)output.textContent='Downloading Pyodide runtime and scientific packages…';
 if(!window.loadPyodide){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js';script.onload=resolve;script.onerror=()=>reject(new Error('Could not load Pyodide. Check your internet connection or CDN access.'));document.head.append(script);});}
 try {
  pyodideInstance=await window.loadPyodide({stdout:t=>{const el=document.getElementById(activePythonOutputId);if(el)el.textContent+=(el.textContent? '\n':'')+t;},stderr:t=>{const el=document.getElementById(activePythonOutputId);if(el)el.textContent+=(el.textContent? '\n':'')+'[stderr] '+t;}});
  if(status)status.textContent='Installing scientific packages…';
  await pyodideInstance.loadPackage(['numpy','pandas','scipy','matplotlib']);
  if(status)status.textContent='Runtime ready';
  if(output)output.textContent='Python runtime ready.';
  return pyodideInstance;
 } catch(error) {
  // Permit a clean retry when runtime initialization or package loading fails.
  pyodideInstance=null;
  if(status)status.textContent='Load failed';
  throw error;
 }
}
async function loadPythonRuntime(){
 const output=document.getElementById('python-output');
 if(!output)return;
 try{await ensurePythonRuntime('python-output');output.textContent='Python is ready. NumPy, Pandas, SciPy, and Matplotlib are available.';}
 catch(error){const status=document.getElementById('py-status');if(status)status.textContent='Load failed';output.textContent=String(error.message||error);pyodideInstance=null;}
}
async function runPythonCode(){
 const code=document.getElementById('python-code'),output=document.getElementById('python-output');if(!code||!output)return;
 if(!pyodideInstance){output.textContent='Load the Python runtime first.';return;}
 activePythonOutputId='python-output';output.textContent='';const btn=document.getElementById('py-run');btn.disabled=true;btn.textContent='Running…';
 try{await pyodideInstance.runPythonAsync(code.value);if(!output.textContent)output.textContent='Code executed successfully (no printed output).';}
 catch(error){output.textContent=`${error.name||'PythonError'}: ${error.message||error}`;}
 finally{btn.disabled=false;btn.textContent='▶ Run code';}
}
function checkLessonKnowledge(courseId, lessonId, index=0){
 const course=getCourse(courseId),lesson=course?.lessons.find(item=>item.id===lessonId),check=index?lesson?.additionalChecks?.[index-1]:lesson?.knowledgeCheck,sfx=index?`-${index}`:'';
 const selected=document.querySelector(`input[name="lesson-check-${lessonId}${sfx}"]:checked`);
 const feedback=document.getElementById(`lesson-check-feedback-${lessonId}${sfx}`);
 if(!check||!feedback)return;
 if(!selected){feedback.className='assessment-feedback is-wrong';feedback.textContent='Choose an answer before checking.';return;}
 const correct=Number(selected.value)===check.answer;
 store.recordLessonCheck({courseId,lessonId,correct,at:new Date().toISOString(),...(index?{checkIndex:index}:{})});
 feedback.className=`assessment-feedback ${correct?'is-correct':'is-wrong'}`;
 feedback.innerHTML=`<strong>${correct?'Correct.':'Not quite.'}</strong> ${escapeHtml(check.explanation)}`;
}
function resetLessonCode(courseId, lessonId){
 const lesson=getCourse(courseId)?.lessons.find(item=>item.id===lessonId);
 const editor=document.getElementById(`lesson-code-${lessonId}`),out=document.getElementById(`lesson-code-output-${lessonId}`);
 if(editor&&lesson?.codingExercise){editor.value=lesson.codingExercise.starterCode;if(out)out.textContent='Editor reset to the starter code.';}
}
function showLessonCodeHint(courseId, lessonId){
 const lesson=getCourse(courseId)?.lessons.find(item=>item.id===lessonId),out=document.getElementById(`lesson-code-output-${lessonId}`);
 if(out&&lesson?.codingExercise)out.textContent=`Hint: ${lesson.codingExercise.hint}`;
}
function showLessonCodeSolution(courseId, lessonId){
 const lesson=getCourse(courseId)?.lessons.find(item=>item.id===lessonId);
 const prior=(store.get().codingAttempts||[]).some(item=>item.courseId===courseId&&item.lessonId===lessonId);
 const editor=document.getElementById(`lesson-code-${lessonId}`),out=document.getElementById(`lesson-code-output-${lessonId}`);
 if(!prior){toast('Try the exercise at least once before revealing the solution.','info');return;}
 if(editor&&lesson?.codingExercise){editor.value=lesson.codingExercise.solutionCode; if(out)out.textContent='Reference solution loaded. Study the implementation, then run it to validate the result.';}
}
async function runLessonChallenge(courseId, lessonId){
 const course=getCourse(courseId),lesson=course?.lessons.find(item=>item.id===lessonId),exercise=lesson?.codingExercise;
 const editor=document.getElementById(`lesson-code-${lessonId}`),output=document.getElementById(`lesson-code-output-${lessonId}`),button=document.querySelector(`[data-action="run-lesson-code"][data-lesson="${lessonId}"]`);
 if(!exercise||!editor||!output)return;
 if(button){button.disabled=true;button.textContent='Loading / running…';}
 output.textContent='';
 try{
  await ensurePythonRuntime(`lesson-code-output-${lessonId}`);
  activePythonOutputId=`lesson-code-output-${lessonId}`;
  await pyodideInstance.runPythonAsync(`${editor.value}\n\n# QuantCamp automated validation\n${exercise.testCode}\nprint("PASS: all validation checks passed")`);
  if(!output.textContent.includes('PASS:'))output.textContent+='\nChallenge executed successfully.';
  store.recordCodingAttempt({courseId,lessonId,correct:true,at:new Date().toISOString()});
  const solutionButton=document.querySelector(`[data-action="lesson-code-solution"][data-lesson="${lessonId}"]`);if(solutionButton)solutionButton.disabled=false;
  toast('Coding challenge passed.');
 }catch(error){
  output.textContent+=(output.textContent?'\n':'')+`${error.name||'PythonError'}: ${error.message||error}`;
  store.recordCodingAttempt({courseId,lessonId,correct:false,at:new Date().toISOString(),error:String(error.message||error).slice(0,300)});
  const solutionButton=document.querySelector(`[data-action="lesson-code-solution"][data-lesson="${lessonId}"]`);if(solutionButton)solutionButton.disabled=false;
 }
 finally{if(button){button.disabled=false;button.textContent='Run & validate';}}
}
function setupTutor() {
  const status = document.getElementById('tutor-connection');
  const note = document.getElementById('tutor-config-note');
  if (!status || !note) return;
  fetch('/api/status').then(response => {
    if (!response.ok) throw new Error('Tutor server endpoint is unavailable.');
    return response.json();
  }).then(config => {
    status.classList.toggle('is-ready', Boolean(config.tutorAvailable));
    status.innerHTML = `<i></i> ${config.tutorAvailable ? 'AI service configured' : 'AI service not configured'}`;
    note.textContent = config.tutorAvailable
      ? `Live tutor is configured through ${config.provider}. Model: ${config.model}. Your API key remains on the server.`
      : 'The tutor interface is ready, but live AI is disabled until an API key is configured. Copy .env.example to .env, add OPENAI_API_KEY, then start the app with npm start.';
  }).catch(() => {
    status.classList.remove('is-ready');
    status.innerHTML = '<i></i> AI server not detected';
    note.textContent = 'The static site is open without its Node API server. Run npm start from the project folder to enable the tutor endpoint. Without that server, AI responses are intentionally unavailable.';
  });
}

function appendTutorMessage(role, content) {
  const history = document.getElementById('tutor-chat-history');
  if (!history) return;
  history.querySelector('.tutor-empty')?.remove();
  const message = document.createElement('article');
  message.className = `tutor-message ${role === 'assistant' ? 'assistant' : 'user'}`;
  const label = document.createElement('div');
  label.className = 'tutor-message-label';
  label.textContent = role === 'assistant' ? 'QUANTCAMP TUTOR' : 'YOU';
  const body = document.createElement('div');
  body.className = 'tutor-message-body';
  body.textContent = content;
  message.append(label, body);
  history.append(message);
  history.scrollTop = history.scrollHeight;
}

async function submitTutor(event) {
  event.preventDefault();
  const input = document.getElementById('tutor-input');
  const mode = document.getElementById('tutor-mode')?.value || 'explain';
  const context = document.getElementById('tutor-context')?.value || '';
  const send = document.getElementById('tutor-send');
  const note = document.getElementById('tutor-config-note');
  const message = input?.value.trim();
  if (!message) return;
  const prior = store.get().tutorMessages || [];
  const nextMessages = [...prior, { role: 'user', content: message, at: new Date().toISOString() }].slice(-20);
  store.saveTutorMessages(nextMessages);
  appendTutorMessage('user', message);
  input.value = '';
  if (send) { send.disabled = true; send.textContent = 'Thinking…'; }
  if (note) note.textContent = 'Sending your question to the configured tutor service…';
  try {
    const response = await fetch('/api/tutor', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message, mode, context, history: prior.slice(-8).map(item => ({ role: item.role, content: item.content })) })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Tutor request failed (${response.status}).`);
    const finalMessages = [...nextMessages, { role: 'assistant', content: data.answer, at: new Date().toISOString() }].slice(-20);
    store.saveTutorMessages(finalMessages);
    appendTutorMessage('assistant', data.answer);
    if (note) note.textContent = `Response generated by ${data.model || 'the configured model'}. Verify important mathematics and model assumptions.`;
  } catch (error) {
    if (note) note.textContent = error.message || 'The tutor request failed. Check server configuration and try again.';
    toast(error.message || 'Tutor request failed.', 'info');
  } finally {
    if (send) { send.disabled = false; send.innerHTML = 'Send to tutor <span>→</span>'; }
  }
}

function startExam(){
 const scope=document.getElementById('exam-scope')?.value||'all';
 const count=Number(document.getElementById('exam-count')?.value||5);
 const mode=document.getElementById('exam-mode')?.value||'practice';
 const minutes=Number(document.getElementById('exam-time-limit')?.value||20);
 const includeCoding=(document.getElementById('exam-mix')?.value||'mixed')==='mixed';
 let questions=scope==='general' ? examBank.slice() : assessmentPoolForScope(scope,includeCoding);
 // Fisher–Yates gives an unbiased shuffle, unlike sort(() => Math.random() - .5).
 for(let i=questions.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[questions[i],questions[j]]=[questions[j],questions[i]];}
 questions=questions.slice(0,Math.min(count,questions.length));
 if(!questions.length){toast('No assessment questions are available for that scope and question mix.','info');return;}
 if(examTimer){clearInterval(examTimer);examTimer=null;}
 const scopeLabel=scope==='all'?'Cumulative curriculum':scope==='general'?'General mock examination':scope.startsWith('path:')?`Learning path: ${learningPaths.find(path=>path.id===scope.slice(5))?.shortTitle||scope.slice(5)}`:`Course: ${getCourse(scope.slice(7))?.title||scope.slice(7)}`;
 currentExam={questions,mode,minutes,startedAt:new Date().toISOString(),timedOut:false,scope,scopeLabel};
 examIndex=0;examScore=0;examResponses=[];
 examDeadline=mode==='timed'?Date.now()+minutes*60_000:null;
 renderExamQuestion();
 if(mode==='timed'){
  updateExamTimer();
  examTimer=setInterval(updateExamTimer,1000);
 }
}
function updateExamTimer(){
 if(!currentExam||currentExam.mode!=='timed'||!examDeadline)return;
 const remaining=Math.max(0,Math.ceil((examDeadline-Date.now())/1000));
 const display=document.getElementById('exam-time-remaining');
 if(display){const mm=Math.floor(remaining/60),ss=remaining%60;display.textContent=`Time remaining: ${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;}
 if(remaining<=0){currentExam.timedOut=true;finishExam(true);}
}
function renderExamQuestion(){
 const stage=document.getElementById('exam-stage');if(!stage||!currentExam)return;
 if(examIndex>=currentExam.questions.length){finishExam(false);return;}
 stage.innerHTML=examQuestionMarkup(currentExam.questions[examIndex],examIndex,currentExam.questions.length,currentExam.mode);
 if(currentExam.mode==='timed')updateExamTimer();
}
function recordExamResponse(score, feedback){
 const q=currentExam?.questions[examIndex];if(!q)return;
 const bounded=Math.max(0,Math.min(1,Number(score)||0));
 examScore+=bounded;
 examResponses.push({questionId:q.id,topic:q.topic,type:q.type,score:bounded,feedback,courseId:q.courseId||null,courseTitle:q.courseTitle||null,lessonId:q.lessonId||null,lessonTitle:q.lessonTitle||null});
 const feedbackEl=document.getElementById('exam-feedback');
 const submitButtons=['exam-submit','exam-code-submit'].map(id=>document.getElementById(id)).filter(Boolean);
 submitButtons.forEach(button=>button.remove());
 if(feedbackEl){
  feedbackEl.innerHTML=`<div class="onboarding-note"><p><strong>${bounded>=0.999?'Full credit.':bounded>0?'Partial credit.':'No credit.'}</strong> ${escapeHtml(feedback)}</p></div><button class="button button-primary" id="exam-next">${examIndex+1===currentExam.questions.length?'View diagnostic report':'Next question →'}</button>`;
 }
 document.querySelectorAll('input[name="exam-answer"]').forEach(input=>input.disabled=true);
 const numeric=document.getElementById('exam-numeric-answer');if(numeric)numeric.disabled=true;
 const written=document.getElementById('exam-written-answer');if(written)written.disabled=true;
 const code=document.getElementById('exam-code-answer');if(code)code.disabled=true;
}
function submitExamAnswer(){
 const q=currentExam?.questions[examIndex];if(!q)return;
 if(q.type==='mcq'){
  const selected=document.querySelector('input[name="exam-answer"]:checked');
  if(!selected){toast('Select an answer first.','info');return;}
  const correct=Number(selected.value)===q.a;
  recordExamResponse(correct?1:0,q.why);return;
 }
 if(q.type==='numeric'){
  const field=document.getElementById('exam-numeric-answer');
  if(!field||field.value.trim()===''){toast('Enter a numerical answer first.','info');return;}
  const grade=gradeNumericAnswer(q,field.value);
  if(!grade.valid){toast(grade.feedback,'info');return;}
  recordExamResponse(grade.score,grade.feedback);return;
 }
 if(q.type==='written'){
  const field=document.getElementById('exam-written-answer');
  const grade=gradeWrittenAnswer(q,field?.value||'');
  if(!grade.valid){toast(grade.feedback,'info');return;}
  recordExamResponse(grade.score,grade.feedback);return;
 }
}
async function submitExamCoding(){
 const q=currentExam?.questions[examIndex];
 const editor=document.getElementById('exam-code-answer'),output=document.getElementById('exam-code-output'),button=document.getElementById('exam-code-submit');
 if(!q||q.type!=='coding'||!editor||!output)return;
 button.disabled=true;button.textContent='Loading / running…';output.textContent='';
 try{
  await ensurePythonRuntime('exam-code-output');
  activePythonOutputId='exam-code-output';
  await pyodideInstance.runPythonAsync(`${editor.value}\n\n# QuantCamp hidden validation\n${q.testCode}\nprint("PASS: all tests passed")`);
  output.textContent+='\nSubmission passed the executable checks.';
  recordExamResponse(1,q.why);
 }catch(error){
  output.textContent+=(output.textContent?'\n':'')+`${error.name||'PythonError'}: ${error.message||error}`;
  button.disabled=false;button.textContent='Run code & submit';
 }
}
function finishExam(timedOut=false){
 if(!currentExam)return;
 if(examTimer){clearInterval(examTimer);examTimer=null;}
 const questions=currentExam.questions;
 const total=questions.length;
 const topicScores=buildExamDiagnostics(questions,examResponses);
 const remediation=buildRemediation(questions,examResponses);
 const durationSeconds=Math.max(0,Math.round((Date.now()-new Date(currentExam.startedAt).getTime())/1000));
 const attempt={score:Number(examScore.toFixed(3)),total,date:new Date().toISOString(),mode:currentExam.mode,durationSeconds,timedOut,topicScores,responses:examResponses,scope:currentExam.scope,scopeLabel:currentExam.scopeLabel,remediation};
 store.recordExamAttempt(attempt);
 const stage=document.getElementById('exam-stage');
 if(stage){
  const rawPercent=total>0?examScore/total*100:0;
  const percent=Math.round(rawPercent*10)/10;
  const checkpointCourseId = String(currentExam.scope || '').startsWith('course:') ? String(currentExam.scope).slice(7) : null;
  const requiredScore = store.getCheckpointPassingScore(checkpointCourseId);
  const passedCheckpoint = rawPercent >= requiredScore;
  const remedialMarkup=remediation.length?`<section class="assessment-remediation"><div class="eyebrow">PERSONALIZED REVIEW QUEUE</div><h3>Recommended next steps</h3><p class="muted-copy">These lesson links are based on missed, partial, or unanswered questions in this attempt.</p><div class="assessment-remediation-list">${remediation.slice(0,12).map(item=>`<a href="${item.href}" class="assessment-remediation-item"><span><strong>${escapeHtml(item.courseTitle)}</strong><small>${escapeHtml(item.lessonTitle)} · ${escapeHtml(item.reason)}</small></span><span>Review ↗</span></a>`).join('')}</div>${remediation.length>12?`<p class="muted-note">${remediation.length-12} additional lesson recommendations are included in your saved attempt.</p>`:''}</section>`:questions.some(question=>question.courseId)?'<section class="assessment-remediation"><h3>All assessed questions answered correctly</h3><p class="muted-copy">No lesson-specific remediation was triggered by this attempt. Continue with a more challenging path or cumulative assessment.</p></section>':'<section class="assessment-remediation"><h3>General mock exam review</h3><p class="muted-copy">This mixed-format bank is not mapped to individual lessons. Use the explanations shown after each answer and choose a course-specific assessment for lesson-linked remediation.</p></section>';
  stage.innerHTML=`<div class="exam-result"><div class="eyebrow">${timedOut?'TIME EXPIRED · ':' '}ASSESSMENT DIAGNOSTIC</div><h2>${percent}% · ${examScore.toFixed(2)} / ${total} points</h2><p>${timedOut?'Time expired. ':'Assessment complete. '}${passedCheckpoint?`You met the ${requiredScore}% passing requirement.`:`You need ${requiredScore}% to pass this checkpoint. Use the review queue below to strengthen the topics that need more practice.`}</p><div class="exam-diagnostic">${topicScores.map(item=>`<div class="exam-diagnostic-card"><span class="muted-note">${escapeHtml(item.topic)}</span><strong>${item.percent}%</strong><small>${item.points.toFixed(2)} / ${item.total} points</small><div class="progress-track"><span style="width:${item.percent}%"></span></div></div>`).join('')}</div><div class="exam-feedback-list">${questions.map((q,index)=>{const response=examResponses.find(r=>r.questionId===q.id);return `<div class="practice-list-item"><span><strong>${index+1}. ${escapeHtml(q.courseTitle||q.topic)} · ${escapeHtml(q.lessonTitle||q.type)}</strong><small>${response?Math.round(response.score*100)+'% credit':'Not answered'}</small></span><span>${response&&response.score>=0.999?'✓':response&&response.score>0?'Partial':'Review'}</span></div>`;}).join('')}</div>${remedialMarkup}<button class="button button-primary" id="exam-restart">Generate another assessment</button></div>`;
 }
 currentExam=null;examDeadline=null;
}
document.addEventListener('click', async (event) => {
  const routeButton = event.target.closest('[data-route]');
  if (routeButton) { navigate(routeButton.dataset.route); return; }
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === 'project-open') { const detail=document.getElementById('project-detail'); if(detail) detail.innerHTML=projectDetail(actionButton.dataset.id,store.get()); return; }
  if (action === 'project-copy-code') { await copyText(projectStarterCode(actionButton.dataset.id)); return; }
  if (action === 'project-load-code') { const code=projectStarterCode(actionButton.dataset.id); if(code){localStorage.setItem('quantcamp.python.code',code);navigate('playground');} return; }
  if (action === 'dataset-download') { const dataset=getDataset(actionButton.dataset.id); if(dataset){downloadFile(dataset.filename,dataset.csv,'text/csv');toast(`${dataset.name} CSV downloaded.`);} return; }
  if (action === 'research-export') { const dataset=getDataset(actionButton.dataset.dataset); if(!dataset)return; const asset=actionButton.dataset.asset||'asset_a'; const rows=dataset.csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(',')); const prices=rows.map(row=>Number(row[dataset.columns.indexOf(asset)])); const metrics=calculateReturnRisk(prices); const report={dataset:dataset.name,asset,synthetic:true,annualization:'252 trading days',methodology:'Historical daily simple returns; arithmetic annualized return; sample volatility; historical 95% VaR and ES as positive loss magnitudes.',metrics}; downloadFile(`quantcamp-${asset}-risk-report.json`,JSON.stringify(report,null,2)); toast('Research analytics report exported.'); return; }
  if (action === 'project-save-submission') { const id=actionButton.dataset.id; const report=document.querySelector(`[data-project-report="${id}"]`)?.value||''; const artifact=document.querySelector(`[data-project-artifact="${id}"]`)?.value||''; if(!report.trim()){toast('Add a research summary before saving.','info');return;} store.saveProjectSubmission(id,{report:report.trim(),artifact:artifact.trim()}); const detail=document.getElementById('project-detail'); if(detail) detail.innerHTML=projectDetail(id,store.get()); toast('Project submission saved in this browser.'); return; }
  if (action === 'project-export-submission') { const id=actionButton.dataset.id; const submission=store.get().projectSubmissions?.[id]; if(!submission){toast('Save a submission before exporting.','info');return;} downloadFile(`quantcamp-${id}-submission.json`,JSON.stringify({projectId:id,...submission,milestones:store.get().projectProgress?.[id]||[]},null,2)); toast('Submission export prepared.'); return; }
  if (action === 'reference-copy') { await copyText(referenceItems[Number(actionButton.dataset.index)]?.formula || ''); return; }
  if (action === 'tutor-starter') { const starter = tutorStarters[Number(actionButton.dataset.index)]; const field = document.getElementById('tutor-input'); if (starter && field) { field.value = starter[1]; field.focus(); } return; }
  if (action === 'tutor-clear') { store.clearTutorMessages(); renderCurrent(); toast('Tutor conversation cleared.'); return; }
  if (action === 'practice-random') { nextPractice(); return; }
  if (action === 'practice-select') { renderPracticeQuestion(actionButton.dataset.id); return; }
  if (action === 'practice-submit') { submitPractice(actionButton.dataset.id); return; }
  if (action === 'practice-hint') { practiceHint(actionButton.dataset.id); return; }
  if (action === 'practice-review') { if (!nextReviewPractice()) toast('Your mistake review queue is clear.', 'info'); return; }
  if (action === 'start-adaptive-practice') { startAdaptivePractice(); return; }
  if (action === 'resume-adaptive-practice') { renderCurrentAdaptiveQuestion(); return; }
  if (action === 'adaptive-practice-submit') { submitAdaptivePractice(actionButton.dataset.id); return; }
  if (action === 'adaptive-practice-next') { renderCurrentAdaptiveQuestion(); return; }
  if (action === 'toggle-hearts') { const enabled = !store.get().gamification.heartsEnabled; store.setHeartsEnabled(enabled); renderCurrent(); toast(enabled ? 'Hearts enabled for graded practice.' : 'Practice without lives enabled.'); return; }
  if (action === 'toggle-menu') {
    document.getElementById('sidebar')?.classList.toggle('open');
    return;
  }
  if (action === 'toggle-theme') {
    const next = store.get().profile.theme === 'dark' ? 'light' : 'dark';
    store.updateProfile({ theme: next }); renderCurrent(); return;
  }
  if (action === 'set-theme') {
    store.updateProfile({ theme: actionButton.dataset.theme }); renderCurrent(); return;
  }
  if (action === 'phase-notice') {
    toast(`${actionButton.dataset.feature || 'This module'} is planned for a later QuantCamp phase.`, 'info'); return;
  }
  if (action === 'skip-onboarding') {
    store.updateProfile({ onboardingComplete: true }); renderCurrent(); toast('Welcome to QuantCamp.'); return;
  }
  if (action === 'complete-lesson') {
    const courseId = actionButton.dataset.course;
    const lessonId = actionButton.dataset.lesson;
    const course = getCourse(courseId);
    const index = course?.lessons.findIndex(lesson => lesson.id === lessonId) ?? -1;
    const result = store.completeLesson(courseId, lessonId, { level: course?.level, minutes: course?.lessons[index]?.minutes });
    if (result.blocked) { toast('Complete the previous lesson before unlocking this one.', 'info'); navigate(`/course/${courseId}`); return; }
    toast('Lesson marked complete. Progress saved.');
    const next = course?.lessons[index + 1];
    if (next) navigate(`/lesson/${courseId}/${next.id}`);
    else navigate(`/course/${courseId}`);
    return;
  }
  if (action === 'start-review') {
    const { course, lesson } = actionButton.dataset;
    if (!store.startReview(course, lesson)) { toast('This lesson is not available for review yet.', 'info'); return; }
    navigate(`/lesson/${course}/${lesson}`);
    return;
  }
  if (action === 'edit-study-plan') {
    const settings = document.getElementById('study-plan-settings');
    if (settings) { settings.open = true; settings.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return;
  }
  if (action === 'refresh-study-plan') {
    const current = store.get().studyPlan;
    if (!current) { toast('Create a study plan first.', 'info'); return; }
    const refreshed = generateStudyPlan(store.get(), {
      courseId: current.courseId, targetDate: current.targetDate,
      weeklyHours: current.weeklyHours, sessionMinutes: current.sessionMinutes,
      studyDays: current.studyDays
    });
    if (!refreshed.valid) { toast(refreshed.errors[0] || 'Update your plan settings before refreshing.', 'info'); return; }
    store.saveStudyPlan(refreshed.plan); renderCurrent();
    toast(`Plan refreshed with ${refreshed.plan.tasks.length} current sessions.`); return;
  }
  if (action === 'pause-study-plan' || action === 'resume-study-plan') {
    const nextStatus = action === 'pause-study-plan' ? 'paused' : 'active';
    store.setStudyPlanStatus(nextStatus); renderCurrent();
    toast(nextStatus === 'paused' ? 'Study plan paused.' : 'Study plan resumed.'); return;
  }
  if (action === 'complete-review') {
    const result = store.completeReview(actionButton.dataset.course, actionButton.dataset.lesson);
    if (!result.success) { toast(result.reason || 'Complete a linked assessment before finishing the review.', 'info'); return; }
    toast(result.passed ? `Review passed (${result.performance}%). Next review in ${result.interval} day${result.interval === 1 ? '' : 's'}.` : `Review score ${result.performance}%. Another review is scheduled tomorrow.`, result.passed ? 'success' : 'info');
    renderCurrent();
    return;
  }
  if (action === 'bookmark-course') {
    store.toggleBookmark(actionButton.dataset.course);
    renderCurrent();
    toast(store.get().bookmarks.includes(actionButton.dataset.course) ? 'Course bookmarked.' : 'Bookmark removed.');
    return;
  }
  if (action === 'lesson-check') { checkLessonKnowledge(actionButton.dataset.course, actionButton.dataset.lesson, Number(actionButton.dataset.checkIndex || 0)); return; }
  if (action === 'submit-interactive-exercise') {
    const { course: courseId, lesson: lessonId, exercise: exerciseId } = actionButton.dataset;
    const exercise = (interactiveExercises[lessonId] || []).find(item => item.id === exerciseId);
    const card = actionButton.closest('[data-exercise-card]');
    const feedback = document.getElementById(`exercise-feedback-${exerciseId}`);
    if (!exercise || !card || !feedback) return;
    const result = validateInteractiveExercise(exercise, card);
    if (!result.valid) { feedback.className = 'assessment-feedback is-wrong'; feedback.textContent = result.message; return; }
    store.recordInteractiveExerciseAttempt({ courseId, lessonId, exerciseId, correct: result.correct, at: new Date().toISOString() });
    feedback.className = `assessment-feedback ${result.correct ? 'is-correct' : 'is-wrong'}`;
    feedback.innerHTML = `<strong>${result.correct ? 'Correct.' : 'Not quite.'}</strong> ${escapeHtml(result.explanation || '')} ${escapeHtml(result.detail || '')}${result.correct ? '<p>+6 XP · Your progress is saved.</p>' : ''}`;
    if (result.correct) actionButton.disabled = true;
    return;
  }
  if (action === 'lesson-code-hint') { showLessonCodeHint(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'lesson-code-reset') { resetLessonCode(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'lesson-code-solution') { showLessonCodeSolution(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'run-lesson-code') { await runLessonChallenge(actionButton.dataset.course, actionButton.dataset.lesson); return; }
  if (action === 'copy-code') { await copyText(actionButton.dataset.code || ''); return; }
  if (action === 'clear-course-filters') {
    ['course-search','path-filter','level-filter','status-filter'].forEach(id => {
      const el = document.getElementById(id); if (el) el.value = id === 'course-search' ? '' : 'all';
    });
    applyCourseFilters(); return;
  }
  if (action === 'export-data') {
    downloadFile('quantcamp-learning-data.json', store.exportData());
    toast('Learning data export prepared.'); return;
  }
  if (action === 'confirm-reset') { showResetModal(); return; }
  if (action === 'close-modal') { document.getElementById('modal-root').innerHTML = ''; return; }
  if (action === 'reset-progress') {
    store.resetProgress(); document.getElementById('modal-root').innerHTML = '';
    renderCurrent(); toast('Learning progress reset.'); return;
  }
  if (action === 'noop') return;
});

document.addEventListener('click', event => {
  if(event.target.id==='exam-start') startExam();
  if(event.target.id==='exam-submit') submitExamAnswer();
  if(event.target.id==='exam-code-submit') submitExamCoding();
  if(event.target.id==='exam-next'){examIndex++;renderExamQuestion();}
  if(event.target.id==='exam-restart') startExam();
});

document.addEventListener('change', event => {
  if (event.target.id === 'checkpoint-pass-score') {
    const courseId = event.target.dataset.course;
    const value = Number(event.target.value);
    if (!store.setCheckpointPassingScore(courseId, value)) {
      event.target.value = store.getCheckpointPassingScore(courseId);
      toast('Enter a whole-number passing score from 50 to 100.', 'info');
      return;
    }
    renderCurrent();
    toast(`Checkpoint passing score set to ${value}%.`);
    return;
  }
  if (event.target.id === 'qc-path-select') { store.updateProfile({ learningPath: event.target.value }); renderCurrent(); return; }
  if (event.target.id === 'qc-daily-goal') { store.setDailyGoal(event.target.value); renderCurrent(); toast(`Daily goal updated to ${event.target.value} XP.`); return; }
  if(event.target.matches('[data-project-step]')) store.setProjectStep(event.target.dataset.project,Number(event.target.dataset.projectStep),event.target.checked);
  if(event.target.id==='research-dataset'){const target=document.getElementById('dataset-explorer');if(target)target.innerHTML=datasetExplorerMarkup(event.target.value);}
  if(event.target.id==='research-asset'){const dataset=getDataset('market-prices');const rows=dataset.csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(','));const prices=rows.map(row=>Number(row[dataset.columns.indexOf(event.target.value)]));const target=document.getElementById('return-risk-results');if(target)target.innerHTML=returnRiskMarkup(prices,event.target.value);const exportButton=document.querySelector('[data-action="research-export"]');if(exportButton)exportButton.dataset.asset=event.target.value;}
  if(event.target.id==='reference-search'){const q=event.target.value.toLowerCase();document.querySelectorAll('.reference-item').forEach(el=>el.classList.toggle('hidden',!el.dataset.search.includes(q)));}
});

document.addEventListener('input', (event) => {
  if (['course-search','path-filter','level-filter','status-filter'].includes(event.target.id)) applyCourseFilters();
  if (event.target.id === 'bond-yield') {
    const y = Number(event.target.value) / 100;
    const coupon = 50, face = 1000, n = 3;
    const price = Array.from({length:n}, (_,i) => coupon / Math.pow(1+y,i+1)).reduce((a,b)=>a+b,0) + face / Math.pow(1+y,n);
    const label = document.getElementById('bond-yield-label'); if (label) label.textContent = `${(y*100).toFixed(2)}%`;
    const output = document.getElementById('bond-price'); if (output) output.textContent = price.toLocaleString('en-US',{style:'currency',currency:'USD'});
    const direction = document.getElementById('bond-direction'); if (direction) direction.textContent = Math.abs(price-face)<0.01 ? 'At par: coupon rate equals yield' : price>face ? 'Premium: coupon rate exceeds market yield' : 'Discount: coupon rate is below market yield';
  }
  if (event.target.id === 'reference-search') { const q=event.target.value.toLowerCase(); document.querySelectorAll('.reference-item').forEach(el=>el.classList.toggle('hidden',!el.dataset.search.includes(q))); }
  if (event.target.id === 'weekly-hours') {
    const label = document.getElementById('hours-value'); if (label) label.textContent = `${event.target.value} hours`;
  }
  if (event.target.id === 'onboarding-hours') {
    const label = document.getElementById('onboarding-hours-value'); if (label) label.textContent = `${event.target.value} hours`;
  }
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'study-plan-form') {
    event.preventDefault();
    const result = studyPlanFormToPlan(event.target, store.get());
    if (!result.valid) { toast(result.errors[0] || 'Check your study plan settings.', 'info'); return; }
    store.saveStudyPlan(result.plan);
    renderCurrent();
    toast(`Study plan created with ${result.plan.tasks.length} scheduled sessions.`);
    return;
  }
  if (event.target.id === 'tutor-form') { submitTutor(event); return; }
  if (event.target.id === 'skills-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    const skillRatings = {};
    for (const [key, value] of form.entries()) if (value !== '') skillRatings[key] = Number(value);
    store.updateProfile({ skillRatings });
    renderCurrent(); toast('Skills assessment saved. Roadmap updated.'); return;
  }
  if (event.target.id === 'profile-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    store.updateProfile({ name: String(form.get('name') || 'Learner').trim() || 'Learner', level: form.get('level'), careerGoal: form.get('careerGoal'), weeklyHours: Number(form.get('weeklyHours')) });
    renderCurrent(); toast('Profile preferences saved.');
  }
  if (event.target.id === 'onboarding-form') {
    event.preventDefault();
    const form = new FormData(event.target);
    store.updateProfile({ name: String(form.get('name') || 'Learner').trim() || 'Learner', level: form.get('level'), careerGoal: form.get('careerGoal'), weeklyHours: Number(form.get('weeklyHours')), onboardingComplete: true });
    renderCurrent(); toast('Your learning workspace is ready.');
  }
});

document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {
    const search = document.getElementById('course-search');
    if (search) { event.preventDefault(); search.focus(); }
  }
  if (event.key === 'Escape') {
    document.getElementById('sidebar')?.classList.remove('open');
    const modal = document.querySelector('.modal-backdrop'); if (modal) document.getElementById('modal-root').innerHTML = '';
  }
});

initRouter(renderCurrent);
