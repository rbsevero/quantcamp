import { esc, initials } from '../core/utils.js';
import { store } from '../core/store.js';
import { getCloudAccountSnapshot } from '../core/cloud-account.js';

const navItems = [
  {id:'dashboard', label:'Learn home', icon:'⌂', section:'LEARN'},
  {id:'paths', label:'Learning paths', icon:'⌘'},
  {id:'courses', label:'Course catalog', icon:'▤'},
  {id:'practice', label:'Practice lab', icon:'⌁', section:'PRACTICE'},
  {id:'tutor', label:'AI Tutor', icon:'✦'},
  {id:'roadmap', label:'Adaptive roadmap', icon:'↗'},
  {id:'career', label:'Career pathways', icon:'◈', section:'CAREER'},
  {id:'employment', label:'Career launchpad', icon:'↗'},
  {id:'academy', label:'Interview academy', icon:'◉'},
  {id:'mathlab', label:'Math workspace', icon:'∑'},
  {id:'playground', label:'Coding playground', icon:'‹›'},
  {id:'projects', label:'Quant projects', icon:'◫', section:'APPLY'},
  {id:'financelab', label:'Simulation laboratory', icon:'∿'},
  {id:'researchstudio', label:'Research Studio', icon:'▥'},
  {id:'thesisstudio', label:'Thesis Studio', icon:'✎'},
  {id:'publicationcenter', label:'Publication Center', icon:'⌖'},
  {id:'researchintelligence', label:'Research Intelligence', icon:'✧', section:'RESEARCH'},
  {id:'exams', label:'Assessments', icon:'▧'},
  {id:'progress', label:'Progress & analytics', icon:'↗', section:'TRACK'},
  {id:'plan', label:'Study planner', icon:'▦'},
  {id:'library', label:'Reference library', icon:'▥', section:'RESOURCES'},
  {id:'leaderboard', label:'Learner leaderboard', icon:'🏆', section:'COMMUNITY', signedInOnly:true},
  {id:'classroom', label:'Instructor classroom', icon:'▣', section:'TEACH & LEARN', signedInOnly:true},
  {id:'admin', label:'Platform administration', icon:'⚙', section:'MANAGE', adminOnly:true},
  {id:'account', label:'Account & Cloud Sync', icon:'☁', section:'SETTINGS'},
  {id:'data', label:'Data & Offline Center', icon:'⬇'},
  {id:'profile', label:'Profile & settings', icon:'⚙'}
];

export function renderShell(content, activePage = 'dashboard') {
  const profile = store.get().profile;
  const game = store.get().gamification;
  const streak = store.getCurrentStreak();
  const account = getCloudAccountSnapshot();
  const visibleNavItems = navItems.filter(item => (!item.adminOnly || (account.authenticated && account.isAdmin)) && (!item.signedInOnly || account.authenticated));
  const nav = visibleNavItems.map((item) => {
    const section = item.section ? `<div class="nav-section-label">${item.section}</div>` : '';
    const cls = `nav-link ${activePage === item.id ? 'active' : ''} ${item.locked ? 'nav-locked' : ''}`;
    const target = item.locked ? 'data-action="phase-notice"' : `href="#/${item.id}"`;
    return `${section}<a class="${cls}" ${target} ${item.locked ? `data-feature="${item.label}"` : ''}><span class="nav-icon">${item.icon}</span><span>${item.label}</span>${item.locked ? '<span class="nav-soon">Soon</span>' : ''}</a>`;
  }).join('');
  return `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <a class="brand-lockup" href="#/dashboard" aria-label="QuantCamp home"><span class="brand-mark">Q<span>·</span></span><span class="brand-name">quant<span>camp</span><small>THE QUANT LEARNING LAB</small></span></a>
        <div class="sidebar-scroll"><nav class="main-nav">${nav}</nav></div>
        <div class="sidebar-bottom">
          <div class="sidebar-plan"><div class="plan-icon">∑</div><div><strong>Your quant journey</strong><span>Progress is saved on this device.</span></div></div>
          <button class="sidebar-user" data-route="profile"><span class="avatar">${esc(initials(profile.name))}</span><span class="user-meta"><strong>${esc(profile.name)}</strong><small>${esc(profile.careerGoal)}</small></span><span class="user-more">•••</span></button>
        </div>
      </aside>
      <div class="main-column">
        <header class="topbar">
          <button class="icon-button mobile-menu" data-action="toggle-menu" aria-label="Toggle navigation">☰</button>
          <div class="topbar-context"><span class="live-dot"></span><span>QUANTCAMP LEARNING ADVENTURE</span><span class="topbar-divider">/</span><span class="topbar-current">${activePage.replaceAll('-', ' ').toUpperCase()}</span></div>
          <div class="topbar-actions"><div class="qc-header-stats"><span title="Current consecutive learning days">🔥 <b>${streak}</b><small>STREAK</small></span><span title="Total experience points">✦ <b>${game.totalXP}</b><small>XP</small></span>${game.heartsEnabled ? `<span title="Practice hearts">♥ <b>${game.hearts}/${game.maxHearts}</b><small>HEARTS</small></span>` : ''}</div><span class="qc-connection-status" id="qc-connection-status" aria-live="polite">${typeof navigator === 'undefined' || navigator.onLine !== false ? 'Online' : 'Offline'}</span><span class="saved-indicator"><span class="saved-dot"></span> Progress saved locally</span><button class="theme-toggle" data-action="toggle-theme" title="Toggle color theme" aria-label="Toggle color theme">${profile.theme === 'dark' ? '☼' : '☾'}</button></div>
        </header>
        <main class="page-content" id="page-content">${content}</main>
        <footer class="page-footer"><span>QUANTCAMP <span class="footer-dot">·</span> LEARNING PLATFORM · BETA</span><span>Learn the math. Build the models. Understand the risk.</span></footer>
      </div>
    </div>
    <div class="toast-region" id="toast-region" aria-live="polite"></div>
    <div class="modal-root" id="modal-root"></div>
  `;
}

export function renderPageHeader(eyebrow, title, description, action = '') {
  return `<div class="page-header"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action ? `<div class="page-header-action">${action}</div>` : ''}</div>`;
}
