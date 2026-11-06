/**
 * Preview mode. Until launch, artbylaury.com shows a "Preview" banner, keeps
 * search engines out and doesn't sell anything. Launch takes two settings:
 *
 *   PUBLIC_SANITY_PROJECT_ID  build variable: real works from Sanity instead
 *                             of the sample works
 *   SITE_LAUNCHED=yes         runtime variable: opens the site (buying,
 *                             indexing, sitemap) and removes the banner
 *
 * So the real works can be loaded and checked on the live site, still in
 * preview, before Stripe goes live. The private workers.dev address (and
 * local dev) always allows buying, for Stripe test purchases, and is never
 * indexed.
 */
import { SITE_LAUNCHED } from 'astro:env/server';
import { sanityConfigured } from './sanity';

/** The site is showing the sample works, not Laury's. */
export const sampleContent = !sanityConfigured;

/** Real works and the launch switch on. Read per request (runtime variable). */
export const isLaunched = () => sanityConfigured && SITE_LAUNCHED === 'yes';

/** Banner on, buying off on the public site, search engines kept out. */
export const inPreview = () => !isLaunched();

/** The private workers.dev address (and local dev): never indexed. */
export const isPreviewHost = (url: URL) =>
  url.hostname.endsWith('.workers.dev') || url.hostname === 'localhost' || url.hostname === '127.0.0.1';

/** Buying works once launched, and always on the private preview address. */
export const buyingOpen = (url: URL) => isLaunched() || isPreviewHost(url);

/** Search engines are told to stay away. */
export const keepOutOfSearch = (url: URL) => inPreview() || isPreviewHost(url);
