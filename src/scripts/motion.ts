/**
 * Site animation, driven by GSAP. Everything here is skipped when
 * <html data-motion="off"> or the visitor prefers reduced motion.
 *
 * Markup hooks:
 *   data-reveal                 fade + rise when scrolled into view
 *   data-reveal-delay="0.2"     optional delay (seconds)
 *   data-reveal-stagger         reveal direct children one after another
 *   data-reveal-image           image unveils with a slow wipe
 *   data-parallax="0.15"        drifts while scrolling (fraction of height)
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let ctx: gsap.Context | null = null;

export function motionEnabled(): boolean {
  return (
    document.documentElement.dataset.motion === 'on' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function init() {
  teardown();
  if (!motionEnabled()) return;

  ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 32 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.6,
          ease: 'power3.out',
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal-stagger]').forEach((parent) => {
      gsap.from(parent.children, {
        autoAlpha: 0,
        y: 40,
        duration: 1.4,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: parent, start: 'top 85%', once: true },
      });
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal-image]').forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.8,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
      const amount = Number(el.dataset.parallax || 0.15);
      gsap.fromTo(
        el,
        { yPercent: -amount * 50 },
        {
          yPercent: amount * 50,
          ease: 'none',
          scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    });
  });

  ScrollTrigger.refresh();
}

function teardown() {
  ctx?.revert();
  ctx = null;
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
// Fired by the dev control panel when theme/motion changes.
document.addEventListener('abl:design-change', init);
