export function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '') || 'dashboard';
  const clean = raw.split('?')[0];
  const [page, ...parts] = clean.split('/');
  return { page, params: parts };
}

export function navigate(path) {
  const normalized = path.startsWith('/') ? path.slice(1) : path;
  window.location.hash = `/${normalized}`;
}

export function initRouter(handler) {
  const dispatch = () => handler(parseRoute());
  window.addEventListener('hashchange', dispatch);
  dispatch();
}
