# Stage X — Platform Administration & Learning Analytics

## Scope

Stage X adds a protected administration workspace to the cumulative QuantCamp application. It is designed for a small, single-server deployment using the Stage W account store. The learner-facing curriculum and published assessment content remain version-controlled source code; this release does not provide live editing or immediate publication of curriculum records.

## Administrator authorization

Administrator privileges are assigned only by the server environment variable `QUANTCAMP_ADMIN_USER_IDS`, a comma-separated allowlist of immutable account UUIDs. The server checks the authenticated session's user ID on every `/api/admin/*` request. Email addresses, browser profile properties, submitted learner state, and client-side route visibility do not grant authorization.

Recommended bootstrap:

1. Deploy the Node.js application with a private persistent `QUANTCAMP_DATA_DIR` and the required Stage W security settings.
2. Register the intended administrator account through the normal account page.
3. Stop the service or use the hosting provider's private-volume access to inspect `accounts.json` in the configured data directory. Locate that account by email and copy its `id` UUID. Never expose or upload `accounts.json`.
4. Set `QUANTCAMP_ADMIN_USER_IDS` in the hosting provider's private environment configuration to that UUID. For multiple administrators, separate UUIDs with commas.
5. Restart the Node.js service and sign in again. `/api/auth/me` returns the `isAdmin` flag for the authorized account.

Do not place the allowlist in browser code, a public configuration file, or a GitHub commit. Do not grant admin access by email: this account system does not yet implement email verification, so an email-based allowlist could let an unverified registrant claim a listed address. UUID-based assignment avoids that self-assignment path.

The allowlist is read when the server starts. Changing it requires a server restart. If an administrator account is deleted and recreated, its new UUID must be configured again.

## Administration interface and API

The navigation displays the Admin Console only after account status is loaded and the signed-in account is authorized. Hiding the route is a usability measure; the server endpoints independently enforce authorization.

Protected endpoints:

- `GET /api/admin/overview` — platform summary, registrations by month, lesson-completion aggregates, and an opt-in alias leaderboard.
- `GET /api/admin/learners` — paginated, searchable account summaries from cloud-synced snapshots.
- `GET /api/admin/catalog` — registered course and lesson coverage metadata.
- `GET /api/admin/questions` — published lesson-linked question inventory for administrators, including answer/explanation fields where present.
- `GET /api/admin/drafts` — saved private instructor drafts.
- `POST /api/admin/drafts` and `DELETE /api/admin/drafts/:id` — validate and manage drafts using authenticated same-origin requests and the session CSRF token.

Admin API calls are rate-limited. Server-only administration and account-store modules are not served as public static assets. Draft writes have request-size bounds and field limits. Drafts are stored in the private account database and capped at 100 records. Draft status remains `draft`; it does not modify the source curriculum, the learner assessment pool, or any published course. To publish a content change, an operator must review the draft, edit the version-controlled course source, run the validators/tests, and deploy a new release.

## Analytics definitions and caveats

The server does not collect page-view or event telemetry. Analytics are calculated only from the most recent learner-state snapshot each account explicitly uploaded to `/api/sync/state`:

- Registered accounts: user records in the private account database.
- Cloud-synced accounts: accounts with a stored learner-state snapshot.
- Synced within seven days: latest snapshot timestamp is within the preceding seven days; this is **not** a measure of login, attendance, or active study.
- Completed lessons, started courses, XP, exams, practice attempts, and research projects: counts/values from each latest uploaded snapshot.
- Course completion rows: counts of completed lesson IDs grouped by their course-ID prefix across latest uploaded snapshots. They are not a historical event log and do not mean that a whole course was completed.
- Registrations by month: user account creation timestamps.
- Active sessions: unexpired server-side session records; this is not proof of a currently open browser.

Local-only learning activity is not visible to the administrator until the learner explicitly uploads a cloud snapshot. Repeated uploads replace that account's snapshot, so the analytics do not reconstruct a per-attempt history beyond what is retained in the snapshot itself.

## Privacy and leaderboard

Learner account summaries are visible only to configured administrators and include email, display name, selected career goal/level, aggregate progress values, and the last cloud-sync time. The page is read-only; this release does not include account deletion, suspension, password resets, or editing learner profiles.

The learner leaderboard is a separate signed-in endpoint and includes only accounts whose most recent cloud snapshot has `profile.leaderboardOptIn === true`. Public fields are limited to the learner-selected alias, XP, completed-lesson count, and rank. Email, account ID, and profile name are not returned. Learners must upload a new cloud snapshot after changing their opt-in or alias for the listing to update. Opt-out takes effect on the next uploaded snapshot.

## Data and backward compatibility

Stage X adds an `adminDrafts` array to the existing private `accounts.json` file. Database schema version remains 1; older Stage W files without the field are normalized to an empty draft list at read time. Existing users, sessions, password hashes, and sync snapshots are retained. Browser learner storage continues using `quantcamp.phase1.v1`; Stage X adds only the optional learner leaderboard fields `leaderboardOptIn` and `leaderboardAlias`, with private defaults.

The private account file remains outside static hosting. Static path resolution and symlink checks from Stage W continue to protect the configured data directory. Keep the account volume private and backed up.

## Validation

Run:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
npm run validate:pwa
```

Stage X automated tests cover server-side admin authorization, analytics privacy, protected APIs, CSRF/same-origin requirements, content-draft validation and persistence, curriculum mapping, opt-in leaderboard disclosure, browser-client request security, old Stage W database migration, default-private profile behavior, and non-exposure of server-only modules through static hosting.

## Limitations and production requirements

- No email verification, MFA, password recovery, invitation workflow, or admin role-management interface.
- The first admin must be bootstrapped through the private account file and server environment allowlist.
- Analytics only see explicit cloud snapshots; there is no learning-event telemetry or real-time classroom monitoring.
- Admin learner records are read-only. Content management produces drafts only; publication requires a reviewed code change and deployment.
- The account store remains a single-process file-backed JSON database. It is not suitable for multiple application replicas sharing a volume or high-volume administration. Use a transactional database, distributed rate limits, backups, and operational monitoring before scaling.
- A security review, email verification, account recovery, deployment-specific HTTPS checks, and browser QA are still required before a public multi-user production launch.
