/**
 * Adds an X-Robots-Tag header to every page and API response while the site
 * is in preview (sample works) or on the private workers.dev address. Pages
 * also carry a robots meta tag; the header covers non-HTML responses too.
 * Static files (the sample images) get theirs from public/_headers.
 */
import { defineMiddleware } from 'astro:middleware';
import { keepOutOfSearch } from './lib/preview';

export const onRequest = defineMiddleware(async (context, next) => {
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
