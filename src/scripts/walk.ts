/**
 * Gallery walkthrough: scroll position drives a GSAP timeline that moves
 * the camera through each stop (see lib/walk.ts for the poses). Each stop
 * holds while you walk up to the piece, then the path turns, rounds a wall
 * or passes through a doorway into the next one.
 *
 * With reduced motion or motion off, the stops stay a calm vertical scroll.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionEnabled } from './motion';

gsap.registerPlugin(ScrollTrigger);

interface Pose {
  cx: number;
  cz: number;
  ry: number;
}
interface Poses {
  in: Pose;
  start: Pose;
  end: Pose;
  out: Pose;
}

const HOLD = 1; // walking up to a piece
const MOVE = 0.8; // the turn between pieces
const STEP = HOLD + MOVE;
const LOOKAHEAD = 2; // stops whose images load ahead of the visitor

const vars = (p: Pose) => ({ '--cx': p.cx, '--cz': p.cz, '--ry': p.ry });

let cleanups: (() => void)[] = [];

function loadImages(root: Element | null | undefined) {
  root?.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src!;
    img.removeAttribute('data-src');
    img.removeAttribute('data-srcset');
  });
}

function setupStatic(walk: HTMLElement, scenes: HTMLElement[]) {
  walk.dataset.mode = 'static';
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          loadImages(e.target);
          io.unobserve(e.target);
        }
      }),
    { rootMargin: '100% 0px' },
  );
  scenes.forEach((s) => io.observe(s));
  cleanups.push(() => io.disconnect());
}

function setupWalk(walk: HTMLElement, scenes: HTMLElement[]) {
  walk.dataset.mode = 'walk';
  const worlds = scenes.map((s) => s.querySelector<HTMLElement>('.scene-world')!);
  const poses = scenes.map((s) => JSON.parse(s.dataset.poses!) as Poses);
  const flash = walk.querySelector<HTMLElement>('.walk-flash');
  const entrance = walk.querySelector<HTMLElement>('[data-walk-entrance]');
  const progress = walk.querySelector<HTMLElement>('[data-walk-progress]');
  const track = walk.querySelector<HTMLElement>('.walk-track')!;
  const last = scenes.length - 1;

  scenes.forEach((s, i) => gsap.set(s, { opacity: i === 0 ? 1 : 0 }));
  worlds.forEach((w, i) => gsap.set(w, vars(i === 0 ? poses[0].start : poses[i].in)));

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  if (entrance) tl.to(entrance, { autoAlpha: 0, y: -24, duration: 0.3 }, 0);

  scenes.forEach((scene, i) => {
    const t = i * STEP;
    tl.fromTo(worlds[i], vars(poses[i].start), { ...vars(poses[i].end), duration: HOLD, ease: 'sine.inOut', immediateRender: false }, t);
    if (i === last) return;

    const leave = scene.dataset.leave;
    const next = i + 1;
    tl.to(worlds[i], { ...vars(poses[i].out), duration: MOVE, ease: 'power1.in' }, t + HOLD);
    tl.to(scene, { opacity: 0, duration: MOVE * 0.5 }, t + HOLD + MOVE * 0.38);
    tl.fromTo(
      worlds[next],
      vars(poses[next].in),
      { ...vars(poses[next].start), duration: MOVE, ease: 'power1.out', immediateRender: false },
      t + HOLD,
    );
    tl.fromTo(scenes[next], { opacity: 0 }, { opacity: 1, duration: MOVE * 0.5, immediateRender: false }, t + HOLD + MOVE * 0.22);
    if (leave === 'newRoom' && flash) {
      tl.to(flash, { opacity: 0.85, duration: MOVE * 0.45 }, t + HOLD + MOVE * 0.1);
      tl.to(flash, { opacity: 0, duration: MOVE * 0.45 }, t + HOLD + MOVE * 0.55);
    }
  });

  // Only nearby stops are rendered; images load a couple of stops ahead.
  let shown = -1;
  let focused = -1;
  const update = () => {
    const pos = tl.time() / STEP;
    const current = Math.min(last, Math.floor(pos));
    // The stop you're looking at: switches halfway through each turn.
    const visible = Math.min(last, pos - current > (HOLD + MOVE * 0.5) / STEP ? current + 1 : current);
    if (progress) progress.style.transform = `scaleX(${tl.progress()})`;
    if (visible !== focused) {
      focused = visible;
      scenes.forEach((s, i) => s.toggleAttribute('data-current', i === visible));
    }
    if (current === shown) return;
    shown = current;
    scenes.forEach((s, i) => s.toggleAttribute('data-active', i >= current - 1 && i <= current + 1));
    for (let i = current; i <= Math.min(last, current + LOOKAHEAD); i++) loadImages(scenes[i]);
  };

  const st = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.8,
    animation: tl,
    onUpdate: update,
    onRefresh: update,
  });
  update();
  cleanups.push(() => {
    st.kill();
    tl.kill();
  });
}

function setupStepCloser(walk: HTMLElement) {
  const root = document.documentElement;
  const onClick = (e: Event) => {
    const target = e.target as HTMLElement;

    const opener = target.closest<HTMLElement>('[data-step-closer]');
    if (opener) {
      const key = opener.dataset.stepCloser!;
      const dialog = document.getElementById(`closer-${key}`) as HTMLDialogElement | null;
      if (!dialog) return;
      loadImages(dialog.querySelector('.zoom-view')?.parentElement ?? dialog);
      const from = walk.querySelector<HTMLElement>(`.scene-world [data-step-closer="${key}"] img`)?.getBoundingClientRect();
      dialog.showModal();
      root.style.overflow = 'hidden';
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

  const dialogs = [...walk.querySelectorAll<HTMLDialogElement>('dialog.step-closer')];
  const onClose = (e: Event) => {
    root.style.overflow = '';
    const zoom = (e.target as HTMLElement).querySelector<HTMLElement>('[data-zoom]');
    zoom?.classList.remove('is-zoomed');
    zoom?.setAttribute('aria-pressed', 'false');
  };
  dialogs.forEach((d) => d.addEventListener('close', onClose));

  walk.addEventListener('click', onClick);
  walk.addEventListener('keydown', onKey);
  cleanups.push(() => {
    walk.removeEventListener('click', onClick);
    walk.removeEventListener('keydown', onKey);
    dialogs.forEach((d) => d.removeEventListener('close', onClose));
    root.style.overflow = '';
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
  teardown();
  document.querySelectorAll<HTMLElement>('[data-walk]').forEach((walk) => {
    const scenes = [...walk.querySelectorAll<HTMLElement>('.scene')];
    if (!scenes.length) return;
    setupStepCloser(walk);
    if (motionEnabled()) setupWalk(walk, scenes);
    else setupStatic(walk, scenes);
  });
}

function teardown() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
