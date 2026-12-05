import type { Lang } from '../data/i18n';
import type { ArchNode, EffectMode, ProjectItem } from '../data/projects';

export interface ArchStageController {
  setProject: (project: ProjectItem) => void;
  setEffect: (effect: EffectMode) => void;
  setLang: (lang: Lang) => void;
  onNodeHover: (cb: (index: number | null) => void) => void;
}

function drawLensBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mx: number,
  my: number
): void {
  const radius = Math.min(w, h) * 0.44;
  for (let i = 1; i < 20; i++) {
    for (let j = 1; j < 13; j++) {
      const bx = (i / 20) * w;
      const by = (j / 13) * h;
      const dx = bx - mx;
      const dy = by - my;
      const factor = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
      const push = factor * factor * 22;
      const angle = Math.atan2(dy, dx);

      ctx.beginPath();
      ctx.arc(bx + Math.cos(angle) * push, by + Math.sin(angle) * push, 1.2 + factor * 1.9, 0, Math.PI * 2);
      ctx.fillStyle = factor > 0.14
        ? `rgba(124, 196, 255, ${0.24 + factor * 0.52})`
        : 'rgba(232, 236, 242, 0.15)';
      ctx.fill();
    }
  }
}

function drawFieldBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mx: number,
  my: number
): void {
  ctx.lineWidth = 1.15;
  ctx.lineCap = 'round';
  for (let i = 1; i < 16; i++) {
    for (let j = 1; j < 11; j++) {
      const bx = (i / 16) * w;
      const by = (j / 11) * h;
      const dx = mx - bx;
      const dy = my - by;
      const angle = Math.atan2(dy, dx);
      const prox = Math.max(0, 1 - Math.hypot(dx, dy) / (w * 0.55));
      const half = (6 + prox * 7) * 0.5;

      ctx.strokeStyle = prox > 0.2
        ? `rgba(124, 196, 255, ${0.22 + prox * 0.5})`
        : 'rgba(232, 236, 242, 0.13)';
      ctx.beginPath();
      ctx.moveTo(bx - Math.cos(angle) * half, by - Math.sin(angle) * half);
      ctx.lineTo(bx + Math.cos(angle) * half, by + Math.sin(angle) * half);
      ctx.stroke();
    }
  }
}

function drawWaveBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  nx: number,
  ny: number,
  t: number
): void {
  const amp = 8 + Math.abs(ny - 0.5) * 20;
  const phase = nx * 3.5;

  for (let l = 0; l < 14; l++) {
    const p = l / 13;
    const baseY = h * 0.14 + p * h * 0.72;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const ux = x / w;
      const y =
        baseY +
        Math.sin(ux * 7.0 + t * 1.2 + p * 2.2 + phase) * amp * 0.55 +
        Math.cos(ux * 11.0 - t * 0.9 + p * 3.0) * amp * 0.3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const center = 1 - Math.abs(p - 0.5) * 2;
    ctx.strokeStyle = `rgba(124, 196, 255, ${0.08 + center * 0.24})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawArchitectureGraph(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: ProjectItem,
  lang: Lang,
  hoveredIdx: number | null,
  t: number
): void {
  const pts = project.nodes.map((n) => ({ x: n.x * w, y: n.y * h, node: n }));

  // Draw edges and animated data pulses
  project.edges.forEach(([aIdx, bIdx], edgeIdx) => {
    const a = pts[aIdx];
    const b = pts[bIdx];
    if (!a || !b) return;

    const highlighted = hoveredIdx === aIdx || hoveredIdx === bIdx;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = highlighted ? 'rgba(124, 196, 255, 0.75)' : 'rgba(232, 236, 242, 0.22)';
    ctx.lineWidth = highlighted ? 1.8 : 1.1;
    ctx.stroke();

    const pulseT = (t * 0.42 + edgeIdx * 0.27) % 1;
    const px = a.x + (b.x - a.x) * pulseT;
    const py = a.y + (b.y - a.y) * pulseT;
    ctx.beginPath();
    ctx.arc(px, py, highlighted ? 3.4 : 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#7CC4FF';
    ctx.fill();
  });

  // Draw nodes
  pts.forEach(({ x, y, node }, idx) => {
    drawNodePill(ctx, x, y, node, lang, idx === hoveredIdx);
  });
}

function drawNodePill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  node: ArchNode,
  lang: Lang,
  isHovered: boolean
): void {
  ctx.font = '600 13px "Syne", sans-serif';
  const titleW = ctx.measureText(node.label).width;
  ctx.font = '400 10.5px "JetBrains Mono", monospace';
  const layerText = node.layer[lang];
  const layerW = ctx.measureText(layerText).width;

  const boxW = Math.max(titleW, layerW) + 32;
  const boxH = 50;
  const rx = x - boxW / 2;
  const ry = y - boxH / 2;

  ctx.fillStyle = isHovered ? 'rgba(20, 28, 38, 0.96)' : 'rgba(13, 17, 23, 0.9)';
  ctx.strokeStyle = isHovered ? '#7CC4FF' : 'rgba(232, 236, 242, 0.25)';
  ctx.lineWidth = isHovered ? 1.6 : 1;

  ctx.beginPath();
  ctx.roundRect(rx, ry, boxW, boxH, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 10.5px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7CC4FF';
  ctx.fillText(layerText, x, y - 9);

  ctx.font = '600 13px "Syne", sans-serif';
  ctx.fillStyle = '#E8ECF2';
  ctx.fillText(node.label, x, y + 10);
}

export function initArchitectureStage(
  canvas: HTMLCanvasElement,
  initialProject: ProjectItem,
  initialLang: Lang
): ArchStageController | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let project = initialProject;
  let effect: EffectMode = initialProject.defaultEffect;
  let lang: Lang = initialLang;
  let hoveredIdx: number | null = null;
  let hoverCallback: ((index: number | null) => void) | null = null;

  const state = { width: 0, height: 0, visible: true };
  const ptr = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, active: false };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  const hitTestNode = (px: number, py: number): number | null => {
    for (let i = 0; i < project.nodes.length; i++) {
      const nx = project.nodes[i].x * state.width;
      const ny = project.nodes[i].y * state.height;
      if (Math.abs(px - nx) <= 78 && Math.abs(py - ny) <= 28) return i;
    }
    return null;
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
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    ptr.x = px / Math.max(rect.width, 1);
    ptr.y = py / Math.max(rect.height, 1);
    ptr.active = true;

    const hit = hitTestNode(px, py);
    if (hit !== hoveredIdx) {
      hoveredIdx = hit;
      canvas.style.cursor = hit !== null ? 'pointer' : 'crosshair';
      hoverCallback?.(hit);
    }
  });

  canvas.addEventListener('pointerleave', () => {
    ptr.active = false;
    if (hoveredIdx !== null) {
      hoveredIdx = null;
      canvas.style.cursor = 'crosshair';
      hoverCallback?.(null);
    }
  });

  const render = (t: number) => {
    if (!state.visible || !state.width || !state.height) return;
    const tx = ptr.active ? ptr.x : 0.5 + Math.cos(t * 0.55) * 0.2;
    const ty = ptr.active ? ptr.y : 0.5 + Math.sin(t * 0.45) * 0.16;
    ptr.sx += (tx - ptr.sx) * 0.1;
    ptr.sy += (ty - ptr.sy) * 0.1;

    ctx.clearRect(0, 0, state.width, state.height);
    const mx = ptr.sx * state.width;
    const my = ptr.sy * state.height;

    if (effect === 'lens') drawLensBackdrop(ctx, state.width, state.height, mx, my);
    else if (effect === 'field') drawFieldBackdrop(ctx, state.width, state.height, mx, my);
    else drawWaveBackdrop(ctx, state.width, state.height, ptr.sx, ptr.sy, t);

    drawArchitectureGraph(ctx, state.width, state.height, project, lang, hoveredIdx, t);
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
    setProject(next: ProjectItem) {
      project = next;
      effect = next.defaultEffect;
      hoveredIdx = null;
    },
    setEffect(next: EffectMode) {
      effect = next;
    },
    setLang(next: Lang) {
      lang = next;
    },
    onNodeHover(cb: (index: number | null) => void) {
      hoverCallback = cb;
    },
  };
}
