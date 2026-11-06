/**
 * Turns a video link into something the page can play:
 *   - a direct file (.mp4 / .webm / .mov / .m4v), e.g. on Cloudflare R2 → <video>
 *   - a YouTube link (watch, youtu.be, embed) → muted, looping iframe
 *   - a Cloudflare Stream link → muted, looping iframe
 * Anything else is tried as a file.
 */
export type VideoSource = { kind: 'file'; url: string } | { kind: 'iframe'; url: string } | null;

export function resolveVideo(url?: string): VideoSource {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, '');

  if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return { kind: 'file', url };

  if (host === 'youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    const id = host === 'youtu.be' ? u.pathname.slice(1) : (u.searchParams.get('v') ?? u.pathname.split('/').pop());
    if (!id) return null;
    const params = new URLSearchParams({
      autoplay: '1', mute: '1', loop: '1', playlist: id, controls: '0',
      modestbranding: '1', playsinline: '1', rel: '0', disablekb: '1', iv_load_policy: '3',
    });
    return { kind: 'iframe', url: `https://www.youtube-nocookie.com/embed/${id}?${params}` };
  }

  if (host.endsWith('cloudflarestream.com') || host === 'iframe.videodelivery.net' || host === 'videodelivery.net') {
    const id = u.pathname.split('/').filter(Boolean).find((p) => /^[a-f0-9]{32}$/i.test(p));
    if (!id) return null;
    const base = host.endsWith('cloudflarestream.com') ? `https://${u.hostname}` : 'https://iframe.videodelivery.net';
    const prefix = host.endsWith('cloudflarestream.com') ? `${base}/${id}/iframe` : `${base}/${id}`;
    return { kind: 'iframe', url: `${prefix}?autoplay=true&muted=true&loop=true&controls=false&preload=auto` };
  }

  return { kind: 'file', url };
}
