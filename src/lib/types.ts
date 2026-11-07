export interface SanityImage {
  _type?: 'image';
  asset: {
    _id?: string;
    _ref?: string;
    url?: string;
    metadata?: {
      lqip?: string;
      dimensions?: { width: number; height: number; aspectRatio: number };
    };
  };
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
  alt?: string;
  /** Local placeholder used by the sample data when Sanity isn't configured. */
  localSrc?: string;
}

export type ArtworkStatus = 'available' | 'sold' | 'notForSale';
export type SaleMode = 'buy' | 'inquire';

export interface PrintVariant {
  _key: string;
  label: string; // e.g. '12 × 16 in — Giclée on Hahnemühle Photo Rag'
  price: number; // USD, whole dollars
  creativehubSku?: string;
  /** Open (default) or limited edition. Creativehub numbers limited prints. */
  edition?: 'open' | 'limited';
  editionSize?: number;
  /** Counted by the Stripe webhook for website sales; editable in Studio. */
  editionSold?: number;
  /** Set in Studio to stop selling this size. */
  soldOut?: boolean;
}

export interface Dimensions {
  width?: number; // inches
  height?: number;
  depth?: number;
}

export interface Artwork extends Dimensions {
  _id: string;
  title: string;
  slug: string;
  status: ArtworkStatus;
  saleMode?: SaleMode; // when available
  price?: number; // original, USD
  year?: number;
  medium?: string;
  framed?: Dimensions;
  description?: string;
  image: SanityImage;
  gallery?: SanityImage[];
  hasPrints?: boolean;
  printVariants?: PrintVariant[];
  featured?: boolean;
  collections?: { title: string; slug: string }[];
}

export interface Exhibition {
  _id: string;
  title: string;
  kind: 'solo' | 'group' | 'fair' | 'residency' | 'award' | 'education';
  venue?: string;
  city?: string;
  startDate: string; // YYYY, YYYY-MM or YYYY-MM-DD
  endDate?: string;
  link?: string;
  note?: string;
}

export interface SiteSettings {
  heroImage?: SanityImage;
  heroShowText?: boolean;
  welcomeText?: string;
  heroVideoUrl?: string;
  heroPoster?: SanityImage;
  heroTagline?: string;
  featuredCollection?: string; // slug
  contactEmail?: string;
  mailingListHeading?: string;
  mailingListText?: string;
}

export interface Collection {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  year?: string;
  intro?: string;
  coverImage?: SanityImage;
  artworks: Artwork[];
}

export interface ArtistProfile {
  name?: string;
  headline?: string;
  headlineEmphasis?: string;
  lead?: string;
  portrait?: SanityImage & { caption?: string };
  statement?: string;
  bio?: string;
  pillars?: { _key: string; title: string; text?: string }[];
  process?: string;
  processImages?: (SanityImage & { _key: string; caption?: string })[];
  press?: { _key: string; title: string; publication?: string; date?: string; url?: string }[];
  instagram?: string;
}

/** Filter keys used on /works. A piece can match several (e.g. sold + prints). */
export type WorksFilter = 'all' | 'available' | 'archive' | 'prints';

export function filterKeysFor(a: Artwork): WorksFilter[] {
  const keys: WorksFilter[] = ['all'];
  if (a.status === 'available') keys.push('available');
  if (a.status === 'sold') keys.push('archive');
  if (printsOnOffer(a).some(variantAvailable)) keys.push('prints');
  return keys;
}

/** Prints that can actually be ordered. */
export const printsOnOffer = (a: Artwork) => (a.hasPrints ? (a.printVariants ?? []) : []);

/** A print size that can still be bought (not sold out, limited edition not used up). */
export const variantAvailable = (v: PrintVariant) =>
  !v.soldOut && !(v.edition === 'limited' && typeof v.editionSize === 'number' && (v.editionSold ?? 0) >= v.editionSize);

/** Prints of a limited size still available on the website (undefined for open editions). */
export const editionRemaining = (v: PrintVariant) =>
  v.edition === 'limited' && typeof v.editionSize === 'number' ? Math.max(0, v.editionSize - (v.editionSold ?? 0)) : undefined;

/** The size label as shown: drops a typed "(Limited Edition)", since the edition line says it. */
export const printLabel = (v: PrintVariant) =>
  v.edition === 'limited' ? v.label.replace(/\s*\(limited edition\)\s*$/i, '') : v.label;

/** "Limited edition of 25" / "Open edition". */
export const editionLabel = (v: PrintVariant) =>
  v.edition === 'limited' ? `Limited edition${v.editionSize ? ` of ${v.editionSize}` : ''}` : 'Open edition';

/** The original can be bought online right now. */
export const originalBuyable = (a: Artwork) => a.status === 'available' && a.saleMode !== 'inquire' && !!a.price;
