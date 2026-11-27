import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { publications, publicationTypes } from '../src/data/publications.ts';
import { certifications } from '../src/data/profile.ts';
import { projects } from '../src/data/projects.ts';
import { researchThemes } from '../src/data/research.ts';
import { authorName, isThiago, publicationUrl, toBibtex } from '../src/lib/citations.ts';
import {
  filterProjects, filterPublications, normalizeText, projectFilterUrl,
  publicationFilterUrl, readProjectFilters, readPublicationFilters,
} from '../src/lib/discovery.ts';

const all = { query: '', year: '', type: '', topics: [] };
const find = (id) => {
  const publication = publications.find((entry) => entry.id === id);
  assert.ok(publication, `Missing publication: ${id}`);
  return publication;
};

test('the full bibliography covers all reconciled works without same-name author records', () => {
  const expected = [
    'franca-2025-rag-labels', 'franca-2025-rag-classificacao', 'franca-2025-ranking-fusion',
    'salles-2021-bias-variance', 'cunha-2020-preprocessing', 'canuto-2019-synthetic-representations',
    'salles-2018-neighborhood-projection', 'viegas-2018-genetic-feature-selection', 'luiz-2018-feature-sentiment',
    'viegas-2018-topic-modeling', 'viegas-2018-semi-bayesian', 'mourao-2018-netclass',
    'campos-2017-stacking-forests', 'salles-2017-two-stage', 'salles-2016-temporal-effects',
    'sa-2016-generalized-broof', 'salles-2015-broof', 'lopes-2015-collector',
    'canuto-2014-meta-level', 'rocha-2013-temporal-contexts', 'canuto-2013-meta-atributos',
    'sandin-2012-genetic-feature-selection', 'procopio-2012-time-aware-ranking', 'almeida-2012-mediaeval',
    'viegas-2012-selecao-atributos', 'figueiredo-2011-word-cooccurrence', 'mota-2011-partial-discharge',
    'laender-2011-research-network', 'laender-2011-cienciabrasil', 'salles-2011-tackling-temporal',
    'palotti-2011-document-credibility', 'salles-2011-document-stability', 'viegas-2011-p53-filtering',
    'salles-2010-temporally-aware', 'salles-2010-temporally-robust', 'palotti-2010-example-credibility',
    'salles-2009-temporally-robust', 'zadrozny-2009-uncertainty', 'mourao-2009-linguistic-network',
  ];
  assert.equal(publications.length, 39);
  assert.deepEqual(publications.map((entry) => entry.id).sort(), expected.sort());
  assert.ok(publications.every((entry) => !/leukemia|citogen[eé]t|imunofenot|sarcoma/iu.test(entry.title)));
});

test('publications have unique identifiers, usable citation sources, valid themes, and Thiago as an author', () => {
  assert.equal(new Set(publications.map((entry) => entry.id)).size, publications.length);
  const dois = publications.flatMap((entry) => entry.doi ? [entry.doi.toLowerCase()] : []);
  assert.equal(new Set(dois).size, dois.length);
  assert.equal(publications.filter((entry) => entry.featured).length, 5);
  for (const entry of publications) {
    assert.match(entry.id, /^[a-z0-9-]+$/);
    if (entry.doi) assert.match(entry.doi, /^10\.\d{4,9}\/\S+$/);
    assert.equal(new URL(publicationUrl(entry)).protocol, 'https:');
    if (entry.pages) assert.match(entry.pages, /^\d+(?:-\d+)?$/);
    assert.ok(entry.authors.some(isThiago));
    assert.ok(entry.type in publicationTypes);
    assert.ok(entry.themes.every((id) => researchThemes.some((theme) => theme.id === id)));
    assert.ok(!entry.onlineYear || entry.onlineYear <= entry.year);
  }
});

test('certifications preserve screenshot dates without inventing expiry dates for older credentials', () => {
  assert.equal(certifications.length, 6);
  const microsoft = certifications.filter((entry) => entry.issuer === 'Microsoft');
  assert.deepEqual(microsoft, [
    { title: 'Microsoft Certified: Azure AI Apps and Agents Developer Associate', issuer: 'Microsoft', earnedOn: '2026-06-30', expiresOn: '2027-06-30' },
    { title: 'Microsoft Certified: Machine Learning Operations Engineer Associate', issuer: 'Microsoft', earnedOn: '2026-07-08', expiresOn: '2027-07-08' },
    { title: 'Microsoft Certified: Azure AI Fundamentals', issuer: 'Microsoft', earnedOn: '2026-06-30' },
  ]);
  assert.ok(certifications.filter((entry) => entry.issuer !== 'Microsoft').every((entry) => !entry.earnedOn && !entry.expiresOn));
});

test('homepage selection includes the three top first-author papers, JASIST, and recent SIGIR work', () => {
  const selected = publications.filter((entry) => entry.featured).map((entry) => entry.id);
  for (const id of [
    'salles-2018-neighborhood-projection', 'salles-2010-temporally-aware',
    'salles-2015-broof', 'salles-2016-temporal-effects', 'franca-2025-rag-labels',
  ]) assert.ok(selected.includes(id));
  assert.equal(find('salles-2016-temporal-effects').year, 2016);
  assert.equal(find('salles-2021-bias-variance').summary, undefined);
  assert.ok(isThiago(find('franca-2025-rag-labels').authors[2]));
});

test('BibTeX preserves title case, author order, suffixes, issue years, and page ranges', () => {
  const paper = find('salles-2016-temporal-effects');
  const bibtex = toBibtex(paper);
  assert.ok(bibtex.startsWith(`@article{${paper.id},\n`));
  assert.ok(bibtex.includes(`title = {{${paper.title}}}`));
  assert.ok(bibtex.includes('Salles, Thiago and Rocha, Leonardo'));
  assert.ok(bibtex.includes('Meira, Jr., Wagner'));
  assert.ok(bibtex.includes('year = {2016}'));
  assert.ok(bibtex.includes('pages = {1639--1667}'));
  assert.ok(bibtex.includes('number = {7}'));
  assert.ok(bibtex.includes(`doi = {${paper.doi}}`));
  const conference = toBibtex(find('salles-2015-broof'));
  assert.ok(conference.startsWith('@inproceedings{'));
  assert.ok(conference.includes('booktitle = {Proceedings'));
  assert.ok(!conference.includes('journal ='));
  assert.equal(authorName({ given: 'Wagner', family: 'Meira', suffix: 'Jr.' }), 'Wagner Meira Jr.');
});

test('BibTeX supports non-DOI records, preprints, workshops, article numbers, and TeX-sensitive text', () => {
  const preprint = toBibtex(find('franca-2025-ranking-fusion'));
  assert.match(preprint, /^@misc\{/);
  assert.ok(preprint.includes('howpublished = {arXiv:2507.03761}'));
  assert.ok(preprint.includes('url = {https://arxiv.org/abs/2507.03761}'));
  assert.ok(!preprint.includes('doi =') && !preprint.includes('pages ='));
  const workshop = toBibtex(find('almeida-2012-mediaeval'));
  assert.match(workshop, /^@inproceedings\{/);
  assert.ok(workshop.includes('booktitle = {Working Notes Proceedings'));
  assert.ok(workshop.includes('https://ceur-ws.org/Vol-927/mediaeval2012_submission_13.pdf'));
  const article = toBibtex(find('cunha-2020-preprocessing'));
  assert.ok(article.includes('journal = {Information Processing \\& Management}'));
  assert.ok(article.includes('pages = {102263}'));
  const other = toBibtex(find('mourao-2009-linguistic-network'));
  assert.match(other, /^@misc\{/);
  assert.ok(!other.includes('booktitle ='));
  assert.ok(isThiago({ given: 'Thiago Cunha de Moura', family: 'Salles' }));
  assert.throws(() => publicationUrl({ ...find('salles-2015-broof'), doi: undefined, url: undefined }), /no DOI or source URL/);
  for (const paper of publications) assert.ok(!toBibtex(paper).includes('undefined'));
});

test('search is accent/case insensitive and all terms must match', () => {
  assert.equal(normalizeText('GONÇALVES França'), 'goncalves franca');
  assert.equal(filterPublications(publications, { ...all, query: 'FRANCA goncalves SIGIR' }).length, 1);
  assert.equal(filterPublications(publications, { ...all, query: 'BROOF nonexistent' }).length, 0);
  assert.equal(filterPublications(publications, { ...all, query: '  \t ' }).length, 39);
  assert.equal(filterPublications(publications, { ...all, query: 'temporal robustness' }).length, 8);
});

test('topics combine with OR and other publication facets combine with AND', () => {
  const topics = ['temporal-robustness', 'ensemble-learning'];
  assert.equal(filterPublications(publications, { ...all, topics }).length, 13);
  assert.equal(filterPublications(publications, { ...all, topics, type: 'journal' }).length, 7);
  assert.equal(filterPublications(publications, { ...all, topics, year: '2015', type: 'conference' })[0]?.id, 'salles-2015-broof');
  assert.equal(filterPublications(publications, { ...all, year: '2015', type: 'journal' }).length, 0);
  assert.deepEqual(filterPublications(publications, all).map((entry) => entry.year), publications.map((entry) => entry.year).sort((a, b) => b - a));
  assert.equal(filterPublications(publications, { ...all, type: 'preprint' })[0]?.id, 'franca-2025-ranking-fusion');
  assert.equal(filterPublications(publications, { ...all, type: 'workshop' }).length, 2);
  assert.equal(filterPublications(publications, { ...all, type: 'other' }).length, 2);
  for (const type of Object.keys(publicationTypes)) {
    assert.deepEqual(readPublicationFilters(new URLSearchParams({ type })), { filters: { ...all, type }, invalid: false });
  }
});

test('publication URL filters reject invalid or duplicated scalar values and bound search length', () => {
  const result = readPublicationFilters(new URLSearchParams(
    `year=1900&type=journal&type=conference&topic=ensemble-learning&topic=unknown&q=${'x'.repeat(220)}`,
  ));
  assert.equal(result.invalid, true);
  assert.equal(result.filters.query.length, 200);
  assert.equal(result.filters.year, '');
  assert.equal(result.filters.type, 'journal');
  assert.deepEqual(result.filters.topics, ['ensemble-learning']);
  assert.equal(readPublicationFilters(new URLSearchParams('q=one&q=two')).invalid, true);
  assert.equal(readPublicationFilters(new URLSearchParams()).invalid, false);
});

test('publication URL round trips preserve unrelated parameters and fragments and clear known filters', () => {
  const current = new URL('https://tsalles.github.io/publications/?ref=cv&clawpilotTheme=dark#papers');
  const filters = { ...all, query: 'forest Gonçalves', year: '2018', type: 'journal', topics: ['ensemble-learning'] };
  const url = publicationFilterUrl(current, filters);
  assert.equal(url.searchParams.get('ref'), 'cv');
  assert.equal(url.searchParams.get('clawpilotTheme'), 'dark');
  assert.equal(url.hash, '#papers');
  assert.deepEqual(readPublicationFilters(url.searchParams), { filters, invalid: false });
  assert.equal(current.searchParams.has('q'), false);
  const cleared = publicationFilterUrl(url, all);
  assert.equal(cleared.searchParams.has('topic'), false);
  assert.equal(cleared.searchParams.has('q'), false);
  assert.equal(cleared.searchParams.get('ref'), 'cv');
});

test('projects have unique routes, explicit role/outcome boundaries, and source URLs', () => {
  assert.equal(projects.length, 7);
  assert.equal(new Set(projects.map((entry) => entry.slug)).size, projects.length);
  assert.equal(projects.filter((entry) => entry.featured).length, 4);
  for (const project of projects) {
    assert.match(project.slug, /^[a-z0-9-]+$/);
    assert.ok(project.role && project.outcome && project.contributions.length);
    for (const link of project.links) assert.equal(new URL(link.url).protocol, 'https:');
  }
  assert.equal(projects.filter((entry) => entry.status === 'active')[0]?.slug, 'kognition');
});

test('project area/status filters combine, reject invalid URLs, and preserve unrelated parameters', () => {
  assert.equal(filterProjects(projects, { area: '', status: '' }).length, 7);
  assert.equal(filterProjects(projects, { area: 'enterprise-ai', status: 'past' }).length, 3);
  assert.equal(filterProjects(projects, { area: 'enterprise-ai', status: 'active' }).length, 0);
  const invalid = readProjectFilters(new URLSearchParams('area=wrong&status=past&status=active'));
  assert.equal(invalid.invalid, true);
  assert.deepEqual(invalid.filters, { area: '', status: 'past' });
  const filters = { area: 'research-systems', status: 'past' };
  const url = projectFilterUrl(new URL('https://tsalles.github.io/projects/?ref=home#work'), filters);
  assert.deepEqual(readProjectFilters(url.searchParams), { filters, invalid: false });
  assert.equal(url.searchParams.get('ref'), 'home');
  assert.equal(url.hash, '#work');
  assert.equal(projectFilterUrl(url, { area: '', status: '' }).search, '?ref=home');
});

test('private source material is excluded from Git and public source has no raw contact links', async () => {
  const ignore = await readFile(new URL('../.gitignore', import.meta.url), 'utf8');
  assert.match(ignore, /^resources\/$/m);
  assert.match(ignore, /^links\.txt$/m);
  for (const folder of ['../src', '../public']) {
    const root = new URL(`${folder}/`, import.meta.url);
    for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      assert.doesNotMatch(file.name, /\.pdf$/i);
      if (/\.(astro|ts|css|svg)$/.test(file.name)) {
        const content = await readFile(join(file.parentPath, file.name), 'utf8');
        assert.doesNotMatch(content, /cv_thiago_salles|mailto:|tel:/i);
      }
    }
  }
});
