import { publications, publicationTypes } from '../data/publications';
import { researchThemes } from '../data/research';
import { filterPublications, publicationFilterUrl, readPublicationFilters, type PublicationFilters } from '../lib/discovery';

const form = document.querySelector<HTMLFormElement>('[data-publication-controls]');
const count = document.querySelector<HTMLElement>('[data-result-count]');
const empty = document.querySelector<HTMLElement>('[data-empty-results]');
const warning = document.querySelector<HTMLElement>('[data-filter-warning]');
const search = document.querySelector<HTMLInputElement>('#publication-search');
const year = document.querySelector<HTMLSelectElement>('#publication-year');
const type = document.querySelector<HTMLSelectElement>('#publication-type');

if (!form || !count || !empty || !warning || !search || !year || !type) {
  throw new Error('The publication discovery interface is incomplete.');
}

const controls = { form, count, empty, warning, search, year, type };
let searchTimer: ReturnType<typeof setTimeout> | undefined;

function populate(filters: PublicationFilters): void {
  controls.search.value = filters.query;
  controls.year.value = filters.year;
  controls.type.value = filters.type;
  controls.form.querySelectorAll<HTMLInputElement>('input[name="topic"]').forEach((input) => {
    input.checked = filters.topics.some((topic) => topic === input.value);
  });
}

function render(filters: PublicationFilters, invalid = false): void {
  const visible = new Set(filterPublications(publications, filters).map((publication) => publication.id));
  document.querySelectorAll<HTMLElement>('[data-publication-id]').forEach((article) => {
    article.hidden = !visible.has(article.dataset.publicationId ?? '');
  });
  document.querySelectorAll<HTMLElement>('[data-year-group]').forEach((group) => {
    group.hidden = !group.querySelector('[data-publication-id]:not([hidden])');
  });
  controls.empty.hidden = visible.size > 0;
  const active = [
    filters.query.trim() ? `“${filters.query.trim()}”` : '',
    filters.year,
    filters.type ? publicationTypes[filters.type].plural : '',
    ...filters.topics.map((id) => researchThemes.find((theme) => theme.id === id)?.shortLabel ?? ''),
  ].filter(Boolean);
  controls.count.textContent = `${visible.size} of ${publications.length} publications${active.length ? ` · ${active.join(' / ')}` : ''}`;
  controls.warning.hidden = !invalid;
  controls.warning.textContent = invalid ? 'Some URL filters were not recognized and have been removed. The valid filters are shown below.' : '';
}

function fromControls(): PublicationFilters {
  const values = new FormData(controls.form);
  const params = new URLSearchParams();
  values.forEach((value, key) => {
    if (typeof value === 'string') params.append(key, value);
  });
  return readPublicationFilters(params).filters;
}

function applyControls(): void {
  clearTimeout(searchTimer);
  const filters = fromControls();
  render(filters);
  const url = publicationFilterUrl(new URL(location.href), filters);
  if (url.href !== location.href) history.pushState(null, '', url);
}

function restore(): void {
  clearTimeout(searchTimer);
  const { filters, invalid } = readPublicationFilters(new URLSearchParams(location.search));
  populate(filters);
  render(filters, invalid);
  if (invalid) history.replaceState(null, '', publicationFilterUrl(new URL(location.href), filters));
}

controls.form.hidden = false;
controls.form.addEventListener('submit', (event) => {
  event.preventDefault();
  applyControls();
});
controls.search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(applyControls, 220);
});
controls.form.addEventListener('change', applyControls);
document.querySelectorAll<HTMLButtonElement>('[data-reset-publications]').forEach((button) => {
  button.addEventListener('click', () => {
    clearTimeout(searchTimer);
    populate({ query: '', year: '', type: '', topics: [] });
    applyControls();
  });
});
window.addEventListener('popstate', restore);
restore();

document.querySelectorAll<HTMLButtonElement>('[data-copy-citation]').forEach((button) => {
  const panel = button.closest('.citation-panel');
  const code = panel?.querySelector('code');
  const status = panel?.querySelector<HTMLElement>('[data-citation-status]');
  if (!code || !status) throw new Error('A citation control has no citation text or status message.');
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard access is unavailable in this browser.');
      await navigator.clipboard.writeText(code.textContent ?? '');
      status.textContent = 'Citation copied.';
    } catch (error) {
      console.error('The citation could not be copied.', error);
      status.textContent = 'Could not copy the citation. Select the BibTeX text above or use Download .bib.';
    } finally {
      button.disabled = false;
    }
  });
});
