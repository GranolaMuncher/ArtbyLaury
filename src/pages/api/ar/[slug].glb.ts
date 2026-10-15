/**
 * GET /api/ar/[slug].glb — the painting as a 3D model at its real size, for
 * "View on your wall" (src/components/ViewOnWall.astro). Built on request
 * from the artwork's image and dimensions; see src/lib/ar-model.ts.
 */
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getArtwork } from '../../../lib/sanity';
import { jpegUrl } from '../../../lib/image';
import { buildPaintingGlb, isJpeg } from '../../../lib/ar-model';

export const prerender = false;

export const GET: APIRoute = async ({ params, url }) => {
  const artwork = params.slug ? await getArtwork(params.slug) : null;
  if (!artwork?.width || !artwork.height) return new Response('Not found', { status: 404 });

  const src = jpegUrl(artwork.image);
  if (!src) return new Response('Not found', { status: 404 });
  // Sample images are this Worker's own static files.
  const res = src.startsWith('/') ? await env.ASSETS.fetch(new URL(src, url.origin)) : await fetch(src);
  const jpeg = new Uint8Array(await res.arrayBuffer());
  if (!res.ok || !isJpeg(jpeg)) {
    console.error('[ar] Could not load a JPEG for', artwork.slug, res.status);
    return new Response('Image unavailable', { status: 502 });
  }

  const glb = buildPaintingGlb(
    { width: artwork.width, height: artwork.height, depth: artwork.depth, framed: artwork.framed },
    jpeg,
    artwork.title,
  );
  return new Response(glb, {
    headers: {
      'Content-Type': 'model/gltf-binary',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
};
