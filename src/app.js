import { store } from './core/store.js';
import { parseRoute, initRouter, navigate } from './core/router.js';
import { courseCatalog, getCourse } from './data/curriculum.js';
import { renderShell } from './components/layout.js';
import { dashboardPage } from './pages/dashboard.js';
import { pathsPage } from './pages/paths.js';
import { coursesPage } from './pages/courses.js';
import { coursePage, lessonPage } from './pages/course.js';
import { progressPage } from './pages/progress.js';
import { profilePage } from './pages/profile.js';
import { practicePage, renderPracticeQuestion, submitPractice, practiceHint, nextPractice } from './pages/practice.js';
import { playgroundPage } from './pages/playground.js';
import { projectsPage, projectDetail } from './pages/projects.js';
import { examsPage, examQuestionMarkup, bank as examBank } from './pages/exams.js';
import { libraryPage, refs as referenceItems } from './pages/library.js';
import { roadmapPage } from './pages/roadmap.js';
import { tutorPage, starters as tutorStarters } from './pages/tutor.js';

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

function renderCurrent(route = parseRoute()) {
  const [a, b] = route.params;
  let page = '';
  let active = route.page;
  switch (route.page) {
    case 'dashboard': page = dashboardPage(); break;
    case 'paths': page = pathsPage(); break;
    case 'courses': page = coursesPage(); active = 'courses'; break;
    case 'course': page = coursePage(a); active = 'courses'; break;
    case 'lesson':
      page = lessonPage(a, b);
      active = 'courses';
      if (getCourse(a)?.lessons?.some(lesson => lesson.id === b)) store.setLastVisited(a, b);
      break;
    case 'practice': page = practicePage(); break;
    case 'playground': page = playgroundPage(); break;
    case 'projects': page = projectsPage(store.get()); break;
    case 'exams': page = examsPage(store.get()); break;
    case 'library': page = libraryPage(); break;
    case 'roadmap': page = roadmapPage(); break;
    case 'tutor': page = tutorPage(); break;
    case 'progress': page = progressPage(); break;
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
  modalRoot.innerHTML = `<div class="modal-backdrop"><section class="modal-card confirm-modal" role="dialog" aria-modal="true"><div class="modal-kicker">RESET LEARNING DATA</div><h2>Clear your course progress?</h2><p class="modal-lead">This removes completed lessons, started courses, bookmarks, practice and exam history, project checklists, and tutor conversation history from this browser. Your profile preferences and skill ratings will remain.</p><div class="modal-actions"><button class="button button-ghost" data-action="close-modal">Cancel</button><button class="button button-danger" data-action="reset-progress">Reset progress</button></div></section></div>`;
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
let currentExam = null;
let examIndex = 0;
let examScore = 0;
const pyExamples = {
  returns: 'import numpy as np\n\nprices = np.array([100, 102, 101, 105, 108], dtype=float)\nreturns = prices[1:] / prices[:-1] - 1\nprint("Daily returns:", returns)\nprint("Mean return:", returns.mean())\nprint("Volatility:", returns.std(ddof=1))',
  bond: 'import numpy as np\n\nface = 1000\ncoupon = 0.05 * face\nyield_rate = 0.06\nn = 3\nprice = sum(coupon / (1 + yield_rate)**t for t in range(1, n+1)) + face / (1 + yield_rate)**n\nprint(f"Bond price: ${price:,.2f}")',
  montecarlo: 'import numpy as np\n\nrng = np.random.default_rng(42)\nn = 100_000\nx = rng.uniform(0, 1, n)\ny = rng.uniform(0, 1, n)\ninside = (x*x + y*y) <= 1\npi_estimate = 4 * inside.mean()\nprint("Estimated pi:", pi_estimate)\nprint("Absolute error:", abs(np.pi - pi_estimate))',
  statistics: 'import numpy as np\n\nreturns = np.array([0.012, -0.008, 0.015, 0.004, -0.003, 0.009])\nprint("Mean:", returns.mean())\nprint("Sample standard deviation:", returns.std(ddof=1))\nprint("Minimum:", returns.min())\nprint("Maximum:", returns.max())'
};
function setupPlayground(){
 const code=document.getElementById('python-code'); if(!code)return;
 document.getElementById('py-example')?.addEventListener('change',e=>{code.value=pyExamples[e.target.value]||pyExamples.returns;});
 document.getElementById('py-load')?.addEventListener('click',loadPythonRuntime);
 document.getElementById('py-run')?.addEventListener('click',runPythonCode);
 document.getElementById('py-reset')?.addEventListener('click',()=>{code.value=pyExamples.returns;document.getElementById('python-output').textContent='Editor reset.';});
 document.getElementById('py-download')?.addEventListener('click',()=>downloadFile('quantcamp-analysis.py',code.value,'text/x-python'));
 document.getElementById('py-save')?.addEventListener('click',()=>{localStorage.setItem('quantcamp.python.code',code.value);document.getElementById('python-output').textContent='Code saved in this browser.';});
 document.getElementById('py-restore')?.addEventListener('click',()=>{const saved=localStorage.getItem('quantcamp.python.code');if(saved){code.value=saved;document.getElementById('python-output').textContent='Saved code loaded.';}else document.getElementById('python-output').textContent='No saved code was found.';});
}
async function loadPythonRuntime(){
 const status=document.getElementById('py-status'), output=document.getElementById('python-output'); if(!status||!output)return;
 if(pyodideInstance){status.textContent='Runtime ready';return;}
 status.textContent='Loading…'; output.textContent='Downloading Pyodide runtime and scientific packages…';
 try{
  if(!window.loadPyodide){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js';script.onload=resolve;script.onerror=()=>reject(new Error('Could not load Pyodide. Check your internet connection or CDN access.'));document.head.append(script);});}
  pyodideInstance=await window.loadPyodide({stdout:t=>{const el=document.getElementById('python-output');if(el)el.textContent+=(el.textContent?'\n':'')+t;},stderr:t=>{const el=document.getElementById('python-output');if(el)el.textContent+=(el.textContent?'\n':'')+'[stderr] '+t;}});
  status.textContent='Installing scientific packages…'; await pyodideInstance.loadPackage(['numpy','pandas','scipy','matplotlib']);
  status.textContent='Runtime ready'; output.textContent='Python is ready. NumPy is available. Run your code.';
 }catch(error){status.textContent='Load failed';output.textContent=String(error.message||error);pyodideInstance=null;}
}
async function runPythonCode(){
 const code=document.getElementById('python-code'),output=document.getElementById('python-output');if(!code||!output)return;
 if(!pyodideInstance){output.textContent='Load the Python runtime first.';return;}
 output.textContent='';const btn=document.getElementById('py-run');btn.disabled=true;btn.textContent='Running…';
 try{await pyodideInstance.runPythonAsync(code.value);if(!output.textContent)output.textContent='Code executed successfully (no printed output).';}
 catch(error){output.textContent=`${error.name||'PythonError'}: ${error.message||error}`;}
 finally{btn.disabled=false;btn.textContent='▶ Run code';}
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

function startExam(){const topic=document.getElementById('exam-topic')?.value||'all';const count=Number(document.getElementById('exam-count')?.value||6);let questions=examBank.filter(q=>topic==='all'||q.topic===topic);questions.sort(()=>Math.random()-.5);currentExam=questions.slice(0,Math.min(count,questions.length));examIndex=0;examScore=0;renderExamQuestion();}
function renderExamQuestion(){const stage=document.getElementById('exam-stage');if(!stage||!currentExam)return;if(examIndex>=currentExam.length){const attempt={score:examScore,total:currentExam.length,date:new Date().toISOString()};store.recordExamAttempt(attempt);stage.innerHTML=`<div class="exam-result"><div class="eyebrow">ASSESSMENT COMPLETE</div><h2>${examScore} / ${currentExam.length}</h2><p>${Math.round(examScore/currentExam.length*100)}% correct. Review the explanations and revisit topics where you missed questions.</p><button class="button button-primary" id="exam-restart">Try again</button></div>`;return;}stage.innerHTML=examQuestionMarkup(currentExam[examIndex],examIndex,currentExam.length);}
function submitExamAnswer(){const selected=document.querySelector('input[name="exam-answer"]:checked');const q=currentExam?.[examIndex];if(!selected||!q){toast('Select an answer first.','info');return;}const correct=Number(selected.value)===q.a;if(correct)examScore++;const feedback=document.getElementById('exam-feedback');feedback.innerHTML=`<div class="onboarding-note"><p><strong>${correct?'Correct.':'Not quite.'}</strong> ${q.why}</p></div><button class="button button-primary" id="exam-next">${examIndex+1===currentExam.length?'View results':'Next question →'}</button>`;document.getElementById('exam-submit').remove();document.querySelectorAll('input[name="exam-answer"]').forEach(x=>x.disabled=true);}

document.addEventListener('click', async (event) => {
  const routeButton = event.target.closest('[data-route]');
  if (routeButton) { navigate(routeButton.dataset.route); return; }
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === 'project-open') { const detail=document.getElementById('project-detail'); if(detail) detail.innerHTML=projectDetail(actionButton.dataset.id,store.get()); return; }
  if (action === 'reference-copy') { await copyText(referenceItems[Number(actionButton.dataset.index)]?.formula || ''); return; }
  if (action === 'tutor-starter') { const starter = tutorStarters[Number(actionButton.dataset.index)]; const field = document.getElementById('tutor-input'); if (starter && field) { field.value = starter[1]; field.focus(); } return; }
  if (action === 'tutor-clear') { store.clearTutorMessages(); renderCurrent(); toast('Tutor conversation cleared.'); return; }
  if (action === 'practice-random') { nextPractice(); return; }
  if (action === 'practice-select') { renderPracticeQuestion(actionButton.dataset.id); return; }
  if (action === 'practice-submit') { submitPractice(actionButton.dataset.id); return; }
  if (action === 'practice-hint') { practiceHint(actionButton.dataset.id); return; }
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
    store.completeLesson(courseId, lessonId);
    toast('Lesson marked complete. Progress saved.');
    const next = course?.lessons[index + 1];
    if (next) navigate(`/lesson/${courseId}/${next.id}`);
    else navigate(`/course/${courseId}`);
    return;
  }
  if (action === 'bookmark-course') {
    store.toggleBookmark(actionButton.dataset.course);
    renderCurrent();
    toast(store.get().bookmarks.includes(actionButton.dataset.course) ? 'Course bookmarked.' : 'Bookmark removed.');
    return;
  }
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
  if(event.target.id==='exam-next'){examIndex++;renderExamQuestion();}
  if(event.target.id==='exam-restart') startExam();
});

document.addEventListener('change', event => {
  if(event.target.matches('[data-project-step]')) store.setProjectStep(event.target.dataset.project,Number(event.target.dataset.projectStep),event.target.checked);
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
