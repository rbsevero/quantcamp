async function request(path, { method = 'GET', body, csrfToken, fetchImpl = fetch } = {}) {
  const headers = new Headers({ accept: 'application/json' });
  if (body !== undefined) headers.set('content-type', 'application/json');
  if (csrfToken) headers.set('x-csrf-token', csrfToken);
  let response;
  try {
    response = await fetchImpl(path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new Error('QuantCamp could not reach the administration server. Check the connection and Node.js server.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Administration request failed with HTTP ${response.status}.`);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }
  return payload;
}

export async function loadAdminWorkspace({ csrfToken, fetchImpl = fetch } = {}) {
  const [overview, learners, catalog, questions, drafts, releases] = await Promise.all([
    request('/api/admin/overview', { csrfToken, fetchImpl }),
    request('/api/admin/learners?limit=50', { csrfToken, fetchImpl }),
    request('/api/admin/catalog', { csrfToken, fetchImpl }),
    request('/api/admin/questions', { csrfToken, fetchImpl }),
    request('/api/admin/drafts', { csrfToken, fetchImpl }),
    request('/api/admin/releases', { csrfToken, fetchImpl })
  ]);
  return { overview, learners, catalog, questions, drafts, releases };
}

export function saveAdminContentDraft(draft, { csrfToken, fetchImpl = fetch } = {}) {
  return request('/api/admin/drafts', { method: 'POST', body: draft, csrfToken, fetchImpl });
}

export function removeAdminContentDraft(id, { csrfToken, fetchImpl = fetch } = {}) {
  return request(`/api/admin/drafts/${encodeURIComponent(id)}`, { method: 'DELETE', csrfToken, fetchImpl });
}

export function loadLearnerLeaderboard({ fetchImpl = fetch } = {}) {
  return request('/api/leaderboard', { fetchImpl });
}


export function submitAdminContentDraft(id, { csrfToken, fetchImpl = fetch } = {}) {
  return request(`/api/admin/drafts/${encodeURIComponent(id)}/submit`, { method: 'POST', body: {}, csrfToken, fetchImpl });
}

export function reviewAdminContentDraft(id, decision, note = '', { csrfToken, fetchImpl = fetch } = {}) {
  return request(`/api/admin/drafts/${encodeURIComponent(id)}/review`, { method: 'POST', body: { decision, note }, csrfToken, fetchImpl });
}

export function publishAdminContentDraft(id, { csrfToken, fetchImpl = fetch } = {}) {
  return request(`/api/admin/drafts/${encodeURIComponent(id)}/publish`, { method: 'POST', body: {}, csrfToken, fetchImpl });
}

export function withdrawAdminContentRelease(id, note, { csrfToken, fetchImpl = fetch } = {}) {
  return request(`/api/admin/releases/${encodeURIComponent(id)}/withdraw`, { method: 'POST', body: { note }, csrfToken, fetchImpl });
}

export function createAdminReleaseRevision(id, { rollback = false, csrfToken, fetchImpl = fetch } = {}) {
  const action = rollback ? 'rollback' : 'revise';
  return request(`/api/admin/releases/${encodeURIComponent(id)}/${action}`, { method: 'POST', body: {}, csrfToken, fetchImpl });
}
