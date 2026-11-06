/**
 * Adds an X-Robots-Tag header to every page and API response while the site
 * is in preview (sample works) or on the private workers.dev address. Pages
 * also carry a robots meta tag; the header covers non-HTML responses too.
 * Static files (the sample images) get theirs from public/_headers.
 */
import { defineMiddleware } from 'astro:middleware';
import { keepOutOfSearch, inPreview, isPreviewHost } from './lib/preview';

// Pages the public can reach while the site is in preview (the rest go to the holding page).
const OPEN_PATHS = ['/', '/while-you-wait', '/contact', '/newsletter', '/privacy', '/terms', '/shipping-returns', '/in-person', '/sitemap.xml', '/404'];
const OPEN_PREFIXES = ['/api/', '/checkout/'];
const isOpen = (path: string) => {
  const p = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return OPEN_PATHS.includes(p) || OPEN_PREFIXES.some((x) => p.startsWith(x));
};

export const onRequest = defineMiddleware(async (context, next) => {
  if (inPreview() && !isPreviewHost(context.url) && !isOpen(context.url.pathname)) {
    return context.redirect('/', 302);
  }
  const response = await next();
  if (keepOutOfSearch(context.url)) {
    try {
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    } catch {
      // Some responses (e.g. redirects) have read-only headers; they aren't indexed anyway.
    }
  }
  return response;
});
