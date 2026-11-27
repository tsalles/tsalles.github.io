import type { Author, Publication } from '../data/publications.ts';

export function authorName(author: Author): string {
  return [author.given, author.family, author.suffix].filter(Boolean).join(' ');
}

export function isThiago(author: Author): boolean {
  return ['Thiago', 'Thiago Cunha de Moura'].includes(author.given) && author.family === 'Salles';
}

export function publicationUrl(publication: Publication): string {
  if (publication.doi) return `https://doi.org/${publication.doi}`;
  if (publication.url) return publication.url;
  throw new Error(`Publication ${publication.id} has no DOI or source URL.`);
}

function bibtexAuthor(author: Author): string {
  return author.suffix
    ? `${author.family}, ${author.suffix}, ${author.given}`
    : `${author.family}, ${author.given}`;
}

function bibtexText(value: string): string {
  return value.replace(/[&%_#$]/g, (character) => `\\${character}`);
}

export function toBibtex(publication: Publication): string {
  const fields: [string, string][] = [
    ['title', `{${bibtexText(publication.title)}}`],
    ['author', publication.authors.map((author) => bibtexText(bibtexAuthor(author))).join(' and ')],
    ['year', String(publication.year)],
  ];
  const isProceedings = publication.type === 'conference' || publication.type === 'workshop';
  fields.push([publication.type === 'journal' ? 'journal' : isProceedings ? 'booktitle' : 'howpublished', bibtexText(publication.venue)]);
  if (publication.volume) fields.push(['volume', publication.volume]);
  if (publication.issue) fields.push(['number', publication.issue]);
  if (publication.pages) fields.push(['pages', publication.pages.replaceAll('-', '--')]);
  if (publication.doi) fields.push(['doi', publication.doi]);
  fields.push(['url', publicationUrl(publication)]);
  const entryType = publication.type === 'journal' ? 'article' : isProceedings ? 'inproceedings' : 'misc';
  return `@${entryType}{${publication.id},\n${fields
    .map(([key, value]) => `  ${key} = {${value}}`)
    .join(',\n')}\n}\n`;
}
