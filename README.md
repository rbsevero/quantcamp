# QuantCamp — Phase 4 MVP

QuantCamp is a modular, browser-based quantitative finance learning platform. The frontend stores course progress, practice history, profile preferences, and tutor conversation history in browser `localStorage`. An optional Node.js server provides a server-side AI Tutor proxy.

## Requirements

- Node.js 18 or later (Node 20+ recommended)
- A modern browser
- Internet access for Pyodide runtime/package loading and live AI Tutor requests
- Optional: an OpenAI API key for live AI Tutor responses. API usage is billed separately from ChatGPT subscriptions.

## Run the app

```bash
npm start
```

Open <http://localhost:8000>.

The Node server serves the static application and provides `/api/status` and `/api/tutor`. You can still serve the frontend with `npm run serve:static`, but the tutor will correctly report that its API server is unavailable.

## Enable live AI Tutor

1. Copy `.env.example` to `.env`.
2. Add your API key to `OPENAI_API_KEY`.
3. Optionally change `OPENAI_MODEL` and `PORT`.
4. Restart with `npm start`.

Example `.env`:

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-6.2-astra
PORT=8000
HOST=127.0.0.1
```

**Security:** `.env` is excluded from Git. The API key is read only by the Node server and is never included in browser JavaScript. Do not commit `.env`, expose the server publicly without authentication and production hardening, or paste secrets into the Tutor. AI Tutor requests send the learner's message, selected tutoring mode, optional context, and up to eight recent conversation turns to the configured provider. The development server binds to `127.0.0.1` by default, blocks dotfiles from static serving, and includes basic per-IP throttling and request-size limits. Production deployment still needs robust authentication, abuse controls, monitoring, HTTPS, and secret management.

## Phase 4 features

### Adaptive roadmap

- Seven-domain skills self-assessment.
- Career-aware recommendations for Quantitative Analyst, Quantitative Researcher, Quantitative Developer, and Quantitative Risk Analyst tracks.
- Practice evidence is blended with self-ratings when at least two relevant attempts exist.
- A four-week study outline uses the learner's weekly study-hour target.
- Evidence source is labeled; fallback scores are explicitly identified as estimates based on the selected learning level.

### AI Tutor

- Teaching modes: explain, derive, hint only, debug Python, solution review, and quiz.
- The Tutor UI never fabricates responses or displays canned messages as AI output.
- Live responses require the optional server-side API key configuration.
- Tutor chat history is stored locally, with a bounded recent history sent to the server for context. The Responses request sets `store: false` so the generated response is not stored for later API retrieval; this does not replace reviewing your provider organization's data-handling terms.

## Architecture

- `index.html`, `styles.css`: application shell and design system
- `server.mjs`: built-in Node HTTP server, static file serving, status endpoint, and AI proxy
- `src/app.js`: hash router, UI rendering, and delegated interactions
- `src/core/store.js`: browser persistence
- `src/core/adaptive.js`: deterministic recommendation and readiness-scoring logic
- `src/data/curriculum.js`: seven paths and 90 mapped courses
- `src/pages/`: dashboard, courses, lessons, Practice Lab, Python Playground, projects, exams, library, profile, progress, roadmap, and Tutor
- `tests/`: automated Node tests

## Data and learning limitations

- This is a single-user local MVP. It has no authentication, database, cloud sync, or multi-device profile.
- Self-ratings and a small question bank are not a validated psychometric assessment. Readiness scores are advisory planning indicators, not proof of professional competence.
- Practice evidence is limited by the small current question bank and may not represent full subject mastery.
- The AI Tutor can make mistakes. Verify mathematical derivations, model assumptions, code, and important financial interpretations.
- The Python Playground uses browser-based Pyodide. It is not a hardened server-side code sandbox. Avoid executing untrusted code.
- The app's current mock exams are multiple-choice starter assessments. Full timed examinations and written derivation grading remain future work.

## Tests

```bash
npm test
```

Phase 4 tests cover curriculum integrity, local persistence, adaptive recommendation ranking, roadmap and Tutor rendering, and the unconfigured Tutor server response.
