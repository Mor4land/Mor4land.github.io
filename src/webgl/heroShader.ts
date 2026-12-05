const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_pointer;
  uniform float u_pointerVel;
  uniform float u_scroll;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (u_pointer - 0.5) * vec2(aspect, 1.0);

    float dist = length(p - mouse);
    float lens = exp(-dist * 3.2) * (0.28 + u_pointerVel * 0.45);

    vec2 dir = normalize(p - mouse + 0.0001);
    vec2 warped = p - dir * lens * 0.35;

    float t = u_time * 0.16 + u_scroll * 0.8;
    float q = fbm(warped * 2.1 + vec2(t, -t * 0.6));
    float r = fbm(warped * 2.8 + vec2(q * 1.8 - t * 0.4, q * 1.4 + t * 0.3));

    float caustic = smoothstep(0.46, 0.82, r);
    float rim = smoothstep(0.55, 0.92, q * r * 1.85);

    vec3 obsidian = vec3(0.043, 0.051, 0.063);
    vec3 slate    = vec3(0.070, 0.118, 0.125);
    vec3 iceBlue  = vec3(0.369, 0.918, 0.831);
    vec3 silver   = vec3(0.910, 0.925, 0.949);

    vec3 col = mix(obsidian, slate, smoothstep(0.18, 0.75, q));
    col += iceBlue * caustic * 0.24;
    col += silver * rim * 0.14;
    col += iceBlue * lens * 0.32;

    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.018;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createShaderProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function bindFullscreenQuad(gl: WebGLRenderingContext, program: WebGLProgram): void {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
}

interface ShaderUniforms {
  res: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  pointer: WebGLUniformLocation | null;
  pointerVel: WebGLUniformLocation | null;
  scroll: WebGLUniformLocation | null;
}

function getUniforms(gl: WebGLRenderingContext, program: WebGLProgram): ShaderUniforms {
  return {
    res: gl.getUniformLocation(program, 'u_resolution'),
    time: gl.getUniformLocation(program, 'u_time'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    pointerVel: gl.getUniformLocation(program, 'u_pointerVel'),
    scroll: gl.getUniformLocation(program, 'u_scroll'),
  };
}

function syncCanvasSize(gl: WebGLRenderingContext, canvas: HTMLCanvasElement): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
  const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
}

export function initHeroShader(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const program = createShaderProgram(gl);
  if (!program) return null;

  gl.useProgram(program);
  bindFullscreenQuad(gl, program);

  const u = getUniforms(gl, program);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ptr = { targetX: 0.55, targetY: 0.52, x: 0.55, y: 0.52, vel: 0 };
  let isVisible = true;
  let rafId = 0;

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = 1.0 - (e.clientY - rect.top) / rect.height;
    ptr.vel = Math.min(1.0, ptr.vel + Math.hypot(nx - ptr.targetX, ny - ptr.targetY) * 3.5);
    ptr.targetX = nx;
    ptr.targetY = ny;
  };

  const renderFrame = (timeMs: number) => {
    syncCanvasSize(gl, canvas);
    ptr.x += (ptr.targetX - ptr.x) * 0.08;
    ptr.y += (ptr.targetY - ptr.y) * 0.08;
    ptr.vel *= 0.92;

    const scrollProgress = Math.min(1.5, window.scrollY / Math.max(window.innerHeight, 1));
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, timeMs * 0.001);
    gl.uniform2f(u.pointer, ptr.x, ptr.y);
    gl.uniform1f(u.pointerVel, ptr.vel);
    gl.uniform1f(u.scroll, scrollProgress);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const tick = (now: number) => {
    if (isVisible && !document.hidden) renderFrame(now);
    if (!reducedMotion) rafId = requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  const onResize = () => syncCanvasSize(gl, canvas);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  syncCanvasSize(gl, canvas);
  if (reducedMotion) renderFrame(1400);
  else rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
  };
}
