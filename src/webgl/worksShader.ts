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

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (u_pointer - 0.5) * vec2(aspect, 1.0);

    // Soft matte light wash following pointer
    float d = length(p - mouse);
    float sheen = exp(-d * 2.2) * 0.055;

    // Slow organic matte mist
    float t = u_time * 0.08 + u_scroll * 0.25;
    float mist = fbm(p * 1.6 + vec2(t, -t * 0.5));

    // Fine anodized matte micro-grain
    float grain = (hash(gl_FragCoord.xy + fract(u_time * 0.15) * 37.0) - 0.5) * 0.032;

    float edgeFade = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.84, uv.y);

    vec3 obsidian = vec3(0.043, 0.047, 0.055);
    vec3 matteSilver = vec3(0.145, 0.155, 0.175);

    vec3 col = mix(obsidian, matteSilver, mist * 0.36 * edgeFade);
    col += vec3(0.88, 0.90, 0.94) * sheen * edgeFade;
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

  const uRes = gl.getUniformLocation(program, 'u_resolution');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uPointer = gl.getUniformLocation(program, 'u_pointer');
  const uScroll = gl.getUniformLocation(program, 'u_scroll');

  const ptr = { tx: 0.5, ty: 0.5, x: 0.5, y: 0.5 };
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

  new ResizeObserver(syncSize).observe(canvas);
  new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 }
  ).observe(canvas);

  canvas.parentElement?.addEventListener(
    'pointermove',
    (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptr.tx = (e.clientX - rect.left) / rect.width;
      ptr.ty = 1.0 - (e.clientY - rect.top) / rect.height;
    },
    { passive: true }
  );

  const renderFrame = (timeMs: number) => {
    ptr.x += (ptr.tx - ptr.x) * 0.08;
    ptr.y += (ptr.ty - ptr.y) * 0.08;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, timeMs * 0.001);
    gl.uniform2f(uPointer, ptr.x, ptr.y);
    gl.uniform1f(uScroll, window.scrollY / Math.max(window.innerHeight, 1));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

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
