import type { Artwork } from './types';
import { originalBuyable, printsOnOffer, variantAvailable } from './types';
import { formatPrice } from './format';

/**
 * The short availability line shown on wall labels and shop cards,
 * following gallery convention: a red dot means sold.
 */
export function availabilityLabel(a: Artwork): { text: string; soldDot: boolean } {
  const prints = printsOnOffer(a).filter(variantAvailable);
  const printsFrom = prints.length ? Math.min(...prints.map((v) => v.price)) : undefined;
  const printsText = printsFrom ? `Prints from ${formatPrice(printsFrom)}` : undefined;

  if (a.status === 'sold') return { text: printsText ? `Sold · ${printsText}` : 'Sold', soldDot: true };
  if (a.status === 'notForSale') return { text: printsText ? 'Prints available' : 'Private collection', soldDot: false };
  if (originalBuyable(a)) return { text: formatPrice(a.price!), soldDot: false };
  return { text: 'Price on request', soldDot: false };
}
