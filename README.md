# janthoma.de

Personal academic website: a single page (About, Publications, Talks & Media, Service). Static site built with [Astro](https://astro.build) and published on
**GitHub Pages** by GitHub Actions. Publications come from **dblp**; everything else is in small
YAML/JSON files under `src/data/`.

## What to edit

| File | Content |
|---|---|
| `src/data/site.json` | Name, position, affiliation, email, research interests, profile links, imprint address |
| `src/data/bio.md` | Biography on the home page (Markdown) |
| `src/assets/portrait.jpg` | Portrait photo (optional; `.png`/`.webp` also work). Without it, initials are shown. |
| `src/data/news.yaml` | News items on the home page |
| `src/data/talks.yaml` | Talks (`kind`: invited, conference, seminar, keynote, panel, other) |
| `src/data/podcasts.yaml` | Podcasts, interviews and other media |
| `src/data/service.yaml` | Academic service (`role`: pc, reviewer, subreviewer, artifact, organizer, chair, editor, other) |
| `src/data/publications.yaml` | Additions to dblp per paper: `award`, extra `links` (PDF, code, slides), `hidden`, `preprintOf` |
| `src/data/publications.json` | **Written by `npm run dblp`.** Do not edit by hand. |

Each YAML entry needs a unique `id`. Links are written as `{ label: Slides, href: "https://…" }`.

## Publications from dblp

`scripts/fetch-dblp.mjs` queries the official dblp SPARQL endpoint (`sparql.dblp.org`) for the
dblp person id in `site.json` and writes `src/data/publications.json`. (dblp's normal HTML/XML/BibTeX
pages sit behind a bot challenge, so they cannot be fetched by scripts.)

- The `tsg` server runs it **once a week** (Mondays 05:15) through `scripts/update-publications.sh`.
  If the publications changed, it pushes the new file, and that push publishes the site.
- If dblp is unreachable or returns fewer papers than before, nothing is pushed.
  Log on the server: `~/janthoma-website.log`.
- arXiv/ePrint versions of a published paper are attached to it as a link when the titles match.
  If the titles differ, set `preprintOf: <key of the published paper>` in `publications.yaml`.
- Short venue names (badges) are mapped in `src/lib/publications.ts` (`VENUES`). New venues are shown
  as dblp writes them until you add them there.
- `/publications.bib` serves all entries as BibTeX; each paper also has a BibTeX button.

## Working locally

```bash
npm install
npm run dblp       # refresh publications (optional)
npm run dev        # http://localhost:4321
npm run build      # build into dist/
npx astro check    # type check
```

## Going live

1. Push to a GitHub repository. Settings → Pages → Source: **GitHub Actions**.
2. Settings → Pages → Custom domain: `janthoma.de`. Once DNS works, **Enforce HTTPS**.
3. DNS for `janthoma.de`: `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`; replace or remove any old `AAAA` record; `www` → `CNAME <owner>.github.io.`
   Leave mail records (MX/SPF/DKIM) untouched.
4. Weekly dblp update: `ssh tsg bash -s -- <owner>/<repo> < scripts/setup-server.sh`. The first run
   prints a deploy key; add it to the repository with write access and run the command again.
5. To test under another address first, set the repository variable `SITE_URL`. Any host other than
   `janthoma.de` is marked `noindex` and gets a `robots.txt` that blocks crawlers.
