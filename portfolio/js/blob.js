// 마우스에 반응해 일렁이는 흐릿한 링(WebGL 셰이더)
window.createBlob = function (canvas, opts = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.style.background = 'radial-gradient(circle, #555 0, #000 60%)'; return { start() {}, stop() {} }; }

  const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const fs = `
  precision highp float;
  uniform vec2 r; uniform float t; uniform vec2 m; uniform float tint; uniform float boost;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
    return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n(p); p = p*2.03 + 1.7; a *= .5; } return v; }
  void main(){
    vec2 uv = (gl_FragCoord.xy - .5*r) / min(r.x, r.y);
    vec2 mo = (m - .5) * vec2(r.x/min(r.x,r.y), r.y/min(r.x,r.y));
    float tt = t * .12;
    vec2 q = vec2(fbm(uv*1.4 + tt), fbm(uv*1.4 - tt + 3.1));
    vec2 w = uv + .42*(q - .5) - mo*.18;
    float ang = atan(w.y, w.x);
    float d = length(w * vec2(1., 1.18));
    float rad = .33 + .07*sin(ang*2. + t*.5) + .05*sin(ang*3. - t*.35) + boost*.05;
    float ring = abs(d - rad);
    float c = smoothstep(.24, 0., ring) * (.65 + .55*fbm(w*2.6 + t*.15));
    c += .22 * smoothstep(.75, 0., d);
    c *= 1. - smoothstep(.55, 1.1, length(uv));
    c = pow(c, 1.15);
    vec3 col = vec3(c);
    col = mix(col, col * vec3(1.15, .45, .22) + vec3(.02,0.,0.)*c, tint);
    col += (h(gl_FragCoord.xy + fract(t)*91.) - .5) * .07;
    gl_FragColor = vec4(col, 1.);
  }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k) => gl.getUniformLocation(pr, k);
  const uR = U('r'), uT = U('t'), uM = U('m'), uTint = U('tint'), uBoost = U('boost');

  const state = { mx: .5, my: .5, tx: .5, ty: .5, boost: 0, tb: 0, tint: opts.tint || 0 };
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (opts.scale || .6);
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize); resize();
  window.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    state.tx = (e.clientX - b.left) / b.width; state.ty = 1 - (e.clientY - b.top) / b.height;
  });

  let raf = 0, running = false; const t0 = performance.now();
  function frame(now) {
    state.mx += (state.tx - state.mx) * .05; state.my += (state.ty - state.my) * .05;
    state.boost += (state.tb - state.boost) * .06;
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.uniform2f(uM, state.mx, state.my);
    gl.uniform1f(uTint, state.tint);
    gl.uniform1f(uBoost, state.boost);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (running) raf = requestAnimationFrame(frame);
  }
  return {
    start() { if (!running) { running = true; resize(); raf = requestAnimationFrame(frame); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    set boost(v) { state.tb = v; },
  };
};
