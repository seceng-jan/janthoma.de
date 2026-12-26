import type { APIRoute } from 'astro';
import { getPublications } from '../lib/publications';

/** All publications (incl. preprints of published papers) as one BibTeX file. */
export const GET: APIRoute = async () => {
  const pubs = await getPublications();
  return new Response(pubs.map((p) => p.bibtex).join('\n\n') + '\n', { headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' } });
};
