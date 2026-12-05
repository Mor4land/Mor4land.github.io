import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function initChoreography(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const split = SplitText.create('#hero-title', { type: 'chars', mask: 'chars' });
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    heroTl
      .from('.hero-kicker', { y: 14, autoAlpha: 0, duration: 0.65 })
      .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.032 }, '-=0.45')
      .from('.hero-lead', { y: 18, autoAlpha: 0, duration: 0.8 }, '-=0.55')
      .from('.hero-cta-row', { y: 14, autoAlpha: 0, duration: 0.7 }, '-=0.5')
      .from('.hero-scroll-hint', { autoAlpha: 0, duration: 0.7 }, '-=0.35');

    gsap.to('.hero-content', {
      y: -48,
      autoAlpha: 0.25,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    ScrollTrigger.batch('.work-item', {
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
  });
}

export function animateDossierContent(item: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const parts = item.querySelectorAll(
    '.dossier-narrative, .dossier-stack-line, .dossier-links, .dossier-layer-row'
  );
  gsap.fromTo(
    parts,
    { y: 10, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.42,
      stagger: 0.035,
      delay: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    }
  );
}
