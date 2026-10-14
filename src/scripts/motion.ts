/**
 * Site animation, driven by GSAP. Everything here is skipped when
 * <html data-motion="off"> or the visitor prefers reduced motion.
 *
 * Markup hooks:
 *   data-reveal                 fade + rise when scrolled into view
 *   data-reveal-delay="0.2"     optional delay (seconds)
 *   data-reveal-stagger         reveal direct children one after another
 *
 * Kept deliberately quiet (White Cube restraint): short fades, small rises,
 * no parallax or image wipes.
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
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal-stagger]').forEach((parent) => {
      gsap.from(parent.children, {
        autoAlpha: 0,
        y: 12,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.06,
        scrollTrigger: { trigger: parent, start: 'top 85%', once: true },
      });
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
