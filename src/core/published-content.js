import { esc } from './utils.js';

async function request(path, options = {}, fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl(path, {
      method: options.method || 'GET',
      credentials: 'same-origin', cache: 'no-store',
      headers: new Headers({ accept: 'application/json', ...(options.body !== undefined ? { 'content-type': 'application/json' } : {}), ...(options.csrfToken ? { 'x-csrf-token': options.csrfToken } : {}) }),
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
  } catch {
    throw new Error('Published lesson materials are unavailable because the QuantCamp server could not be reached.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Published-content request failed with HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function loadPublishedLessonContent(courseId, lessonId, { fetchImpl = fetch } = {}) {
  const query = new URLSearchParams({ courseId, lessonId });
  return request(`/api/content/lesson?${query}`, {}, fetchImpl);
}

export function submitPublishedKnowledgeCheck({ releaseId, selectedIndex, numericAnswer, csrfToken, attemptId = globalThis.crypto?.randomUUID?.() } = {}, { fetchImpl = fetch } = {}) {
  if (!attemptId) throw new Error('A secure attempt identifier could not be generated in this browser.');
  return request('/api/content/attempt', {
    method: 'POST', csrfToken,
    body: { releaseId, ...(selectedIndex === undefined ? { numericAnswer } : { selectedIndex }), attemptId }
  }, fetchImpl);
}

