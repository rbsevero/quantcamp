import { esc } from '../core/utils.js';
import { renderPageHeader } from '../components/layout.js';

const metric = (label, value, hint = '') => `<article class="admin-metric-card"><span>${esc(label)}</span><strong>${Number(value || 0).toLocaleString()}</strong>${hint ? `<small>${esc(hint)}</small>` : ''}</article>`;

export function adminPage(account = {}) {
  if (!account.authenticated) {
    return `${renderPageHeader('PLATFORM ADMINISTRATION', 'Administrator sign-in required', 'Sign in with an account configured in QUANTCAMP_ADMIN_USER_IDS to access platform administration.')}
      <section class="panel admin-access-message"><h2>Sign in first</h2><p>Platform administration is available only to explicitly configured administrator accounts.</p><a class="button button-primary" href="#/account">Open account sign-in →</a></section>`;
  }
  if (!account.isAdmin) {
    return `${renderPageHeader('PLATFORM ADMINISTRATION', 'Access restricted', 'This account is not on the server-side administrator allowlist.')}
      <section class="panel admin-access-message"><h2>Administrator privileges are not configured for this account.</h2><p>Ask the server operator to add this account's immutable user ID to <code>QUANTCAMP_ADMIN_USER_IDS</code> and restart the Node.js server. Administrator permissions cannot be self-assigned in the browser.</p></section>`;
  }
  return `${renderPageHeader('PLATFORM ADMINISTRATION', 'QuantCamp Admin Console', 'Review cloud-synced learning activity, inspect the curriculum, and prepare course or question-bank drafts. Learner records are read-only in this release.', '<button class="button button-secondary" data-action="admin-refresh">↻ Refresh data</button>')}
    <div id="admin-console-content" class="admin-console-content"><section class="panel"><div class="loading-indicator">Loading administrator analytics…</div></section></div>`;
}

export function adminWorkspaceMarkup(data) {
  const summary = data.overview?.summary || {};
  const metrics = [
    metric('Registered accounts', summary.registeredAccounts, `${summary.cloudSyncedAccounts || 0} have cloud snapshots`),
    metric('Synced within 7 days', summary.syncedWithinSevenDays, 'Based on most recent cloud upload'),
    metric('Completed lessons', summary.totalCompletedLessons, 'Across cloud-synced snapshots only'),
    metric('Assessment attempts', summary.totalExamAttempts, `${summary.totalPracticeAttempts || 0} practice attempts`),
    metric('Learner XP', summary.totalXP, 'Aggregated from saved cloud snapshots'),
    metric('Research projects', summary.totalResearchProjects, `${summary.totalStartedCourses || 0} started-course records`),
    metric('Active sessions', summary.activeSessions, 'Unexpired server sessions'),
    metric('Registered courses', summary.totalCourses, `${summary.totalLessons || 0} total lessons`)
  ].join('');
  const learners = (data.learners?.items || []).map(item => `<tr>
    <td><strong>${esc(item.displayName || 'Learner')}</strong><small>${esc(item.email)}</small></td>
    <td>${esc(item.careerGoal || 'Not set')}<small>${esc(item.learningLevel || 'Level unavailable')}</small></td>
    <td>${Number(item.completedLessons || 0)}</td><td>${Number(item.totalXP || 0).toLocaleString()}</td>
    <td>${Number(item.examAttempts || 0)} / ${Number(item.practiceAttempts || 0)}</td>
    <td>${item.lastCloudSyncAt ? esc(new Date(item.lastCloudSyncAt).toLocaleString()) : 'No cloud snapshot'}</td>
  </tr>`).join('') || '<tr><td colspan="6">No learner cloud snapshots are available yet.</td></tr>';
  const courseTitleById = new Map((data.catalog?.items || []).map(course => [course.id, course.title]));
  const topCourses = (data.overview?.courseCompletions || []).slice().sort((a, b) => b.completedLessons - a.completedLessons).slice(0, 8)
    .map(item => `<tr><td>${esc(courseTitleById.get(item.courseId) || item.courseId)}</td><td>${Number(item.completedLessons).toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="2">No completion evidence in cloud snapshots yet.</td></tr>';
  const registrations = (data.overview?.registrationsByMonth || []).map(item => `<tr><td>${esc(item.month)}</td><td>${Number(item.count).toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="2">No account registration data.</td></tr>';
  const courses = (data.catalog?.items || []).map(course => `<tr><td><strong>${esc(course.title)}</strong><small>${esc(course.id)}</small></td><td>${esc(course.pathTitle || course.pathId)}</td><td>${Number(course.lessons || 0)}</td><td>${Number(course.knowledgeChecks || 0)}</td><td>${Number(course.codingChallenges || 0)}</td><td><span class="status-pill">${esc(course.status || 'registered')}</span></td></tr>`).join('');
  const questions = (data.questions?.items || []).slice(0, 60).map(item => `<tr><td>${esc(item.type)}</td><td><strong>${esc(item.prompt)}</strong></td><td>${esc(item.courseTitle)}<small>${esc(item.lessonTitle)}</small></td><td>${esc(item.source)}</td></tr>`).join('');
  const drafts = (data.drafts?.items || []).map(item => {
    const status = item.status || 'draft';
    const actions = status === 'draft' || status === 'rejected'
      ? `<button class="button button-secondary button-small" data-action="admin-edit-draft" data-id="${esc(item.id)}">Edit</button><button class="button button-primary button-small" data-action="admin-submit-draft" data-id="${esc(item.id)}">Submit for review</button><button class="button button-danger-ghost button-small" data-action="admin-delete-draft" data-id="${esc(item.id)}">Delete</button>`
      : status === 'in-review'
        ? `<button class="button button-secondary button-small" data-action="admin-review-approve" data-id="${esc(item.id)}">Approve</button><button class="button button-danger-ghost button-small" data-action="admin-review-reject" data-id="${esc(item.id)}">Reject</button>`
        : status === 'approved'
          ? `<button class="button button-primary button-small" data-action="admin-publish-draft" data-id="${esc(item.id)}">Publish to learners</button>`
          : '';
    return `<article class="admin-draft-row"><div><span class="status-pill">${esc(status.toUpperCase())} · ${esc(item.kind)}</span><strong>${esc(item.title)}</strong><small>${esc(item.courseId)} · ${esc(item.lessonId)} · Author ${esc(item.createdBy || 'legacy / unknown')} · Version ${Number(item.version) || 1}</small>${item.reviewNote ? `<small>Review note: ${esc(item.reviewNote)}</small>` : ''}</div><div class="admin-workflow-actions">${actions}</div></article>`;
  }).join('') || '<p class="muted-note">No instructor drafts have been created yet.</p>';
  const releases = (data.releases?.items || []).map(item => {
    const status = item.withdrawnAt ? 'WITHDRAWN' : item.supersededAt ? 'SUPERSEDED' : 'PUBLISHED';
    const actions = `<button class="button button-secondary button-small" data-action="admin-revise-release" data-id="${esc(item.id)}">Create revision</button><button class="button button-secondary button-small" data-action="admin-rollback-release" data-id="${esc(item.id)}">Create rollback draft</button>${!item.withdrawnAt && !item.supersededAt ? `<button class="button button-danger-ghost button-small" data-action="admin-withdraw-release" data-id="${esc(item.id)}">Withdraw</button>` : ''}`;
    return `<article class="admin-draft-row"><div><span class="status-pill">${status} · ${esc(item.kind)}</span><strong>${esc(item.title)}</strong><small>${esc(item.courseId)} · ${esc(item.lessonId)} · v${Number(item.version) || 1} · ${Number(item.attemptCount) || 0} learner attempts · ${Number(item.correctCount) || 0} correct</small><small>Published ${esc(new Date(item.publishedAt).toLocaleString())}${item.rollbackOfReleaseId ? ' · Rollback lineage' : ''}${item.supersededAt ? ` · Superseded ${esc(new Date(item.supersededAt).toLocaleString())}` : ''}${item.withdrawnAt ? ` · Withdrawn ${esc(new Date(item.withdrawnAt).toLocaleString())}` : ''}</small></div><div class="admin-workflow-actions">${actions}</div></article>`;
  }).join('') || '<p class="muted-note">No supplements have been published yet.</p>';

  const leaderboard = (data.overview?.leaderboard || []).map(item => `<tr><td>#${Number(item.rank)}</td><td>${esc(item.alias)}</td><td>${Number(item.totalXP).toLocaleString()}</td><td>${Number(item.completedLessons).toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="4">No learners have opted into the leaderboard.</td></tr>';
  const courseOptions = (data.catalog?.items || []).map(course => `<option value="${esc(course.id)}">${esc(course.title)}</option>`).join('');
  const lessonOptions = (data.catalog?.items || []).flatMap(course => (course.lessonDetails || []).map(lesson => `<option value="${esc(lesson.id)}" label="${esc(course.title)} · ${esc(lesson.title)}"></option>`)).join('');
  return `<section class="admin-summary-grid">${metrics}</section>
    <section class="admin-panel-grid">
      <section class="panel admin-panel-wide"><div class="panel-heading"><div><div class="eyebrow">LEARNER MANAGEMENT</div><h2>Cloud-synced learner records</h2><p>View-only account summaries. Learner emails and performance records are visible only to configured administrators.</p></div><span class="status-pill">${Number(data.learners?.total || 0)} records</span></div>
        <div class="admin-filter-row"><input id="admin-learner-search" type="search" placeholder="Search learner name, email, or career goal"><button class="button button-secondary button-small" data-action="admin-search-learners">Search</button></div>
        <div class="table-scroll"><table class="admin-data-table"><thead><tr><th>Learner</th><th>Career goal</th><th>Lessons</th><th>XP</th><th>Exams / practice</th><th>Last cloud sync</th></tr></thead><tbody id="admin-learners-body">${learners}</tbody></table></div>
        <p class="muted-note">These metrics describe learner data explicitly uploaded to cloud accounts. Local-only activity and actual page visits are not visible to the server.</p>
      </section>
      <section class="panel"><div class="eyebrow">OPT-IN LEADERBOARD</div><h2>Learning XP leaders</h2><p>Only learners who opted in from Profile & settings are listed. Email addresses are never displayed.</p><div class="table-scroll"><table class="admin-data-table"><thead><tr><th>Rank</th><th>Alias</th><th>XP</th><th>Lessons</th></tr></thead><tbody>${leaderboard}</tbody></table></div></section>
    </section>
    <section class="admin-panel-grid admin-analytics-grid">
      <section class="panel"><div class="eyebrow">LEARNING ANALYTICS</div><h2>Most recorded lesson completions</h2><div class="table-scroll"><table class="admin-data-table"><thead><tr><th>Course</th><th>Completions</th></tr></thead><tbody>${topCourses}</tbody></table></div><p class="muted-note">Counts are summed across each account's most recently uploaded cloud snapshot. They are not an event-level history.</p></section>
      <section class="panel"><div class="eyebrow">ACCOUNT GROWTH</div><h2>Registrations by month</h2><div class="table-scroll"><table class="admin-data-table"><thead><tr><th>Month</th><th>New accounts</th></tr></thead><tbody>${registrations}</tbody></table></div></section>
    </section>
    <section class="panel admin-catalog-panel"><div class="panel-heading"><div><div class="eyebrow">COURSE ADMINISTRATION</div><h2>Curriculum catalog</h2><p>Inspect registered courses, lesson totals, and assessment coverage. The source curriculum remains version-controlled code.</p></div><span class="status-pill">${Number(data.catalog?.total || 0)} courses</span></div>
      <div class="table-scroll"><table class="admin-data-table"><thead><tr><th>Course</th><th>Learning path</th><th>Lessons</th><th>Knowledge checks</th><th>Coding tasks</th><th>Status</th></tr></thead><tbody>${courses}</tbody></table></div>
    </section>
    <section class="admin-panel-grid">
      <section class="panel"><div class="eyebrow">QUESTION BANK</div><h2>Published question inventory</h2><p>${Number(data.questions?.total || 0).toLocaleString()} structured items are discoverable in the current lesson modules. This view is read-only; draft changes do not alter published assessments.</p><div class="admin-filter-row"><input id="admin-question-search" type="search" placeholder="Search question prompt, course, or lesson"><select id="admin-question-type"><option value="">All types</option><option value="knowledge-check">Knowledge checks</option><option value="coding-challenge">Coding challenges</option></select><button class="button button-secondary button-small" data-action="admin-search-questions">Search</button></div><div class="table-scroll admin-question-table"><table class="admin-data-table"><thead><tr><th>Type</th><th>Prompt</th><th>Course / lesson</th><th>Source</th></tr></thead><tbody id="admin-questions-body">${questions || '<tr><td colspan="4">No structured lesson questions found.</td></tr>'}</tbody></table></div></section>
      <section class="panel"><div class="eyebrow">INSTRUCTOR TOOLS</div><h2>Create content draft</h2><p>Submit content for independent review. A different administrator must approve it before learner publication. Coding challenges remain drafts until a secure execution sandbox is available.</p>
        <form id="admin-draft-form" class="admin-draft-form"><input type="hidden" name="id" value=""><label class="field-label">Authoring type<select name="kind" id="admin-draft-kind"><option value="lesson-blueprint">Structured lesson plan</option><option value="knowledge-check">Multiple-choice assessment</option><option value="numerical-check">Numerical assessment</option><option value="written-assessment">Written assessment</option><option value="course-note">Supplementary note</option><option value="coding-challenge">Coding challenge (draft only)</option></select></label>
        <label class="field-label">Course<select name="courseId" id="admin-draft-course" required>${courseOptions}</select></label>
        <label class="field-label">Lesson ID<input name="lessonId" id="admin-draft-lesson" list="admin-lesson-options" required maxlength="140" placeholder="Choose or enter a lesson ID"><datalist id="admin-lesson-options">${lessonOptions}</datalist><small>Use an existing lesson ID from this course. The source curriculum and its core unlocking order are not rewritten.</small></label>
        <label class="field-label">Title<input name="title" required minlength="3" maxlength="160"></label>
        <div class="admin-draft-blueprint-fields hidden"><label class="field-label">Learning objectives <small>One objective per line (up to 8)</small><textarea name="objectives" rows="4" maxlength="2000" placeholder="Explain the key concept
Apply the method to a worked example"></textarea></label><label class="field-label">Recommended prerequisite lesson IDs <small>One existing lesson ID per line; informational links, not automatic unlock rules.</small><textarea name="prerequisiteLessonIds" rows="3" maxlength="1200"></textarea></label><label class="field-label">Structured lesson sections <small>Use ## Heading, body text/LaTeX, and a line containing --- between sections.</small><textarea name="sections" rows="10" maxlength="12000" placeholder="## Key idea
Explain the concept. Use LaTeX such as \(x^2\).

---

## Worked example
Show the steps and interpretation."></textarea></label></div>
        <div class="admin-draft-question-fields"><label class="field-label">Question prompt<textarea name="prompt" rows="3" maxlength="3000"></textarea></label>
          <div class="form-grid-two admin-draft-mcq-fields"><label class="field-label">Choice 1<input name="choice1" maxlength="400"></label><label class="field-label">Choice 2<input name="choice2" maxlength="400"></label><label class="field-label">Choice 3<input name="choice3" maxlength="400"></label><label class="field-label">Choice 4<input name="choice4" maxlength="400"></label><label class="field-label">Correct choice<select name="answerIndex"><option value="0">Choice 1</option><option value="1">Choice 2</option><option value="2">Choice 3</option><option value="3">Choice 4</option></select></label></div>
          <div class="admin-draft-numeric-fields hidden form-grid-two"><label class="field-label">Expected numeric value<input type="number" step="any" name="correctValue"></label><label class="field-label">Absolute tolerance<input type="number" step="any" min="0" name="tolerance" value="0"></label><label class="field-label">Unit (optional)<input name="unit" maxlength="50" placeholder="e.g. %, USD"></label></div>
          <div class="admin-draft-written-fields hidden"><label class="field-label">Rubric criteria <small>One criterion per line, up to 8</small><textarea name="rubric" rows="5" maxlength="3200"></textarea></label><label class="field-label">Learner instructions<textarea name="instructions" rows="2" maxlength="1200"></textarea></label></div>
          <label class="field-label admin-draft-explanation-field">Answer explanation<textarea name="explanation" rows="2" maxlength="2000"></textarea></label>
        </div>
        <div class="admin-draft-note-fields hidden"><label class="field-label">Course note body<textarea name="body" rows="6" maxlength="8000"></textarea></label></div>
        <div class="admin-draft-code-fields hidden"><label class="field-label">Starter code<textarea name="starterCode" rows="5" maxlength="6000"></textarea></label><label class="field-label">Acceptance test code<textarea name="testCode" rows="5" maxlength="6000"></textarea></label><p class="muted-note">Coding challenges remain unpublished until an isolated server-side execution sandbox is implemented.</p></div>
        <div class="admin-authoring-actions"><button class="button button-secondary" type="button" data-action="admin-preview-draft">Preview learner view</button><button class="button button-primary" type="submit">Save private draft</button><button class="button button-ghost button-small" type="button" data-action="admin-reset-draft-form">Clear form</button><button class="button button-ghost button-small" type="button" data-action="admin-export-drafts">Export all drafts as JSON</button></div><div id="admin-draft-preview" class="admin-authoring-preview" hidden></div></form>
        <div class="admin-draft-list"><h3>Content workflow (${(data.drafts?.items || []).length} drafts)</h3>${drafts}</div><div class="admin-draft-list"><h3>Published lesson supplements · version history (${(data.releases?.items || []).length})</h3><p class="muted-note">Revisions and rollbacks create a new draft. They must pass independent review before they replace the active learner version.</p>${releases}</div>
      </section>
    </section>
    <section class="panel admin-settings-panel"><div class="eyebrow">PLATFORM SETTINGS</div><h2>Configuration & governance</h2><div class="admin-settings-list"><div><strong>Admin access</strong><span>Server-side QUANTCAMP_ADMIN_USER_IDS allowlist</span></div><div><strong>Account storage</strong><span>Private file-backed store on the configured persistent volume</span></div><div><strong>Course publishing</strong><span>Reviewed notes, lesson blueprints, MCQ/numerical checks, and written assessments publish as immutable, versioned lesson add-ons; coding tasks remain unpublished</span></div><div><strong>Analytics coverage</strong><span>Cloud snapshots and authenticated supplemental-check attempts; no tracking of local-only learners</span></div><div><strong>Account actions</strong><span>Read-only learner records in this release; no destructive account management UI</span></div></div>
    </section>`;
}

export function leaderboardPage(data = null, error = '') {
  if (error) return `${renderPageHeader('LEARNER COMMUNITY', 'Leaderboard', 'Compare learning progress with people who have explicitly opted in.')}
    <section class="panel"><p class="account-error">${esc(error)}</p><a class="button button-secondary" href="#/account">Open account settings</a></section>`;
  if (!data) return `${renderPageHeader('LEARNER COMMUNITY', 'Leaderboard', 'A privacy-conscious view of learners who choose to share their progress.')}
    <section class="panel"><p>Loading leaderboard…</p></section>`;
  const rows = (data.items || []).map(item => `<tr><td><strong>#${Number(item.rank)}</strong></td><td>${esc(item.alias)}</td><td>${Number(item.totalXP).toLocaleString()}</td><td>${Number(item.completedLessons).toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="4">No learners have opted in yet. You can enable participation in Profile & settings.</td></tr>';
  return `${renderPageHeader('LEARNER COMMUNITY', 'Learner leaderboard', 'Only opted-in learners are shown. Email addresses and private profile details are never displayed.')}
    <section class="panel"><div class="table-scroll"><table class="admin-data-table"><thead><tr><th>Rank</th><th>Display alias</th><th>Total XP</th><th>Lessons completed</th></tr></thead><tbody>${rows}</tbody></table></div><p class="muted-note">Leaderboard values come from the most recent cloud snapshot of each opted-in account. Upload your latest learner data from Account & Cloud Sync to refresh your entry.</p></section>`;
}
