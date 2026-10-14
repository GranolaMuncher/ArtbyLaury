/**
 * Step closer: open an artwork's full-screen detail view from anywhere on a
 * page. Triggers carry `data-step-closer="<key>"`; the matching dialog is
 * `#closer-<key>`. The image grows from `[data-step-closer-image="<key>"]`
 * when present. Esc or "Back" closes it and leaves the page where it was.
 */
import { gsap } from 'gsap';
import { motionEnabled } from './motion';

let cleanups: (() => void)[] = [];

function loadImages(root: Element | null | undefined) {
  root?.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src!;
    img.removeAttribute('data-src');
    img.removeAttribute('data-srcset');
  });
}

function setup(root: HTMLElement) {
  const doc = document.documentElement;
  const onClick = (e: Event) => {
    const target = e.target as HTMLElement;

    const opener = target.closest<HTMLElement>('[data-step-closer]');
    if (opener) {
      const key = opener.dataset.stepCloser!;
      const dialog = document.getElementById(`closer-${key}`) as HTMLDialogElement | null;
      if (!dialog) return;
      loadImages(dialog.querySelector('.zoom-view')?.parentElement ?? dialog);
      const from = root.querySelector<HTMLElement>(`[data-step-closer-image="${key}"]`)?.getBoundingClientRect();
      dialog.showModal();
      doc.style.overflow = 'hidden';
      const to = dialog.querySelector<HTMLElement>('[data-closer-image]');
      if (motionEnabled() && from && to && from.width > 0) {
        const r = to.getBoundingClientRect();
        gsap.from(to, {
          x: from.left - r.left,
          y: from.top - r.top,
          scaleX: from.width / r.width,
          scaleY: from.height / r.height,
          transformOrigin: '0 0',
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform',
        });
        gsap.from(dialog.querySelector('.step-closer-text'), { autoAlpha: 0, y: 16, duration: 0.6, delay: 0.25 });
      }
      return;
    }

    if (target.closest('[data-close]')) {
      target.closest('dialog')?.close();
      return;
    }

    const zoom = target.closest<HTMLElement>('[data-zoom]');
    if (zoom) toggleZoom(zoom, e as MouseEvent);
  };

  const onKey = (e: KeyboardEvent) => {
    const zoom = (e.target as HTMLElement).closest?.('[data-zoom]') as HTMLElement | null;
    if (zoom && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      toggleZoom(zoom);
    }
  };

  const dialogs = [...root.querySelectorAll<HTMLDialogElement>('dialog.step-closer')];
  const onClose = (e: Event) => {
    doc.style.overflow = '';
    const zoom = (e.target as HTMLElement).querySelector<HTMLElement>('[data-zoom]');
    zoom?.classList.remove('is-zoomed');
    zoom?.setAttribute('aria-pressed', 'false');
  };
  dialogs.forEach((d) => d.addEventListener('close', onClose));

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  cleanups.push(() => {
    root.removeEventListener('click', onClick);
    root.removeEventListener('keydown', onKey);
    dialogs.forEach((d) => d.removeEventListener('close', onClose));
    doc.style.overflow = '';
  });
}

function toggleZoom(box: HTMLElement, e?: MouseEvent) {
  const zoomed = !box.classList.contains('is-zoomed');
  let fx = 0.5;
  let fy = 0.5;
  if (e && zoomed) {
    const r = box.getBoundingClientRect();
    fx = (e.clientX - r.left) / r.width;
    fy = (e.clientY - r.top) / r.height;
  }
  if (zoomed) loadImages(box);
  box.classList.toggle('is-zoomed', zoomed);
  box.setAttribute('aria-pressed', String(zoomed));
  if (zoomed) {
    requestAnimationFrame(() => {
      box.scrollLeft = fx * (box.scrollWidth - box.clientWidth);
      box.scrollTop = fy * (box.scrollHeight - box.clientHeight);
    });
  }
}


function init() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  if (document.querySelector('dialog.step-closer')) setup(document.body);
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
});
