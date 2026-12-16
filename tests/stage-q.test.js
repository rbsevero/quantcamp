import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUBLICATION_LIMITS, CITATION_STYLES, DOCUMENT_TEMPLATES,
  normalizeReference, migrateProjectPublicationFields, addReferenceToProject,
  removeReferenceFromProject, updateCitationStyle, updateDocumentTemplate,
  formatInTextCitation, formatBibliographyEntry, buildBibliography, buildBibTeX,
  buildRIS, analyzeAcademicDraft, buildPublicationChecklist
} from '../src/core/publication-center.js';
import {
  createResearchProjectRecord, validateResearchProject, buildThesisMarkdown,
  buildThesisLatex, buildResearchProjectManifest
} from '../src/core/research-projects.js';
import { buildCrossrefSearchUrl, normalizeCrossrefWork, createServer } from '../server.mjs';

class MemoryStorage { constructor(seed = {}) { this.values = new Map(Object.entries(seed)); } getItem(key) { return this.values.get(key) ?? null; } setItem(key, value) { this.values.set(key, String(value)); } removeItem(key) { this.values.delete(key); } }

function dataset() {
  return { id: 'stage-q-dataset', name: 'Publication sample', columns: ['x'], rows: [['1'], ['2'], ['3']] };
}
function project() {
  return createResearchProjectRecord({ title: 'Volatility and Returns', researchQuestion: 'How does volatility relate to returns?' }, dataset());
}
function refInput(extra = {}) {
  return { title: 'Volatility forecasting in financial markets', authors: [{ given: 'Jane A.', family: 'Smith', name: 'Jane A. Smith' }, { given: 'John', family: 'Doe', name: 'John Doe' }], year: 2024, journal: 'Journal of Financial Studies', volume: '12', issue: '3', pages: '10–25', doi: 'https://doi.org/10.1234/example.2024', source: 'Crossref', retrievedAt: '2026-12-16T00:00:00.000Z', ...extra };
}

// Keep network tests deterministic: Crossref requests are mocked at the fetch boundary.
test('Stage Q normalizes DOI URLs, validates metadata, and bounds author lists', () => {
  const normalized = normalizeReference(refInput());
  assert.equal(normalized.doi, '10.1234/example.2024');
  assert.equal(normalized.url, 'https://doi.org/10.1234/example.2024');
  assert.equal(normalized.authors.length, 2);
  assert.equal(normalized.source, 'Crossref');
  assert.equal(normalized.sourceChecked, false);
  assert.throws(() => normalizeReference({ title: '' }), /title is required/);
  assert.throws(() => normalizeReference({ title: 'Bad DOI', doi: 'not-a-doi' }), /DOI in the form/);
  assert.throws(() => normalizeReference({ title: 'Bad URL', url: 'javascript:alert(1)' }), /HTTP or HTTPS/);
});

test('Stage Q legacy project migration initializes citation preferences without losing prior fields', () => {
  const old = project();
  delete old.references; delete old.citationStyle; delete old.documentTemplate;
  old.background = 'An existing research background.';
  const migrated = migrateProjectPublicationFields(old);
  assert.equal(migrated.references.length, 0);
  assert.equal(migrated.citationStyle, 'APA7');
  assert.equal(migrated.documentTemplate, 'APA7_STUDENT');
  assert.equal(migrated.background, old.background);
  assert.equal(validateResearchProject(migrated), true);
});

test('Stage Q adds and removes references with DOI-based duplicate detection and a fixed limit', () => {
  let current = project();
  current = addReferenceToProject(current, refInput());
  assert.equal(current.references.length, 1);
  assert.throws(() => addReferenceToProject(current, refInput({ title: 'Slightly different title' })), /already in the project/);
  const removed = removeReferenceFromProject(current, current.references[0].id);
  assert.equal(removed.references.length, 0);
  assert.throws(() => removeReferenceFromProject(current, 'missing'), /not found/);
  current = project();
  for (let i = 0; i < PUBLICATION_LIMITS.maxReferencesPerProject; i++) current = addReferenceToProject(current, refInput({ title: `Study ${i}`, doi: `10.9999/study.${i}` }));
  assert.equal(current.references.length, 50);
  assert.throws(() => addReferenceToProject(current, refInput({ doi: '10.9999/last' })), /up to 50/);
  assert.equal(validateResearchProject(current), true);
});

test('Stage Q formats APA, Harvard, and IEEE in-text citations and bibliography records', () => {
  const reference = normalizeReference(refInput());
  assert.equal(formatInTextCitation(reference, 0, 'APA7'), '(Smith & Doe, 2024)');
  assert.equal(formatInTextCitation(reference, 0, 'Harvard'), '(Smith and Doe, 2024)');
  assert.equal(formatInTextCitation(reference, 2, 'IEEE'), '[3]');
  assert.match(formatBibliographyEntry(reference, 'APA7'), /Smith, J\. A\., & Doe, J\./);
  assert.match(formatBibliographyEntry(reference, 'Harvard'), /\(2024\).*Available at/);
  assert.match(formatBibliographyEntry(reference, 'IEEE', 0), /^\[1\]/);
  assert.throws(() => formatInTextCitation(reference, 0, 'MLA'), /unsupported|reference/i);
});

test('Stage Q citation style and document templates reject unsupported choices', () => {
  const current = project();
  assert.equal(updateCitationStyle(current, 'IEEE').citationStyle, 'IEEE');
  assert.equal(updateDocumentTemplate(current, 'HARVARD_DISSERTATION').documentTemplate, 'HARVARD_DISSERTATION');
  assert.deepEqual(CITATION_STYLES, ['APA7', 'Harvard', 'IEEE']);
  assert.ok(DOCUMENT_TEMPLATES.includes('IEEE_CONFERENCE'));
  assert.throws(() => updateCitationStyle(current, 'MLA'), /APA 7th, Harvard, or IEEE/);
  assert.throws(() => updateDocumentTemplate(current, 'UNIVERSITY_X'), /supported document template/);
});

test('Stage Q exports BibTeX and RIS with authors, DOI, year, and publication metadata', () => {
  const current = addReferenceToProject(project(), refInput());
  const bib = buildBibTeX(current);
  const ris = buildRIS(current);
  assert.match(bib, /@article\{/);
  assert.match(bib, /author = \{Smith, Jane A\. and Doe, John\}/);
  assert.match(bib, /doi = \{10\.1234\/example\.2024\}/);
  assert.match(ris, /TY  - JOUR/);
  assert.match(ris, /TI  - Volatility forecasting/);
  assert.match(ris, /DO  - 10\.1234\/example\.2024/);
  assert.match(ris, /ER  -/);
});

test('Stage Q manuscript checklist uses saved project content and explicit source-check flags', () => {
  const current = addReferenceToProject(project(), refInput());
  const initial = buildPublicationChecklist(current);
  assert.equal(initial.total, 12);
  assert.equal(initial.checks.find(item => item.id === 'source-check').complete, false);
  current.references[0].sourceChecked = true;
  current.abstract = 'A brief abstract.';
  current.objectives = 'Estimate an association.';
  current.literatureSynthesis = 'Prior studies report volatility persistence.';
  current.researchDesign = 'Quantitative observational design.';
  current.analysisPlan = 'OLS and time-series diagnostics.';
  current.analyses = [{ id: 'analysis', method: 'OLS', result: { method: 'OLS' } }];
  current.resultsDiscussion = 'The observed estimates are described.';
  current.limitations = 'The sample is limited.';
  current.conclusion = 'The findings address the question.';
  current.recommendations = 'Future work should expand the sample.';
  const complete = buildPublicationChecklist(current);
  assert.equal(complete.checks.find(item => item.id === 'source-check').complete, true);
  assert.ok(complete.percent > initial.percent);
});

test('Stage Q writing review flags vague, causal, absolute, and placeholder language without claiming proof', () => {
  const report = analyzeAcademicDraft('We believe the model proves that volatility causes returns to change. This is very important and always true. [citation needed] Previous research supports the claim.', { section: 'Discussion', referenceCount: 0 });
  const ids = report.findings.map(item => item.id);
  assert.ok(ids.includes('vague-language'));
  assert.ok(ids.includes('causal-language'));
  assert.ok(ids.includes('absolute-claim'));
  assert.ok(ids.includes('citation-placeholder'));
  assert.ok(ids.includes('source-needed'));
  assert.match(report.disclaimer, /do not verify facts/);
});

test('Stage Q deterministic manuscript checks handle empty passages and long sentences', () => {
  const empty = analyzeAcademicDraft('', { section: 'Abstract' });
  assert.equal(empty.wordCount, 0);
  assert.ok(empty.findings.some(item => item.id === 'short-draft'));
  const long = `${'Quantitative research '.repeat(45)}. Another sentence with a transition, therefore this is a test.`;
  assert.ok(analyzeAcademicDraft(long).findings.some(item => item.id === 'long-sentence'));
});

test('Stage Q Markdown, LaTeX, and reproducibility manifest include structured references and selected styles', () => {
  const current = addReferenceToProject(project(), refInput());
  current.citationStyle = 'IEEE';
  current.documentTemplate = 'IEEE_CONFERENCE';
  current.literatureSynthesis = 'The existing literature provides context [1].';
  const markdown = buildThesisMarkdown(current);
  const latex = buildThesisLatex(current);
  const manifest = buildResearchProjectManifest(current);
  assert.match(markdown, /Citation style:\*\* IEEE/);
  assert.match(markdown, /Structured bibliography/);
  assert.match(markdown, /Smith.*Volatility forecasting/);
  assert.match(latex, /10pt,twocolumn/);
  assert.match(latex, /Structured Bibliography \(IEEE\)/);
  assert.match(latex, /doi: 10\.1234\/example\.2024/);
  assert.equal(manifest.citationStyle, 'IEEE');
  assert.equal(manifest.documentTemplate, 'IEEE_CONFERENCE');
  assert.equal(manifest.bibliography.length, 1);
});

test('Stage Q Publication Center pages render manager, search, writing review, and thesis citation controls', async () => {
  const legacyProject = project();
  delete legacyProject.references; delete legacyProject.citationStyle; delete legacyProject.documentTemplate;
  globalThis.localStorage = new MemoryStorage({ 'quantcamp.phase1.v1': JSON.stringify({
    completedLessons: ['probability:introduction'], gamification: { totalXP: 777, achievements: ['first-lesson'] }, researchProjects: [legacyProject]
  }) });
  const { thesisStudioPage } = await import('../src/pages/thesis-studio.js');
  const { publicationCenterPage, publicationSearchResultsMarkup, publicationWritingReviewMarkup } = await import('../src/pages/publication-center.js');
  const { store } = await import('../src/core/store.js');
  const migrated = store.get();
  assert.equal(migrated.gamification.totalXP, 777);
  assert.deepEqual(migrated.completedLessons, ['probability:introduction']);
  assert.deepEqual(migrated.researchProjects[0].references, []);
  assert.equal(migrated.researchProjects[0].citationStyle, 'APA7');
  assert.equal(store.addResearchProjectReference(legacyProject.id, refInput()).success, true);
  assert.equal(store.setResearchProjectCitationStyle(legacyProject.id, 'Harvard').success, true);
  assert.equal(store.setResearchProjectDocumentTemplate(legacyProject.id, 'HARVARD_DISSERTATION').success, true);
  const checkedReferenceId = store.get().researchProjects[0].references[0].id;
  assert.equal(store.markResearchReferenceChecked(legacyProject.id, checkedReferenceId, true).success, true);
  assert.equal(store.get().researchProjects[0].references[0].sourceChecked, true);
  assert.equal(store.get().gamification.totalXP, 777);
  assert.deepEqual(store.get().completedLessons, ['probability:introduction']);
  const current = addReferenceToProject(project(), refInput());
  const state = { researchProjects: [current], researchStudioHistory: [] };
  const overview = publicationCenterPage(state);
  const manager = publicationCenterPage(state, current.id);
  const thesis = thesisStudioPage(state, current.id);
  assert.match(overview, /Select a project/);
  assert.match(overview, /Publication checklist/);
  assert.match(manager, /Search Crossref/);
  assert.match(manager, /Add a reference manually/);
  assert.match(manager, /Review with AI Tutor/);
  assert.match(manager, /Export BibTeX/);
  assert.match(thesis, /Insert an in-text citation/);
  assert.match(thesis, /Manage references/);
});

test('Stage Q Crossref search UI escapes metadata and uses project-bound add actions', async () => {
  globalThis.localStorage = new MemoryStorage();
  const { publicationSearchResultsMarkup, publicationWritingReviewMarkup } = await import('../src/pages/publication-center.js');
  const markup = publicationSearchResultsMarkup([{ title: '<script>alert(1)</script>', authors: [{ name: 'A. Author' }], year: 2023, doi: '10.1234/a' }], 'project-1');
  assert.doesNotMatch(markup, /<script>/);
  assert.match(markup, /&lt;script&gt;/);
  assert.match(markup, /data-project-id="project-1"/);
  assert.match(publicationWritingReviewMarkup(analyzeAcademicDraft('short')), /checks/);
});

test('Crossref URL builder uses the supported bibliographic field query and clamps result count', () => {
  const url = new URL(buildCrossrefSearchUrl('GARCH volatility model', 100, 'researcher@example.com'));
  assert.equal(url.hostname, 'api.crossref.org');
  assert.equal(url.pathname, '/works');
  assert.equal(url.searchParams.get('query.bibliographic'), 'GARCH volatility model');
  assert.equal(url.searchParams.get('rows'), '10');
  assert.equal(url.searchParams.get('mailto'), 'researcher@example.com');
  assert.equal(url.searchParams.has('query.title'), false);
});

test('Crossref work normalizer maps deposited metadata into a bounded reference record', () => {
  const work = normalizeCrossrefWork({
    DOI: '10.5678/abc.2022', title: ['A test of volatility persistence'], author: [{ given: 'Mina', family: 'Researcher' }],
    'published-print': { 'date-parts': [[2022, 4, 1]] }, 'container-title': ['Finance Quarterly'], publisher: 'Example Press', volume: '9', issue: '2', page: '40-61', type: 'journal-article', 'is-referenced-by-count': 14
  }, '2026-12-16T00:00:00.000Z');
  assert.equal(work.year, 2022);
  assert.equal(work.authors[0].name, 'Mina Researcher');
  assert.equal(work.journal, 'Finance Quarterly');
  assert.equal(work.source, 'Crossref');
  assert.equal(work.citationCount, 14);
  assert.equal(normalizeCrossrefWork({ DOI: '10.1/no-title' }), null);
});

test('Crossref API route normalizes search results, caches requests, and rejects invalid queries', async () => {
  let calls = 0;
  const mockFetch = async target => {
    calls++;
    const requested = new URL(target);
    assert.equal(requested.searchParams.has('query.bibliographic'), true);
    return { ok: true, status: 200, json: async () => ({ message: {
      'total-results': 1,
      items: [{ DOI: '10.1234/mock', title: ['Mock academic work'], author: [{ given: 'Ada', family: 'Example' }], issued: { 'date-parts': [[2021]] }, type: 'journal-article' }]
    } }) };
  };
  const server = createServer({ fetchImpl: mockFetch });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const invalid = await fetch(`${base}/api/literature/search?q=ab`);
    assert.equal(invalid.status, 400);
    const first = await fetch(`${base}/api/literature/search?q=volatility%20forecasting`);
    const firstBody = await first.json();
    assert.equal(first.status, 200);
    assert.equal(firstBody.items[0].year, 2021);
    assert.equal(firstBody.items[0].source, 'Crossref');
    const second = await fetch(`${base}/api/literature/search?q=volatility%20forecasting`);
    const secondBody = await second.json();
    assert.equal(second.status, 200);
    assert.equal(secondBody.cached, true);
    assert.equal(calls, 1);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('Crossref DOI route validates DOI input and returns a normalized single record', async () => {
  let calledUrl = '';
  const server = createServer({ fetchImpl: async target => {
    calledUrl = target;
    return { ok: true, status: 200, json: async () => ({ message: { DOI: '10.1111/doi.test', title: ['DOI lookup result'], type: 'book', issued: { 'date-parts': [[2020]] } } }) };
  } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const invalid = await fetch(`${base}/api/literature/doi?doi=bad-doi`);
    assert.equal(invalid.status, 400);
    const response = await fetch(`${base}/api/literature/doi?doi=10.1111%2Fdoi.test`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.match(calledUrl, /api\.crossref\.org\/works\//);
    assert.equal(body.items[0].title, 'DOI lookup result');
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('Crossref API failures are reported without fabricating or caching successful results', async () => {
  const server = createServer({ fetchImpl: async () => ({ ok: false, status: 503, json: async () => ({}) }) });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const response = await fetch(`${base}/api/literature/search?q=academic%20finance`);
    const body = await response.json();
    assert.equal(response.status, 502);
    assert.match(body.error, /Crossref returned HTTP 503/);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
