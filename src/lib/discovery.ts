import { publications, type Publication } from '../data/publications.ts';
import { projects, type Project, type ProjectArea, type ProjectStatus } from '../data/projects.ts';
import { researchThemes, type ResearchThemeId } from '../data/research.ts';
import { authorName } from './citations.ts';

export interface PublicationFilters {
  query: string;
  year: string;
  type: Publication['type'] | '';
  topics: ResearchThemeId[];
}

export interface ProjectFilters {
  area: ProjectArea | '';
  status: ProjectStatus | '';
}

export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('en');
}

function singleValue<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
): { value: T | ''; invalid: boolean } {
  const values = params.getAll(key);
  const raw = values[0] ?? '';
  const value = allowed.find((entry) => entry === raw) ?? '';
  return { value, invalid: values.length > 1 || (raw !== '' && value === '') };
}

export function readPublicationFilters(params: URLSearchParams): {
  filters: PublicationFilters;
  invalid: boolean;
} {
  const years = [...new Set(publications.map((publication) => String(publication.year)))];
  const year = singleValue(params, 'year', years);
  const type = singleValue(params, 'type', publications.map((publication) => publication.type));
  const rawQuery = params.get('q') ?? '';
  const topics = researchThemes
    .filter((theme) => params.getAll('topic').includes(theme.id))
    .map((theme) => theme.id);
  const invalidTopics = params.getAll('topic').some(
    (topic) => !researchThemes.some((theme) => theme.id === topic),
  );
  return {
    filters: { query: rawQuery.slice(0, 200), year: year.value, type: type.value, topics },
    invalid: year.invalid || type.invalid || invalidTopics || rawQuery.length > 200 || params.getAll('q').length > 1,
  };
}

export function filterPublications(
  entries: readonly Publication[],
  filters: PublicationFilters,
): Publication[] {
  const terms = normalizeText(filters.query).trim().split(/\s+/).filter(Boolean);
  return entries
    .filter((entry) => {
      const haystack = normalizeText([
        entry.title,
        entry.authors.map(authorName).join(' '),
        entry.venue,
        entry.venueShort ?? '',
        entry.summary ?? '',
        ...entry.themes.map((id) => researchThemes.find((theme) => theme.id === id)?.shortLabel ?? id),
      ].join(' '));
      return (
        terms.every((term) => haystack.includes(term)) &&
        (!filters.year || String(entry.year) === filters.year) &&
        (!filters.type || entry.type === filters.type) &&
        (!filters.topics.length || entry.themes.some((theme) => filters.topics.includes(theme)))
      );
    })
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'en'));
}

export function publicationFilterUrl(current: URL, filters: PublicationFilters): URL {
  const url = new URL(current);
  for (const key of ['q', 'year', 'type', 'topic']) url.searchParams.delete(key);
  if (filters.query.trim()) url.searchParams.set('q', filters.query.trim());
  if (filters.year) url.searchParams.set('year', filters.year);
  if (filters.type) url.searchParams.set('type', filters.type);
  for (const topic of filters.topics) url.searchParams.append('topic', topic);
  return url;
}

export function readProjectFilters(params: URLSearchParams): {
  filters: ProjectFilters;
  invalid: boolean;
} {
  const area = singleValue(params, 'area', projects.map((project) => project.area));
  const status = singleValue(params, 'status', ['active', 'past'] as const);
  return { filters: { area: area.value, status: status.value }, invalid: area.invalid || status.invalid };
}

export function filterProjects(entries: readonly Project[], filters: ProjectFilters): Project[] {
  return entries.filter(
    (project) => (!filters.area || project.area === filters.area) &&
      (!filters.status || project.status === filters.status),
  );
}

export function projectFilterUrl(current: URL, filters: ProjectFilters): URL {
  const url = new URL(current);
  url.searchParams.delete('area');
  url.searchParams.delete('status');
  if (filters.area) url.searchParams.set('area', filters.area);
  if (filters.status) url.searchParams.set('status', filters.status);
  return url;
}
