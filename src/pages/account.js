import { esc } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';
import { summarizeBackupState } from '../core/data-portability.js';
import { getCloudAccountSnapshot } from '../core/cloud-account.js';
import { store } from '../core/store.js';

function summaryCards(state) {
  const summary = summarizeBackupState(state || {});
  return `<div class="account-sync-stats"><div><span>Completed lessons</span><strong>${summary.completedLessons}</strong></div><div><span>Research projects</span><strong>${summary.researchProjects}</strong></div><div><span>Assessment attempts</span><strong>${summary.examAttempts}</strong></div><div><span>Total XP</span><strong>${Number(summary.totalXP).toLocaleString()}</strong></div></div>`;
}

export function accountPage() {
  const account = getCloudAccountSnapshot();
  const local = store.get();
  const localSummary = summarizeBackupState(local);
  if (account.loading || !account.checked) {
    return `${renderPageHeader('ACCOUNT & CLOUD SYNC', 'Your QuantCamp account', 'Sign in to connect your learning progress across devices.')}
      <section class="panel account-panel"><div class="eyebrow">ACCOUNT STATUS</div><h2>Checking account session…</h2><p class="muted-copy">Your existing local learning data remains available while the account status loads.</p></section>`;
  }
  if (!account.authenticated) {
    return `${renderPageHeader('ACCOUNT & CLOUD SYNC', 'Your QuantCamp account', 'Create an account to keep a private cloud copy of your learner data and access it from another device.')}
      <div class="account-auth-grid">
        <section class="panel account-panel"><div class="eyebrow">NEW TO QUANTCAMP CLOUD</div><h2>Create your account</h2><p class="muted-copy">Use an email address and a unique password. Your learning progress stays on this device until you explicitly upload it.</p>
          <form id="account-register-form" class="account-form"><label class="field-label">Display name<input name="displayName" maxlength="60" autocomplete="name" placeholder="Your name"></label><label class="field-label">Email address<input name="email" type="email" maxlength="254" required autocomplete="email" placeholder="you@example.com"></label><label class="field-label">Password<input name="password" type="password" minlength="12" maxlength="128" required autocomplete="new-password" placeholder="At least 12 characters"></label><p class="muted-note">Use a unique password that you do not use for other websites.</p><button class="button button-primary" type="submit">Create account</button></form>
        </section>
        <section class="panel account-panel"><div class="eyebrow">ALREADY HAVE AN ACCOUNT</div><h2>Sign in</h2><p class="muted-copy">Sign in to see the current cloud copy. QuantCamp will not replace your device data without your confirmation.</p>
          <form id="account-login-form" class="account-form"><label class="field-label">Email address<input name="email" type="email" maxlength="254" required autocomplete="email" placeholder="you@example.com"></label><label class="field-label">Password<input name="password" type="password" maxlength="128" required autocomplete="current-password"></label><button class="button button-secondary" type="submit">Sign in</button></form>
        </section>
      </div>
      <section class="panel account-local-summary"><div class="eyebrow">THIS DEVICE</div><h3>Your local data is still here</h3>${summaryCards(local)}<p class="muted-note">No data has been uploaded. Create a verified backup in the Data & Offline Center before changing devices.</p></section>
      ${account.error ? `<p class="account-error" role="alert">${esc(account.error)}</p>` : ''}`;
  }

  const cloud = account.cloud || { hasState: false, revision: 0, updatedAt: null, state: null };
  const remoteSummary = cloud.hasState ? summarizeBackupState(cloud.state) : null;
  return `${renderPageHeader('ACCOUNT & CLOUD SYNC', 'Welcome, ' + esc(account.user?.displayName || 'Learner'), 'Your cloud account is connected. Choose deliberately when to upload or download a learner-data snapshot.')}
    <section class="panel account-panel account-profile-panel"><div><div class="eyebrow">SIGNED IN</div><h2>${esc(account.user?.email || '')}</h2><p class="muted-copy">Account created ${esc(new Date(account.user?.createdAt || Date.now()).toLocaleDateString())}. Signing out does not delete the local data on this device.</p></div>${account.isAdmin ? '<a class="button button-secondary" href="#/admin">Open Platform Admin →</a>' : ''}<button class="button button-ghost" data-action="account-logout">Sign out</button></section>
    <div class="account-sync-grid"><section class="panel account-panel"><div class="eyebrow">THIS DEVICE</div><h3>Local learner data</h3>${summaryCards(local)}<p class="muted-note">Your current browser copy. Uploading will replace the cloud snapshot after revision checks.</p></section>
      <section class="panel account-panel"><div class="eyebrow">CLOUD SNAPSHOT</div><h3>${cloud.hasState ? 'Cloud copy available' : 'No cloud copy yet'}</h3>${remoteSummary ? summaryCards(cloud.state) : '<p class="muted-copy">This account has no learner-data snapshot. Upload this device to initialize it.</p>'}<div class="cloud-revision-meta"><span>Revision</span><strong>${Number(cloud.revision) || 0}</strong><span>Last updated</span><strong>${cloud.updatedAt ? esc(new Date(cloud.updatedAt).toLocaleString()) : 'Not yet saved'}</strong></div></section></div>
    <section class="panel account-sync-actions"><div class="eyebrow">EXPLICIT SYNC CONTROLS</div><h3>Choose which snapshot to keep</h3><p class="muted-copy">QuantCamp does not silently merge different device histories. Upload replaces the account's cloud snapshot. Download replaces this browser's learner state. Before downloading, QuantCamp will generate a local backup for you.</p><div class="account-action-row"><button class="button button-primary" data-action="account-upload-cloud">↑ Upload this device to cloud</button><button class="button button-secondary" data-action="account-download-cloud" ${cloud.hasState ? '' : 'disabled'}>↓ Download cloud copy to this device</button><button class="button button-ghost" data-action="account-refresh-cloud">↻ Refresh cloud status</button></div><p class="muted-note">Cloud revision checks prevent an older device from silently overwriting a newer upload. If a conflict occurs, refresh first and then explicitly choose the version to keep.</p></section>
    <section class="panel account-security-note"><div class="eyebrow">SECURITY & LIMITATIONS</div><h3>What cloud sync currently means</h3><ul><li>Passwords are hashed with scrypt; session cookies are HttpOnly and SameSite.</li><li>Authenticated write requests require a same-origin request and a CSRF token.</li><li>Each account can access only its own cloud snapshot.</li><li>Sync uses revision-based conflict detection, not automatic field-by-field merging.</li><li>Cloud snapshots are stored on the Node server's local disk. Configure HTTPS and protect the server's data directory.</li></ul><p class="muted-note">This is a single-server account foundation. It is not yet a managed multi-region database, end-to-end encrypted storage, password-reset system, or production identity platform.</p></section>
    ${account.error ? `<p class="account-error" role="alert">${esc(account.error)}</p>` : ''}`;
}
