// Stage Q: literature metadata, citation formatting, and deterministic manuscript checks.
// Crossref records are metadata suggestions, not endorsements or proof of peer review.

export const PUBLICATION_LIMITS = Object.freeze({ maxReferencesPerProject: 50, maxAuthorsPerReference: 30, maxSearchQueryLength: 300 });
export const CITATION_STYLES = Object.freeze(['APA7', 'Harvard', 'IEEE']);
export const DOCUMENT_TEMPLATES = Object.freeze(['APA7_STUDENT', 'HARVARD_DISSERTATION', 'IEEE_CONFERENCE']);

const FIELD_LIMITS = Object.freeze({
  title: 500, doi: 200, url: 600, journal: 250, publisher: 250, volume: 40,
  issue: 40, pages: 80, type: 80, notes: 1200
});
const clean = (value, limit = 500) => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, limit);
const stableId = () => `ref-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
const normaliseDoi = value => clean(value, 200).replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').trim();
const yearValue = value => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1000 && n <= 9999 ? n : null;
};

function authorObject(author) {
  if (typeof author === 'string') {
    const name = clean(author, 180);
    if (!name) return null;
    if (name.includes(',')) {
      const [family, ...given] = name.split(',');
      return { family: clean(family, 90), given: clean(given.join(',').trim(), 90), name };
    }
    const parts = name.split(/\s+/);
    return { family: parts.length > 1 ? parts.pop() : name, given: parts.join(' '), name };
  }
  if (!author || typeof author !== 'object') return null;
  const family = clean(author.family || '', 90);
  const given = clean(author.given || '', 90);
  const name = clean(author.name || [given, family].filter(Boolean).join(' '), 180);
  return name || family || given ? { family: family || name, given, name } : null;
}

export function normalizeReference(input = {}, source = 'manual') {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Choose a valid reference record.');
  const title = clean(input.title, FIELD_LIMITS.title);
  if (!title) throw new Error('A reference title is required.');
  const authors = (Array.isArray(input.authors) ? input.authors : String(input.authors || '').split(/[;\n]+/))
    .map(authorObject).filter(Boolean).slice(0, PUBLICATION_LIMITS.maxAuthorsPerReference);
  const doi = normaliseDoi(input.doi);
  if (doi && !/^10\.\d{4,9}\/[\S]+$/i.test(doi)) throw new Error('Enter a DOI in the form 10.xxxx/xxxxx, without a surrounding URL.');
  let url = clean(input.url, FIELD_LIMITS.url);
  if (doi) url = `https://doi.org/${doi}`;
  else if (url) {
    try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error(); url = parsed.toString(); }
    catch { throw new Error('Reference URL must be a valid HTTP or HTTPS address.'); }
  }
  const styleSource = source === 'crossref' || input.source === 'Crossref' ? 'Crossref' : 'Manually entered';
  const reference = {
    id: clean(input.id, 100) || stableId(),
    title,
    authors,
    year: yearValue(input.year),
    journal: clean(input.journal, FIELD_LIMITS.journal),
    publisher: clean(input.publisher, FIELD_LIMITS.publisher),
    volume: clean(input.volume, FIELD_LIMITS.volume),
    issue: clean(input.issue, FIELD_LIMITS.issue),
    pages: clean(input.pages, FIELD_LIMITS.pages),
    doi,
    url,
    type: clean(input.type || 'other', FIELD_LIMITS.type),
    source: styleSource,
    sourceChecked: input.sourceChecked === true,
    checkedAt: input.sourceChecked === true ? clean(input.checkedAt || new Date().toISOString(), 40) : null,
    retrievedAt: styleSource === 'Crossref' ? clean(input.retrievedAt || new Date().toISOString(), 40) : null,
    addedAt: clean(input.addedAt || new Date().toISOString(), 40),
    notes: clean(input.notes, FIELD_LIMITS.notes)
  };
  return reference;
}

export function migrateProjectPublicationFields(project) {
  const citationStyle = CITATION_STYLES.includes(project?.citationStyle) ? project.citationStyle : 'APA7';
  const references = Array.isArray(project?.references)
    ? project.references.slice(0, PUBLICATION_LIMITS.maxReferencesPerProject).map(item => {
      try { return normalizeReference(item, item?.source === 'Crossref' ? 'crossref' : 'manual'); }
      catch { return null; }
    }).filter(Boolean)
    : [];
  const documentTemplate = DOCUMENT_TEMPLATES.includes(project?.documentTemplate) ? project.documentTemplate : 'APA7_STUDENT';
  return { ...project, citationStyle, documentTemplate, references };
}

function referenceIdentity(reference) {
  const doi = normaliseDoi(reference.doi).toLowerCase();
  if (doi) return `doi:${doi}`;
  return `title:${clean(reference.title, 500).toLowerCase()}|${reference.year || ''}|${authorFamily(reference.authors?.[0]).toLowerCase()}`;
}

function authorFamily(author) {
  if (!author) return 'Unknown author';
  const parsed = authorObject(author);
  return parsed?.family || parsed?.name || 'Unknown author';
}

export function addReferenceToProject(project, input) {
  if (!project || typeof project !== 'object') throw new Error('Research project not found.');
  const reference = normalizeReference(input, input?.source === 'Crossref' ? 'crossref' : 'manual');
  const existing = Array.isArray(project.references) ? project.references : [];
  if (existing.some(item => referenceIdentity(item) === referenceIdentity(reference))) throw new Error('This reference is already in the project bibliography.');
  if (existing.length >= PUBLICATION_LIMITS.maxReferencesPerProject) throw new Error(`A project can contain up to ${PUBLICATION_LIMITS.maxReferencesPerProject} references.`);
  return { ...project, references: [...existing, reference], updatedAt: new Date().toISOString() };
}

export function removeReferenceFromProject(project, referenceId) {
  if (!project || !Array.isArray(project.references)) throw new Error('Research project not found.');
  const references = project.references.filter(item => item.id !== referenceId);
  if (references.length === project.references.length) throw new Error('Reference not found.');
  return { ...project, references, updatedAt: new Date().toISOString() };
}

export function updateDocumentTemplate(project, template) {
  if (!DOCUMENT_TEMPLATES.includes(template)) throw new Error('Choose a supported document template.');
  return { ...project, documentTemplate: template, updatedAt: new Date().toISOString() };
}

export function updateCitationStyle(project, style) {
  if (!CITATION_STYLES.includes(style)) throw new Error('Choose APA 7th, Harvard, or IEEE citation style.');
  return { ...project, citationStyle: style, updatedAt: new Date().toISOString() };
}

function initials(given = '') {
  return clean(given, 90).split(/[\s.-]+/).filter(Boolean).map(part => `${part[0].toUpperCase()}.`).join(' ');
}
function bibliographyAuthor(author, style) {
  const parsed = authorObject(author);
  if (!parsed) return 'Unknown author';
  const family = parsed.family || parsed.name || 'Unknown author';
  const init = initials(parsed.given);
  if (style === 'IEEE') return [parsed.given, family].filter(Boolean).join(' ');
  return init ? `${family}, ${init}` : family;
}
function inTextAuthor(author) { return authorFamily(author); }

export function formatInTextCitation(reference, index = 0, style = 'APA7') {
  if (!CITATION_STYLES.includes(style)) throw new Error('Unsupported citation style.');
  if (!reference) throw new Error('Choose a reference before formatting a citation.');
  const authors = Array.isArray(reference.authors) ? reference.authors : [];
  if (style === 'IEEE') return `[${Math.max(1, Number(index) + 1)}]`;
  const people = authors.map(author => authorObject(author)).filter(Boolean);
  let authorText = people.length === 0 ? 'Unknown author'
    : people.length === 1 ? inTextAuthor(people[0])
      : people.length === 2 ? `${inTextAuthor(people[0])} ${style === 'APA7' ? '&' : 'and'} ${inTextAuthor(people[1])}`
        : `${inTextAuthor(people[0])} et al.`;
  return `(${authorText}, ${reference.year || 'n.d.'})`;
}

export function formatBibliographyEntry(reference, style = 'APA7', index = 0) {
  if (!CITATION_STYLES.includes(style)) throw new Error('Unsupported citation style.');
  const people = (reference.authors || []).map(author => bibliographyAuthor(author, style)).filter(Boolean);
  let authors = 'Unknown author';
  if (people.length) {
    if (style === 'IEEE') authors = people.join(', ');
    else if (style === 'APA7') authors = people.length === 1 ? people[0]
      : people.length === 2 ? `${people[0]}, & ${people[1]}`
        : people.length > 20 ? `${people.slice(0, 19).join(', ')}, … ${people.at(-1)}`
          : `${people.slice(0, -1).join(', ')}, & ${people.at(-1)}`;
    else authors = people.length === 1 ? people[0]
      : people.length === 2 ? `${people[0]} and ${people[1]}`
        : `${people.slice(0, -1).join('; ')}; and ${people.at(-1)}`;
  }
  const year = reference.year || 'n.d.';
  const title = reference.title || 'Untitled work';
  const venue = reference.journal || reference.publisher;
  const publication = venue ? `${venue}${reference.volume ? `, ${reference.volume}` : ''}${reference.issue ? `(${reference.issue})` : ''}${reference.pages ? `, ${reference.pages}` : ''}` : '';
  const link = reference.doi ? `https://doi.org/${reference.doi}` : (reference.url || '');
  if (style === 'IEEE') return `[${index + 1}] ${authors}, “${title},”${publication ? ` ${publication},` : ''} ${year}${link ? `, doi: ${reference.doi || link}.` : '.'}`;
  if (style === 'Harvard') return `${authors} (${year}) '${title}'.${publication ? ` ${publication}.` : ''}${link ? ` Available at: ${link}.` : ''}`;
  return `${authors} (${year}). ${title}.${publication ? ` ${publication}.` : ''}${link ? ` ${reference.doi ? `https://doi.org/${reference.doi}` : link}` : ''}`;
}

export function buildBibliography(project, style = project?.citationStyle || 'APA7') {
  if (!CITATION_STYLES.includes(style)) throw new Error('Unsupported citation style.');
  const references = Array.isArray(project?.references) ? [...project.references] : [];
  const ordered = style === 'IEEE' ? references : references.sort((a, b) =>
    `${authorFamily(a.authors?.[0])}|${a.year || ''}|${a.title}`.localeCompare(`${authorFamily(b.authors?.[0])}|${b.year || ''}|${b.title}`));
  return ordered.map((reference, index) => ({ id: reference.id, reference, index, citation: formatBibliographyEntry(reference, style, index) }));
}

export function buildBibTeX(project) {
  const items = Array.isArray(project?.references) ? project.references : [];
  const bibEscape = value => String(value).replace(/\\/g, '\\textbackslash{}').replace(/([{}#$%&_])/g, '\\$1');
  return items.map((reference, index) => {
    const doi = reference.doi || '';
    const keyAuthor = authorFamily(reference.authors?.[0]).replace(/[^a-z0-9]/gi, '') || 'unknown';
    const key = `${keyAuthor}${reference.year || 'nd'}${index + 1}`;
    const typeMap = { book: 'book', 'book-chapter': 'incollection', 'conference-paper': 'inproceedings', report: 'techreport', 'working-paper': 'techreport', webpage: 'misc' };
    const type = typeMap[reference.type] || 'article';
    const author = (reference.authors || []).map(item => {
      const parsed = authorObject(item); return parsed ? `${parsed.family}${parsed.given ? `, ${parsed.given}` : ''}` : '';
    }).filter(Boolean).join(' and ');
    const fields = { author, title: reference.title, year: reference.year, journal: reference.journal, publisher: reference.publisher, volume: reference.volume, number: reference.issue, pages: reference.pages, doi, url: reference.url };
    const body = Object.entries(fields).filter(([, value]) => value !== '' && value != null).map(([name, value]) => `  ${name} = {${bibEscape(value)}}`).join(',\n');
    return `@${type}{${key},\n${body}\n}`;
  }).join('\n\n');
}

export function buildRIS(project) {
  return (project?.references || []).map(reference => {
    const typeMap = { book: 'BOOK', 'book-chapter': 'CHAP', 'conference-paper': 'CPAPER', report: 'RPRT', 'working-paper': 'RPRT', webpage: 'ELEC' };
    const lines = [`TY  - ${typeMap[reference.type] || 'JOUR'}`, `TI  - ${reference.title}`];
    (reference.authors || []).forEach(author => lines.push(`AU  - ${author.name || [author.given, author.family].filter(Boolean).join(' ')}`));
    if (reference.year) lines.push(`PY  - ${reference.year}`);
    if (reference.journal) lines.push(`JO  - ${reference.journal}`);
    if (reference.publisher) lines.push(`PB  - ${reference.publisher}`);
    if (reference.volume) lines.push(`VL  - ${reference.volume}`);
    if (reference.issue) lines.push(`IS  - ${reference.issue}`);
    if (reference.pages) lines.push(`SP  - ${reference.pages}`);
    if (reference.doi) lines.push(`DO  - ${reference.doi}`);
    if (reference.url) lines.push(`UR  - ${reference.url}`);
    lines.push('ER  -', '');
    return lines.join('\n');
  }).join('\n');
}

export function analyzeAcademicDraft(text, { section = 'Chapter draft', referenceCount = 0 } = {}) {
  const draft = clean(text, 20_000);
  const words = draft.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) || [];
  const sentences = draft.split(/[.!?]+\s+/).map(item => item.trim()).filter(Boolean);
  const findings = [];
  const add = (id, level, message) => findings.push({ id, level, message });
  if (words.length < 40) add('short-draft', 'info', 'This passage is short. Add enough context for a reviewer to evaluate the argument and evidence.');
  if (/\b(very|really|quite|a lot|things|stuff|huge|massive)\b/i.test(draft)) add('vague-language', 'suggestion', 'Replace vague intensifiers or informal words with precise, measurable descriptions.');
  if (/\b(proves?|always|never|everyone|no one|without exception)\b/i.test(draft)) add('absolute-claim', 'caution', 'Check absolute wording. Statistical evidence usually supports claims with a defined population, sample, design, and uncertainty—not universal certainty.');
  if (/\b(causes?|caused|causing|leads? to|results? in|drives?|determines?)\b/i.test(draft)) add('causal-language', 'caution', 'Causal wording requires a design and identification strategy that support causal inference. For observational analysis, consider association or prediction language where appropriate.');
  if (/\b(I think|I believe|we believe|in my opinion|it is obvious)\b/i.test(draft)) add('unsupported-opinion', 'suggestion', 'Replace personal-opinion framing with a reasoned claim supported by evidence, or state the limitation explicitly.');
  if (/\[(?:citation needed|cite|ref)\]|\(author,?\s*year\)/i.test(draft)) add('citation-placeholder', 'caution', 'Replace citation placeholders with verified sources and ensure every cited work appears in the bibliography.');
  if (referenceCount === 0 && /\b(studies|researchers|literature|previous research|prior work)\b/i.test(draft)) add('source-needed', 'caution', 'The passage refers to prior research but the project has no saved references. Add and verify the relevant sources.');
  if (sentences.some(sentence => sentence.split(/\s+/).length > 40)) add('long-sentence', 'suggestion', 'At least one sentence is longer than 40 words. Consider splitting it while preserving the logical relationship.');
  if (!/\b(however|therefore|because|whereas|in contrast|consequently|although)\b/i.test(draft) && words.length >= 100) add('argument-flow', 'suggestion', 'Check that the passage clearly connects its claim, supporting evidence, and implication. Add transitions where the logical relationship is not explicit.');
  if (!findings.length) add('no-obvious-flags', 'info', 'No common wording flags were detected. This is not proof of factual accuracy, originality, correct citation, or methodological validity.');
  return { section: clean(section, 100), wordCount: words.length, sentenceCount: sentences.length, findings, disclaimer: 'Rule-based writing checks are prompts only. They do not verify facts, originality, citations, statistical validity, or institutional requirements.' };
}

export function buildPublicationChecklist(project) {
  const refs = Array.isArray(project?.references) ? project.references : [];
  const analyses = Array.isArray(project?.analyses) ? project.analyses : [];
  const checks = [
    ['title', 'Research title is recorded', Boolean(project?.title?.trim())],
    ['question', 'Research question is recorded', Boolean(project?.researchQuestion?.trim())],
    ['abstract', 'Abstract is drafted', Boolean(project?.abstract?.trim())],
    ['objectives', 'Research objectives are recorded', Boolean(project?.objectives?.trim())],
    ['literature', 'Literature synthesis is drafted', Boolean(project?.literatureSynthesis?.trim())],
    ['references', 'At least one structured reference is saved', refs.length > 0],
    ['method', 'Research design and analysis plan are recorded', Boolean(project?.researchDesign?.trim() && project?.analysisPlan?.trim())],
    ['results', 'At least one analysis result is attached', analyses.length > 0],
    ['discussion', 'Results discussion is drafted', Boolean(project?.resultsDiscussion?.trim())],
    ['limitations', 'Study limitations are documented', Boolean(project?.limitations?.trim())],
    ['conclusion', 'Conclusion and recommendations are drafted', Boolean(project?.conclusion?.trim() && project?.recommendations?.trim())],
    ['source-check', 'Bibliographic details have been independently checked', refs.length > 0 && refs.every(item => item.sourceChecked === true)]
  ].map(([id, label, complete]) => ({ id, label, complete }));
  return { checks, complete: checks.filter(item => item.complete).length, total: checks.length, percent: Math.round(checks.filter(item => item.complete).length / checks.length * 100) };
}
