/**
 * Preview mode: while the site shows the sample artworks (no Sanity project
 * ID set), artbylaury.com shows a "Preview" banner, keeps search engines out
 * and doesn't sell the placeholder works. Setting PUBLIC_SANITY_PROJECT_ID
 * turns all of it off at once.
 */
import { sanityConfigured } from './sanity';

/** The site is showing sample works, not Laury's. */
export const sampleContent = !sanityConfigured;

/** The private workers.dev address (and local dev): never indexed. */
export const isPreviewHost = (url: URL) =>
  url.hostname.endsWith('.workers.dev') || url.hostname === 'localhost' || url.hostname === '127.0.0.1';

/**
 * Buying is off on the public site while it shows sample works. The private
 * preview address keeps it on, so Stripe test purchases still work there.
 */
export const buyingOpen = (url: URL) => !sampleContent || isPreviewHost(url);

/** Search engines are told to stay away. */
export const keepOutOfSearch = (url: URL) => sampleContent || isPreviewHost(url);
