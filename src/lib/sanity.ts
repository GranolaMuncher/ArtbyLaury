import { createClient, type SanityClient } from '@sanity/client';
import { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } from 'astro:env/server';
import type { Artwork, Exhibition, SiteSettings } from './types';
import { sampleArtworks, sampleExhibitions } from './sample-data';

const API_VERSION = '2025-10-01';

export const sanityConfigured = Boolean(PUBLIC_SANITY_PROJECT_ID);

/** Read client. Uses Sanity's API CDN (fast, cached, free-tier friendly). */
export const sanity: SanityClient | null = sanityConfigured
  ? createClient({
      projectId: PUBLIC_SANITY_PROJECT_ID!,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: API_VERSION,
      useCdn: true,
    })
  : null;

/** Uncached client for anything money-related (price, sold status). */
export function freshClient(token?: string): SanityClient | null {
  if (!sanityConfigured) return null;
  return createClient({
    projectId: PUBLIC_SANITY_PROJECT_ID!,
    dataset: PUBLIC_SANITY_DATASET,
    apiVersion: API_VERSION,
    useCdn: false,
    token,
  });
}

// ---------- GROQ ------------------------------------------------------------

const imageFields = /* groq */ `
  ...,
  "alt": coalesce(alt, ""),
  asset->{ _id, url, metadata { lqip, dimensions } }
`;

const artworkFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  category,
  "isSold": coalesce(isSold, false),
  saleMode,
  price,
  year,
  medium,
  dimensions,
  description,
  featured,
  image { ${imageFields} },
  gallery[] { ${imageFields} },
  printVariants[] { _key, label, price, creativehubProductId, creativehubPrintOptionId }
`;

const ALL_ARTWORKS = /* groq */ `
  *[_type == "artwork" && defined(slug.current)]
    | order(coalesce(orderRank, 9999) asc, year desc, _createdAt desc) { ${artworkFields} }
`;

const ARTWORK_BY_SLUG = /* groq */ `
  *[_type == "artwork" && slug.current == $slug][0] { ${artworkFields} }
`;

const EXHIBITIONS = /* groq */ `
  *[_type == "exhibition"] | order(startDate desc) {
    _id, title, kind, venue, city, startDate, note
  }
`;

const SETTINGS = /* groq */ `
  *[_type == "siteSettings"][0] { heroVideoUrl, heroTagline, heroPoster { ${imageFields} } }
`;

// ---------- Queries (fall back to sample data when Sanity isn't set up) ------

export async function getArtworks(): Promise<Artwork[]> {
  if (!sanity) return sampleArtworks;
  return sanity.fetch<Artwork[]>(ALL_ARTWORKS);
}

export async function getFeaturedArtworks(limit = 4): Promise<Artwork[]> {
  const all = await getArtworks();
  const featured = all.filter((a) => a.featured);
  return (featured.length ? featured : all).slice(0, limit);
}

export async function getArtwork(slug: string, opts: { fresh?: boolean } = {}): Promise<Artwork | null> {
  if (!sanity) return sampleArtworks.find((a) => a.slug === slug) ?? null;
  const client = opts.fresh ? freshClient()! : sanity;
  return client.fetch<Artwork | null>(ARTWORK_BY_SLUG, { slug });
}

export async function getExhibitions(): Promise<Exhibition[]> {
  if (!sanity) return sampleExhibitions;
  const list = await sanity.fetch<Exhibition[]>(EXHIBITIONS);
  return list.length ? list : sampleExhibitions;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!sanity) return {};
  return (await sanity.fetch<SiteSettings | null>(SETTINGS)) ?? {};
}
