# Thiago Salles — personal website

A static, accessible research and engineering portfolio for **https://tsalles.github.io/**.
Built with Astro and TypeScript, with automated GitHub Pages deployment. No backend, tracking scripts,
external fonts, or runtime API credentials are required.

## Local development

Use **Node.js 22.23.4 or newer** and npm 9.6.5 or newer.

```powershell
npm ci
npm run dev
```

In Microsoft corporate environments, use the approved npm feed for dependency
operations. Set it for the current PowerShell session rather than committing a
corporate-only registry configuration:

```powershell
$env:npm_config_registry = 'https://packagefeedproxy.microsoft.io/npm/'
npm ci
```

The same setting applies to `npm audit` and `npx`. The lockfile retains versions and
integrity hashes without registry-specific download URLs, so public GitHub Actions
can use its default registry. Never commit registry credentials or disable TLS checks.
An audit endpoint error is not a clean audit; if the proxy rejects an audit request,
record that limitation and repeat the complete audit before publication.

The development server binds to localhost. For a production preview:

```powershell
npm run build
npm run preview
```

## Validation

```powershell
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests start their own production preview on port **4328**; that port must be
available. Stop any existing Astro preview for this project first: Astro permits only
one preview per project, even on different ports. Tests cover routes/assets, publication search and facet semantics, URL state,
citations, project filters, themes, mobile navigation, no-JavaScript use, print behavior,
automated accessibility in both themes, and horizontal overflow down to 320px.
Automated accessibility checks do not replace keyboard and screen-reader review.

## Editing content

- [Profile, career, education, and public links](src/data/profile.ts)
- [Research themes](src/data/research.ts)
- [Selected publications](src/data/publications.ts)
- [Projects and case studies](src/data/projects.ts)
- [Shared layout and metadata](src/layouts/Layout.astro)
- [Responsive and print styling](src/styles/global.css)

Project pages and sitemap entries are generated from the project data. Publication
search and BibTeX use the same typed publication records. Keep author order and suffixes
intact, use DOI identifiers without the URL prefix, and use journal issue years rather
than online-first dates. Summaries are original short descriptions, not reproduced
publisher abstracts.

The Publications page contains the **full reconciled bibliography**: 39 records from
Google Scholar, Lattes, and publisher metadata, including journal articles, conference
and workshop papers, and a separately labeled preprint. The homepage and public CV
retain five highlights and link to the full bibliography. Nine medical/cytogenetics
records on Scholar were confirmed to belong to a same-name author and are excluded.
Two source records lack venue/pagination metadata; they remain included with explicit
notes instead of invented details. Citation counts and profile-wide metrics are not
displayed.

Not every work has a DOI or page range. Preserve the source URL for non-DOI records,
and omit unavailable citation fields. Bibliography export supports journal,
proceedings, and miscellaneous/preprint entries. Add only themes that actually apply;
works outside the three highlighted research themes can have an empty theme list.

Certifications are maintained with the profile data. The three Microsoft credential
names and earned/expiry dates follow the supplied Microsoft Learn screenshot.
The three older CV certifications are included without unverified dates or claims
of current validity. Do not invent personal credential-verification URLs.

Search terms combine with AND. Selected research themes combine with OR; year and
publication type combine with the other facets using AND. Filters persist in the URL.
Invalid URL filters produce a visible notice. Without JavaScript, the complete
bibliography, case studies, navigation, and BibTeX downloads remain available.

Theme preference follows the system until explicitly changed and is then stored locally.
The query parameter `clawpilotTheme=light` or `clawpilotTheme=dark` overrides the initial
theme for a page. No preference data is sent to a server.

## Privacy and editorial boundaries

- **Never publish the original CV PDF.** It contains private contact/address information.
  The public [CV page](src/pages/cv.astro) is separately authored and supports browser
  printing / saving as PDF.
- `resources/` and `links.txt` are private working inputs excluded by `.gitignore`.
  Only the approved portrait is copied into `src/assets/`.
- Keep private preparation inventories and unreviewed research snapshots outside this
  repository. Do not add credentials or `.env` files.
- Career dates follow the supplied CV, including the Microsoft/IBM overlap.
  The unconfirmed undergraduate date and conflicting formal thesis title are omitted.
- Case studies distinguish personal contributions from project outcomes. Preserve the
  attribution notes on DIRECTV, BIA, and Lotte and the active-development qualification
  on Kognition. Do not turn historical solution-wide metrics into personal impact claims.

## GitHub Pages publication

Repository: **[tsalles/tsalles.github.io](https://github.com/tsalles/tsalles.github.io)**.

Production URL: **https://tsalles.github.io/**.

1. Make and validate changes locally.
2. Stage only website source, configuration, workflow, lockfile, and documentation.
   Review the staged file list; confirm that private source resources are absent.
3. Commit and push the reviewed changes to `main`.
4. The [Pages workflow](.github/workflows/deploy.yml) installs locked dependencies,
   audits the complete dependency tree, checks types, runs unit tests, builds,
   runs Chromium/browser tests, and deploys `dist/` only after those checks pass.
5. Confirm that the workflow succeeds and verify the production site.

Pages uses **Settings → Pages → Build and deployment → GitHub Actions**.
The deployment workflow can also be started manually from the Actions tab.
The repository's original history and MIT license are preserved.

The canonical origin is configured in [Astro configuration](astro.config.mjs). This is
a root user site: do not add a `/tsalles/` base path. To change domains, update `site`
and the canonical-origin assertions in the browser tests; configure the domain and
HTTPS in GitHub Pages as appropriate.

Before publication, review desktop/mobile and light/dark layouts, professional
wording, each case-study attribution, publication metadata, public profile links, and
the printed CV. Check the generated output for private files and run `npm audit`.
