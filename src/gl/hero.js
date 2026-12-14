import * as THREE from "three";
import { noiseGLSL } from "./noise.glsl.js";

/*
  Hero background + wordmark.

  Two passes run every frame:

  1. TRAIL PASS (half resolution, ping-pong between two render targets)
     A single value T per pixel, behaving like ink dropped in water:
       - the cursor paints a narrow soft line (~25px wide) along its path;
       - every frame T is blurred a little (diffusion), so the line keeps
         spreading out: ~80px wide after 0.3s, ~130px after 0.75s, then it
         stalls there;
       - and it fades, breaking into soft blotches, gone after ~2.3s.
     Measured on the reference by recording frames and taking brightness
     cross-sections of strokes at known times.

  2. MAIN PASS (full screen)
     - Everything is computed as one brightness value, then coloured through
       a gradient map measured on the reference (near-black teal -> saturated
       cyan-blue -> grey-green -> near-white). That is where the blueish grain
       comes from: the grain is brightness noise, so through the ramp the
       dark and mid grains come out cyan-blue.
     - Light: 2-3 curved ribbons (a sine band bent by noise), moving fairly
       quickly. A sine keeps the lit share constant (~40% of the screen, as
       measured) instead of drifting between almost none and most of it.
       Light peaks at ~77% brightness, dark sits at ~6%.
     - Strong animated grain, plus a woven grid in the light areas.
     - The wordmark is drawn into a 2D canvas and sampled as a texture.
     - Cursor effect, all driven by T:
         background -> pulled toward a mid-tone with a strong grid (dark
                       areas lighten, light areas dim), plus a glow where T
                       changes fastest, so a fresh stroke has bright edges
                       that drift outward as it spreads.
         letters    -> erased where T is above a threshold, with a grainy
                       edge; as T spreads and fades, the hole closes again.
     - The wordmark scrolls up with the page while the light dims to black.
     - Without text, the same field + cursor effect is used as a section
       background (the services section).
*/

const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const trailFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPrev;
uniform vec2  uTexel;     // one trail texel in uv
uniform float uBlur;      // diffusion radius this frame, in texels
uniform float uDecay;     // per-frame fade
uniform vec2  uFrom;      // previous mouse (uv)
uniform vec2  uTo;        // current mouse (uv)
uniform float uAspect;
uniform float uStrength;  // 1 while the mouse moves
uniform float uSigma;     // width of the painted line (aspect space)
uniform float uCutRadius; // half-width of the letter cut (aspect space)
uniform float uCutDecay;  // per-frame fade of the letter cut
uniform float uShift;     // how far the page moved under the canvas this frame (uv, up = +)

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a, ap = p - a;
  float h = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
  return length(ap - ab * h);
}

void main() {
  // Diffusion: centre + 8 samples on a ring. Spread per axis = 0.75 * r^2 / 2.
  // The trail belongs to the page: read last frame from where the content
  // was, so marks scroll away with it. Rows coming in from outside start empty.
  vec2 b = vUv - vec2(0.0, uShift);
  float inside = step(0.0, b.y) * step(b.y, 1.0);
  vec2 o = uTexel * uBlur;
  vec2 prev = texture2D(uPrev, b).rg * inside;
  float t = prev.r * 0.25;
  float ring = 0.0;
  ring += texture2D(uPrev, b + vec2( o.x, 0.0)).r;
  ring += texture2D(uPrev, b + vec2(-o.x, 0.0)).r;
  ring += texture2D(uPrev, b + vec2(0.0,  o.y)).r;
  ring += texture2D(uPrev, b + vec2(0.0, -o.y)).r;
  ring += texture2D(uPrev, b + o * 0.7071).r;
  ring += texture2D(uPrev, b - o * 0.7071).r;
  ring += texture2D(uPrev, b + vec2(o.x, -o.y) * 0.7071).r;
  ring += texture2D(uPrev, b + vec2(-o.x, o.y) * 0.7071).r;
  t = (t + ring * inside * 0.75 / 8.0) * uDecay;

  // Paint a soft line along the mouse path since last frame.
  vec2 k = vec2(uAspect, 1.0);
  float d = segDist(vUv * k, uFrom * k, uTo * k);
  float paint = exp(-0.5 * d * d / (uSigma * uSigma)) * uStrength;

  // G: the letter cut. Not diffused: a ~26px band that just fades.
  float cutPaint = smoothstep(uCutRadius, uCutRadius * 0.8, d) * uStrength;
  float c = max(prev.g * uCutDecay, cutPaint);

  gl_FragColor = vec4(max(t, paint), c, 0.0, 1.0);
}
`;

const mainFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uReveal;
uniform float uField;
uniform float uScroll;
uniform vec2  uRes;
uniform float uDpr;
uniform sampler2D uText;
uniform sampler2D uTrail;
uniform vec2  uTrailTexel;
uniform sampler2D uRamp;  // brightness -> colour (gradient map)

${noiseGLSL}

void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  float aspect = uRes.x / uRes.y;

  // ── cursor (see trail pass)
  vec2 tr = texture2D(uTrail, vUv).rg;
  float T = tr.r;
  // Saturates, so a faint wide trail still shows. Low-frequency noise makes
  // the trail break into soft blotches as it fades instead of dimming evenly.
  float mottle = 0.6 + 0.8 * vnoise(px * 0.028 + 3.1);
  float pull = smoothstep(0.0, 0.08, T * mottle);
  // Fresh, strong trail -> dark core; spread-out trail -> mid-tone. Because
  // the core is dark and the spread part light, a fresh stroke reads as a
  // glowing outline whose rims drift outward as it spreads.
  float core = smoothstep(0.15, 0.42, T);
  // Letters: erased above a threshold, grainy at the edge.
  // Measured on the reference (share of letter pixels back, by stroke age):
  // ~15% at 0.7s, 35% at 1.1s, 60% at 1.45s, 85% at 2.3s, all by ~3s. So the
  // band starts crumbling early and heals over a long tail, in small clumps.
  float dn = hash12(floor(px) + 31.0) * 0.65 + vnoise(px * 0.16 + 9.0) * 0.35;
  float cut = smoothstep(0.41, 0.45, tr.g + (dn - 0.5) * 0.62);

  // ── light field: 2-3 curved ribbons, ~40% of the screen lit at any time
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  float t = uTime * 0.06;
  vec2 q = vec2(vnoise(p * 1.1 + vec2(t, -t * 0.6)),
                vnoise(p * 1.1 + vec2(-t * 0.8, t * 0.5) + 7.3)) - 0.5;
  float phase = dot(p, vec2(0.8, 0.6)) * 6.0 + q.x * 4.5 + q.y * 2.2
              + vnoise(p * 2.2 + 4.4) * 0.8 - uTime * 0.25;
  float band = 0.5 + 0.5 * sin(phase);
  float L = pow(band, 1.7);                               // ~45% of the screen reads as lit
  L *= uField * (1.0 - smoothstep(0.0, 0.85, uScroll) * 0.85);   // light dims as you scroll away
  float v = 0.05 + 0.72 * L;                              // measured: dark ~6% (with grain), light peaks ~77%

  // ── grain (brightness noise; the ramp turns it blue in the darks)
  float g = hash12(floor(px) + fract(uTime * 17.0) * vec2(113.0, 71.0));

  // ── woven grid, strongest in the light
  float gx = sin(px.x * 2.09);
  float gy = sin(px.y * 2.09);
  float weave = gx * gy * 0.5 + 0.5;
  v *= mix(1.0, 0.8 + 0.32 * weave, L);

  // Background cursor effect, fitted to brightness measured on the reference:
  // spread-out trail maps brightness b -> 0.22 + 0.42 b (dark 6% -> 25%,
  // light 66% -> 50%), with a stronger grid; the fresh core goes dark (~9%).
  float target = mix(0.39, 0.09, core);
  float amt = pull * mix(0.58, 0.4, core);
  v = mix(v, mix(v, target, amt) * (0.75 + 0.5 * weave), pull);

  // Grain strength measured on the reference (sd of 8px blocks in same-size
  // screenshots): dark 0.019, mid-tones 0.09, light 0.12. The mid-tones carry
  // more grain than a straight line between the two, hence the curve.
  v += (g - 0.5) * mix(0.16, 0.62, pow(L, 0.7)) * (1.0 - pull * 0.4) + (g - 0.5) * 0.15 * pull;
  vec3 col = texture2D(uRamp, vec2(clamp(v, 0.0, 1.0), 0.5)).rgb;

  // ── wordmark, erased by the cursor stroke
  // The wordmark scrolls up with the page (it's part of the page, not a fixed layer).
  vec2 tuv = vUv - vec2(0.0, uScroll);

  float a = texture2D(uText, tuv).a;

  // Printed look: rough edges; the reference letters are almost clean inside.
  float grit = hash12(floor(px * 0.5) + 7.0);
  float edge = smoothstep(0.42, 0.58, a + (grit - 0.5) * 0.4);
  float speck = step(0.988, hash12(floor(px * 0.75) + 19.0)) * step(0.5, vnoise(px * 0.05));
  edge *= 1.0 - speck * 0.6;
  edge *= 1.0 - cut;                                       // cursor cuts the letters
  // Around the cut, wherever the trail has spread, about a quarter of the
  // letter pixels drop out too (measured: ~75% left just outside the band).
  edge *= 1.0 - step(1.0 - 0.28 * pull, hash12(floor(px * 0.75) + 53.0));

  // load-in dissolve
  float pattern = vnoise(px * 0.035) * 0.65 + hash12(floor(px * 0.5)) * 0.35;
  float visible = smoothstep(pattern - 0.06, pattern + 0.06, uReveal * 1.14 - 0.07);

  vec3 ink = vec3(0.941, 0.945, 0.941) + (g - 0.5) * 0.08;
  col = mix(col, ink, edge * visible);

  // Fade the whole thing to black as the next section takes over.
  col *= 1.0 - smoothstep(0.35, 1.1, uScroll);

  gl_FragColor = vec4(col, 1.0);
}
`;

// Gradient map measured on the reference: average colour of its pixels in
// each 10% brightness band, from near-black teal to near-white.
const RAMP = [
  [0, 8, 9], [0, 17, 18], [5, 44, 52], [40, 78, 85], [58, 97, 104],
  [100, 124, 121], [127, 142, 134], [160, 170, 164], [187, 193, 190],
  [213, 216, 214], [240, 241, 240], [255, 255, 255],
];

function makeRamp() {
  // Each colour sits at its own brightness, so brightness in = brightness out.
  const stops = RAMP.map((c) => [(c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255, c]);
  stops[0][0] = 0;
  stops[stops.length - 1][0] = 1;
  const data = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let k = 0;
    while (k < stops.length - 2 && v > stops[k + 1][0]) k++;
    const [p0, c0] = stops[k], [p1, c1] = stops[k + 1];
    const f = Math.min(Math.max((v - p0) / (p1 - p0), 0), 1);
    for (let j = 0; j < 3; j++) data[i * 4 + j] = Math.round(c0[j] + (c1[j] - c0[j]) * f);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, 256, 1, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// textEl: the element whose text, size and position the wordmark copies
// (its own text is transparent); null uses the field as a plain section background.
// maxDpr: pixel density cap (phones render at 1x: the grain hides the difference).
export function createHero({ canvas, textEl = null, maxDpr = 2 }) {
  // preserveDrawingBuffer in dev only, so frames can be read back for measuring.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: import.meta.env.DEV });
  const dpr = Math.min(window.devicePixelRatio, maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.autoClear = false;

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.PlaneGeometry(2, 2);

  // ── trail targets (ping-pong)
  const rtOpts = {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  };
  let trailA = new THREE.WebGLRenderTarget(4, 4, rtOpts);
  let trailB = new THREE.WebGLRenderTarget(4, 4, rtOpts);

  const trailUniforms = {
    uPrev: { value: trailA.texture },
    uTexel: { value: new THREE.Vector2(1, 1) },
    uBlur: { value: 2.9 },      // set every frame from elapsed time
    uDecay: { value: 0.99 },    // set every frame from elapsed time
    uFrom: { value: new THREE.Vector2(-1, -1) },
    uTo: { value: new THREE.Vector2(-1, -1) },
    uAspect: { value: 1 },
    uStrength: { value: 0 },
    uSigma: { value: 0.012 },   // painted line width (set in resize)
    uCutRadius: { value: 0.016 }, // letter cut half-width (set in resize)
    uCutDecay: { value: 0.99 },   // set every frame from elapsed time
    uShift: { value: 0 },         // set every frame from the canvas's position on the page
  };
  const trailScene = new THREE.Scene();
  trailScene.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({
    uniforms: trailUniforms, vertexShader: quadVert, fragmentShader: trailFrag,
    depthTest: false, depthWrite: false,
  })));

  // ── wordmark texture
  const textCanvas = document.createElement("canvas");
  const ctx = textCanvas.getContext("2d");
  const textTexture = new THREE.CanvasTexture(textCanvas);
  textTexture.generateMipmaps = false;
  textTexture.minFilter = THREE.LinearFilter;

  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uField: { value: 0 },
    uScroll: { value: 0 },
    uRes: { value: new THREE.Vector2() },
    uDpr: { value: dpr },
    uText: { value: textTexture },
    uTrail: { value: trailB.texture },
    uTrailTexel: { value: new THREE.Vector2(1, 1) },
    uRamp: { value: makeRamp() },
  };
  const mainScene = new THREE.Scene();
  mainScene.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({
    uniforms, vertexShader: quadVert, fragmentShader: mainFrag,
    depthTest: false, depthWrite: false,
  })));

  function drawText() {
    const w = canvas.width;
    const h = canvas.height;
    textCanvas.width = w;
    textCanvas.height = h;
    ctx.clearRect(0, 0, w, h);
    if (!textEl) { textTexture.needsUpdate = true; return; }
    // Same size and place as the (invisible) DOM text. The hero canvas is fixed
    // at the top, and the shader scrolls the wordmark, so this is the layout at scroll 0.
    const k = w / Math.max(1, canvas.clientWidth);
    const cs = getComputedStyle(textEl);
    const r = textEl.getBoundingClientRect();
    const size = parseFloat(cs.fontSize) * k;
    ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${parseFloat(cs.letterSpacing || 0) * k || 0}px`;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const text = textEl.textContent.trim();
    const m = ctx.measureText(text);
    // Centre on the ink itself, not the advance width (side bearings differ).
    const cx = (r.left + r.width / 2) * k + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
    const cy = (r.top + window.scrollY + r.height / 2) * k;
    ctx.fillText(text, cx, cy + m.actualBoundingBoxAscent / 2);
    textTexture.needsUpdate = true;
  }

  function resize() {
    const cw = Math.max(1, canvas.clientWidth), ch = Math.max(1, canvas.clientHeight);
    renderer.setSize(cw, ch, false);
    renderer.getDrawingBufferSize(uniforms.uRes.value);
    // Half resolution: the trail is soft by nature.
    const tw = Math.max(4, Math.round(cw / 2));
    const th = Math.max(4, Math.round(ch / 2));
    trailUniforms.uSigma.value = 8 / ch;      // painted line: sigma 8px (~20px wide)
    trailUniforms.uCutRadius.value = 20 / ch; // letter cut: ~32px solid, ~40px with its soft rim
    trailUniforms.uTexel.value.set(1 / tw, 1 / th);
    uniforms.uTrailTexel.value.set(1 / tw, 1 / th);
    trailA.setSize(tw, th);
    trailB.setSize(tw, th);
    trailUniforms.uAspect.value = cw / ch;
    drawText();
  }
  resize();

  // ── mouse (client coords; turned into canvas uv each frame, so it also
  // works for a canvas that isn't full-screen)
  const client = { x: 0, y: 0, has: false };
  window.addEventListener("pointermove", (e) => {
    client.x = e.clientX;
    client.y = e.clientY;
    client.has = true;
    client.moved = true;
  });
  const mouse = { x: -1, y: -1, px: -1, py: -1, has: false };

  let visible = true;
  let lastTime = 0;
  let lastDocTop = null;
  // Measured on the reference: the stroke's spread grows by ~2000 px^2 per
  // second, and it is gone after ~2.3s.
  const SPREAD = 2000; // px^2 per second
  const FADE = 1.6;    // seconds
  const CUT_FADE = 1.5; // letter cut (see the thresholds in the main pass)

  const api = {
    timeOffset: 0, // dev: jump ahead in time to check how the field evolves
    // dev: read the trail (R = spreading trail, G = letter cut) as floats
    readTrail() {
      const w = trailA.width, h = trailA.height;
      const buf = new Uint16Array(w * h * 4);
      renderer.readRenderTargetPixels(trailA, 0, 0, w, h, buf);
      const out = new Float32Array(w * h * 2);
      for (let i = 0; i < w * h; i++) { out[i * 2] = THREE.DataUtils.fromHalfFloat(buf[i * 4]); out[i * 2 + 1] = THREE.DataUtils.fromHalfFloat(buf[i * 4 + 1]); }
      return { w, h, data: out };
    },
    uniforms,
    resize,
    // While hidden the trail is kept; the first frame back applies the whole
    // distance scrolled meanwhile, which moves old marks out of view.
    setVisible(v) { visible = v; },
    render(time) {
      if (!visible) return;
      uniforms.uTime.value = time + api.timeOffset;

      const dt = Math.min(Math.max(time - lastTime, 0), 0.1);
      lastTime = time;
      trailUniforms.uDecay.value = Math.exp(-dt / FADE);
      trailUniforms.uCutDecay.value = Math.exp(-dt / CUT_FADE);
      // Per-axis spread to add this frame, in trail texels (half res -> /4),
      // turned into the ring radius of the blur (spread = 0.75 r^2 / 2).
      const varTex = (SPREAD * dt) / 4;
      trailUniforms.uBlur.value = Math.min(Math.sqrt((2 * varTex) / 0.75), 8);

      // How far the page moved under the canvas since last frame: 0 while the
      // canvas scrolls with the page, the scroll distance while it's fixed or sticky.
      const r = canvas.getBoundingClientRect();
      const docTop = r.top + window.scrollY;
      const shift = lastDocTop === null ? 0 : (docTop - lastDocTop) / Math.max(1, r.height);
      lastDocTop = docTop;
      trailUniforms.uShift.value = shift;
      mouse.py += shift; // the last painted point moved with the page too

      if (client.has) {
        const x = (client.x - r.left) / r.width;
        const y = 1 - (client.y - r.top) / r.height;
        if (!mouse.has) { mouse.px = x; mouse.py = y; mouse.has = true; }
        mouse.x = x;
        mouse.y = y;
      }
      // A jump of a third of the canvas in one frame is a teleport (pointer
      // re-entering the window, a tap), not a stroke: the reference draws
      // nothing across it.
      if (Math.hypot(mouse.x - mouse.px, (mouse.y - mouse.py) / trailUniforms.uAspect.value) > 0.33) {
        mouse.px = mouse.x;
        mouse.py = mouse.y;
      }
      // Any movement paints the full stroke along the path since last frame.
      // (Only real pointer movement paints, not the page scrolling under a still mouse.)
      const moved = client.moved && Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py) > 1e-5;
      client.moved = false;
      trailUniforms.uFrom.value.set(mouse.px, mouse.py);
      trailUniforms.uTo.value.set(mouse.x, mouse.y);
      trailUniforms.uStrength.value = mouse.has && moved ? 1 : 0;
      trailUniforms.uPrev.value = trailA.texture;

      renderer.setRenderTarget(trailB);
      renderer.render(trailScene, camera);
      renderer.setRenderTarget(null);

      uniforms.uTrail.value = trailB.texture;
      renderer.render(mainScene, camera);

      [trailA, trailB] = [trailB, trailA];
      mouse.px = mouse.x;
      mouse.py = mouse.y;
    },
  };
  return api;
}
