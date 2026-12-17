# Stage Y — Instructor Content Publishing Workflow

Stage Y extends the Stage X private instructor-draft area with a controlled publication lifecycle. It adds a supplemental content layer for existing lessons; it does **not** rewrite the source-controlled curriculum registry or replace the existing lesson assessment bank.

## Supported content

- **Course notes**: escaped plain-text paragraphs attached to an existing course and lesson.
- **Knowledge checks**: four-choice supplemental questions attached to an existing course and lesson. Correct-answer indexes and explanations remain in the private server database.
- **Coding challenges**: may be saved as drafts, but publishing is blocked until QuantCamp has an isolated server-side execution sandbox. The current browser-side Pyodide environment is not a safe execution boundary for instructor-authored code.

All content is validated against the registered curriculum and lesson IDs. The public lesson endpoint returns only currently published, non-withdrawn supplements for that lesson. It never returns an answer index or explanation in the lesson payload.

## Lifecycle and review separation

The intended transitions are:

```text
Draft -> In review -> Approved -> Published
                  -> Rejected -> Draft (after revision) -> In review
Published -> Withdrawn
```

A verified administrator creates or edits a draft and submits it for review. A second administrator must review it; the author and submitter cannot be the reviewer. Rejection requires a useful note. Only approved course notes and knowledge checks can be published, and the original author cannot publish their own item. Published releases are immutable snapshots. To correct a release, create a new draft, submit it for independent review, publish the replacement, and withdraw the outdated release with a reason.

Every administrative lifecycle route is behind the Stage X server-side `QUANTCAMP_ADMIN_USER_IDS` UUID allowlist. State-changing requests require same-origin validation and the authenticated session's CSRF token. The account database stores author, submitter, reviewer, publisher, timestamps, decision notes, draft versions, and release versions. Legacy Stage X drafts without an author UUID are attributed to the first verified administrator who submits them for review so they can enter the two-person workflow safely.

## Routes

Learner-facing endpoints:

- `GET /api/content/lesson?courseId=<id>&lessonId=<id>` returns the published supplements for a registered lesson. It is read-only and cache-disabled.
- `POST /api/content/attempt` requires an authenticated learner, same-origin request, valid CSRF token, UUID release/attempt IDs, and an answer index in range. The server calculates correctness; the browser never receives the answer key before submission. Per-learner requests are rate-limited to 30 attempts per minute.

Administrator endpoints (all require admin authentication):

- `GET /api/admin/drafts` and `GET /api/admin/releases`
- `POST /api/admin/drafts` to create or revise a draft
- `POST /api/admin/drafts/:id/submit`
- `POST /api/admin/drafts/:id/review` with `approve` or `reject`
- `POST /api/admin/drafts/:id/publish`
- `POST /api/admin/releases/:id/withdraw`
- `DELETE /api/admin/drafts/:id` (only draft or rejected items)

## Learner evidence

A submitted supplemental knowledge check is evaluated on the server. The response reveals its explanation only after a correct answer. The client then records the result through the existing lesson-check store using the source label `instructor-content`, so it can participate in the existing lesson-level evidence and mastery calculations. The server separately maintains aggregate attempt and correct counts for administration analytics. These server counters are not a replacement for a complete event-based gradebook.

## Persistence and compatibility

The account database remains at schema version 1. The repository additively initializes `contentReleases` and `contentAttempts` arrays for existing Stage W/X databases and preserves the existing users, sessions, sync snapshots, passwords, and drafts. No new browser localStorage key is introduced. Learner-side evidence continues to use the existing `quantcamp.phase1.v1` store.

The publishing database is in the private `QUANTCAMP_DATA_DIR` account store. Use a persistent private volume and one Node server process. Because course supplements are stored in that deployment database rather than the static source files, all application instances must share the same protected persistent data store before running a multi-instance deployment; the current file-backed repository is not a horizontally scalable database.

## Security and limitations

- Do not place the private account database or `.env` in GitHub or a public static directory.
- Administrator IDs are immutable account UUIDs from `QUANTCAMP_ADMIN_USER_IDS`; do not use browser-supplied roles or email allowlists.
- The public lesson response excludes answer keys and explanations. Correctness is evaluated server-side.
- Knowledge-check submissions are rate-limited per account. Authentication, same-origin, CSRF, and ID validation are enforced.
- Draft and release operations are not a substitute for source control or a full LMS content-management system. There is no rich-text editor, scheduled publishing, rollback UI, or automated content-quality review.
- Coding challenge publishing is deliberately disabled until an isolated server-side execution environment is implemented and security-reviewed.
- Browser-level end-to-end testing may remain environment-dependent; see the release report for which checks were actually run.

## Validation

Run:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
npm run validate:pwa
```
