// Fetches the publication list from dblp and writes src/data/publications.json.
//
// dblp's HTML/XML/BibTeX pages sit behind a bot challenge, so this uses the official
// SPARQL endpoint (https://sparql.dblp.org), which is meant for scripted access.
// If the request fails, the committed publications.json is kept and the build goes on.
//
//   node scripts/fetch-dblp.mjs           # pid from src/data/site.json
//   DBLP_PID=271/4264 node scripts/fetch-dblp.mjs

import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const site = JSON.parse(await readFile(new URL('src/data/site.json', root), 'utf8'));
const pid = process.env.DBLP_PID || site.dblpPid;
const out = new URL('src/data/publications.json', root);
const ENDPOINT = 'https://sparql.dblp.org/sparql';
const person = `<https://dblp.org/pid/${pid}>`;

const PREFIX = 'PREFIX dblp: <https://dblp.org/rdf/schema#>\nPREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>\n';

const PUBS = `${PREFIX}
SELECT ?pub ?type ?title ?year ?venue ?journal ?volume ?issue ?pages ?doi ?ee ?toc WHERE {
  ?pub dblp:authoredBy ${person} ; dblp:title ?title ; dblp:yearOfPublication ?year ; dblp:bibtexType ?type .
  OPTIONAL { ?pub dblp:publishedIn ?venue }
  OPTIONAL { ?pub dblp:publishedInJournal ?journal }
  OPTIONAL { ?pub dblp:publishedInJournalVolume ?volume }
  OPTIONAL { ?pub dblp:publishedInJournalVolumeIssue ?issue }
  OPTIONAL { ?pub dblp:pagination ?pages }
  OPTIONAL { ?pub dblp:doi ?doi }
  OPTIONAL { ?pub dblp:primaryDocumentPage ?ee }
  OPTIONAL { ?pub dblp:listedOnTocPage ?toc }
}`;

const AUTHORS = `${PREFIX}
SELECT ?pub ?ord ?name ?creator WHERE {
  ?pub dblp:authoredBy ${person} ; dblp:hasSignature ?sig .
  ?sig dblp:signatureOrdinal ?ord ; dblp:signatureDblpName ?name ; dblp:signatureCreator ?creator .
}`;

async function sparql(query) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/sparql-results+json',
      'User-Agent': 'academic-website-build (+https://github.com/features/actions)',
    },
    body: new URLSearchParams({ query }),
    signal: AbortSignal.timeout(60_000),
  });
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.includes('json')) throw new Error(`dblp SPARQL: HTTP ${res.status} (${type})`);
  return (await res.json()).results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
}

const KIND = { Article: 'journal', Inproceedings: 'conference', Phdthesis: 'thesis', Mastersthesis: 'thesis', Book: 'book', Incollection: 'book', Proceedings: 'editorship' };

// dblp names may carry a disambiguation number ("Tim Güneysu 0001"); drop it for display.
const cleanName = (n) => n.replace(/\s+\d{4}$/, '');
const stripDot = (t) => t.replace(/\.$/, '');

try {
  const [pubs, authors] = await Promise.all([sparql(PUBS), sparql(AUTHORS)]);
  const byKey = new Map();
  for (const r of pubs) {
    const key = r.pub.replace('https://dblp.org/rec/', '');
    const p = byKey.get(key) ?? {
      key,
      title: stripDot(r.title),
      year: Number(r.year),
      kind: 'other',
      authors: [],
    };
    const bib = r.type.split('#').pop();
    p.bibtexType = bib.toLowerCase();
    // arXiv/ePrint copies are filed as articles in "CoRR" / "IACR Cryptol. ePrint Arch."
    const venue = r.journal || r.venue;
    p.kind = /^(CoRR|IACR Cryptol\. ePrint Arch\.)$/.test(venue ?? '') ? 'preprint' : KIND[bib] ?? 'other';
    if (venue) p.venue = venue;
    if (r.volume) p.volume = r.volume;
    if (r.issue) p.issue = r.issue;
    if (r.pages) p.pages = r.pages;
    if (r.doi) p.doi = r.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
    if (r.ee) p.url = r.ee;
    byKey.set(key, p);
  }
  for (const a of authors) {
    const p = byKey.get(a.pub.replace('https://dblp.org/rec/', ''));
    if (!p || p.authors.some((x) => x.ord === Number(a.ord))) continue;
    p.authors.push({ ord: Number(a.ord), name: cleanName(a.name), pid: a.creator.replace('https://dblp.org/pid/', ''), me: a.creator.endsWith(`/pid/${pid}`) });
  }
  const list = [...byKey.values()]
    .map((p) => ({ ...p, authors: p.authors.sort((a, b) => a.ord - b.ord).map(({ ord, ...rest }) => rest) }))
    .sort((a, b) => b.year - a.year || a.key.localeCompare(b.key));
  if (list.length === 0) throw new Error('dblp returned no publications');
  await writeFile(out, JSON.stringify({ pid, fetched: new Date().toISOString(), publications: list }, null, 2) + '\n');
  console.log(`dblp: ${list.length} publications written to src/data/publications.json`);
} catch (err) {
  console.warn(`::warning title=dblp::${err.message} – keeping the committed publications.json`);
}
