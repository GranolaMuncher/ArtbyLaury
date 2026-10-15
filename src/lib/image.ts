import { createImageUrlBuilder } from '@sanity/image-url';
import { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } from 'astro:env/server';
import type { SanityImage } from './types';

const builder = PUBLIC_SANITY_PROJECT_ID
  ? createImageUrlBuilder({ projectId: PUBLIC_SANITY_PROJECT_ID, dataset: PUBLIC_SANITY_DATASET })
  : null;

const DEFAULT_WIDTHS = [480, 720, 960, 1280, 1600, 2000, 2600];

export interface ImageSet {
  src: string;
  srcset?: string;
  width: number;
  height: number;
  lqip?: string;
}

/**
 * Responsive image URLs from Sanity's image CDN (auto WebP/AVIF, resized at
 * the edge). Art is never cropped unless an aspect ratio is requested.
 */
export function imageSet(
  image: SanityImage,
  opts: { widths?: number[]; aspect?: number; quality?: number } = {},
): ImageSet {
  const dims = image.asset?.metadata?.dimensions;
  const naturalW = dims?.width ?? 1600;
  const naturalH = dims?.height ?? 2000;
  const aspect = opts.aspect ?? naturalW / naturalH;

  if (image.localSrc || !builder) {
    return { src: image.localSrc ?? '', width: 1600, height: Math.round(1600 / aspect) };
  }

  const widths = (opts.widths ?? DEFAULT_WIDTHS).filter((w) => w <= naturalW * 1.05);
  if (!widths.length) widths.push(naturalW);
  const url = (w: number) => {
    let b = builder.image(image).width(w).auto('format').quality(opts.quality ?? 82);
    if (opts.aspect) b = b.height(Math.round(w / opts.aspect)).fit('crop');
    return b.url();
  };
  const largest = widths[widths.length - 1];

  return {
    src: url(Math.min(1600, largest)),
    srcset: widths.map((w) => `${url(w)} ${w}w`).join(', '),
    width: largest,
    height: Math.round(largest / aspect),
    lqip: image.asset?.metadata?.lqip,
  };
}

/** A single URL, e.g. for Stripe Checkout product images or Open Graph. */
export function imageUrl(image: SanityImage | undefined, width = 1200): string | undefined {
  if (!image) return undefined;
  if (image.localSrc || !builder) return image.localSrc;
  return builder.image(image).width(width).auto('format').url();
}

/** A JPEG no wider or taller than `max`, e.g. as the texture for the AR model. */
export function jpegUrl(image: SanityImage, max = 2048): string | undefined {
  if (image.localSrc || !builder) return image.localSrc;
  return builder.image(image).width(max).height(max).fit('max').format('jpg').quality(85).url();
}
