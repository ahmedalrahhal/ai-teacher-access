/* ═══════════════════════════════════════════════════════════════
   مسرح WebGL: شيدر مكتوب بالإيد (مفيش أي مكتبة، مفيش CDN).
   بيحط كانفس جوه كل .hero3d، بيرسم سحابة ألوان بتتحرك، وبيوقف
   خالص مع prefers-reduced-motion (صورة واحدة ساكنة) وبره الشاشة.
   لو WebGL مش متاح، الصفحة بتكمل بتدرّج CSS عادي.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.motion === 'none';

  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.0,1.0); }';
  const FS = `
    precision mediump float;
    uniform vec2 u_res; uniform float u_t; uniform vec2 u_m;
    float blob(vec2 uv, vec2 c, float r){ return smoothstep(r, 0.0, length(uv - c)); }
    void main(){
      vec2 uv = gl_FragCoord.xy / u_res;
      float asp = u_res.x / max(u_res.y, 1.0);
      uv.x *= asp;
      float t = u_t * 0.11;
      vec3 col = vec3(0.031, 0.067, 0.125);
      vec2 m = vec2(u_m.x * asp, u_m.y) * 0.28;
      vec2 p1 = vec2(0.92 + 0.30 * sin(t) + m.x, 0.58 + 0.22 * cos(t * 1.3) + m.y);
      vec2 p2 = vec2(0.26 + 0.26 * cos(t * 0.9) - m.x, 0.74 + 0.26 * sin(t * 1.1));
      vec2 p3 = vec2(0.62 + 0.34 * sin(t * 0.7 + 1.0), 0.18 + 0.22 * cos(t * 0.8));
      vec2 p4 = vec2(1.35 + 0.2 * cos(t * 0.6), 0.15 + 0.2 * sin(t * 0.5));
      col += vec3(0.11, 0.26, 0.62) * blob(uv, p1, 0.92) * 0.85;
      col += vec3(0.05, 0.32, 0.45) * blob(uv, p2, 0.78) * 0.70;
      col += vec3(0.10, 0.20, 0.42) * blob(uv, p3, 0.66) * 0.55;
      col += vec3(0.20, 0.42, 0.75) * blob(uv, p4, 0.55) * 0.35;
      vec2 g = uv * (u_res.y * 0.2);
      vec2 cell = floor(g);
      vec2 f = fract(g) - 0.5;
      vec3 hp = fract(vec3(cell.x, cell.y, cell.x) * vec3(0.1031, 0.1030, 0.0973));
      hp += dot(hp, hp.yzx + 33.33);
      float sp = fract((hp.x + hp.y) * hp.z);
      float tw = 0.5 + 0.5 * sin(u_t * 1.6 + sp * 40.0);
      float star = step(0.982, sp) * smoothstep(0.42, 0.05, length(f));
      col += vec3(0.80, 0.88, 1.0) * star * (0.28 + 0.18 * tw);
      float vig = smoothstep(1.25, 0.25, length(uv - vec2(asp * 0.5, 0.5)));
      col *= mix(0.72, 1.06, vig);
      gl_FragColor = vec4(col, 1.0);
    }`;

  function start(canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
      || canvas.getContext('experimental-webgl');
    if (!gl) return null;
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    const prog = gl.createProgram();
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uT = gl.getUniformLocation(prog, 'u_t');
    const uM = gl.getUniformLocation(prog, 'u_m');
    let mx = 0.5, my = 0.5, raf = 0, t0 = performance.now(), running = false;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    function frame(now) {
      size();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, (now - t0) / 1000 * 0.0);
      gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (running) raf = requestAnimationFrame(frame);
    }
    let queued = false;
    function once() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(now => { queued = false; frame(now); });
    }
    function play() { once(); }
    function pause() {}

    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      mx = (e.clientX - r.left) / Math.max(r.width, 1);
      my = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
      once();
    }, { passive: true });

    window.addEventListener('resize', () => { once(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => once());
    once();
    return { once, play };
  }

  function init() {
    document.querySelectorAll('.hero3d').forEach(host => {
      if (host.querySelector('.gl')) return;
      const c = document.createElement('canvas');
      c.className = 'gl';
      c.setAttribute('aria-hidden', 'true');
      host.insertBefore(c, host.firstChild);
      if (!start(c)) c.remove();
    });
  }
  document.addEventListener('DOMContentLoaded', init);
  window.__glInit = init;
})();
