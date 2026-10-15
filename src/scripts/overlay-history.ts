/**
 * Back-button support for full-screen overlays (Step closer, View on your
 * wall). Opening one adds a history entry and a query parameter to the
 * address (e.g. ?work=redwood-breath), so the browser's back button, a back
 * swipe or Alt+← closes it instead of leaving the page, forward reopens it,
 * and the address can be shared or refreshed. Overlays can nest (View on your
 * wall inside Step closer); back closes the innermost first.
 *
 * Astro's router also listens for popstate and would reload the page for a
 * change of query, so our listener runs first (capture) and stops it for
 * entries that only open or close an overlay on this page.
 */

interface Overlay {
  dialog: HTMLDialogElement;
  param: string;
  value: string;
  show: () => void;
}

const STATE_KEY = 'ablOverlays';
const overlays = new Map<string, Overlay>();
const open: string[] = []; // open overlays, innermost last
let pagePath = '';
let swallowNextPop = false;
let restoreQueued = false;

const stateKeys = (state: unknown): string[] => ((state as Record<string, unknown> | null)?.[STATE_KEY] as string[]) ?? [];

function urlWith(keys: string[]) {
  const url = new URL(location.href);
  overlays.forEach((o) => url.searchParams.delete(o.param));
  keys.forEach((k) => url.searchParams.set(overlays.get(k)!.param, overlays.get(k)!.value));
  return url;
}

/** Register an overlay on the current page. Call on every astro:page-load. */
export function registerOverlay(key: string, overlay: Overlay) {
  if (location.pathname !== pagePath) {
    overlays.clear();
    open.length = 0;
    pagePath = location.pathname;
  }
  overlays.set(key, overlay);
  overlay.dialog.addEventListener('close', () => onClosed(key));
  if (!restoreQueued) {
    restoreQueued = true;
    setTimeout(restoreFromUrl);
  }
}

/** Open an overlay and add its history entry. */
export function openOverlay(key: string) {
  const overlay = overlays.get(key);
  if (!overlay || open.includes(key)) return;
  overlay.show();
  open.push(key);
  history.pushState({ ...history.state, [STATE_KEY]: [...open] }, '', urlWith(open));
}

// Closed by its own Back/Close button, Esc or a backdrop click: step back
// past its history entry so the address and history match again.
function onClosed(key: string) {
  const i = open.indexOf(key);
  if (i === -1) return;
  open.splice(i);
  if (stateKeys(history.state).includes(key)) {
    swallowNextPop = true;
    history.back();
  }
}

addEventListener(
  'popstate',
  (e) => {
    if (swallowNextPop) {
      swallowNextPop = false;
      e.stopImmediatePropagation();
      return;
    }
    const target = stateKeys(e.state);
    const ours = location.pathname === pagePath && (open.length > 0 || target.length > 0) && target.every((k) => overlays.has(k));
    if (!ours) return; // a real page change: Astro handles it
    e.stopImmediatePropagation();
    // Close what the entry doesn't have (innermost first), then open what it does.
    // dialog.close() fires 'close' later (a queued task), so take each off the
    // list first; onClosed then finds nothing to do.
    while (open.length && !target.includes(open[open.length - 1])) overlays.get(open.pop()!)!.dialog.close();
    target.filter((k) => !open.includes(k)).forEach((k) => {
      overlays.get(k)!.show();
      open.push(k);
    });
  },
  { capture: true },
);

// A new page is coming in: this page's overlays are gone.
document.addEventListener('astro:before-swap', () => {
  overlays.clear();
  open.length = 0;
  pagePath = '';
});

// Arriving with ?work=… (a shared link, a refresh, or back from another page):
// open the overlays it names. A fresh link gets an entry for the page beneath,
// so back closes the overlay rather than leaving.
function restoreFromUrl() {
  restoreQueued = false;
  const params = new URLSearchParams(location.search);
  const depth = (o: Overlay) => (o.dialog.parentElement?.closest('dialog') ? 1 : 0);
  const wanted = [...overlays.entries()]
    .filter(([, o]) => params.get(o.param) === o.value)
    .sort(([, a], [, b]) => depth(a) - depth(b))
    .map(([k]) => k)
    // A nested overlay only opens with the one around it.
    .filter((k, _, all) => {
      const parent = overlays.get(k)!.dialog.parentElement?.closest('dialog');
      return !parent || all.some((p) => overlays.get(p)!.dialog === parent);
    });
  if (!wanted.length) return;
  if (stateKeys(history.state).length) {
    wanted.forEach((k) => {
      overlays.get(k)!.show();
      open.push(k);
    });
  } else {
    history.replaceState(history.state, '', urlWith([]));
    wanted.forEach(openOverlay);
  }
}
