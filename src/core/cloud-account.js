let snapshot = {
  checked: false,
  loading: false,
  authenticated: false,
  isAdmin: false,
  user: null,
  csrfToken: null,
  cloud: { hasState: false, revision: 0, updatedAt: null, state: null },
  error: null
};

function update(patch) {
  snapshot = { ...snapshot, ...patch };
  return getCloudAccountSnapshot();
}

async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined) headers.set('content-type', 'application/json');
  if (options.csrf) {
    if (!snapshot.csrfToken) throw new Error('Your account security token is missing. Refresh the account page and sign in again.');
    headers.set('x-csrf-token', snapshot.csrfToken);
  }
  let response;
  try {
    response = await fetch(path, { ...options, headers, credentials: 'same-origin', cache: 'no-store', body: options.body === undefined ? undefined : JSON.stringify(options.body) });
  } catch {
    throw new Error('QuantCamp could not reach its account server. Check your connection and confirm that the Node.js server is running.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Account request failed with HTTP ${response.status}.`);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }
  return payload;
}

async function loadCloudState() {
  const cloud = await apiRequest('/api/sync/state');
  snapshot = { ...snapshot, cloud, error: null };
  return cloud;
}

function acceptSession(payload) {
  snapshot = {
    ...snapshot,
    checked: true,
    loading: false,
    authenticated: Boolean(payload.authenticated),
    isAdmin: Boolean(payload.isAdmin),
    user: payload.user || null,
    csrfToken: payload.csrfToken || null,
    error: null
  };
}

export function getCloudAccountSnapshot() {
  return structuredClone(snapshot);
}

export async function refreshCloudAccount() {
  update({ loading: true, error: null });
  try {
    const payload = await apiRequest('/api/auth/me');
    acceptSession(payload);
    if (payload.authenticated) await loadCloudState();
    else snapshot = { ...snapshot, cloud: { hasState: false, revision: 0, updatedAt: null, state: null } };
    return getCloudAccountSnapshot();
  } catch (error) {
    update({ checked: true, loading: false, error: error.message });
    throw error;
  }
}

export async function registerCloudAccount({ email, password, displayName }) {
  const payload = await apiRequest('/api/auth/register', { method: 'POST', body: { email, password, displayName } });
  acceptSession(payload);
  await loadCloudState();
  return getCloudAccountSnapshot();
}

export async function loginCloudAccount({ email, password }) {
  const payload = await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
  acceptSession(payload);
  await loadCloudState();
  return getCloudAccountSnapshot();
}

export async function logoutCloudAccount() {
  await apiRequest('/api/auth/logout', { method: 'POST', csrf: true });
  snapshot = {
    checked: true, loading: false, authenticated: false, isAdmin: false, user: null, csrfToken: null,
    cloud: { hasState: false, revision: 0, updatedAt: null, state: null }, error: null
  };
  return getCloudAccountSnapshot();
}

export async function refreshCloudSyncState() {
  if (!snapshot.authenticated) throw new Error('Sign in before checking cloud sync.');
  return loadCloudState();
}

export async function uploadLearnerStateToCloud(state) {
  if (!snapshot.authenticated) throw new Error('Sign in before uploading learner data.');
  const mutationId = globalThis.crypto?.randomUUID?.() || `qc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const payload = await apiRequest('/api/sync/state', {
    method: 'PUT', csrf: true,
    body: { state, baseRevision: Number(snapshot.cloud.revision) || 0, mutationId }
  });
  snapshot = { ...snapshot, cloud: { hasState: true, revision: payload.revision, updatedAt: payload.updatedAt, state }, error: null };
  return { ...payload, snapshot: getCloudAccountSnapshot() };
}

export async function getCloudLearnerState() {
  if (!snapshot.authenticated) throw new Error('Sign in before downloading cloud data.');
  const cloud = await loadCloudState();
  if (!cloud.hasState || !cloud.state) throw new Error('This account does not have a saved cloud copy yet.');
  return structuredClone(cloud);
}
