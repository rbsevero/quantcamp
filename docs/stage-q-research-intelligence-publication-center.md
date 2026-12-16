# Stage Q — Research Intelligence & Publication Center

## Overview

Stage Q extends the Stage P Research Project & Thesis Studio with project-linked scholarly metadata discovery, reference management, citation formatting, manuscript checks, and publication-oriented exports. It does not replace the Research Studio, thesis editor, or AI Learning Coach.

## User interface

- Route: `#/publicationcenter` lists research projects and publication-readiness summaries.
- Route: `#/publicationcenter/:projectId` manages one project's references, citation style, document layout preset, writing review, and bibliography exports.
- The Thesis Studio provides an inline citation toolbar. Learners select a saved reference and a chapter field; the appropriate in-text citation is inserted at the text cursor.
- The Publication Center includes Crossref search, DOI lookup, manual reference entry, saved-reference removal, a human source-check attestation, BibTeX/RIS exports, deterministic local writing checks, and optional AI Tutor feedback.

## Reference records and persistence

Each research project can store up to 50 references. A reference records title, bounded author metadata, year, journal/publisher, volume, issue, pages, DOI, URL, source type, provenance, retrieval time (for Crossref), a researcher-controlled `sourceChecked` flag, and notes. Duplicate detection uses DOI where available, otherwise a normalized title/year/first-author identity.

The fields are additive to the existing `researchProjects` array in the unchanged `quantcamp.phase1.v1` localStorage key:

- `references`: an array, empty for legacy projects.
- `citationStyle`: `APA7`, `Harvard`, or `IEEE`; default `APA7`.
- `documentTemplate`: `APA7_STUDENT`, `HARVARD_DISSERTATION`, or `IEEE_CONFERENCE`; default `APA7_STUDENT`.

Migration normalizes and bounds saved reference metadata. The project count and overall project-size checks continue to apply. No new storage key is introduced and Stage P analyses/dataset snapshots are retained.

## Crossref metadata integration

The browser calls the local Node server:

- `GET /api/literature/search?q=...&rows=8`
- `GET /api/literature/doi?doi=10....`

The server calls only the fixed `https://api.crossref.org` host. Search uses `query.bibliographic`; result count is capped at ten. DOI input is validated before an upstream lookup. Successful responses are cached in memory for ten minutes (up to 40 entries). Requests have a nine-second timeout. Per-client requests are limited to eight per minute and the shared public-pool upstream request interval is at least one second. Invalid requests and upstream failures return a clear HTTP error and are not cached as successful metadata. The browser never supplies a target URL to the server, preventing this endpoint from becoming an arbitrary URL fetcher.

The public Crossref REST API does not require account registration. `CROSSREF_MAILTO` is an optional contact address for the polite pool and is documented in `.env.example`. See:

- [Crossref REST API documentation](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)
- [Crossref access and authentication](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/)

Crossref is a source of deposited bibliographic metadata. Its results do not certify that an item is peer reviewed, reputable, relevant, or accurately described. The record retains source and retrieval-time provenance, but authors, title, year, publication venue, pagination, DOI resolution, publication type, and relevance must be checked against the publisher or original work. `sourceChecked` is a researcher attestation, not an automated verification result. Manually added records are labelled as such and do not receive Crossref retrieval provenance.

## Citation styles and exports

The formatter supports common author–date output for APA 7th and Harvard and numbered in-text output for IEEE. Bibliographies can be exported as part of Markdown/LaTeX/JSON research exports, or separately as BibTeX and RIS.

The formatter covers common journal, book, report, conference, and web-source metadata but is not a complete style-manual typesetting engine. Complex source types, capitalization rules, italics, editors/translators, editions, institutional variants, and publisher-specific rules may need manual adjustment. Learners should follow the institution's or publisher's authoritative style guide.

Document presets:

- `APA7_STUDENT`: 12-point article layout, one-inch margins, double spacing.
- `HARVARD_DISSERTATION`: 12-point article layout, one-inch margins, one-and-a-half spacing.
- `IEEE_CONFERENCE`: 10-point generic article layout, two columns, 0.75-inch margins.

These are editable starting layouts, not official institution templates. In particular, `IEEE_CONFERENCE` is not the IEEEtran class and does not claim IEEE conference compliance.

## Writing review

The offline manuscript checker identifies common patterns such as vague language, absolute claims, potentially unsupported causal wording, citation placeholders, long sentences, and sections that mention literature without saved structured references. It does not verify factual accuracy, originality, plagiarism, proper citation matching, research ethics, statistical assumptions, or institutional compliance.

The optional AI writing review uses the existing Tutor server configuration. It sends the selected passage (bounded to 2,400 characters) and section label; it does not send the entire project or research dataset. The AI provider must be configured with `OPENAI_API_KEY` and `OPENAI_MODEL`. AI feedback can be incomplete or wrong and must be reviewed by the researcher. It does not alter grades, mastery, XP, or course progress.

## Publication checklist

The checklist reports whether key project fields, structured references, attached analyses, discussion, limitations, conclusions, and the researcher source-check attestations are present. It measures completeness of saved materials, not academic quality or readiness for acceptance/submission.

## Validation

Stage Q automated tests cover reference normalization, DOI validation, legacy migration, de-duplication, citation formatting, BibTeX/RIS export, checklist logic, writing checks, Markdown/LaTeX/JSON export integration, HTML escaping, Crossref URL construction and metadata normalization, cached API search, DOI lookup, invalid input handling, and upstream failures.

`npm test`, `npm run validate:courses`, `npm run test:python-stage-d`, JavaScript syntax checks, HTTP smoke checks, LaTeX compilation, and extracted-ZIP re-tests are used for release validation. Browser-level navigation may remain unavailable in restricted environments; when blocked, it is reported rather than counted as passed.
