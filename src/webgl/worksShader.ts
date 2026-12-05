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
  uniform float u_hover;
  uniform float u_scroll;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  vec3 sampleSurface(vec2 uv) {
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float t = u_time * 0.08 + u_scroll * 0.25;
    float mist = fbm(p * 1.9 + vec2(t, -t * 0.5));
    float band = smoothstep(0.35, 0.85, mist);

    vec3 obsidian = vec3(0.043, 0.047, 0.055);
    vec3 matteSilver = vec3(0.155, 0.168, 0.190);
    vec3 base = mix(obsidian, matteSilver, band * 0.42);

    float grain = (hash(uv * u_resolution + fract(u_time * 0.12) * 29.0) - 0.5) * 0.025;
    return base + grain;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (u_pointer - 0.5) * vec2(aspect, 1.0);

    float d = length(p - mouse);
    float sheen = exp(-d * 2.4) * 0.05 * u_hover;

    vec3 baseCol = sampleSurface(uv);
    float edgeFade = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.84, uv.y);

    vec3 finalCol = baseCol + vec3(0.92, 0.94, 0.97) * sheen * edgeFade;
    gl_FragColor = vec4(finalCol, 1.0);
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

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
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

function bindQuad(gl: WebGLRenderingContext, program: WebGLProgram): void {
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

export function initWorksShader(canvas: HTMLCanvasElement): void {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return;

  const program = createProgram(gl);
  if (!program) return;

  gl.useProgram(program);
  bindQuad(gl, program);

  const uRes = gl.getUniformLocation(program, 'u_resolution');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uPointer = gl.getUniformLocation(program, 'u_pointer');
  const uHover = gl.getUniformLocation(program, 'u_hover');
  const uScroll = gl.getUniformLocation(program, 'u_scroll');

  const ptr = { tx: 0.5, ty: 0.5, x: 0.5, y: 0.5, th: 0.0, h: 0.0 };
  let isVisible = true;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const syncSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  const section = canvas.closest<HTMLElement>('.works-section');
  section?.addEventListener(
    'pointermove',
    (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptr.tx = (e.clientX - rect.left) / rect.width;
      ptr.ty = 1.0 - (e.clientY - rect.top) / rect.height;
      ptr.th = 1.0;
    },
    { passive: true }
  );

  section?.addEventListener('pointerleave', () => {
    ptr.th = 0.0;
  });

  const renderFrame = (timeMs: number) => {
    ptr.x += (ptr.tx - ptr.x) * 0.1;
    ptr.y += (ptr.ty - ptr.y) * 0.1;
    ptr.h += (ptr.th - ptr.h) * 0.08;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, timeMs * 0.001);
    gl.uniform2f(uPointer, ptr.x, ptr.y);
    gl.uniform1f(uHover, ptr.h);
    gl.uniform1f(uScroll, window.scrollY / Math.max(window.innerHeight, 1));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  new ResizeObserver(() => {
    syncSize();
    renderFrame(performance.now());
  }).observe(canvas);
  new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  ).observe(section ?? canvas);

  syncSize();
  if (reducedMotion) {
    renderFrame(1200);
    return;
  }

  const tick = (now: number) => {
    if (isVisible && !document.hidden) renderFrame(now);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
