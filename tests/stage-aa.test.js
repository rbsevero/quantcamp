import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { createServer } from '../server.mjs';
import { createAccountRepository } from '../src/server/account-store.mjs';
import { validateClassroomInput, validateAnnouncementInput, validateAssignmentInput, validateSubmissionInput, validateGradeInput, validateClassJoinCode } from '../src/server/classroom-tools.mjs';
import { courseCatalog } from '../src/data/curriculum.js';
import { classroomPage } from '../src/pages/classroom.js';

async function tempDir() { return fs.mkdtemp(path.join(os.tmpdir(), 'quantcamp-stage-aa-')); }
async function withServer(options, callback) {
  const server = createServer(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  try { await callback({ server, origin }); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
async function request(origin, route, { method = 'GET', body, cookie, csrf, headers = {} } = {}) {
  const requestHeaders = { ...headers };
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) requestHeaders.origin = origin;
  if (body !== undefined) requestHeaders['content-type'] = 'application/json';
  if (cookie) requestHeaders.cookie = cookie;
  if (csrf) requestHeaders['x-csrf-token'] = csrf;
  const response = await fetch(`${origin}${route}`, { method, headers: requestHeaders, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  return { response, data, cookie: response.headers.get('set-cookie') };
}
async function register(origin, email) {
  const result = await request(origin, '/api/auth/register', { method: 'POST', body: { email, password: 'quantcamp-stage-aa-secure-password', displayName: email.split('@')[0] } });
  assert.equal(result.response.status, 201, result.data.error);
  const token = result.cookie.match(/qc_session=([^;]+)/)?.[1];
  return { cookie: `qc_session=${token}`, csrf: result.data.csrfToken, user: result.data.user };
}
const course = courseCatalog.find(item => item.lessons.length > 1);
const firstLesson = course.lessons[0];

 test('Stage AA classroom, announcement, assignment, submission, and grading validators enforce boundaries', () => {
  assert.equal(validateClassroomInput({ title: 'Section A', description: 'A cohort', courseId: course.id }).valid, true);
  assert.equal(validateClassroomInput({ title: 'x', courseId: course.id }).valid, false);
  assert.equal(validateClassroomInput({ title: 'Valid class', courseId: 'missing-course' }).valid, false);
  assert.equal(validateAnnouncementInput({ title: 'Welcome', body: 'Welcome to the new semester.' }).valid, true);
  assert.equal(validateAnnouncementInput({ title: 'x', body: 'short' }).valid, false);
  assert.equal(validateAssignmentInput({ title: 'Problem Set 1', instructions: 'Solve the portfolio risk problem and explain your assumptions.', maxPoints: 100, dueAt: '' }, { courseId: course.id }).valid, true);
  assert.equal(validateAssignmentInput({ title: 'Problem Set', instructions: 'Enough instructions are provided here.', maxPoints: 100, lessonId: 'not-a-lesson' }, { courseId: course.id }).valid, false);
  assert.equal(validateAssignmentInput({ title: 'Problem Set', instructions: 'Enough instructions are provided here.', maxPoints: 0 }, { courseId: course.id }).valid, false);
  assert.equal(validateSubmissionInput({ response: 'A sufficiently detailed response.' }).valid, true);
  assert.equal(validateSubmissionInput({ response: 'short' }).valid, false);
  assert.equal(validateGradeInput({ score: 90, feedback: 'Clear reasoning and a correct result.' }, 100).valid, true);
  assert.equal(validateGradeInput({ score: 101, feedback: 'Clear reasoning and a correct result.' }, 100).valid, false);
  assert.equal(validateGradeInput({ score: '', feedback: 'Clear reasoning and a correct result.' }, 100).valid, false);
  assert.equal(validateGradeInput({ score: 70, feedback: 'short' }, 100).valid, false);
  assert.equal(validateClassJoinCode(' a1b2 c3d4e5 ').code, 'A1B2C3D4E5');
  assert.equal(validateClassJoinCode('invalid-code!').valid, false);
});

test('Stage AA creates a private instructor classroom and returns a one-time join code', async () => {
  const dir = await tempDir(); const instructors = new Set();
  await withServer({ dataDir: dir, instructorUserIds: instructors, secureCookies: false }, async ({ origin }) => {
    const teacher = await register(origin, 'teacher-aa@example.com');
    instructors.add(teacher.user.id);
    const learner = await register(origin, 'learner-aa@example.com');
    const denied = await request(origin, '/api/classrooms', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { title: 'Unauthorized room', courseId: course.id } });
    assert.equal(denied.response.status, 403);
    const created = await request(origin, '/api/classrooms', { method: 'POST', cookie: teacher.cookie, csrf: teacher.csrf, body: { title: 'Quant Finance Cohort', description: 'Spring learning group', courseId: course.id } });
    assert.equal(created.response.status, 201, created.data.error);
    assert.match(created.data.joinCode, /^[A-F0-9]{10}$/);
    assert.equal(created.data.classroom.joinCodeHash, undefined);
    const list = await request(origin, '/api/classrooms', { cookie: learner.cookie });
    assert.equal(list.data.items.length, 0);
    const teacherList = await request(origin, '/api/classrooms', { cookie: teacher.cookie });
    assert.equal(teacherList.data.items.length, 1);
    assert.equal(teacherList.data.items[0].role, 'instructor');
    assert.equal(teacherList.data.items[0].joinCodeHint, created.data.joinCode.slice(-4));
  });
  await fs.rm(dir, { recursive: true, force: true });
});

test('Stage AA learner enrollment, announcements, assignment submission, grading, and feedback are isolated by membership', async () => {
  const dir = await tempDir(); const instructors = new Set();
  await withServer({ dataDir: dir, instructorUserIds: instructors, secureCookies: false }, async ({ origin }) => {
    const teacher = await register(origin, 'teacher-flow@example.com'); instructors.add(teacher.user.id);
    const learner = await register(origin, 'learner-flow@example.com');
    const outsider = await register(origin, 'outsider-flow@example.com');
    const create = await request(origin, '/api/classrooms', { method: 'POST', cookie: teacher.cookie, csrf: teacher.csrf, body: { title: 'Applied Statistics', description: 'Course cohort', courseId: course.id } });
    const classroomId = create.data.classroom.id;
    const noCsrf = await request(origin, `/api/classrooms/${classroomId}/announcements`, { method: 'POST', cookie: teacher.cookie, body: { title: 'Missing token', body: 'A request with no CSRF token should be rejected.' } });
    assert.equal(noCsrf.response.status, 403);
    const otherInstructor = await register(origin, 'other-teacher-flow@example.com');
    instructors.add(otherInstructor.user.id);
    const foreignClass = await request(origin, `/api/classrooms/${classroomId}`, { cookie: otherInstructor.cookie });
    assert.equal(foreignClass.response.status, 404);
    const foreignAnnounce = await request(origin, `/api/classrooms/${classroomId}/announcements`, { method: 'POST', cookie: otherInstructor.cookie, csrf: otherInstructor.csrf, body: { title: 'Cross-class', body: "An instructor cannot post in someone else's classroom." } });
    assert.equal(foreignAnnounce.response.status, 403);
    const join = await request(origin, '/api/classrooms/join', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { code: create.data.joinCode.toLowerCase() } });
    assert.equal(join.response.status, 200);
    const duplicateJoin = await request(origin, '/api/classrooms/join', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { code: create.data.joinCode } });
    assert.equal(duplicateJoin.data.duplicate, true);
    const outsiderDetail = await request(origin, `/api/classrooms/${classroomId}`, { cookie: outsider.cookie });
    assert.equal(outsiderDetail.response.status, 404);
    const announcement = await request(origin, `/api/classrooms/${classroomId}/announcements`, { method: 'POST', cookie: teacher.cookie, csrf: teacher.csrf, body: { title: 'Welcome', body: 'Welcome to the Applied Statistics classroom.' } });
    assert.equal(announcement.response.status, 201, announcement.data.error);
    const learnerAnnouncementDenied = await request(origin, `/api/classrooms/${classroomId}/announcements`, { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { title: 'Fake', body: 'Learner cannot publish an instructor announcement.' } });
    assert.equal(learnerAnnouncementDenied.response.status, 403);
    const assignment = await request(origin, `/api/classrooms/${classroomId}/assignments`, { method: 'POST', cookie: teacher.cookie, csrf: teacher.csrf, body: { title: 'Risk Assignment', instructions: 'Calculate the portfolio risk and discuss the assumptions.', maxPoints: 100, lessonId: firstLesson.id, rubric: ['Correct calculation', 'Interpretation'] } });
    assert.equal(assignment.response.status, 201, assignment.data.error);
    const assignmentId = assignment.data.assignment.id;
    const learnerDetail = await request(origin, `/api/classrooms/${classroomId}`, { cookie: learner.cookie });
    assert.equal(learnerDetail.data.classroom.role, 'learner');
    assert.equal(learnerDetail.data.roster.length, 0);
    assert.equal(learnerDetail.data.assignments[0].submission, null);
    const learnerGradeDenied = await request(origin, `/api/classroom-submissions/${'00000000-0000-4000-8000-000000000001'}/grade`, { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { score: 50, feedback: 'Not authorized to grade.' } });
    assert.equal(learnerGradeDenied.response.status, 403);
    const submitted = await request(origin, `/api/classroom-assignments/${assignmentId}/submissions`, { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { response: 'The portfolio has a volatility of 12 percent under the stated assumptions.' } });
    assert.equal(submitted.response.status, 200, submitted.data.error);
    const submissionId = submitted.data.submission.id;
    const teacherDetail = await request(origin, `/api/classrooms/${classroomId}`, { cookie: teacher.cookie });
    assert.equal(teacherDetail.data.roster.length, 1);
    assert.equal(teacherDetail.data.assignments[0].submissions.length, 1);
    assert.match(teacherDetail.data.assignments[0].submissions[0].response, /volatility/);
    const graded = await request(origin, `/api/classroom-submissions/${submissionId}/grade`, { method: 'POST', cookie: teacher.cookie, csrf: teacher.csrf, body: { score: 88, feedback: 'Correct calculation. Expand the discussion of model limitations.' } });
    assert.equal(graded.response.status, 200, graded.data.error);
    const learnerAfterGrade = await request(origin, `/api/classrooms/${classroomId}`, { cookie: learner.cookie });
    assert.equal(learnerAfterGrade.data.assignments[0].submission.score, 88);
    assert.equal(learnerAfterGrade.data.assignments[0].submission.status, 'graded');
    const updateAfterGrade = await request(origin, `/api/classroom-assignments/${assignmentId}/submissions`, { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { response: 'Trying to modify a graded submission with more detail.' } });
    assert.equal(updateAfterGrade.response.status, 409);
    const outsiderSubmit = await request(origin, `/api/classroom-assignments/${assignmentId}/submissions`, { method: 'POST', cookie: outsider.cookie, csrf: outsider.csrf, body: { response: 'An outsider attempts to submit to a private classroom.' } });
    assert.equal(outsiderSubmit.response.status, 403);
  });
  await fs.rm(dir, { recursive: true, force: true });
});

test('Stage AA repository migrates existing Stage W–Z account files with additive classroom collections', async () => {
  const dir = await tempDir();
  const old = { version: 1, users: [], sessions: [], syncStates: [], adminDrafts: [], contentReleases: [], contentAttempts: [] };
  await fs.writeFile(path.join(dir, 'accounts.json'), JSON.stringify(old));
  const repository = createAccountRepository({ dataDir: dir });
  const stats = await repository.stats();
  assert.equal(stats.users, 0);
  await repository.createUser({ email: 'migration@example.com', displayName: 'Migration', passwordRecord: { algorithm: 'test' } });
  const raw = JSON.parse(await fs.readFile(path.join(dir, 'accounts.json'), 'utf8'));
  assert.ok(Array.isArray(raw.classrooms));
  assert.ok(Array.isArray(raw.classroomMembers));
  assert.ok(Array.isArray(raw.classroomAssignments));
  assert.ok(Array.isArray(raw.classroomAnnouncements));
  assert.ok(Array.isArray(raw.classroomSubmissions));
  await fs.rm(dir, { recursive: true, force: true });
});

test('Stage AA learner and instructor classroom views escape user-generated content', () => {
  const learner = classroomPage({ detail: { classroom: { id: 'id', title: '<script>x</script>', description: 'safe', courseId: course.id, role: 'learner', ownerName: '<img src=x>' , memberCount: 2 }, announcements: [{ id: 'a', title: '<b>Unsafe</b>', body: '<script>alert(1)</script>', createdBy: 'Teacher', createdAt: '2026-12-17T08:00:00Z' }], assignments: [] } });
  assert.doesNotMatch(learner, /<script>/);
  assert.match(learner, /&lt;script&gt;/);
  const instructor = classroomPage({ detail: { classroom: { id: 'id', title: 'Class', courseId: course.id, role: 'instructor', ownerName: 'Teacher', memberCount: 2 }, announcements: [], assignments: [{ id: 'assignment', title: 'Assignment', instructions: 'Instructions', maxPoints: 100, submissions: [{ id: 's', learnerName: '<img>', learnerEmail: 'x@example.com', response: '<script>', status: 'submitted' }] }], roster: [] } });
  assert.doesNotMatch(instructor, /<script>|<img>/);
});

test('Stage AA classroom APIs require sign-in and rate-limit join-code guessing by IP', async () => {
  const dir = await tempDir();
  await withServer({ dataDir: dir, secureCookies: false }, async ({ origin }) => {
    const anonymous = await request(origin, '/api/classrooms');
    assert.equal(anonymous.response.status, 401);
    const learner = await register(origin, 'join-rate-aa@example.com');
    let last;
    for (let index = 0; index < 10; index += 1) {
      last = await request(origin, '/api/classrooms/join', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { code: '0000000000' } });
      assert.equal(last.response.status, 404);
    }
    const blocked = await request(origin, '/api/classrooms/join', { method: 'POST', cookie: learner.cookie, csrf: learner.csrf, body: { code: '0000000000' } });
    assert.equal(blocked.response.status, 429);
  });
  await fs.rm(dir, { recursive: true, force: true });
});
