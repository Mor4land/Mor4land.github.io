import type { EffectMode } from '../data/projects';

export interface AmbientController {
  setMode: (mode: EffectMode) => void;
  setHoverIntensity: (active: boolean) => void;
}

function drawLens(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mx: number,
  my: number,
  alpha: number
): void {
  const radius = Math.min(w, h) * 0.42;
  const cols = 22;
  const rows = 12;

  for (let i = 1; i < cols; i++) {
    for (let j = 1; j < rows; j++) {
      const bx = (i / cols) * w;
      const by = (j / rows) * h;
      const dx = bx - mx;
      const dy = by - my;
      const factor = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
      const push = factor * factor * 20;
      const angle = Math.atan2(dy, dx);

      ctx.beginPath();
      ctx.arc(bx + Math.cos(angle) * push, by + Math.sin(angle) * push, 1.1 + factor * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124, 196, 255, ${(0.04 + factor * 0.22) * alpha})`;
      ctx.fill();
    }
  }
}

function drawField(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mx: number,
  my: number,
  alpha: number
): void {
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  const cols = 20;
  const rows = 10;

  for (let i = 1; i < cols; i++) {
    for (let j = 1; j < rows; j++) {
      const bx = (i / cols) * w;
      const by = (j / rows) * h;
      const dx = mx - bx;
      const dy = my - by;
      const angle = Math.atan2(dy, dx);
      const prox = Math.max(0, 1 - Math.hypot(dx, dy) / (w * 0.45));
      const half = (5 + prox * 6) * 0.5;

      ctx.strokeStyle = `rgba(124, 196, 255, ${(0.04 + prox * 0.24) * alpha})`;
      ctx.beginPath();
      ctx.moveTo(bx - Math.cos(angle) * half, by - Math.sin(angle) * half);
      ctx.lineTo(bx + Math.cos(angle) * half, by + Math.sin(angle) * half);
      ctx.stroke();
    }
  }
}

function drawWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  nx: number,
  ny: number,
  t: number,
  alpha: number
): void {
  const amp = 8 + Math.abs(ny - 0.5) * 18;
  const phase = nx * 3.0;

  for (let l = 0; l < 10; l++) {
    const p = l / 9;
    const baseY = h * 0.16 + p * h * 0.68;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const ux = x / w;
      const y =
        baseY +
        Math.sin(ux * 6.0 + t * 1.1 + p * 2.0 + phase) * amp * 0.55 +
        Math.cos(ux * 10.0 - t * 0.8 + p * 2.8) * amp * 0.3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const center = 1 - Math.abs(p - 0.5) * 2;
    ctx.strokeStyle = `rgba(124, 196, 255, ${(0.04 + center * 0.16) * alpha})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function initAmbientCanvas(canvas: HTMLCanvasElement): AmbientController | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let mode: EffectMode = 'lens';
  let targetAlpha = 0.45;
  let alpha = 0.45;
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
  section?.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    ptr.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
    ptr.y = (e.clientY - rect.top) / Math.max(rect.height, 1);
    ptr.active = true;
  }, { passive: true });

  section?.addEventListener('pointerleave', () => {
    ptr.active = false;
  });

  const render = (t: number) => {
    if (!state.visible || !state.width || !state.height) return;
    alpha += (targetAlpha - alpha) * 0.06;
    const tx = ptr.active ? ptr.x : 0.5 + Math.cos(t * 0.4) * 0.18;
    const ty = ptr.active ? ptr.y : 0.5 + Math.sin(t * 0.35) * 0.14;
    ptr.sx += (tx - ptr.sx) * 0.08;
    ptr.sy += (ty - ptr.sy) * 0.08;

    ctx.clearRect(0, 0, state.width, state.height);
    const mx = ptr.sx * state.width;
    const my = ptr.sy * state.height;

    if (mode === 'lens') drawLens(ctx, state.width, state.height, mx, my, alpha);
    else if (mode === 'field') drawField(ctx, state.width, state.height, mx, my, alpha);
    else drawWave(ctx, state.width, state.height, ptr.sx, ptr.sy, t, alpha);
  };

  resize();
  if (reducedMotion) {
    render(1.2);
  } else {
    const loop = (now: number) => {
      if (!document.hidden) render(now * 0.001);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  return {
    setMode(next: EffectMode) {
      mode = next;
    },
    setHoverIntensity(active: boolean) {
      targetAlpha = active ? 1.0 : 0.45;
    },
  };
}
