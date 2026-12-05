import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, Flip, SplitText);

export function initCursorFollower(): void {
  const ring = document.getElementById('cursor-ring');
  const dot = document.getElementById('cursor-dot');
  if (
    !ring ||
    !dot ||
    !window.matchMedia('(pointer: fine)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const rx = gsap.quickTo(ring, 'left', { duration: 0.35, ease: 'power3.out' });
  const ry = gsap.quickTo(ring, 'top', { duration: 0.35, ease: 'power3.out' });
  const dx = gsap.quickTo(dot, 'left', { duration: 0.08, ease: 'power2.out' });
  const dy = gsap.quickTo(dot, 'top', { duration: 0.08, ease: 'power2.out' });

  window.addEventListener(
    'pointermove',
    (e) => {
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
    },
    { passive: true }
  );

  document.addEventListener('pointerover', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, .work-row')) {
      ring.classList.add('is-hovering');
    }
  });

  document.addEventListener('pointerout', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, .work-row')) {
      ring.classList.remove('is-hovering');
    }
  });
}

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

export function flipWorkToggle(list: HTMLElement, targetItem: HTMLElement, expand: boolean): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = Array.from(list.querySelectorAll<HTMLElement>('.work-item'));

  if (reduced) {
    items.forEach((el) => {
      el.classList.remove('is-expanded');
      const d = el.querySelector<HTMLElement>('.work-dossier');
      if (d) gsap.set(d, { height: 0, clearProps: 'clipPath' });
    });
    if (expand) {
      targetItem.classList.add('is-expanded');
      const d = targetItem.querySelector<HTMLElement>('.work-dossier');
      if (d) gsap.set(d, { height: 'auto' });
    }
    list.classList.toggle('has-expanded', expand);
    return;
  }

  const state = Flip.getState(items);

  items.forEach((el) => {
    const dossier = el.querySelector<HTMLElement>('.work-dossier');
    if (!dossier) return;
    gsap.killTweensOf(dossier);

    const isTarget = el === targetItem && expand;
    if (isTarget) {
      el.classList.add('is-expanded');
      gsap.fromTo(
        dossier,
        { height: dossier.offsetHeight, clipPath: 'inset(0 0 100% 0)' },
        {
          height: 'auto',
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.62,
          ease: 'expo.out',
          clearProps: 'clipPath',
          onUpdate: () => ScrollTrigger.refresh(),
        }
      );
    } else if (el.classList.contains('is-expanded')) {
      gsap.to(dossier, {
        height: 0,
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.42,
        ease: 'power3.inOut',
        onComplete: () => {
          el.classList.remove('is-expanded');
          gsap.set(dossier, { clearProps: 'clipPath' });
        },
      });
    }
  });

  list.classList.toggle('has-expanded', expand);

  Flip.from(state, {
    duration: 0.62,
    ease: 'expo.out',
    nested: true,
    onComplete: () => ScrollTrigger.refresh(),
  });
}
