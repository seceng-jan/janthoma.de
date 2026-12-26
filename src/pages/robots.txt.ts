import type { APIRoute } from 'astro';

/** Test hosts are hidden from search engines; the real domain is open. */
export const GET: APIRoute = ({ site }) =>
  new Response(
    site?.hostname === 'janthoma.de' ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site)}\n` : 'User-agent: *\nDisallow: /\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
