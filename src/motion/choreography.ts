import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initGlobalSpotlight(): void {
  const el = document.getElementById('site-spotlight');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let tx = window.innerWidth * 0.5;
  let ty = window.innerHeight * 0.35;
  let cx = tx;
  let cy = ty;

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
    },
    { passive: true }
  );

  const tick = () => {
    if (!document.hidden) {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      el.style.setProperty('--cursor-x', `${cx.toFixed(1)}px`);
      el.style.setProperty('--cursor-y', `${cy.toFixed(1)}px`);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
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
  });
}

export function animateDrawerOpen(backdrop: HTMLElement, panel: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.killTweensOf([backdrop, panel]);
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

  tl.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: 'power2.out' })
    .fromTo(panel, { x: 56, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.48, clearProps: 'transform' }, 0)
    .from(
      panel.querySelectorAll('.drawer-header, .drawer-title, .drawer-role, .drawer-summary, .drawer-tags'),
      { y: 14, autoAlpha: 0, duration: 0.45, stagger: 0.045, clearProps: 'transform,opacity,visibility' },
      0.12
    )
    .from(
      panel.querySelectorAll('.drawer-arch-node, .drawer-list li, .drawer-actions a'),
      { y: 10, autoAlpha: 0, duration: 0.38, stagger: 0.035, clearProps: 'transform,opacity,visibility' },
      0.24
    );
}

export function animateDrawerClose(backdrop: HTMLElement, panel: HTMLElement, onDone: () => void): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onDone();
    return;
  }

  gsap.killTweensOf([backdrop, panel]);
  const tl = gsap.timeline({ onComplete: onDone });
  tl.to(panel, { x: 32, autoAlpha: 0, duration: 0.22, ease: 'power2.in' })
    .to(backdrop, { autoAlpha: 0, duration: 0.2, ease: 'power2.out' }, 0.04);
}
