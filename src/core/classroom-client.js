async function request(path, { method = 'GET', body, csrfToken, fetchImpl = fetch } = {}) {
  const headers = new Headers({ accept: 'application/json' });
  if (body !== undefined) headers.set('content-type', 'application/json');
  if (csrfToken) headers.set('x-csrf-token', csrfToken);
  let response;
  try {
    response = await fetchImpl(path, { method, credentials: 'same-origin', cache: 'no-store', headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('QuantCamp could not reach the classroom server. Check your connection and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Classroom request failed with HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const loadClassrooms = options => request('/api/classrooms', options);
export const loadClassroom = (id, options) => request(`/api/classrooms/${encodeURIComponent(id)}`, options);
export const createClassroom = (body, options) => request('/api/classrooms', { ...options, method: 'POST', body });
export const joinClassroom = (code, options) => request('/api/classrooms/join', { ...options, method: 'POST', body: { code } });
export const postClassroomAnnouncement = (id, body, options) => request(`/api/classrooms/${encodeURIComponent(id)}/announcements`, { ...options, method: 'POST', body });
export const createClassroomAssignment = (id, body, options) => request(`/api/classrooms/${encodeURIComponent(id)}/assignments`, { ...options, method: 'POST', body });
export const submitClassroomAssignment = (id, response, options) => request(`/api/classroom-assignments/${encodeURIComponent(id)}/submissions`, { ...options, method: 'POST', body: { response } });
export const gradeClassroomSubmission = (id, body, options) => request(`/api/classroom-submissions/${encodeURIComponent(id)}/grade`, { ...options, method: 'POST', body });
