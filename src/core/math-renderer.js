const MATHJAX_URL = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
let loadingPromise = null;

function configureMathJax() {
  if (window.MathJax) return;
  window.MathJax = {
    tex: {
      inlineMath: [['\\(', '\\)']],
      displayMath: [['\\[', '\\]']],
      processEscapes: true,
      packages: { '[+]': ['ams'] }
    },
    options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] },
    startup: { typeset: false }
  };
}

function loadMathJax() {
  if (window.MathJax?.typesetPromise) return Promise.resolve(window.MathJax);
  if (loadingPromise) return loadingPromise;
  configureMathJax();
  loadingPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${MATHJAX_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.MathJax), { once: true });
      existing.addEventListener('error', () => reject(new Error('Math rendering service could not be loaded.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = MATHJAX_URL;
    script.async = true;
    script.onload = () => resolve(window.MathJax);
    script.onerror = () => reject(new Error('Math rendering service could not be loaded.'));
    document.head.append(script);
  }).catch(error => {
    loadingPromise = null;
    throw error;
  });
  return loadingPromise;
}

export async function renderMath(root = document) {
  if (!root?.querySelector?.('[data-math-render]')) return false;
  try {
    const mathJax = await loadMathJax();
    if (!mathJax?.typesetPromise) throw new Error('Math rendering service did not initialize.');
    mathJax.typesetClear?.([root]);
    await mathJax.typesetPromise([root]);
    root.querySelectorAll('[data-math-status]').forEach(node => { node.textContent = 'Rendered'; node.classList.add('is-rendered'); });
    return true;
  } catch {
    root.querySelectorAll('[data-math-status]').forEach(node => {
      node.textContent = 'Formula source shown · renderer unavailable';
      node.classList.add('is-fallback');
    });
    return false;
  }
}
