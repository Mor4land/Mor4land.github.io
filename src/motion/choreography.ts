import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

function initVelocitySkew(lenis: Lenis): void {
  const progressBar = document.getElementById('scroll-progress');
  const titles = Array.from(document.querySelectorAll<HTMLElement>('.section-title, .footer-title'));
  const setters = titles.map((el) => gsap.quickTo(el, 'skewY', { duration: 0.35, ease: 'power3.out' }));
  const clamp = gsap.utils.clamp(-1.8, 1.8);

  lenis.on('scroll', ({ velocity, progress }: { velocity: number; progress: number }) => {
    ScrollTrigger.update();

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    const skew = Math.abs(velocity) < 0.05 ? 0 : clamp(velocity * 0.1);
    for (let i = 0; i < setters.length; i++) {
      setters[i](skew);
    }
  });
}

function initMagneticButtons(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  document
    .querySelectorAll<HTMLElement>('.hero-cta-row .btn-primary, .hero-cta-row .btn-ghost, .footer-link')
    .forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });

    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      xTo(dx);
      yTo(dy);
    });

    btn.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

export function initSmoothScroll(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  initVelocitySkew(lenis);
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

  // Gentle scroll nudge if visitor stays at top of Hero > 5s
  const nudgeTimer = window.setTimeout(() => {
    if (window.scrollY < 20 && !document.hidden) {
      lenis.scrollTo(Math.round(window.innerHeight * 0.24), { duration: 1.4 });
    }
  }, 5000);

  const cancelNudge = () => window.clearTimeout(nudgeTimer);
  window.addEventListener('wheel', cancelNudge, { once: true, passive: true });
  window.addEventListener('touchstart', cancelNudge, { once: true, passive: true });
  window.addEventListener('keydown', cancelNudge, { once: true });
}

export function initChoreography(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const split = SplitText.create('#hero-title', { type: 'chars', mask: 'chars' });
    const heroTl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => split.revert(),
    });

    heroTl
      .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.032 })
      .from('.hero-lead', { y: 18, autoAlpha: 0, duration: 0.8 }, '-=0.55')
      .from('.hero-cta-row', { y: 14, autoAlpha: 0, duration: 0.7 }, '-=0.5');

    gsap.to('.hero-content', {
      y: -36,
      opacity: 0.45,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    initMagneticButtons();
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
