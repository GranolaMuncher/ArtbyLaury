/**
 * GET /sitemap.xml — every public page, for search engines (listed in
 * public/robots.txt). Artworks and collections come from Sanity, so new work
 * appears here as soon as it's published.
 */
import type { APIRoute } from 'astro';
import { getArtworks, getCollections } from '../lib/sanity';
import { sampleContent } from '../lib/preview';

export const prerender = false;

const PAGES = ['/', '/works', '/collections', '/about', '/contact', '/newsletter', '/shipping-returns', '/terms', '/privacy'];

const xml = (urls: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

export const GET: APIRoute = async ({ site }) => {
  // In preview (sample works) every page is noindex, so list nothing until launch.
  if (sampleContent) {
    return new Response(xml(''), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
  }
  const [artworks, collections] = await Promise.all([getArtworks(), getCollections()]);
  const paths = [
    ...PAGES,
    ...collections.filter((c) => c.artworks.length).map((c) => `/collections/${c.slug}`),
    ...artworks.map((a) => `/artwork/${a.slug}`),
  ];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  return new Response(xml(urls), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
};
