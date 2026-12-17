# Stage AA — Interactive Course Delivery & Instructor Classroom

Stage AA adds an authenticated classroom workflow to the cumulative QuantCamp application. It builds on Stage W account sessions and the Stage X instructor allowlist; the canonical `src/data` curriculum and the local learner storage key `quantcamp.phase1.v1` are not changed.

## Instructor access

- An account is allowed to create a classroom only when its immutable account UUID is listed in `QUANTCAMP_INSTRUCTOR_USER_IDS`.
- Accounts in `QUANTCAMP_ADMIN_USER_IDS` also have instructor capability.
- The environment variables are evaluated by the Node server. A browser profile field or email address never grants instructor access.
- An instructor can manage only classrooms they own. An administrator may inspect classroom details in observer mode but cannot silently act as the owner.
- Classroom membership is separate from the local learning profile and is stored in the private server database.

Configure instructor accounts after registration:

```env
QUANTCAMP_INSTRUCTOR_USER_IDS=account-uuid-1,account-uuid-2
```

Restart the Node service after changing the allowlist. Never put private account data or `.env` in GitHub.

## Learner and instructor workflow

1. An authorized instructor creates a classroom and selects one existing QuantCamp course.
2. The server generates a ten-character hexadecimal join code. It returns the full code once to the instructor; only its SHA-256 digest and final-four-character hint are persisted.
3. A signed-in learner joins with the code. Duplicate enrollment is idempotent, and a class is limited to 100 learners.
4. The instructor can post announcements and create assignments with instructions, optional due dates, maximum points, an optional same-course lesson link, and rubric criteria.
5. An enrolled learner submits a written response. Responses are bounded to 15,000 characters. A learner can update an ungraded response; a graded submission is locked.
6. The instructor grades the response with a score within the assignment maximum and written feedback. Regrading is retained in a bounded grade-history array.

Late submissions are accepted and marked late; the current release does not automatically reject work after a deadline. Assignment responses are not automatically graded and do not change XP, lesson completion, mastery, or exam scores.

## API routes

Authenticated routes are implemented in `server.mjs` and use the same-origin and CSRF protections already used by account and administration operations:

- `GET /api/classrooms` — list classrooms visible to the current account.
- `POST /api/classrooms` — create a classroom (instructor allowlist only).
- `POST /api/classrooms/join` — join with a one-time-distributed join code.
- `GET /api/classrooms/:id` — load announcements, assignments, and role-appropriate details.
- `POST /api/classrooms/:id/announcements` — post an announcement (class owner only).
- `POST /api/classrooms/:id/assignments` — create an assignment (class owner only).
- `POST /api/classroom-assignments/:id/submissions` — submit or update an ungraded response as an enrolled learner.
- `POST /api/classroom-submissions/:id/grade` — grade a submission (class owner only).

Requests are authenticated through the existing HttpOnly account session. Mutations require a matching same-origin `Origin` header and the session CSRF token. Classroom API requests are rate-limited per account; join-code attempts have an additional per-IP limit.

## Private database migration

Stage AA adds these arrays to the existing version-1 private `accounts.json` database:

- `classrooms`
- `classroomMembers`
- `classroomAnnouncements`
- `classroomAssignments`
- `classroomSubmissions`

Missing arrays are initialized additively when an older Stage W–Z database is loaded. Existing users, password hashes, sessions, cloud snapshots, administrator drafts, published content, and published-content attempts are not intentionally reset. The database version remains unchanged because the migration is additive and backward-compatible.

The full account database remains outside the public static directory. Continue using a persistent private data volume. The repository is file-backed and intended for one Node server process; do not run multiple server replicas against the same JSON file.

## Privacy boundaries

- The join code is never returned by classroom detail/list APIs; only a short hint is shown after creation.
- A learner sees only their own submission and grade. Roster details and all submissions are visible only to the classroom owner/instructor.
- Nonmembers cannot inspect classroom details or submit work.
- Instructors cannot post, create assignments, or grade in another instructor's classroom.
- Admins inspecting another classroom are represented as observers, not owners.
- User-generated text is HTML-escaped in the classroom views.

## Current limitations

- There are no email or push notifications for announcements, due dates, or returned grades.
- Assignments accept text responses only; file uploads are not implemented.
- Written work is graded manually by the instructor; there is no rubric scoring UI or automatic AI grading.
- There is no class archive, enrollment withdrawal, co-instructor assignment, or learner invitation email.
- Due dates are stored in ISO-8601 format and late submissions are accepted with a late flag.
- The database is local file-backed storage on the server, not a transactional multi-replica database. Back up the private data directory and perform a security review before operating a large public classroom service.
- Browser-level interaction should be manually checked in a supported browser before public deployment.

## Validation

Run from the repository root:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
npm run validate:pwa
```

The Stage AA tests exercise validation, account registration and instructor allowlisting, one-time join-code handling, enrollment, ownership isolation, announcements, assignments, submissions, grading, migration of older account files, and HTML escaping.
