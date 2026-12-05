export function initAmbientCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const state = { width: 0, height: 0, visible: true };
  const ptr = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, active: false };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.width = w;
    state.height = h;
  };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(
    (entries) => {
      state.visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  ).observe(canvas);

  const section = canvas.parentElement;
  section?.addEventListener(
    'pointermove',
    (e) => {
      const rect = canvas.getBoundingClientRect();
      ptr.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      ptr.y = (e.clientY - rect.top) / Math.max(rect.height, 1);
      ptr.active = true;
    },
    { passive: true }
  );

  section?.addEventListener('pointerleave', () => {
    ptr.active = false;
  });

  const render = (t: number) => {
    if (!state.visible || !state.width || !state.height) return;
    const tx = ptr.active ? ptr.x : 0.5 + Math.cos(t * 0.35) * 0.18;
    const ty = ptr.active ? ptr.y : 0.5 + Math.sin(t * 0.3) * 0.14;
    ptr.sx += (tx - ptr.sx) * 0.08;
    ptr.sy += (ty - ptr.sy) * 0.08;

    const { width: w, height: h } = state;
    const mx = ptr.sx * w;
    const my = ptr.sy * h;
    const radius = Math.min(w, h) * 0.42;

    ctx.clearRect(0, 0, w, h);

    for (let i = 1; i < 22; i++) {
      for (let j = 1; j < 12; j++) {
        const bx = (i / 22) * w;
        const by = (j / 12) * h;
        const dx = bx - mx;
        const dy = by - my;
        const factor = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
        const push = factor * factor * 18;
        const angle = Math.atan2(dy, dx);

        ctx.beginPath();
        ctx.arc(bx + Math.cos(angle) * push, by + Math.sin(angle) * push, 1.1 + factor * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(124, 196, 255, ${0.035 + factor * 0.16})`;
        ctx.fill();
      }
    }
  };

  resize();
  if (reducedMotion) {
    render(1.2);
    return;
  }

  const loop = (now: number) => {
    if (!document.hidden) render(now * 0.001);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
