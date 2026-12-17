import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const required = [
  'manifest.webmanifest', 'service-worker.js', 'offline.html',
  'icons/quantcamp-192.png', 'icons/quantcamp-512.png',
  'src/core/data-portability.js', 'src/pages/data-center.js'
];
const missing = required.filter(file => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error(`PWA/data portability files missing: ${missing.join(', ')}`);
  process.exit(1);
}
let manifest;
try { manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8')); }
catch { console.error('manifest.webmanifest is not valid JSON.'); process.exit(1); }
if (!manifest.name || !manifest.start_url || !manifest.scope || !Array.isArray(manifest.icons) || manifest.icons.length < 2) {
  console.error('Web app manifest is missing required install metadata.');
  process.exit(1);
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!html.includes('rel="manifest"') || !html.includes('src/app.js')) {
  console.error('Application entry page is missing its manifest or application module link.');
  process.exit(1);
}
const worker = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
if (!worker.includes("url.pathname.startsWith('/api/')") || !worker.includes('MAX_RUNTIME_ENTRIES')) {
  console.error('Service worker must exclude API responses and bound its runtime cache.');
  process.exit(1);
}
console.log(`PWA validation passed: ${required.length} required files, manifest, entry page, and bounded offline cache.`);
