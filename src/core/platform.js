export function isServiceWorkerSupported(navigatorRef = globalThis.navigator, locationRef = globalThis.location) {
  if (!navigatorRef || !('serviceWorker' in navigatorRef) || !locationRef) return false;
  return locationRef.protocol === 'https:' || locationRef.hostname === 'localhost' || locationRef.hostname === '127.0.0.1';
}

export async function registerOfflineWorker({ navigatorRef = globalThis.navigator, locationRef = globalThis.location, path = './service-worker.js' } = {}) {
  if (!isServiceWorkerSupported(navigatorRef, locationRef)) return { supported: false, registration: null };
  try {
    const registration = await navigatorRef.serviceWorker.register(path, { scope: './' });
    return { supported: true, registration };
  } catch (error) {
    return { supported: true, registration: null, error: error?.message || 'Service worker registration failed.' };
  }
}

export function updateConnectionIndicator(documentRef = globalThis.document, navigatorRef = globalThis.navigator) {
  const indicator = documentRef?.getElementById?.('qc-connection-status');
  if (!indicator) return null;
  const online = navigatorRef?.onLine !== false;
  indicator.textContent = online ? 'Online' : 'Offline';
  indicator.classList.toggle('is-offline', !online);
  indicator.setAttribute('aria-label', online ? 'Connection status: online' : 'Connection status: offline');
  return online;
}

export async function getBrowserStorageEstimate(storageManager = globalThis.navigator?.storage) {
  if (!storageManager?.estimate) return { supported: false, usage: null, quota: null, percent: null };
  try {
    const result = await storageManager.estimate();
    const usage = Number.isFinite(result.usage) ? result.usage : null;
    const quota = Number.isFinite(result.quota) ? result.quota : null;
    return { supported: true, usage, quota, percent: usage !== null && quota > 0 ? Math.min(100, usage / quota * 100) : null };
  } catch {
    return { supported: false, usage: null, quota: null, percent: null };
  }
}
