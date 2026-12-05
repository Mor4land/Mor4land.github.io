interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

function setupCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const state = { width: 0, height: 0, visible: true };
  const pointer: PointerState = { x: 0.5, y: 0.5, active: false };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.width = w;
    state.height = h;
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const io = new IntersectionObserver(
    (entries) => {
      state.visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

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

export function initLabExperiments(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Optical Lens Grid
  const lensCanvas = document.getElementById('lab-canvas-lens') as HTMLCanvasElement | null;
  const lensSetup = lensCanvas ? setupCanvas(lensCanvas) : null;

  // 2. Magnetic Vector Field
  const fieldCanvas = document.getElementById('lab-canvas-field') as HTMLCanvasElement | null;
  const fieldSetup = fieldCanvas ? setupCanvas(fieldCanvas) : null;

  // 3. Harmonic Interference
  const waveCanvas = document.getElementById('lab-canvas-wave') as HTMLCanvasElement | null;
  const waveSetup = waveCanvas ? setupCanvas(waveCanvas) : null;

  let smoothLensX = 0.5;
  let smoothLensY = 0.5;
  let smoothFieldX = 0.5;
  let smoothFieldY = 0.5;
  let smoothWaveX = 0.5;
  let smoothWaveY = 0.5;

  const drawLens = (t: number) => {
    if (!lensSetup || !lensSetup.state.visible) return;
    const { ctx, state, pointer } = lensSetup;
    const { width: w, height: h } = state;
    if (!w || !h) return;

    const tx = pointer.active ? pointer.x : 0.5 + Math.cos(t * 0.7) * 0.22;
    const ty = pointer.active ? pointer.y : 0.5 + Math.sin(t * 0.5) * 0.18;
    smoothLensX += (tx - smoothLensX) * 0.1;
    smoothLensY += (ty - smoothLensY) * 0.1;

    ctx.clearRect(0, 0, w, h);

    const cols = 18;
    const rows = 13;
    const mx = smoothLensX * w;
    const my = smoothLensY * h;
    const radius = Math.min(w, h) * 0.42;

    for (let i = 1; i < cols; i++) {
      for (let j = 1; j < rows; j++) {
        const bx = (i / cols) * w;
        const by = (j / rows) * h;
        const dx = bx - mx;
        const dy = by - my;
        const dist = Math.hypot(dx, dy);
        const factor = Math.max(0, 1 - dist / radius);
        const push = factor * factor * 24;
        const angle = Math.atan2(dy, dx);

        const px = bx + Math.cos(angle) * push;
        const py = by + Math.sin(angle) * push;

        const r = 1.4 + factor * 2.2;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = factor > 0.15
          ? `rgba(124, 196, 255, ${0.35 + factor * 0.65})`
          : 'rgba(232, 236, 242, 0.28)';
        ctx.fill();
      }
    }
  };

  const drawField = (t: number) => {
    if (!fieldSetup || !fieldSetup.state.visible) return;
    const { ctx, state, pointer } = fieldSetup;
    const { width: w, height: h } = state;
    if (!w || !h) return;

    const tx = pointer.active ? pointer.x : 0.5 + Math.sin(t * 0.6) * 0.26;
    const ty = pointer.active ? pointer.y : 0.5 + Math.cos(t * 0.8) * 0.2;
    smoothFieldX += (tx - smoothFieldX) * 0.12;
    smoothFieldY += (ty - smoothFieldY) * 0.12;

    ctx.clearRect(0, 0, w, h);

    const cols = 14;
    const rows = 10;
    const mx = smoothFieldX * w;
    const my = smoothFieldY * h;

    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';

    for (let i = 1; i < cols; i++) {
      for (let j = 1; j < rows; j++) {
        const bx = (i / cols) * w;
        const by = (j / rows) * h;
        const dx = mx - bx;
        const dy = my - by;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const proximity = Math.max(0, 1 - dist / (w * 0.6));
        const len = 7 + proximity * 8;

        ctx.strokeStyle = proximity > 0.25
          ? `rgba(124, 196, 255, ${0.32 + proximity * 0.68})`
          : 'rgba(232, 236, 242, 0.24)';

        ctx.beginPath();
        ctx.moveTo(bx - Math.cos(angle) * len * 0.5, by - Math.sin(angle) * len * 0.5);
        ctx.lineTo(bx + Math.cos(angle) * len * 0.5, by + Math.sin(angle) * len * 0.5);
        ctx.stroke();
      }
    }
  };

  const drawWave = (t: number) => {
    if (!waveSetup || !waveSetup.state.visible) return;
    const { ctx, state, pointer } = waveSetup;
    const { width: w, height: h } = state;
    if (!w || !h) return;

    const tx = pointer.active ? pointer.x : 0.5;
    const ty = pointer.active ? pointer.y : 0.5;
    smoothWaveX += (tx - smoothWaveX) * 0.08;
    smoothWaveY += (ty - smoothWaveY) * 0.08;

    ctx.clearRect(0, 0, w, h);

    const lines = 16;
    const amp = 10 + Math.abs(smoothWaveY - 0.5) * 24;
    const phaseShift = smoothWaveX * 4.0;

    for (let l = 0; l < lines; l++) {
      const progress = l / (lines - 1);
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

  const loop = (now: number) => {
    const t = now * 0.001;
    if (!document.hidden) {
      drawLens(t);
      drawField(t);
      drawWave(t);
    }
    if (!reducedMotion) {
      requestAnimationFrame(loop);
    }
  };

  if (reducedMotion) {
    drawLens(1.2);
    drawField(1.2);
    drawWave(1.2);
  } else {
    requestAnimationFrame(loop);
  }
}
