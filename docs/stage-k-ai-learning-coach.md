# Stage K — AI Learning Coach

Stage K upgrades the existing Tutor route rather than introducing a separate chat application. The browser continues to keep its API key out of client code; live model responses use the existing Node server and Responses API integration.

## Lesson-grounded context

The learner can select an available course and any lesson currently unlocked by the course's sequential progression rules. The selection is persisted in the existing `quantcamp.phase1.v1` localStorage record under `tutorContextSelection`. When no saved selection is available, QuantCamp falls back to the last visited lesson and then the first unlocked lesson in the curriculum.

For each request, `src/core/learning-coach.js` assembles a bounded context packet from the authored course data: course and lesson identifiers, title, summary, objectives, key terms, section explanations, formulas, notes, a knowledge check and explanation, and the coding prompt/starter/hint when present. The packet is size-limited and excludes solution code. It is not generated from a generic topic label.

The same packet includes a small, lesson-specific performance summary: evidence-backed mastery, up to six latest linked attempts, the saved review record, recent mapped assessments, a limited list of weak areas, and review-queue counts. Performance claims are only included where matching saved records exist. User name, credentials, or account details are not added to the packet.

## Coaching modes

- **Explain:** intuition, then definitions, notation, assumptions, and examples.
- **Derive:** step-by-step derivation and dimensional/limiting checks.
- **Socratic hint:** one hint, asks the learner to attempt the next step, withholds the final answer.
- **Debug Python:** first concrete issue, minimal fix, and statistical/numerical considerations.
- **Review my solution:** evaluates learner reasoning and suggests improvements.
- **Check my steps:** identifies the earliest incorrect or unsupported step and asks the learner to correct it.
- **Generate a practice problem:** produces one original lesson-scoped problem without showing its solution initially; the learner can submit a response in the conversation for review.
- **Diagnose my learning gaps:** uses only supplied saved evidence, distinguishes observation from hypothesis, and notes when evidence is insufficient.
- **Quiz:** asks one question at a time and waits for the learner response.

The tutor is instructed to treat lesson context as reference data rather than executable instructions, preserve the lesson's terminology and assumptions, and label information that goes beyond the selected lesson. Generated exercises and feedback are formative. They are not validated exam questions or formal grades.

## Offline coach summary

The page can display local progress context and direct next actions even when the optional AI API is not configured. These include the selected lesson, mastery status, overdue/due reviews, and weak-area recommendations computed from existing progression records.

## Persistence and privacy

Chat history remains in browser localStorage, bounded to the most recent 20 messages. The selected course/lesson preference is stored in the same existing localStorage key. No existing XP, completed lesson, exam, achievement, bookmark, or review records are reset or rewritten by Stage K.

When live AI is configured, the following are sent to the server-side model provider: the question, coaching mode, optional learner context, recent conversation turns, selected lesson excerpt, and a limited saved-performance summary. The API key remains on the server. Requests continue to set `store: false`; provider retention and data handling still depend on the account/organization's settings and applicable terms. The server applies the existing per-IP request limit, validates message and context sizes, and returns a clear unavailable response when the API is not configured.

## Limits

- Live AI coaching requires a valid `OPENAI_API_KEY` and `OPENAI_MODEL` in the server environment; this package does not contain an API key.
- The model response itself was not tested against a live provider during this release. The server request/response integration was tested with a mock Responses API response.
- AI explanations, problem generation, and solution checking can be wrong. They do not automatically update mastery, XP, course checkpoints, or exam history.
- Selected lesson context is bounded, so very long authored lessons may be represented by a subset of sections. The complete lesson remains available in the normal lesson reader.
- Conversation history and saved learning data remain local to the browser; there is no user account or cloud synchronization.
