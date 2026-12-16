import { renderPageHeader } from '../components/layout.js';
import { store } from '../core/store.js';
import { adaptivePracticeStats } from '../core/adaptive-practice.js';

export const practiceBank = [
 {id:'p1',courseId:'mathematical-expectation',lessonId:'expectation-linearity',subject:'Probability',topic:'Expected value',level:'Beginner',q:'A fair coin pays $2 for heads and $0 for tails. What is the expected payout?',choices:['$0.50','$1.00','$1.50','$2.00'],answer:1,explain:'E[X] = 0.5(2) + 0.5(0) = $1. Expected value is a probability-weighted average, not necessarily an amount observed on one trial.'},
 {id:'p2',courseId:'random-variables',lessonId:'moments-transformations',subject:'Probability',topic:'Variance',level:'Beginner',q:'A random variable takes values 0 and 2 with equal probability. What is its variance?',choices:['0','1','2','4'],answer:1,explain:'The mean is 1. Variance = 0.5(0−1)² + 0.5(2−1)² = 1.'},
 {id:'p3',courseId:'financial-markets-introduction',lessonId:'market-prices',subject:'Financial Mathematics',topic:'Returns',level:'Beginner',q:'A stock rises from 80 to 84. What is its simple return?',choices:['4%','5%','8%','20%'],answer:1,explain:'R = P₁/P₀ − 1 = 84/80 − 1 = 0.05, or 5%.'},
 {id:'p4',courseId:'time-value-money',lessonId:'time-value-money-foundations',subject:'Financial Mathematics',topic:'Compounding',level:'Intermediate',q:'$1,000 is invested at 6% effective annually for 2 years. What is the future value?',choices:['$1,060','$1,120','$1,123.60','$1,200'],answer:2,explain:'FV = 1,000(1.06)² = $1,123.60. Compound interest earns interest on prior interest.'},
 {id:'p5',courseId:'financial-data-analysis',lessonId:'correlation',subject:'Statistics',topic:'Correlation',level:'Intermediate',q:'Which statement about correlation is correct?',choices:['Correlation proves causation','Zero correlation always means independence','Correlation measures linear association','Correlation is unaffected by outliers'],answer:2,explain:'Pearson correlation measures linear association. Zero correlation does not generally imply independence, and outliers can strongly affect it.'},
 {id:'p6',courseId:'mathematical-expectation',lessonId:'variance-covariance',subject:'Quantitative Finance',topic:'Portfolio risk',level:'Intermediate',q:'For two assets, portfolio variance depends on:',choices:['Only individual variances','Only expected returns','Individual variances and covariance','Only the risk-free rate'],answer:2,explain:'σ²p = w₁²σ₁² + w₂²σ₂² + 2w₁w₂Cov(R₁,R₂). Covariance captures how the assets move together.'},
 {id:'p7',courseId:'calculus-one-two',lessonId:'derivatives-rates',subject:'Calculus',topic:'Derivatives',level:'Beginner',q:'If f(x) = x², what is f′(3)?',choices:['3','6','9','12'],answer:1,explain:'By the power rule f′(x)=2x, so f′(3)=6.'},
 {id:'p8',courseId:'options',lessonId:'option-value-factors',subject:'Quantitative Finance',topic:'Options',level:'Advanced',q:'In the Black–Scholes–Merton framework, all else equal, higher volatility generally:',choices:['Lowers call and put values','Raises call and put values','Only raises call value','Has no effect'],answer:1,explain:'Long vanilla calls and puts have positive vega under standard assumptions. Greater volatility increases the value of the optionality.'}
];

export function practicePage() {
 const state = store.get();
 const attempts = state.practiceAttempts || [];
 const accuracy = attempts.length ? Math.round(attempts.filter(x=>x.correct).length/attempts.length*100) : 0;
 const game = state.gamification;
 const latestByQuestion = new Map();
 attempts.forEach(attempt => latestByQuestion.set(attempt.questionId, attempt));
 const reviewCount = [...latestByQuestion.values()].filter(attempt => !attempt.correct).length;
 const adaptive = adaptivePracticeStats(state);
 const activeMarkup = adaptive.activeSession
   ? `<div class="adaptive-session-resume"><span><strong>Session in progress</strong><small>${adaptive.activeSession.currentIndex || 0} of ${adaptive.activeSession.plannedCount || adaptive.activeSession.questionIds?.length || 0} answered · progress is saved locally.</small></span><button class="button button-primary button-small" data-action="resume-adaptive-practice">Resume session →</button></div>`
   : `<div class="adaptive-session-controls"><label class="field-label">Questions per session<select id="adaptive-session-count"><option value="3">3 questions · quick check</option><option value="5" selected>5 questions · standard</option><option value="8">8 questions · focused</option><option value="10">10 questions · extended</option><option value="15">15 questions · deep practice</option></select></label><button class="button button-primary" data-action="start-adaptive-practice">Start adaptive session →</button></div>`;
 return `${renderPageHeader('PRACTICE & REINFORCEMENT','Quant Practice Lab','Build fluency with short, worked problems. QuantCamp can now assemble a lesson-linked practice session from your mastery and review history.')}
 <div class="practice-summary-grid"><div class="metric-card"><span>QUESTIONS ATTEMPTED</span><strong>${attempts.length}</strong></div><div class="metric-card"><span>ACCURACY</span><strong>${accuracy}%</strong></div><div class="metric-card"><span>STARTER QUESTIONS</span><strong>${practiceBank.length}</strong></div><div class="metric-card"><span>HEARTS</span><strong>${game.heartsEnabled ? '♥'.repeat(game.hearts) + '♡'.repeat(game.maxHearts-game.hearts) : 'OFF'}</strong></div></div>
 <section class="adaptive-practice-launch panel"><div class="adaptive-practice-launch-copy"><div class="eyebrow">STAGE J · INTELLIGENT PRACTICE</div><h2>Practice what you need next.</h2><p>Sessions draw from published course knowledge checks. Due reviews and lessons with repeated low scores receive priority; challenge level adjusts using your saved mastery evidence.</p><div class="adaptive-practice-stats"><span><strong>${adaptive.sessionsCompleted}</strong> sessions completed</span><span><strong>${adaptive.questionsAnswered}</strong> adaptive questions answered</span><span><strong>${adaptive.accuracy === null ? '—' : `${adaptive.accuracy}%`}</strong> session accuracy</span></div>${activeMarkup}</div><div class="adaptive-practice-launch-art" aria-hidden="true"><span>∑</span><small>THINK · PRACTICE · IMPROVE</small></div></section>
 <div id="adaptive-practice-host"></div>
 <section class="practice-layout"><div class="panel practice-filters"><div class="eyebrow">FILTER STARTER BANK</div><label class="field-label">Subject<select id="practice-subject"><option value="all">All subjects</option>${[...new Set(practiceBank.map(x=>x.subject))].map(x=>`<option>${x}</option>`).join('')}</select></label><label class="field-label">Difficulty<select id="practice-level"><option value="all">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select></label><button class="button button-primary" data-action="practice-random">Generate a question →</button><button class="button button-secondary button-block" data-action="practice-review">Review mistakes (${reviewCount})</button><button class="button button-ghost button-block" data-action="toggle-hearts">${game.heartsEnabled ? 'Turn hearts off' : 'Turn hearts on'}</button><p class="muted-copy">The starter bank remains available for free practice. Incorrect graded answers use one heart when hearts are enabled. Instructional lessons remain accessible regardless of hearts.</p></div><div id="practice-question" class="panel practice-question"><div class="eyebrow">START PRACTICING</div><h2>One good question at a time.</h2><p>Choose a subject and difficulty, then generate a question to begin.</p><button class="button button-secondary" data-action="practice-random">Show me a question</button></div></section>
 <section class="panel bond-lab"><div class="eyebrow">INTERACTIVE MODEL · FIXED INCOME</div><h2>Explore the bond price–yield relationship</h2><p class="muted-copy">A three-year bond pays a 5% annual coupon on $1,000 face value. Adjust the market yield and observe the present value of its cash flows.</p><label class="field-label">Market yield: <strong id="bond-yield-label">5.0%</strong><input id="bond-yield" type="range" min="1" max="12" step="0.25" value="5"></label><div class="bond-result"><span>MODEL PRICE</span><strong id="bond-price">$1,000.00</strong><small id="bond-direction">At par when coupon rate equals yield</small></div><div class="formula-box"><span>PRICE FORMULA</span><div>P = Σ C / (1 + y)ᵗ + F / (1 + y)ⁿ</div></div></section>
 <div class="panel practice-bank"><div class="section-heading"><div><div class="eyebrow">AVAILABLE STARTER EXERCISES</div><h2>Question bank</h2></div><span class="muted-copy">${practiceBank.length} starter questions</span></div><div class="practice-list">${practiceBank.map(x=>`<button class="practice-list-item" data-action="practice-select" data-id="${x.id}"><span><strong>${x.topic}</strong><small>${x.subject} · ${x.level}</small></span><span>Practice →</span></button>`).join('')}</div></div>`;
}

function escapePractice(value = '') {
 return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}

export function renderAdaptivePracticeQuestion(question, session, currentIndex) {
 const host = document.getElementById('adaptive-practice-host');
 if (!host || !question || !session) return;
 const meta = (session.questionMeta || []).find(item => item.questionId === question.id) || {};
 const targetNote = meta.targetDifficulty && meta.targetDifficulty !== (question.difficulty || 'Beginner')
   ? `<small class="adaptive-target-note">Challenge preference: ${escapePractice(meta.targetDifficulty)} · selected from available curriculum items</small>`
   : '';
 host.innerHTML = `<section class="adaptive-practice-question panel" data-adaptive-question="${escapePractice(question.id)}"><div class="adaptive-session-heading"><div><div class="eyebrow">ADAPTIVE SESSION · QUESTION ${currentIndex + 1} OF ${session.plannedCount}</div><h2>${escapePractice(question.courseTitle || question.topic)}</h2><p>${escapePractice(question.lessonTitle || '')}</p></div><div class="adaptive-difficulty-stack"><span class="difficulty-chip">Curriculum level: ${escapePractice(question.difficulty || 'Beginner')}</span>${targetNote}</div></div><div class="adaptive-session-progress"><i style="width:${Math.round((currentIndex / Math.max(1, session.plannedCount)) * 100)}%"></i></div><div class="adaptive-question-reason"><strong>Why this question?</strong><span>${escapePractice(meta.reason || 'This item is selected from your available lesson-linked question bank.')}</span></div><h3>${escapePractice(question.q)}</h3><div class="practice-options">${question.opts.map((choice, index) => `<label class="practice-option"><input type="radio" name="adaptive-practice-answer" value="${index}"><span>${String.fromCharCode(65 + index)}.</span>${escapePractice(choice)}</label>`).join('')}</div><div class="practice-actions"><button class="button button-primary" data-action="adaptive-practice-submit" data-id="${escapePractice(question.id)}">Check answer</button><a class="button button-ghost" href="#/lesson/${encodeURIComponent(question.courseId)}/${encodeURIComponent(question.lessonId)}">Open lesson ↗</a></div><div id="adaptive-practice-feedback" aria-live="polite"></div></section>`;
}

export function renderAdaptivePracticeFeedback(question, correct, result) {
 const host = document.getElementById('adaptive-practice-host');
 if (!host) return;
 const feedback = host.querySelector('#adaptive-practice-feedback');
 if (!feedback) return;
 const button = host.querySelector('[data-action="adaptive-practice-submit"]');
 if (button) button.disabled = true;
 host.querySelectorAll('input[name="adaptive-practice-answer"]').forEach(input => { input.disabled = true; });
 const explanation = escapePractice(question.why || 'Review the linked lesson for the full explanation.');
 if (result.completed) {
   const percent = result.answered ? Math.round(result.correct / result.answered * 100) : 0;
   feedback.innerHTML = `<div class="practice-feedback ${correct ? 'is-correct' : 'is-wrong'}"><strong>${correct ? 'Correct.' : 'Not quite.'}</strong><p>${explanation}</p></div><div class="adaptive-session-result"><div class="eyebrow">SESSION COMPLETE</div><strong>${percent}%</strong><p>${result.correct} correct out of ${result.answered} questions. Your answers are saved and will update lesson mastery.</p><button class="button button-primary" data-action="start-adaptive-practice">Start another session →</button><a class="button button-ghost" href="#/exams">Check exam readiness →</a></div>`;
 } else {
   feedback.innerHTML = `<div class="practice-feedback ${correct ? 'is-correct' : 'is-wrong'}"><strong>${correct ? 'Correct.' : 'Not quite.'}</strong><p>${explanation}</p></div><button class="button button-primary" data-action="adaptive-practice-next">Next question →</button>`;
 }
}

export function renderPracticeQuestion(id, review = false) {
 const q=practiceBank.find(x=>x.id===id); if(!q) return;
 const host=document.getElementById('practice-question'); if(!host) return;
 host.innerHTML=`<div class="eyebrow">${q.subject.toUpperCase()} · ${q.level.toUpperCase()}</div><h2>${q.topic}</h2><p class="practice-prompt">${q.q}</p><div class="practice-options">${q.choices.map((c,i)=>`<label class="practice-option"><input type="radio" name="practice-answer" value="${i}"><span>${String.fromCharCode(65+i)}.</span>${c}</label>`).join('')}</div><div class="practice-actions"><button class="button button-primary" data-action="practice-submit" data-id="${q.id}">Check answer</button><button class="button button-ghost" data-action="practice-hint" data-id="${q.id}">Hint</button></div><div id="practice-feedback" aria-live="polite"></div>`;
 host.dataset.current=id;
 host.dataset.review=review ? 'true' : 'false';
}
export function submitPractice(id) {
 const q=practiceBank.find(x=>x.id===id); const selected=document.querySelector('input[name="practice-answer"]:checked');
 const feedback=document.getElementById('practice-feedback'); const host=document.getElementById('practice-question'); if(!q||!feedback||!host) return;
 if(!selected){feedback.innerHTML='<p class="feedback-wrong">Select an answer before submitting.</p>';return;}
 if(selected.disabled)return;
 const review=host.dataset.review==='true';
 const game=store.get().gamification;
 if(game.heartsEnabled && game.hearts<=0 && !review){feedback.innerHTML='<p class="feedback-wrong">You are out of hearts for graded practice. Turn hearts off or review a missed question to earn one back.</p>';return;}
 const correct=Number(selected.value)===q.answer;
 store.recordPracticeAttempt({questionId:id,courseId:q.courseId,lessonId:q.lessonId,topic:q.topic,correct,subject:q.subject,review,at:new Date().toISOString()});
 document.querySelectorAll('input[name="practice-answer"]').forEach(input=>input.disabled=true);
 feedback.innerHTML=`<div class="practice-feedback ${correct?'is-correct':'is-wrong'}"><strong>${correct?'Correct.': 'Not quite.'}</strong><p>${q.explain}</p>${correct&&review?'<p><strong>+1 heart restored.</strong> Keep reviewing missed concepts to rebuild your practice hearts.</p>':''}</div>`;
}
export function nextReviewPractice(){
 const latest=new Map();
 store.get().practiceAttempts.forEach(attempt=>latest.set(attempt.questionId,attempt));
 const missed=practiceBank.filter(question=>latest.has(question.id)&&!latest.get(question.id).correct);
 if(!missed.length){const feedback=document.getElementById('practice-question');if(feedback)feedback.innerHTML='<div class="eyebrow">MISTAKES REVIEW</div><h2>Your review queue is clear.</h2><p>Questions you have most recently answered incorrectly will appear here.</p><button class="button button-primary" data-action="practice-random">Generate a new question</button>';return false;}
 const question=missed[Math.floor(Math.random()*missed.length)];
 renderPracticeQuestion(question.id,true);
 return true;
}
export function practiceHint(id){const q=practiceBank.find(x=>x.id===id);const f=document.getElementById('practice-feedback');if(q&&f)f.innerHTML=`<div class="practice-hint"><strong>Hint</strong><p>${q.explain.split('.')[0]}.</p></div>`;}
export function nextPractice(){const subject=document.getElementById('practice-subject')?.value||'all';const level=document.getElementById('practice-level')?.value||'all';const filtered=practiceBank.filter(q=>(subject==='all'||q.subject===subject)&&(level==='all'||q.level===level));if(!filtered.length)return;const id=filtered[Math.floor(Math.random()*filtered.length)].id;renderPracticeQuestion(id);}
