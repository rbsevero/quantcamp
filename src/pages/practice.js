import { renderPageHeader } from '../components/layout.js';
import { store } from '../core/store.js';

const bank = [
 {id:'p1',subject:'Probability',topic:'Expected value',level:'Beginner',q:'A fair coin pays $2 for heads and $0 for tails. What is the expected payout?',choices:['$0.50','$1.00','$1.50','$2.00'],answer:1,explain:'E[X] = 0.5(2) + 0.5(0) = $1. Expected value is a probability-weighted average, not necessarily an amount observed on one trial.'},
 {id:'p2',subject:'Probability',topic:'Variance',level:'Beginner',q:'A random variable takes values 0 and 2 with equal probability. What is its variance?',choices:['0','1','2','4'],answer:1,explain:'The mean is 1. Variance = 0.5(0−1)² + 0.5(2−1)² = 1.'},
 {id:'p3',subject:'Financial Mathematics',topic:'Returns',level:'Beginner',q:'A stock rises from 80 to 84. What is its simple return?',choices:['4%','5%','8%','20%'],answer:1,explain:'R = P₁/P₀ − 1 = 84/80 − 1 = 0.05, or 5%.'},
 {id:'p4',subject:'Financial Mathematics',topic:'Compounding',level:'Intermediate',q:'$1,000 is invested at 6% effective annually for 2 years. What is the future value?',choices:['$1,060','$1,120','$1,123.60','$1,200'],answer:2,explain:'FV = 1,000(1.06)² = $1,123.60. Compound interest earns interest on prior interest.'},
 {id:'p5',subject:'Statistics',topic:'Correlation',level:'Intermediate',q:'Which statement about correlation is correct?',choices:['Correlation proves causation','Zero correlation always means independence','Correlation measures linear association','Correlation is unaffected by outliers'],answer:2,explain:'Pearson correlation measures linear association. Zero correlation does not generally imply independence, and outliers can strongly affect it.'},
 {id:'p6',subject:'Quantitative Finance',topic:'Portfolio risk',level:'Intermediate',q:'For two assets, portfolio variance depends on:',choices:['Only individual variances','Only expected returns','Individual variances and covariance','Only the risk-free rate'],answer:2,explain:'σ²p = w₁²σ₁² + w₂²σ₂² + 2w₁w₂Cov(R₁,R₂). Covariance captures how the assets move together.'},
 {id:'p7',subject:'Calculus',topic:'Derivatives',level:'Beginner',q:'If f(x) = x², what is f′(3)?',choices:['3','6','9','12'],answer:1,explain:'By the power rule f′(x)=2x, so f′(3)=6.'},
 {id:'p8',subject:'Quantitative Finance',topic:'Options',level:'Advanced',q:'In the Black–Scholes–Merton framework, all else equal, higher volatility generally:',choices:['Lowers call and put values','Raises call and put values','Only raises call value','Has no effect'],answer:1,explain:'Long vanilla calls and puts have positive vega under standard assumptions. Greater volatility increases the value of the optionality.'}
];

export function practicePage() {
 const attempts = store.get().practiceAttempts || [];
 const accuracy = attempts.length ? Math.round(attempts.filter(x=>x.correct).length/attempts.length*100) : 0;
 return `${renderPageHeader('PRACTICE & REINFORCEMENT','Quant Practice Lab','Build fluency with short, worked problems. Select a topic and difficulty, submit an answer, then review the reasoning.')}
 <div class="practice-summary-grid"><div class="metric-card"><span>QUESTIONS ATTEMPTED</span><strong>${attempts.length}</strong></div><div class="metric-card"><span>ACCURACY</span><strong>${accuracy}%</strong></div><div class="metric-card"><span>QUESTION BANK</span><strong>${bank.length}</strong></div></div>
 <section class="practice-layout"><div class="panel practice-filters"><div class="eyebrow">FILTER QUESTION BANK</div><label class="field-label">Subject<select id="practice-subject"><option value="all">All subjects</option>${[...new Set(bank.map(x=>x.subject))].map(x=>`<option>${x}</option>`).join('')}</select></label><label class="field-label">Difficulty<select id="practice-level"><option value="all">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select></label><button class="button button-primary" data-action="practice-random">Generate a question →</button><p class="muted-copy">Questions are selected from the local starter bank. Your attempts are saved on this device.</p></div><div id="practice-question" class="panel practice-question"><div class="eyebrow">START PRACTICING</div><h2>One good question at a time.</h2><p>Choose a subject and difficulty, then generate a question to begin.</p><button class="button button-secondary" data-action="practice-random">Show me a question</button></div></section>
 <section class="panel bond-lab"><div class="eyebrow">INTERACTIVE MODEL · FIXED INCOME</div><h2>Explore the bond price–yield relationship</h2><p class="muted-copy">A three-year bond pays a 5% annual coupon on $1,000 face value. Adjust the market yield and observe the present value of its cash flows.</p><label class="field-label">Market yield: <strong id="bond-yield-label">5.0%</strong><input id="bond-yield" type="range" min="1" max="12" step="0.25" value="5"></label><div class="bond-result"><span>MODEL PRICE</span><strong id="bond-price">$1,000.00</strong><small id="bond-direction">At par when coupon rate equals yield</small></div><div class="formula-box"><span>PRICE FORMULA</span><div>P = Σ C / (1 + y)ᵗ + F / (1 + y)ⁿ</div></div></section>
 <div class="panel practice-bank"><div class="section-heading"><div><div class="eyebrow">AVAILABLE EXERCISES</div><h2>Question bank</h2></div><span class="muted-copy">${bank.length} starter questions</span></div><div class="practice-list">${bank.map(x=>`<button class="practice-list-item" data-action="practice-select" data-id="${x.id}"><span><strong>${x.topic}</strong><small>${x.subject} · ${x.level}</small></span><span>Practice →</span></button>`).join('')}</div></div>`;
}

export function renderPracticeQuestion(id) {
 const q=bank.find(x=>x.id===id); if(!q) return;
 const host=document.getElementById('practice-question'); if(!host) return;
 host.innerHTML=`<div class="eyebrow">${q.subject.toUpperCase()} · ${q.level.toUpperCase()}</div><h2>${q.topic}</h2><p class="practice-prompt">${q.q}</p><div class="practice-options">${q.choices.map((c,i)=>`<label class="practice-option"><input type="radio" name="practice-answer" value="${i}"><span>${String.fromCharCode(65+i)}.</span>${c}</label>`).join('')}</div><div class="practice-actions"><button class="button button-primary" data-action="practice-submit" data-id="${q.id}">Check answer</button><button class="button button-ghost" data-action="practice-hint" data-id="${q.id}">Hint</button></div><div id="practice-feedback" aria-live="polite"></div>`;
 host.dataset.current=id;
}
export function submitPractice(id) {
 const q=bank.find(x=>x.id===id); const selected=document.querySelector('input[name="practice-answer"]:checked');
 const feedback=document.getElementById('practice-feedback'); if(!q||!feedback) return;
 if(!selected){feedback.innerHTML='<p class="feedback-wrong">Select an answer before submitting.</p>';return;}
 const correct=Number(selected.value)===q.answer;
 store.recordPracticeAttempt({questionId:id,correct,subject:q.subject,at:new Date().toISOString()});
 feedback.innerHTML=`<div class="practice-feedback ${correct?'is-correct':'is-wrong'}"><strong>${correct?'Correct.':'Not quite.'}</strong><p>${q.explain}</p></div>`;
}
export function practiceHint(id){const q=bank.find(x=>x.id===id);const f=document.getElementById('practice-feedback');if(q&&f)f.innerHTML=`<div class="practice-hint"><strong>Hint</strong><p>${q.explain.split('.')[0]}.</p></div>`;}
export function nextPractice(){const subject=document.getElementById('practice-subject')?.value||'all';const level=document.getElementById('practice-level')?.value||'all';const filtered=bank.filter(q=>(subject==='all'||q.subject===subject)&&(level==='all'||q.level===level));if(!filtered.length)return;const id=filtered[Math.floor(Math.random()*filtered.length)].id;renderPracticeQuestion(id);}
