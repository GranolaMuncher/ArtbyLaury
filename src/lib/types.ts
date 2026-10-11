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
  heroVideoUrl?: string;
  heroPoster?: SanityImage;
  heroTagline?: string;
  featuredCollection?: string; // slug
  contactEmail?: string;
  mailingListHeading?: string;
  mailingListText?: string;
}

export type RoomPreset = 'skylight' | 'grand' | 'fluorescent';

export interface GallerySpace {
  preset: RoomPreset;
  wallColor?: string;
  floor?: 'pale' | 'raw' | 'oak';
  light?: 'neutral' | 'cool' | 'warm';
}

export type SceneTransition = 'straight' | 'turnLeft' | 'turnRight' | 'aroundWall' | 'newRoom';
export type SceneWall = 'ahead' | 'left' | 'right' | 'freestanding' | 'backOfWall';

export interface WalkthroughScene {
  _key: string;
  transition: SceneTransition;
  wall?: SceneWall;
  visitors?: boolean;
  artwork: Artwork;
}

export interface Collection {
  _id: string;
  title: string;
  slug: string;
  year?: string;
  intro?: string;
  coverImage?: SanityImage;
  space?: GallerySpace;
  scenes: WalkthroughScene[];
}

export interface ArtistProfile {
  name?: string;
  portrait?: SanityImage;
  statement?: string;
  bio?: string;
  process?: string;
  instagram?: string;
}

/** Filter keys used on /works. A piece can match several (e.g. sold + prints). */
export type WorksFilter = 'all' | 'available' | 'archive' | 'prints';

export function filterKeysFor(a: Artwork): WorksFilter[] {
  const keys: WorksFilter[] = ['all'];
  if (a.status === 'available') keys.push('available');
  if (a.status === 'sold') keys.push('archive');
  if (a.hasPrints && a.printVariants?.length) keys.push('prints');
  return keys;
}

/** Prints that can actually be ordered. */
export const printsOnOffer = (a: Artwork) => (a.hasPrints ? (a.printVariants ?? []) : []);

/** The original can be bought online right now. */
export const originalBuyable = (a: Artwork) => a.status === 'available' && a.saleMode !== 'inquire' && !!a.price;
