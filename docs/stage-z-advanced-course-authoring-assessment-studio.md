# Stage Z — Advanced Course Authoring & Assessment Studio

Stage Z extends the Stage X/Y administrator and instructor publishing workflow. It adds a structured lesson-plan supplement, numerical and written assessments, authoring previews, immutable release version history, and reviewed revision/rollback drafts. It remains an additive supplement system: it does **not** edit or dynamically replace the version-controlled core curriculum modules.

## Authoring types

- **Structured lesson plan (`lesson-blueprint`)**: up to eight learning objectives, up to eight recommended prerequisite lesson IDs from the same course, and up to ten titled lesson sections. Section text is escaped and rendered as text with paragraphs and line breaks; inline LaTeX is passed to the existing math renderer. Recommended prerequisites are informational links and do not modify the platform's sequential unlocking rules.
- **Multiple-choice knowledge check (`knowledge-check`)**: four choices, private server-side correct-choice index and explanation. The learner endpoint returns prompt and choices only.
- **Numerical assessment (`numerical-check`)**: a server-side expected value and absolute tolerance. The public endpoint exposes only prompt and optional unit. The numeric answer is evaluated on the server; the explanation is returned only after a correct response.
- **Written assessment (`written-assessment`)**: prompt, learner instructions, and self-review rubric. Learner responses are stored on that learner's device in the existing `quantcamp.phase1.v1` state. They are not transmitted to instructors, automatically graded, or used as mastery evidence.
- **Course note (`course-note`)**: the existing supplementary note format.
- **Coding challenge (`coding-challenge`)**: can be saved as a private draft, but publishing remains disabled until an isolated, resource-limited server-side code execution sandbox is designed and security-reviewed.

## Authoring and validation

The administrator authoring interface is conditional by content type. Structured lesson sections use `## Heading`, followed by section body text; sections are separated by a line containing `---`. Objective and prerequisite lists use one item per line. Written rubric criteria likewise use one item per line.

The server validates all fields, title and prompt lengths, the selected registered course and lesson, objective/section/rubric counts, numerical value and tolerance bounds, and same-course prerequisite IDs. A prerequisite cannot be the draft's own target lesson. The editor preview HTML-escapes all untrusted user-supplied content; previewing a draft does not publish it.

Draft revision metadata is retained by the server from the stored draft record, not trusted from browser input. A versioned revision cannot change its original course, lesson, or content type, preserving the release lineage.

## Review, publication, history, and rollback

The Stage Y two-person workflow remains mandatory:

```text
Draft -> In review -> Approved -> Published
                  -> Rejected -> Draft -> In review
Published release -> Revision draft -> independent review -> new release
Published release -> Rollback draft -> independent review -> new release
```

The author cannot review or publish their own draft. Review and publish operations require separately authorized administrator actions. A rollback does not mutate or reactivate an old immutable release; it creates a new draft copied from the selected historical release, records its lineage, and must pass the same independent review before publication. Publishing a new version marks the previous active release in that content series as superseded while retaining its history and aggregate attempt counts. Withdrawn and superseded releases are not returned to learners.

All administration routes remain behind the server-side `QUANTCAMP_ADMIN_USER_IDS` immutable UUID allowlist, same-origin checks, authenticated CSRF tokens, and existing request protections. Learner numerical and MCQ submissions require an authenticated account and are rate-limited. The server stores answer keys and numerical tolerance privately.

## Learner behavior and mastery

- Published lesson blueprints, course notes, MCQs, numerical checks, and written prompts appear in the associated existing lesson.
- MCQ results and correctly evaluated numerical checks enter the existing lesson-check evidence pipeline using the `instructor-content` source label.
- Wrong answers do not reveal the explanation. Correct answers can reveal the stored explanation.
- Numerical scoring uses `abs(submitted - expected) <= tolerance`.
- Written responses are saved locally, not graded or submitted to the instructor, and do not affect mastery.
- Recommended prerequisites do not alter existing course progression or lesson-unlock policy.

## Persistence and compatibility

The account repository remains on its existing schema compatibility path; Stage Z adds release-series/revision lineage to the existing release and draft records. Existing Stage W/X accounts, sessions, password hashes, cloud snapshots, Stage X drafts, and Stage Y releases are preserved. The browser continues using `quantcamp.phase1.v1`; it gains a bounded `instructorWrittenResponses` collection with defaults for older saved data. Resetting learner progress clears these written responses with other local learning activity. No new runtime package is required.

## Routes added

Administrator-only (all require admin authentication, same-origin and CSRF on state changes):

- `POST /api/admin/releases/:id/revise` — create a draft from a historical published release.
- `POST /api/admin/releases/:id/rollback` — create a rollback draft from a historical release. It is still reviewed and published as a new version.

Existing Stage Y draft, review, publish, withdrawal and release-history routes remain in use.

Learner-facing behavior extends:

- `GET /api/content/lesson?courseId=<id>&lessonId=<id>` returns active, published supplements with safe public fields only.
- `POST /api/content/attempt` accepts either `selectedIndex` for MCQ or `numericAnswer` for numerical checks. The server validates and scores the answer.

## Limitations

- Supplementary lesson plans are not edits to the canonical source lesson. Their section content is not parsed into formal lesson-engine steps or existing knowledge-check objects.
- Prerequisite lesson IDs are advisory only; the core unlock rules remain unchanged.
- Written responses are local-only and not teacher-visible or automatically assessed.
- Coding challenge publication remains disabled without a secure isolated execution sandbox.
- Versioned supplements are stored in the existing private file-backed account database. Use persistent storage and a single Node server process; this is not a horizontally scalable content database.
- Browser-level end-to-end coverage depends on an environment where browser automation can launch successfully. Unit, server, and source checks are reported separately.

## Validation

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
npm run validate:pwa
```
