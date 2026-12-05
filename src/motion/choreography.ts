import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function initSmoothScroll(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector<HTMLElement>(targetId);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
    });
  });
}

export function initChoreography(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const split = SplitText.create('#hero-title', { type: 'chars', mask: 'chars' });
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    heroTl
      .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.032 })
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
  const inner = item.querySelector('.work-dossier-inner');
  if (!inner) return;
  gsap.fromTo(
    inner,
    { y: 8 },
    { y: 0, duration: 0.36, ease: 'power3.out', clearProps: 'transform' }
  );
}

export function animateLanguageSwap(onSwap: () => void): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onSwap();
    return;
  }

  const targets = document.querySelectorAll(
    '[data-i18n], .work-role, .work-summary, .work-action, .dossier-narrative, .dossier-layer-detail'
  );

  gsap.killTweensOf(targets);
  gsap.to(targets, {
    opacity: 0,
    y: -3,
    filter: 'blur(4px)',
    duration: 0.16,
    ease: 'power2.in',
    onComplete: () => {
      onSwap();
      const nextTargets = document.querySelectorAll(
        '[data-i18n], .work-role, .work-summary, .work-action, .dossier-narrative, .dossier-layer-detail'
      );
      gsap.fromTo(
        nextTargets,
        { opacity: 0, y: 4, filter: 'blur(4px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.28,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
        }
      );
    },
  });
}
