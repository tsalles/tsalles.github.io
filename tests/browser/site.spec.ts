import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { publications } from '../../src/data/publications';
import { projects } from '../../src/data/projects';
import { certifications, profile } from '../../src/data/profile';

const routes = ['/', '/research/', '/publications/', '/projects/', '/cv/', ...projects.map((entry) => `/projects/${entry.slug}/`)];
const visiblePapers = '[data-publication-id]:visible';
const visibleProjects = '[data-project-id]:visible';

test('all pages, internal destinations, assets, metadata, and machine-readable routes work', async ({ page, request }) => {
  const errors: string[] = [];
  const internal = new Set<string>();
  const assets = new Set<string>();
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of routes) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Thiago Salles/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://tsalles.github.io${path}`);
    const links = await page.locator('a[href^="/"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')!));
    links.forEach((href) => internal.add(href.split('#')[0]!));
    const sources = await page.locator('img[src], script[src], link[rel="stylesheet"], link[rel="icon"]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('src') ?? node.getAttribute('href')!));
    sources.forEach((src) => assets.add(src));
    for (const href of await page.locator('a[href^="#"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')!))) {
      await expect(page.locator(href)).toHaveCount(1);
    }
  }
  for (const path of [...internal, ...assets]) {
    expect((await request.get(path || '/')).status(), path).toBe(200);
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of routes) expect(sitemap).toContain(`<loc>https://tsalles.github.io${path}</loc>`);
  expect(sitemap).not.toContain('404');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://tsalles.github.io/sitemap.xml');
  await page.goto('/404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  expect(errors).toEqual([]);
});

test('publication search combines facets, handles empty results, and clears all filters', async ({ page }) => {
  await page.goto('/publications/');
  await expect(page.locator(visiblePapers)).toHaveCount(39);
  await page.getByLabel('Search publications').fill('GONCALVES forest');
  await expect(page.locator(visiblePapers)).toHaveCount(5);
  await page.getByLabel('Publication type').selectOption('journal');
  await expect(page.locator(visiblePapers)).toHaveCount(2);
  await page.getByLabel('Year', { exact: true }).selectOption('2018');
  await expect(page.locator(visiblePapers)).toHaveCount(1);
  await expect(page.locator('[data-result-count]')).toContainText('1 of 39');
  await page.getByRole('checkbox', { name: 'Temporal robustness' }).check();
  await expect(page.locator(visiblePapers)).toHaveCount(0);
  await expect(page.locator('[data-empty-results]')).toBeVisible();
  await expect(page.locator('[data-year-group]:visible')).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Ensemble learning' }).check();
  await expect(page.locator(visiblePapers)).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page.locator(visiblePapers)).toHaveCount(39);
  await expect(page.getByLabel('Search publications')).toHaveValue('');
  await expect(page).toHaveURL(/\/publications\/$/);
});

test('publication filters survive reload and browser history without dropping other parameters', async ({ page }) => {
  await page.goto('/publications/?ref=cv&clawpilotTheme=dark&topic=temporal-robustness');
  await expect(page.locator(visiblePapers)).toHaveCount(8);
  await page.getByLabel('Publication type').selectOption('journal');
  await expect(page.locator(visiblePapers)).toHaveCount(5);
  await page.reload();
  await expect(page.getByLabel('Publication type')).toHaveValue('journal');
  await expect(page.getByRole('checkbox', { name: 'Temporal robustness' })).toBeChecked();
  await page.getByLabel('Year', { exact: true }).selectOption('2016');
  await expect(page).toHaveURL(/year=2016/);
  await page.goBack();
  await expect(page.getByLabel('Year', { exact: true })).toHaveValue('');
  await page.goForward();
  await expect(page.getByLabel('Year', { exact: true })).toHaveValue('2016');
  expect(new URL(page.url()).searchParams.get('ref')).toBe('cv');
  expect(new URL(page.url()).searchParams.get('clawpilotTheme')).toBe('dark');
});

test('invalid publication URLs are normalized with visible feedback', async ({ page }) => {
  await page.goto('/publications/?year=1900&type=conference&topic=unknown');
  await expect(page.locator('[data-filter-warning]')).toContainText('not recognized');
  await expect(page.locator(visiblePapers)).toHaveCount(18);
  await expect(page.getByLabel('Year', { exact: true })).toHaveValue('');
  expect(new URL(page.url()).searchParams.has('topic')).toBe(false);
  expect(new URL(page.url()).searchParams.has('year')).toBe(false);
});

test('the full bibliography includes all work types and usable citations without fabricated DOIs', async ({ page }) => {
  await page.goto('/publications/');
  await expect(page.locator(visiblePapers)).toHaveCount(39);
  await expect(page.locator('.result-bar')).toContainText('full bibliography');
  await page.getByLabel('Publication type').selectOption('preprint');
  await expect(page.locator(visiblePapers)).toHaveCount(1);
  const preprint = page.locator('#franca-2025-ranking-fusion');
  await preprint.getByText('BibTeX', { exact: true }).click();
  await expect(preprint.locator('code')).toContainText('@misc{');
  await expect(preprint.locator('code')).not.toContainText('doi =');
  await expect(preprint.getByRole('link', { name: 'Source record' })).toHaveAttribute('href', 'https://arxiv.org/abs/2507.03761');
  await page.reload();
  await expect(page.getByLabel('Publication type')).toHaveValue('preprint');
  await expect(page.locator(visiblePapers)).toHaveCount(1);
  await page.getByLabel('Publication type').selectOption('workshop');
  await expect(page.locator(visiblePapers)).toHaveCount(2);
  await page.getByLabel('Publication type').selectOption('other');
  await expect(page.locator(visiblePapers)).toHaveCount(2);
  await expect(page.getByText('The source record does not specify a publication venue or pagination.')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await page.getByLabel('Search publications').fill('co-occurrence');
  await expect(page.locator(visiblePapers)).toHaveCount(1);
  await expect(page.locator('#figueiredo-2011-word-cooccurrence')).toBeVisible();
});

test('the CV links research affiliations and displays the screenshot-backed certifications and dates', async ({ page }) => {
  await page.goto('/cv/');
  await expect(page.locator('#research').getByRole('link', { name: 'INCT TILDIAR' })).toHaveAttribute('href', profile.links.tildiar);
  await expect(page.locator('#research').getByRole('link', { name: 'Kognition' })).toHaveAttribute('href', '/projects/kognition/');
  await expect(page.getByRole('navigation', { name: 'CV sections' }).getByRole('link', { name: 'Certifications' })).toHaveAttribute('href', '#certifications');
  const section = page.locator('#certifications');
  await expect(section.locator('article')).toHaveCount(6);
  for (const certification of certifications) {
    const item = section.locator('article').filter({ has: page.getByRole('heading', { name: certification.title, exact: true }) });
    await expect(item).toBeVisible();
    if (certification.earnedOn) await expect(item.locator(`time[datetime="${certification.earnedOn}"]`)).toHaveCount(1);
    if (certification.expiresOn) await expect(item.locator(`time[datetime="${certification.expiresOn}"]`)).toHaveCount(1);
  }
  await expect(section).toContainText('Earned June 30, 2026');
  await expect(section).toContainText('Expires June 30, 2027');
  await expect(section).toContainText('Earned July 8, 2026');
  await expect(section).toContainText('Expires July 8, 2027');
  await page.emulateMedia({ media: 'print' });
  await expect(section.getByRole('heading', { name: 'Certifications', exact: true })).toBeVisible();
});

test('BibTeX expands, copies, and downloads the same citation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/publications/');
  const article = page.locator('#salles-2015-broof');
  await article.getByText('BibTeX', { exact: true }).click();
  const citation = await article.locator('code').innerText();
  expect(citation).toContain('@inproceedings{salles-2015-broof,');
  await article.getByRole('button', { name: 'Copy citation' }).click();
  await expect(article.locator('[data-citation-status]')).toHaveText('Citation copied.');
  expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')).toBe(citation);
  const downloadPromise = page.waitForEvent('download');
  await article.getByRole('link', { name: 'Download .bib' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('salles-2015-broof.bib');
  const path = await download.path();
  expect(path).not.toBeNull();
  expect(await readFile(path!, 'utf8')).toBe(citation);
});

test('clipboard failures offer a usable alternative', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Permission denied')) },
    });
  });
  await page.goto('/publications/');
  const article = page.locator('[data-publication-id]').first();
  await article.getByText('BibTeX', { exact: true }).click();
  await article.getByRole('button', { name: 'Copy citation' }).click();
  await expect(article.locator('[data-citation-status]')).toContainText('Could not copy');
  await expect(article.getByRole('link', { name: 'Download .bib' })).toBeVisible();
});

test('project filters persist and show an explicit no-results state', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator(visibleProjects)).toHaveCount(7);
  await page.getByLabel('Area', { exact: true }).selectOption('enterprise-ai');
  await expect(page.locator(visibleProjects)).toHaveCount(3);
  await page.getByLabel('Status', { exact: true }).selectOption('active');
  await expect(page.locator(visibleProjects)).toHaveCount(0);
  await expect(page.locator('[data-empty-projects]')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Area', { exact: true })).toHaveValue('enterprise-ai');
  await expect(page.getByLabel('Status', { exact: true })).toHaveValue('active');
  await page.goBack();
  await expect(page.locator(visibleProjects)).toHaveCount(3);
  await page.goForward();
  await expect(page.locator(visibleProjects)).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page.locator(visibleProjects)).toHaveCount(7);
  await page.goto('/projects/?area=invalid&status=past');
  await expect(page.locator('[data-filter-warning]')).toBeVisible();
  await expect(page.locator(visibleProjects)).toHaveCount(6);
});

test('themes follow system preference, persist explicit choices, and support query overrides', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/research/?clawpilotTheme=light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page).toHaveURL(/clawpilotTheme=dark/);
  await page.goto('/?clawpilotTheme=invalid');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('blocked theme storage reports failure without breaking navigation or the theme switch', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error('Storage disabled'); };
  });
  await page.goto('/?clawpilotTheme=light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('[data-theme-status]')).toContainText('did not allow saving');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Research' }).click();
  await expect(page.locator('h1')).toBeVisible();
});

test('mobile navigation is keyboard accessible and closes on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const menu = page.locator('[data-menu-toggle]');
  await expect(menu).toHaveAccessibleName('Open navigation');
  await expect(page.locator('#main-nav')).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(menu).toHaveAccessibleName('Close navigation');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.locator('#main-nav')).toBeHidden();
  await menu.click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Publications' }).click();
  await expect(page).toHaveURL(/\/publications\/$/);
  await expect(page.locator('#main-nav')).toBeHidden();
});

test('core content, navigation, and citation downloads remain usable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4328/publications/?year=2015');
  await expect(page.locator(visiblePapers)).toHaveCount(publications.length);
  await expect(page.locator('[data-publication-controls]')).toBeHidden();
  await expect(page.locator('#main-nav')).toBeVisible();
  await page.locator('[data-publication-id]').first().getByText('BibTeX', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Download .bib' }).first()).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download .bib' }).first().click();
  expect((await downloadPromise).suggestedFilename()).toBe(`${publications[0]!.id}.bib`);
  await expect(page.locator('[data-copy-citation]').first()).toBeHidden();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects' }).click();
  await expect(page.locator(visibleProjects)).toHaveCount(projects.length);
  await context.close();
});

for (const theme of ['light', 'dark'] as const) {
  test(`all page templates meet automated accessibility checks in ${theme} mode`, async ({ page }) => {
    for (const path of ['/', '/research/', '/publications/', '/projects/', '/projects/kognition/', '/cv/', '/404.html']) {
      await page.goto(`${path}?clawpilotTheme=${theme}`);
      if (path === '/publications/') await page.locator('summary').first().click();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(results.violations, `${theme}: ${path}`).toEqual([]);
    }
  });
}

for (const width of [320, 375, 768, 1280]) {
  test(`pages do not overflow a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/research/', '/publications/', '/projects/', '/projects/directv-whatsapp/', '/cv/']) {
      await page.goto(path);
      if (path === '/publications/') await page.locator('summary').first().click();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, path).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}

test('the public CV prints in a light layout and never exposes the original private PDF', async ({ page, request }) => {
  await page.goto('/cv/?clawpilotTheme=dark');
  await expect(page.getByRole('button', { name: 'Print / save as PDF' })).toBeVisible();
  await expect(page.locator('a[href$=".pdf"], a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(0);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('.cv-sidebar')).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.locator('body').evaluate((node) => getComputedStyle(node).backgroundColor)).toBe('rgb(255, 255, 255)');
  const printPreview = await page.pdf({ format: 'A4' });
  expect(printPreview.byteLength).toBeGreaterThan(10_000);
  expect((await request.get('/resources/cv_thiago_salles.pdf')).status()).toBe(404);
  expect((await request.get('/links.txt')).status()).toBe(404);
});
