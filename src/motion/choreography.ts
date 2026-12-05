import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

function initVelocitySkew(lenis: Lenis): void {
  const skewTargets = () => document.querySelectorAll('.section-title, .work-title');
  const clamp = gsap.utils.clamp(-2.2, 2.2);
  let resetTimer = 0;

  lenis.on('scroll', ({ velocity, progress }: { velocity: number; progress: number }) => {
    ScrollTrigger.update();

    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    const skew = clamp(velocity * 0.12);
    gsap.to(skewTargets(), {
      skewY: skew,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      gsap.to(skewTargets(), {
        skewY: 0,
        duration: 0.45,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    }, 80);
  });
}

function initMagneticButtons(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll<HTMLElement>('.btn-primary, .btn-ghost, .footer-link').forEach((btn) => {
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

    // Scroll-scrubbed character dispersion on Mor4land title
    gsap.to(split.chars, {
      y: (i) => -28 - (i % 3) * 14,
      x: (i) => (i - split.chars.length / 2) * 10,
      autoAlpha: 0.12,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    gsap.to('.hero-lead, .hero-cta-row', {
      y: -36,
      autoAlpha: 0.15,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: '85% top',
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
