import { getCollection } from 'astro:content';
import data from '../data/publications.json';
import site from '../data/site.json';

export type Kind = 'conference' | 'journal' | 'preprint' | 'thesis' | 'book' | 'editorship' | 'other';
export interface Author { name: string; pid: string; me: boolean }
export interface Link { label: string; href: string }
export interface Pub {
  key: string; title: string; year: number; kind: Kind; bibtexType: string;
  authors: Author[]; manual?: boolean; venue?: string; volume?: string; issue?: string; pages?: string; doi?: string; url?: string;
}
export interface Entry extends Pub {
  venueShort: string; venueLong: string; links: Link[]; preprints: Pub[];
  award?: string; bibtex: string;
}

export const KIND_LABEL: Record<Kind, string> = {
  conference: 'Conference', journal: 'Journal', preprint: 'Preprint', thesis: 'Thesis',
  book: 'Book chapter', editorship: 'Editorship', other: 'Other',
};

/** dblp venue name → [short label, full name]. Unknown venues are shown as dblp writes them. */
const VENUES: Record<string, [string, string]> = {
  'IACR Trans. Cryptogr. Hardw. Embed. Syst.': ['TCHES', 'IACR Transactions on Cryptographic Hardware and Embedded Systems'],
  'ACM Trans. Embed. Comput. Syst.': ['ACM TECS', 'ACM Transactions on Embedded Computing Systems'],
  'USENIX Security Symposium': ['USENIX Security', 'USENIX Security Symposium'],
  ACSAC: ['ACSAC', 'Annual Computer Security Applications Conference'],
  AsiaCCS: ['AsiaCCS', 'ACM Asia Conference on Computer and Communications Security'],
  DATE: ['DATE', 'Design, Automation & Test in Europe Conference'],
  ESORICS: ['ESORICS', 'European Symposium on Research in Computer Security'],
  RAID: ['RAID', 'International Symposium on Research in Attacks, Intrusions and Defenses'],
  ACNS: ['ACNS', 'International Conference on Applied Cryptography and Network Security'],
  'SAT-CPS@CODASPY': ['SAT-CPS', 'ACM Workshop on Secure and Trustworthy Cyber-Physical Systems (at CODASPY)'],
  CoRR: ['arXiv', 'arXiv'],
  'IACR Cryptol. ePrint Arch.': ['ePrint', 'IACR Cryptology ePrint Archive'],
};

// "ESORICS (4)" → "ESORICS" (dblp numbers proceedings volumes)
const baseVenue = (v = '') => v.replace(/\s*\(\d+\)$/, '');
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Titles of preprints often differ slightly ("SCARF -" vs "SCARF:"); compare the first words.
const sameWork = (a: Pub, b: Pub) => norm(a.title).split(' ').slice(0, 6).join(' ') === norm(b.title).split(' ').slice(0, 6).join(' ');

function bibtex(p: Pub, venueLong: string): string {
  const tex = (s: string) => s.replace(/([&%$#_])/g, '\\$1');
  const f: [string, string | undefined][] = [
    ['author', p.authors.map((a) => a.name).join(' and ')],
    ['title', `{${tex(p.title)}}`],
    [p.bibtexType === 'article' ? 'journal' : p.bibtexType === 'inproceedings' ? 'booktitle' : p.bibtexType === 'misc' ? 'howpublished' : 'school', p.kind === 'thesis' ? 'Ruhr-Universität Bochum' : venueLong],
    ['volume', p.kind === 'journal' ? p.volume : undefined],
    ['number', p.kind === 'journal' ? p.issue : undefined],
    ['pages', p.pages?.replace('-', '--')],
    ['year', String(p.year)],
    ['doi', p.doi],
    ['url', p.doi ? undefined : p.url],
  ];
  const body = f.filter(([, v]) => v).map(([k, v]) => `  ${k.padEnd(9)} = {${v}}`).join(',\n');
  return `@${p.bibtexType}{${p.manual ? p.key.replace(/[^A-Za-z0-9:-]/g, '') : `DBLP:${p.key}`},\n${body}\n}`;
}

export const fetched = new Date(data.fetched);

export async function getPublications(): Promise<Entry[]> {
  const extras = new Map((await getCollection('pubExtras')).map((e) => [e.id, e.data]));
  const fromDblp = data.publications as Pub[];
  // Entries listed by hand in publications.yaml (with a title) that dblp does not have yet.
  const manual: Pub[] = [...extras].flatMap(([key, x]) => {
    if (!x.title || !x.year || !x.authors) return [];
    const p: Pub = {
      key, title: x.title, year: x.year, kind: x.kind ?? 'preprint', manual: true,
      bibtexType: x.kind === 'journal' ? 'article' : x.kind === 'conference' ? 'inproceedings' : 'misc',
      authors: x.authors.map((name) => ({ name, pid: '', me: name === site.name })),
      venue: x.venue, url: x.url, doi: x.doi,
    };
    return fromDblp.some((q) => sameWork(p, q)) ? [] : [p];
  });
  const all = [...fromDblp, ...manual].filter((p) => !extras.get(p.key)?.hidden);
  const published = all.filter((p) => p.kind !== 'preprint');
  const preprintOf = new Map<string, Pub[]>();
  const standalone: Pub[] = [];
  for (const p of all.filter((p) => p.kind === 'preprint')) {
    const manual = extras.get(p.key)?.preprintOf;
    const match = manual ? published.find((q) => q.key === manual) : published.find((q) => sameWork(p, q));
    if (match) preprintOf.set(match.key, [...(preprintOf.get(match.key) ?? []), p]);
    else standalone.push(p);
  }
  return [...published, ...standalone].map((p) => {
    const x = extras.get(p.key);
    const [short, long] = VENUES[baseVenue(p.venue)] ?? [baseVenue(p.venue) || KIND_LABEL[p.kind], baseVenue(p.venue) || KIND_LABEL[p.kind]];
    const preprints = preprintOf.get(p.key) ?? [];
    const links: Link[] = [
      ...(x?.links ?? []),
      ...(p.doi ? [{ label: 'DOI', href: `https://doi.org/${p.doi}` }] : p.url && p.kind !== 'preprint' ? [{ label: p.kind === 'thesis' ? 'Full text' : 'Paper', href: p.url }] : []),
      ...(p.kind === 'preprint' && p.url ? [{ label: short, href: p.url }] : []),
      ...preprints.filter((q) => q.url).map((q) => ({ label: VENUES[baseVenue(q.venue)]?.[0] ?? 'Preprint', href: q.url! })),
      ...(p.manual ? [] : [{ label: 'dblp', href: `https://dblp.org/rec/${p.key}.html` }]),
    ];
    const venueLong = (p.manual ? undefined : x?.venue) ?? long;
    return {
      ...p, preprints, links, award: x?.award,
      venueShort: x?.venueShort ?? (p.kind === 'thesis' ? 'PhD thesis' : short), venueLong, bibtex: bibtex(p, venueLong),
    };
  }).sort((a, b) => b.year - a.year || rank(a) - rank(b) || a.title.localeCompare(b.title));
}

const ORDER: Kind[] = ['thesis', 'journal', 'conference', 'book', 'editorship', 'other', 'preprint'];
const rank = (p: Pub) => ORDER.indexOf(p.kind);

export const venueLine = (p: Entry) =>
  [p.venueLong, p.kind === 'journal' && p.volume ? `vol. ${p.volume}${p.issue ? `(${p.issue})` : ''}` : '', p.pages ? `pp. ${p.pages}` : '', String(p.year)]
    .filter(Boolean).join(', ');
