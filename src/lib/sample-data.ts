/**
 * Placeholder content shown until PUBLIC_SANITY_PROJECT_ID is set.
 * Titles and images are stand-ins — real pieces are managed in Sanity Studio.
 */
import type { Artwork, Exhibition, PrintVariant, SanityImage } from './types';

const img = (name: string, w: number, h: number, alt: string): SanityImage => ({
  localSrc: `/samples/${name}.svg`,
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
    _id: 's1', title: 'Redwood Breath', slug: 'redwood-breath', category: 'original', isSold: false,
    saleMode: 'buy', price: 4800, year: 2026, medium: 'Acrylic and oil pastel on canvas', dimensions: '40 × 50 in',
    description: story, featured: true, image: img('redwood-breath', 800, 1000, 'Deep greens layered over pale ochre'),
  },
  {
    _id: 's2', title: 'Joshua Tree, Dusk', slug: 'joshua-tree-dusk', category: 'original', isSold: true,
    year: 2025, medium: 'Acrylic on canvas', dimensions: '30 × 40 in', price: 3600, saleMode: 'buy',
    description: story, featured: true, image: img('joshua-tree-dusk', 800, 1067, 'Terracotta and violet desert tones'),
  },
  {
    _id: 's3', title: 'Fog Over Big Sur', slug: 'fog-over-big-sur', category: 'original', isSold: false,
    saleMode: 'inquire', year: 2026, medium: 'Mixed media on linen', dimensions: '48 × 60 in',
    description: story, featured: true, image: img('fog-over-big-sur', 800, 1000, 'Soft grey-blue veils of colour'),
  },
  {
    _id: 's4', title: 'Anza-Borrego Bloom — Print', slug: 'anza-borrego-bloom-print', category: 'print', isSold: false,
    year: 2025, medium: 'Archival giclée print', dimensions: 'Multiple sizes',
    description: story, image: img('anza-borrego-bloom', 800, 800, 'Saffron and coral marks on cream'),
    printVariants: printSizes(140),
  },
  {
    _id: 's5', title: 'Still Water, Tahoe', slug: 'still-water-tahoe', category: 'original', isSold: true,
    year: 2024, medium: 'Acrylic on canvas', dimensions: '50 × 40 in', price: 5200, saleMode: 'buy',
    description: story, image: img('still-water-tahoe', 800, 640, 'Deep lake blues'),
  },
  {
    _id: 's6', title: 'Sage & Heat — Print', slug: 'sage-and-heat-print', category: 'print', isSold: false,
    year: 2025, medium: 'Archival giclée print', dimensions: 'Multiple sizes',
    description: story, featured: true, image: img('sage-and-heat', 800, 1067, 'Sage green against burnt terracotta'),
    printVariants: printSizes(140),
  },
  {
    _id: 's7', title: "Child's Play I", slug: 'childs-play-i', category: 'original', isSold: false,
    saleMode: 'buy', price: 2900, year: 2026, medium: 'Acrylic and crayon on paper', dimensions: '22 × 30 in',
    description: story, image: img('childs-play-i', 800, 1000, 'Bright primary colours, loose and playful'),
  },
  {
    _id: 's8', title: 'Quiet Ground', slug: 'quiet-ground', category: 'original', isSold: true,
    year: 2024, medium: 'Oil on canvas', dimensions: '36 × 45 in', price: 3900, saleMode: 'buy',
    description: story, image: img('quiet-ground', 800, 1000, 'Earth browns and warm umber'),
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
