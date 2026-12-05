interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

interface CanvasSetup {
  ctx: CanvasRenderingContext2D;
  state: { width: number; height: number; visible: boolean };
  pointer: PointerState;
}

function setupCanvas(id: string): CanvasSetup | null {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const state = { width: 0, height: 0, visible: true };
  const pointer: PointerState = { x: 0.5, y: 0.5, active: false };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
    pointer.y = (e.clientY - rect.top) / Math.max(rect.height, 1);
    pointer.active = true;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  resize();
  return { ctx, state, pointer };
}

function createLensDrawer(setup: CanvasSetup | null): (t: number) => void {
  let sx = 0.5;
  let sy = 0.5;

  return (t: number) => {
    if (!setup || !setup.state.visible) return;
    const { ctx, state, pointer } = setup;
    const { width: w, height: h } = state;
    if (!w || !h) return;

    const tx = pointer.active ? pointer.x : 0.5 + Math.cos(t * 0.7) * 0.22;
    const ty = pointer.active ? pointer.y : 0.5 + Math.sin(t * 0.5) * 0.18;
    sx += (tx - sx) * 0.1;
    sy += (ty - sy) * 0.1;

    ctx.clearRect(0, 0, w, h);
    const mx = sx * w;
    const my = sy * h;
    const radius = Math.min(w, h) * 0.42;

    for (let i = 1; i < 18; i++) {
      for (let j = 1; j < 13; j++) {
        const bx = (i / 18) * w;
        const by = (j / 13) * h;
        const dx = bx - mx;
        const dy = by - my;
        const factor = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
        const push = factor * factor * 24;
        const angle = Math.atan2(dy, dx);

        ctx.beginPath();
        ctx.arc(bx + Math.cos(angle) * push, by + Math.sin(angle) * push, 1.4 + factor * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = factor > 0.15
          ? `rgba(124, 196, 255, ${0.35 + factor * 0.65})`
          : 'rgba(232, 236, 242, 0.28)';
        ctx.fill();
      }
    }
  };
}

function createFieldDrawer(setup: CanvasSetup | null): (t: number) => void {
  let sx = 0.5;
  let sy = 0.5;

  return (t: number) => {
    if (!setup || !setup.state.visible) return;
    const { ctx, state, pointer } = setup;
    const { width: w, height: h } = state;
    if (!w || !h) return;

    const tx = pointer.active ? pointer.x : 0.5 + Math.sin(t * 0.6) * 0.26;
    const ty = pointer.active ? pointer.y : 0.5 + Math.cos(t * 0.8) * 0.2;
    sx += (tx - sx) * 0.12;
    sy += (ty - sy) * 0.12;

    ctx.clearRect(0, 0, w, h);
    const mx = sx * w;
    const my = sy * h;
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';

    for (let i = 1; i < 14; i++) {
      for (let j = 1; j < 10; j++) {
        const bx = (i / 14) * w;
        const by = (j / 10) * h;
        const dx = mx - bx;
        const dy = my - by;
        const angle = Math.atan2(dy, dx);
        const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / (w * 0.6));
        const halfLen = (7 + proximity * 8) * 0.5;

        ctx.strokeStyle = proximity > 0.25
          ? `rgba(124, 196, 255, ${0.32 + proximity * 0.68})`
          : 'rgba(232, 236, 242, 0.24)';

        ctx.beginPath();
        ctx.moveTo(bx - Math.cos(angle) * halfLen, by - Math.sin(angle) * halfLen);
        ctx.lineTo(bx + Math.cos(angle) * halfLen, by + Math.sin(angle) * halfLen);
        ctx.stroke();
      }
    }
  };
}

function createWaveDrawer(setup: CanvasSetup | null): (t: number) => void {
  let sx = 0.5;
  let sy = 0.5;

  return (t: number) => {
    if (!setup || !setup.state.visible) return;
    const { ctx, state, pointer } = setup;
    const { width: w, height: h } = state;
    if (!w || !h) return;

    sx += ((pointer.active ? pointer.x : 0.5) - sx) * 0.08;
    sy += ((pointer.active ? pointer.y : 0.5) - sy) * 0.08;

    ctx.clearRect(0, 0, w, h);
    const amp = 10 + Math.abs(sy - 0.5) * 24;
    const phaseShift = sx * 4.0;

    for (let l = 0; l < 16; l++) {
      const progress = l / 15;
      const baseY = h * 0.16 + progress * h * 0.68;
      ctx.beginPath();

      for (let x = 0; x <= w; x += 6) {
        const nx = x / w;
        const y =
          baseY +
          Math.sin(nx * 7.5 + t * 1.4 + progress * 2.2 + phaseShift) * amp * 0.55 +
          Math.cos(nx * 12.0 - t * 1.1 + progress * 3.1) * amp * 0.3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const centerWeight = 1 - Math.abs(progress - 0.5) * 2;
      ctx.strokeStyle = `rgba(124, 196, 255, ${0.14 + centerWeight * 0.45})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }
  };
}

export function initLabExperiments(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drawers = [
    createLensDrawer(setupCanvas('lab-canvas-lens')),
    createFieldDrawer(setupCanvas('lab-canvas-field')),
    createWaveDrawer(setupCanvas('lab-canvas-wave')),
  ];

  const renderAll = (t: number) => {
    drawers.forEach((draw) => draw(t));
  };

  if (reducedMotion) {
    renderAll(1.2);
    return;
  }

  const loop = (now: number) => {
    if (!document.hidden) renderAll(now * 0.001);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
