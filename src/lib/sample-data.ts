/**
 * Placeholder content shown until PUBLIC_SANITY_PROJECT_ID is set.
 * Titles and images are stand-ins — real pieces are managed in Sanity Studio.
 */
import type { Artwork, Collection, Exhibition, PrintVariant, SanityImage } from './types';

const img = (name: string, w: number, h: number, alt: string): SanityImage => ({
  localSrc: `/samples/${name}.jpg`,
  alt,
  asset: { metadata: { dimensions: { width: w, height: h, aspectRatio: w / h } } },
});

const printSizes = (base: number): PrintVariant[] => [
  { _key: 's', label: '8 × 10 in — Giclée, Hahnemühle Photo Rag', price: base },
  { _key: 'm', label: '12 × 16 in — Giclée, Hahnemühle Photo Rag', price: base + 90 },
  { _key: 'l', label: '18 × 24 in — Giclée, Hahnemühle Photo Rag', price: base + 210 },
];

const story =
  'Begun without a plan, this painting grew out of a single feeling and was followed, layer by layer, until it settled. ' +
  'Placeholder description — replace in Sanity Studio.';

export const sampleArtworks: Artwork[] = [
  {
    _id: 's1', title: 'Redwood Breath', slug: 'redwood-breath', status: 'available', saleMode: 'buy', price: 4800,
    year: 2026, medium: 'Acrylic and oil pastel on canvas', width: 40, height: 50, depth: 1.5,
    framed: { width: 42, height: 52, depth: 2.5 }, description: story, featured: true,
    hasPrints: true, printVariants: printSizes(140),
    image: img('redwood-breath', 800, 1000, 'Deep greens layered over pale ochre'),
  },
  {
    _id: 's2', title: 'Joshua Tree, Dusk', slug: 'joshua-tree-dusk', status: 'sold', price: 3600,
    year: 2025, medium: 'Acrylic on canvas', width: 30, height: 40, depth: 1.5, description: story, featured: true,
    hasPrints: true, printVariants: printSizes(140),
    image: img('joshua-tree-dusk', 800, 1067, 'Terracotta and violet desert tones'),
  },
  {
    _id: 's3', title: 'Fog Over Big Sur', slug: 'fog-over-big-sur', status: 'available', saleMode: 'inquire',
    year: 2026, medium: 'Mixed media on linen', width: 48, height: 60, depth: 2, description: story, featured: true,
    image: img('fog-over-big-sur', 800, 1000, 'Soft grey-blue veils of colour'),
  },
  {
    _id: 's4', title: 'Anza-Borrego Bloom', slug: 'anza-borrego-bloom', status: 'notForSale',
    year: 2025, medium: 'Acrylic on canvas', width: 36, height: 36, depth: 1.5, description: story,
    hasPrints: true, printVariants: printSizes(140),
    image: img('anza-borrego-bloom', 800, 800, 'Saffron and coral marks on cream'),
  },
  {
    _id: 's5', title: 'Still Water, Tahoe', slug: 'still-water-tahoe', status: 'sold', price: 5200,
    year: 2024, medium: 'Acrylic on canvas', width: 50, height: 40, depth: 1.5, description: story,
    image: img('still-water-tahoe', 800, 640, 'Deep lake blues'),
  },
  {
    _id: 's6', title: 'Sage & Heat', slug: 'sage-and-heat', status: 'available', saleMode: 'buy', price: 3200,
    year: 2025, medium: 'Acrylic on canvas', width: 30, height: 40, depth: 1.5, description: story, featured: true,
    hasPrints: true, printVariants: printSizes(140),
    image: img('sage-and-heat', 800, 1067, 'Sage green against burnt terracotta'),
  },
  {
    _id: 's7', title: "Child's Play I", slug: 'childs-play-i', status: 'available', saleMode: 'buy', price: 1400,
    year: 2026, medium: 'Acrylic and crayon on paper', width: 11, height: 14, description: story,
    image: img('childs-play-i', 800, 1000, 'Bright primary colours, loose and playful'),
  },
  {
    _id: 's8', title: 'Quiet Ground', slug: 'quiet-ground', status: 'sold', price: 3900,
    year: 2024, medium: 'Oil on canvas', width: 36, height: 45, depth: 1.5, description: story,
    image: img('quiet-ground', 800, 1000, 'Earth browns and warm umber'),
  },
];

const byId = (id: string) => sampleArtworks.find((a) => a._id === id)!;

/** A five-stop sample walk in the Skylight hall (placeholder until real collections exist). */
export const sampleCollections: Collection[] = [
  {
    _id: 'c1',
    title: 'California Light',
    slug: 'california-light',
    year: '2024–2026',
    intro: 'Forests, deserts and coastline, remembered as feeling rather than view. Placeholder collection — create real ones in Sanity Studio.',
    space: { preset: 'skylight', floor: 'pale', light: 'neutral' },
    scenes: [
      { _key: 'k1', transition: 'straight', wall: 'freestanding', artwork: byId('s3') },
      { _key: 'k2', transition: 'turnRight', wall: 'right', visitors: true, artwork: byId('s1') },
      { _key: 'k3', transition: 'aroundWall', wall: 'freestanding', artwork: byId('s7') },
      { _key: 'k4', transition: 'aroundWall', wall: 'backOfWall', artwork: byId('s2') },
      { _key: 'k5', transition: 'newRoom', wall: 'ahead', visitors: true, artwork: byId('s5') },
    ],
  },
];

export const sampleExhibitions: Exhibition[] = [
  {
    _id: 'e1', title: "Child's Play", kind: 'solo', venue: 'Venue to be confirmed', city: 'Mountain View, CA',
    startDate: '2026-09',
  },
  {
    _id: 'e2', title: 'M.A., Psychology', kind: 'education', venue: 'University name', startDate: '2000',
    note: 'Placeholder — edit in Sanity Studio',
  },
];
