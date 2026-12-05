import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initChoreography(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Authored Hero Entrance
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.0 } });

    heroTl
      .from('.hero-kicker', { y: 14, autoAlpha: 0, duration: 0.7 })
      .from('.hero-title', { y: 28, autoAlpha: 0, duration: 1.05 }, '-=0.5')
      .from('.hero-lead', { y: 18, autoAlpha: 0, duration: 0.85 }, '-=0.7')
      .from('.hero-cta-row', { y: 14, autoAlpha: 0, duration: 0.75 }, '-=0.6')
      .from('.hero-scroll-hint', { autoAlpha: 0, duration: 0.8 }, '-=0.4');

    // Batched Work Rows Reveal
    ScrollTrigger.batch('.work-row', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        gsap.from(batch, {
          y: 22,
          autoAlpha: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
      },
    });

    // Batched Lab Cards Reveal
    ScrollTrigger.batch('.lab-card', {
      start: 'top 86%',
      once: true,
      onEnter: (batch) => {
        gsap.from(batch, {
          y: 26,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
      },
    });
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
