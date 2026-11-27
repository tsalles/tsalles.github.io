import { projects } from '../data/projects';
import { filterProjects, projectFilterUrl, readProjectFilters, type ProjectFilters } from '../lib/discovery';

const form = document.querySelector<HTMLFormElement>('[data-project-controls]');
const area = document.querySelector<HTMLSelectElement>('#project-area');
const status = document.querySelector<HTMLSelectElement>('#project-status');
const count = document.querySelector<HTMLElement>('[data-project-count]');
const empty = document.querySelector<HTMLElement>('[data-empty-projects]');
const warning = document.querySelector<HTMLElement>('[data-filter-warning]');
if (!form || !area || !status || !count || !empty || !warning) throw new Error('The project discovery interface is incomplete.');
const controls = { form, area, status, count, empty, warning };

function render(filters: ProjectFilters, invalid = false): void {
  controls.area.value = filters.area;
  controls.status.value = filters.status;
  const visible = new Set(filterProjects(projects, filters).map((project) => project.slug));
  document.querySelectorAll<HTMLElement>('[data-project-id]').forEach((card) => {
    card.hidden = !visible.has(card.dataset.projectId ?? '');
  });
  controls.count.textContent = `${visible.size} of ${projects.length} projects`;
  controls.empty.hidden = visible.size > 0;
  controls.warning.hidden = !invalid;
  controls.warning.textContent = invalid ? 'Some URL filters were not recognized and have been removed.' : '';
}

function restore(): void {
  const { filters, invalid } = readProjectFilters(new URLSearchParams(location.search));
  render(filters, invalid);
  if (invalid) history.replaceState(null, '', projectFilterUrl(new URL(location.href), filters));
}

function apply(): void {
  const params = new URLSearchParams({ area: controls.area.value, status: controls.status.value });
  const { filters } = readProjectFilters(params);
  render(filters);
  const url = projectFilterUrl(new URL(location.href), filters);
  if (url.href !== location.href) history.pushState(null, '', url);
}

controls.form.hidden = false;
controls.form.addEventListener('change', apply);
controls.form.addEventListener('submit', (event) => { event.preventDefault(); apply(); });
document.querySelectorAll<HTMLButtonElement>('[data-reset-projects]').forEach((button) => {
  button.addEventListener('click', () => {
    controls.area.value = '';
    controls.status.value = '';
    apply();
  });
});
window.addEventListener('popstate', restore);
restore();
