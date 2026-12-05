import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function registerBatchReveal(selector: string, start: string, yOffset: number, stagger: number): void {
  ScrollTrigger.batch(selector, {
    start,
    once: true,
    onEnter: (batch) => {
      gsap.from(batch, {
        y: yOffset,
        autoAlpha: 0,
        duration: 0.75,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
    },
  });
}

export function initChoreography(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.0 } });

    heroTl
      .from('.hero-kicker', { y: 14, autoAlpha: 0, duration: 0.7 })
      .from('.hero-title', { y: 28, autoAlpha: 0, duration: 1.05 }, '-=0.5')
      .from('.hero-lead', { y: 18, autoAlpha: 0, duration: 0.85 }, '-=0.7')
      .from('.hero-cta-row', { y: 14, autoAlpha: 0, duration: 0.75 }, '-=0.6')
      .from('.hero-scroll-hint', { autoAlpha: 0, duration: 0.8 }, '-=0.4');

    registerBatchReveal('.work-row', 'top 88%', 22, 0.08);
    registerBatchReveal('.arch-stage', 'top 86%', 24, 0.1);
  });
}

export function animateDrawerOpen(panel: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.fromTo(
    panel,
    { x: 48, autoAlpha: 0 },
    { x: 0, autoAlpha: 1, duration: 0.42, ease: 'expo.out', clearProps: 'transform' }
  );
}
