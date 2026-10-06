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

export type Category = 'original' | 'print';
export type SaleMode = 'buy' | 'inquire';

export interface PrintVariant {
  _key: string;
  label: string; // e.g. '12 × 16 in — Giclée on Hahnemühle Photo Rag'
  price: number; // USD, whole dollars
  creativehubProductId?: string;
  creativehubPrintOptionId?: string;
}

export interface Artwork {
  _id: string;
  title: string;
  slug: string;
  category: Category;
  isSold: boolean;
  saleMode?: SaleMode; // originals only
  price?: number; // originals only, USD
  year?: number;
  medium?: string;
  dimensions?: string;
  description?: string;
  image: SanityImage;
  gallery?: SanityImage[];
  printVariants?: PrintVariant[];
  featured?: boolean;
}

export interface Exhibition {
  _id: string;
  title: string;
  kind: 'solo' | 'group' | 'fair' | 'residency' | 'award' | 'education';
  venue?: string;
  city?: string;
  startDate: string; // YYYY-MM or YYYY-MM-DD
  note?: string;
}

export interface SiteSettings {
  heroVideoUrl?: string;
  heroPoster?: SanityImage;
  heroTagline?: string;
}

/** Filter keys used on /works. */
export type WorksFilter = 'all' | 'available' | 'archive' | 'prints';

export function filterKeysFor(a: Artwork): WorksFilter[] {
  const keys: WorksFilter[] = ['all'];
  if (a.category === 'print') keys.push('prints');
  else if (a.isSold) keys.push('archive');
  else keys.push('available');
  return keys;
}
