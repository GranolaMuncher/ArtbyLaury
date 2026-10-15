/**
 * schema.org structured data (JSON-LD) so search engines understand the
 * artist, each work and its price. Rendered by BaseLayout's `jsonLd` prop.
 * Check changes with Google's Rich Results Test.
 */
import { site } from '../config/site';
import type { Artwork, Collection } from './types';
import { originalBuyable } from './types';
import { imageUrl } from './image';

type Json = Record<string, unknown>;

const SITE = 'https://artbylaury.com';
const abs = (path: string) => new URL(path, SITE).href;
const ARTIST_ID = `${SITE}/#artist`;

/** Only a real profile link (the config holds a bare placeholder until one is set). */
const instagram = () => (/instagram\.com\/[^/]+/.test(site.instagram) ? [site.instagram] : []);

export function artist(): Json {
  return {
    '@type': 'Person',
    '@id': ARTIST_ID,
    name: site.name,
    url: abs('/about'),
    jobTitle: 'Artist',
    description: site.description,
    homeLocation: { '@type': 'Place', name: site.location },
    ...(instagram().length ? { sameAs: instagram() } : {}),
  };
}

export function website(): Json {
  return {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: site.title,
    url: abs('/'),
    publisher: { '@id': ARTIST_ID },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) })),
  };
}

const inches = (n?: number) => (n ? { '@type': 'Distance', name: `${n} in` } : undefined);

/**
 * One work. An original with a price is also a Product with an Offer, so
 * Google can show price and availability; a sold one keeps its last price
 * marked SoldOut.
 */
export function artwork(a: Artwork): Json {
  const url = abs(`/artwork/${a.slug}`);
  const images = [a.image, ...(a.gallery ?? [])].map((img) => imageUrl(img, 1600)).filter(Boolean).map((src) => abs(src!));
  const priced = Boolean(a.price) && (originalBuyable(a) || a.status === 'sold');

  return {
    '@type': priced ? ['VisualArtwork', 'Product'] : 'VisualArtwork',
    '@id': `${url}#work`,
    name: a.title,
    url,
    image: images,
    description: a.description,
    creator: { '@id': ARTIST_ID },
    artform: 'Painting',
    artMedium: a.medium,
    dateCreated: a.year ? String(a.year) : undefined,
    width: inches(a.width),
    height: inches(a.height),
    depth: inches(a.depth),
    ...(priced
      ? {
          brand: { '@type': 'Brand', name: site.name },
          offers: {
            '@type': 'Offer',
            url,
            price: a.price,
            priceCurrency: 'USD',
            availability: a.status === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@id': ARTIST_ID },
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              applicableCountry: 'US',
              returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
              merchantReturnDays: 14,
              returnMethod: 'https://schema.org/ReturnByMail',
              returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
              merchantReturnLink: abs('/shipping-returns'),
            },
          },
        }
      : {}),
  };
}

export function collection(c: Collection): Json {
  const url = abs(`/collections/${c.slug}`);
  return {
    '@type': 'CollectionPage',
    '@id': url,
    name: c.title,
    url,
    description: c.intro ?? c.subtitle,
    author: { '@id': ARTIST_ID },
    hasPart: c.artworks.map((a) => ({ '@type': 'VisualArtwork', name: a.title, url: abs(`/artwork/${a.slug}`) })),
  };
}

/** A @graph of nodes, ready for <script type="application/ld+json">. Escapes `<` so text can't close the tag. */
export function toJsonLd(nodes: Json[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
