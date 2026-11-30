import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon'
};

function loadEnvFile() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || match[1] in process.env) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readJson(req, limit = 18000) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }); }
}

function extractOutput(data) {
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  const parts = [];
  for (const item of data.output || []) {
    if (item.type !== 'message') continue;
    for (const content of item.content || []) {
      if (content.type === 'output_text' && typeof content.text === 'string') parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

const recentRequests = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const current = (recentRequests.get(ip) || []).filter(time => now - time < 60_000);
  if (current.length >= 15) return true;
  current.push(now);
  recentRequests.set(ip, current);
  return false;
}

export function createServer() {
  loadEnvFile();
  return http.createServer(async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff');
    res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
    res.setHeader('x-frame-options', 'DENY');
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname === '/api/status' && req.method === 'GET') {
      return json(res, 200, {
        tutorAvailable: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL),
        provider: 'OpenAI Responses API',
        model: process.env.OPENAI_MODEL || null
      });
    }

    if (url.pathname === '/api/tutor') {
      if (req.method !== 'POST') return json(res, 405, { error: 'Use POST for tutor requests.' });
      if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) return json(res, 503, { error: 'AI Tutor is not configured. Set both OPENAI_API_KEY and an API model ID available to your account in the server environment, then restart QuantCamp.' });
      const ip = req.socket.remoteAddress || 'unknown';
      if (isRateLimited(ip)) return json(res, 429, { error: 'Rate limit reached. Please wait a minute before sending another question.' });

      try {
        const body = await readJson(req);
        const message = typeof body.message === 'string' ? body.message.trim() : '';
        const mode = ['explain', 'derive', 'hint', 'debug', 'review', 'quiz'].includes(body.mode) ? body.mode : 'explain';
        const context = typeof body.context === 'string' ? body.context.trim().slice(0, 300) : '';
        const history = Array.isArray(body.history) ? body.history.slice(-8).filter(item =>
          item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string'
        ).map(item => ({ role: item.role, content: item.content.slice(0, 2500) })) : [];
        if (!message || message.length > 3000) return json(res, 400, { error: 'Enter a question of 1 to 3,000 characters.' });

        const modeInstructions = {
          explain: 'Explain intuitively first, then formally. Use a small example and check understanding.',
          derive: 'Give a careful step-by-step derivation. State assumptions, define symbols, justify transitions, and check dimensions or limiting cases.',
          hint: 'Do not reveal the final answer immediately. Give one useful hint, ask the learner to attempt the next step, and wait.',
          debug: 'Review the code carefully. Identify the first concrete issue, explain why it occurs, suggest a minimal fix, and mention statistical or numerical pitfalls.',
          review: 'Evaluate the learner’s proposed solution. Separate correct reasoning from errors, explain gaps, and suggest the next improvement without being dismissive.',
          quiz: 'Act as an examiner. Ask one question at a time, wait for the learner’s answer, and give feedback before asking another.'
        };
        const developer = [
          'You are QuantCamp Tutor, a rigorous and supportive university-level instructor specializing in mathematics, statistics, Python, financial markets, quantitative finance, and risk.',
          'Teach for understanding rather than simply providing answers. Adapt explanations to the learner’s level when stated. Define notation and assumptions. Distinguish theorem, model assumption, approximation, and empirical evidence.',
          'For derivations, show the logical steps and avoid skipping nontrivial algebra. For code, explain correctness and computational limitations. Never fabricate citations, datasets, market facts, or execution results.',
          'Use readable Markdown and LaTeX for mathematics. For financial examples, clarify that model outputs are educational and are not investment advice.',
          `Selected teaching mode: ${mode}. ${modeInstructions[mode]}`,
          context ? `Learner-provided context: ${context}` : ''
        ].filter(Boolean).join('\n\n');
        const input = [
          { role: 'developer', content: developer },
          ...history,
          { role: 'user', content: message }
        ];
        const upstream = await fetch('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: { 'authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
          body: JSON.stringify({ model: process.env.OPENAI_MODEL, input, max_output_tokens: 1400, store: false }),
          signal: AbortSignal.timeout(60_000)
        });
        const data = await upstream.json().catch(() => ({}));
        if (!upstream.ok) {
          const detail = data.error?.message || `Provider returned HTTP ${upstream.status}.`;
          const safeDetail = upstream.status === 401 ? 'The server API key was rejected. Check the key and restart the server.' : upstream.status === 429 ? 'The model provider rate limit or quota was reached. Check API billing and usage.' : detail;
          return json(res, upstream.status === 429 ? 429 : 502, { error: safeDetail });
        }
        const answer = extractOutput(data);
        if (!answer) return json(res, 502, { error: 'The model returned no text response. Please try again.' });
        return json(res, 200, { answer, model: process.env.OPENAI_MODEL });
      } catch (error) {
        return json(res, error.status || 500, { error: error.name === 'TimeoutError' ? 'The tutor request timed out. Please try again.' : (error.message || 'Tutor request failed.') });
      }
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); }
    catch { return json(res, 400, { error: 'Invalid URL path.' }); }
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    if (relative.split(/[\\/]+/).some(part => part.startsWith('.'))) return json(res, 404, { error: 'Not found.' });
    const target = path.resolve(ROOT, relative);
    if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return json(res, 403, { error: 'Forbidden.' });
    fs.stat(target, (err, stat) => {
      if (err || !stat.isFile()) return json(res, 404, { error: 'Not found.' });
      res.writeHead(200, { 'content-type': MIME[path.extname(target)] || 'application/octet-stream', 'cache-control': path.extname(target) === '.html' ? 'no-cache' : 'public, max-age=300' });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(target).pipe(res);
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const server = createServer();
  const port = Number(process.env.PORT || 8000);
  const host = process.env.HOST || '127.0.0.1';
  server.listen(port, host, () => {
    console.log(`QuantCamp is running at http://${host}:${port}`);
    console.log(process.env.OPENAI_API_KEY ? 'AI Tutor: configured' : 'AI Tutor: not configured (add OPENAI_API_KEY to .env)');
  });
}
