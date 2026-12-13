import * as THREE from "three";
import { noiseGLSL } from "./noise.glsl.js";

/*
  Motion-smeared portrait, our rebuild of the reference's team photo: a long
  exposure of someone moving.

  What the reference does, and how it's rebuilt here:
  - Black and white, crushed blacks, a ~40% dark overlay and heavy grain.
  - Horizontal ghosting: each row is averaged along a trail whose length
    varies by band (wide soft bands plus thin bright streak lines), and the
    sharp image is kept in some bands, so parts of the face stay readable
    while the rest streaks. Beyond the photo's sides the edge pixels stretch
    out into streaks (clamp-to-edge), which fills a wide frame.
  - Cursor: the area under the cursor is lit and sharper, the rest dims
    (on the reference, the hovered person stays lit and the others dim).
  - Scroll speed stretches the smear; the photo drifts with the scroll
    (parallax).
  - Reveal: rows come in staggered out of a heavy smear that settles.
  - Switching photos: rows hand over from one photo to the other at
    different times while the smear spikes, so it streaks from one into
    the other instead of crossfading.
*/

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uImgA;
uniform sampler2D uImgB;
uniform vec4  uRectA;   // photo A: top-left xy and size zw, canvas px, y down
uniform vec4  uRectB;
uniform vec2  uLevelsA; // black and white point of photo A (auto-levels)
uniform vec2  uLevelsB;
uniform vec2  uRes;
uniform float uDpr;
uniform float uTime;
uniform float uAmount;  // smear length multiplier
uniform float uMix;     // 0 = A, 1 = B
uniform float uReveal;  // 0 -> 1 on first view
uniform vec2  uMouse;   // canvas px, y down
uniform float uHover;   // 0..1, eased
uniform vec2  uFace;    // the face in the current photo, canvas px, y down

${noiseGLSL}

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

float pick(sampler2D img, vec4 rect, vec2 p) {
  vec2 uv = (p - rect.xy) / rect.zw;
  return luma(texture2D(img, vec2(uv.x, 1.0 - uv.y)).rgb);
}

// Long-exposure trail along x: the ghost fades along its tail.
float trail(sampler2D img, vec4 rect, vec2 p, float len, float dir) {
  float acc = 0.0, ws = 0.0;
  for (int i = 0; i < 28; i++) {
    float k = float(i) / 27.0;
    float w = exp(-k * 2.4);
    acc += pick(img, rect, p + vec2(dir * (k - 0.1) * len, 0.0)) * w;
    ws += w;
  }
  return acc / ws;
}

float shot(sampler2D img, vec4 rect, vec2 lv, vec2 p, float len, float keep, float dir) {
  // Beyond the photo's sides the edge pixels stretch out: smear them harder and
  // let them sink a little, so they read as streaks rather than flat bars.
  float ox = max(rect.x - p.x, p.x - rect.x - rect.z) / uRes.x;
  float o = smoothstep(0.0, 0.25, ox);
  float s = trail(img, rect, p, len * (1.0 + o * 1.5), dir);
  float sharp = pick(img, rect, p);
  // Sharp where kept, ghost elsewhere; bright ghosts still glow over dark sharp parts.
  float l = max(mix(s, sharp, keep * (1.0 - o)), s * 0.9);
  l = clamp((l - lv.x) / max(lv.y - lv.x, 0.05), 0.0, 1.0); // auto-levels per photo
  return l * (1.0 - 0.35 * o);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;   // canvas px, y down
  float yN = p.y / uRes.y;

  // Smear length per row: wide drifting bands + thin streak lines.
  float row = floor(p.y / (2.0 * uDpr));
  float band = vnoise(vec2(yN * 7.0, uTime * 0.12));
  float line = hash12(vec2(row, 3.0));
  float len = uRes.y * uAmount * (0.025 + 0.3 * pow(band, 1.8) + 0.08 * step(0.82, line));

  // Cursor: lit and sharper underneath.
  float d = length(p - uMouse) / uRes.y;
  float spotRaw = smoothstep(0.42, 0.05, d);
  float spot = uHover * spotRaw;

  // Without a cursor (touch, or pointer elsewhere) the face stays partly sharp,
  // as the faces on the reference do.
  float face = (1.0 - uHover) * 0.55 * smoothstep(0.3, 0.06, length(p - uFace) / uRes.y);
  float keep = (1.0 - smoothstep(0.2, 0.7, band)) * 0.8;
  keep = clamp(keep + spot * 0.7 + face, 0.0, 1.0) / (1.0 + (uAmount - 1.0) * 0.6);

  float l;
  if (uMix <= 0.001) {
    l = shot(uImgA, uRectA, uLevelsA, p, len, keep, 1.0);
  } else if (uMix >= 0.999) {
    l = shot(uImgB, uRectB, uLevelsB, p, len, keep, -1.0);
  } else {
    // Rows hand over at different moments, so it streaks across.
    float r = vnoise(vec2(yN * 22.0, 5.0)) * 0.7 + line * 0.3;
    float m = smoothstep(r - 0.12, r + 0.12, uMix * 1.3 - 0.15);
    l = mix(shot(uImgA, uRectA, uLevelsA, p, len, keep, 1.0), shot(uImgB, uRectB, uLevelsB, p, len, keep, -1.0), m);
  }

  // Tone: contrasty black and white.
  l = smoothstep(0.02, 0.95, l);

  // Overlay: ~40% dark at rest; with the cursor in, the spot is lit and the rest dims.
  l *= mix(0.64, mix(0.48, 1.0, smoothstep(0.0, 0.6, spotRaw)), uHover);

  // Thin bright streak lines, stronger while it's smearing hard.
  l += 0.05 * step(0.985, line) * min(uAmount, 3.0);

  // Darker towards the bottom, where the statement sits.
  l *= 1.0 - 0.5 * smoothstep(0.45, 1.0, yN);

  // Reveal: rows come in staggered.
  float rr = hash12(vec2(floor(p.y / (6.0 * uDpr)), 9.0));
  l *= smoothstep(rr * 0.7, rr * 0.7 + 0.3, uReveal);

  // Grain.
  vec2 gp = floor(p / uDpr);
  float n = hash12(gp + fract(uTime * 9.0) * vec2(41.0, 77.0));
  l += (n - 0.5) * 0.16;

  gl_FragColor = vec4(vec3(clamp(l, 0.0, 1.0)), 1.0);
}
`;

export function createSmear({ canvas, photos }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: import.meta.env.DEV });
  const dpr = Math.min(window.devicePixelRatio, 1.5); // 28 taps a pixel: keep the pixel count sane
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uImgA: { value: null },
    uImgB: { value: null },
    uRectA: { value: new THREE.Vector4() },
    uRectB: { value: new THREE.Vector4() },
    uLevelsA: { value: new THREE.Vector2(0, 1) },
    uLevelsB: { value: new THREE.Vector2(0, 1) },
    uRes: { value: new THREE.Vector2() },
    uDpr: { value: dpr },
    uTime: { value: 0 },
    uAmount: { value: 1 },
    uMix: { value: 0 },
    uReveal: { value: 0 },
    uMouse: { value: new THREE.Vector2(-1e4, -1e4) },
    uHover: { value: 0 },
    uFace: { value: new THREE.Vector2(-1e4, -1e4) },
  };

  // Black and white points (1st / 99th percentile of brightness), so a dark
  // photo and a bright one come out with the same contrast.
  function levelsOf(img) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = Math.max(1, Math.round((64 * img.height) / img.width));
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const L = [];
    for (let i = 0; i < d.length; i += 4) L.push((d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255);
    L.sort((a, b) => a - b);
    return [L[Math.floor(L.length * 0.01)], L[Math.floor(L.length * 0.99)]];
  }

  // Load every photo; each keeps its texture and size.
  const loaded = photos.map(() => null);
  const loader = new THREE.TextureLoader();
  photos.forEach((ph, i) => {
    loader.load(ph.src, (tex) => {
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      loaded[i] = { tex, w: tex.image.width, h: tex.image.height, levels: levelsOf(tex.image), ...ph };
    });
  });

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: fragment,
  })));

  // Place a photo so the face sits at a set spot, at a set size, at any aspect.
  function layout(ph, out, drift) {
    const W = uniforms.uRes.value.x, H = uniforms.uRes.value.y;
    const wide = W / H > 1.05;
    const tx = wide ? 0.64 : 0.5;
    const ty = (wide ? 0.47 : 0.4) + drift;
    const faceFrac = wide ? 0.4 : 0.28;
    let s = (faceFrac * H) / (ph.face * ph.h);
    s = Math.max(s, H / ph.h); // always covers the height
    const w = ph.w * s, h = ph.h * s;
    let x = tx * W - ph.focus[0] * w;
    let y = ty * H - ph.focus[1] * h;
    y = Math.min(0, Math.max(H - h, y));
    // Wider than the frame: keep the sides covered. Narrower: the edges streak out.
    if (w >= W) x = Math.min(0, Math.max(W - w, x));
    out.set(x, y, w, h);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
    renderer.getDrawingBufferSize(uniforms.uRes.value);
  }
  resize();

  const pointer = { x: 0, y: 0, in: false };
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    window.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.in = true; });
    document.addEventListener("pointerleave", () => (pointer.in = false));
  }

  let visible = false;
  let current = 0;      // index of the photo in A
  let next = null;      // index of the photo in B while switching
  const state = { spike: 0 }; // extra smear while revealing / switching

  return {
    uniforms,
    state,
    resize,
    setVisible(v) { visible = v; },
    get ready() { return !!loaded[current]; },
    // Start a switch to the next photo; returns the uniform to tween (or null if not ready).
    beginSwitch() {
      const n = (current + 1) % photos.length;
      if (n === current || !loaded[n] || next !== null) return null;
      next = n;
      uniforms.uMix.value = 0;
      return uniforms.uMix;
    },
    endSwitch() {
      if (next === null) return;
      current = next;
      next = null;
      uniforms.uMix.value = 0;
    },
    render(time, velocity = 0, progress = 0.5) {
      const A = loaded[current];
      if (!visible || !A) return;
      uniforms.uTime.value = time;
      uniforms.uImgA.value = A.tex;
      uniforms.uLevelsA.value.set(...A.levels);
      const drift = (0.5 - progress) * 0.1; // parallax
      layout(A, uniforms.uRectA.value, drift);
      const ra = uniforms.uRectA.value;
      uniforms.uFace.value.set(ra.x + A.focus[0] * ra.z, ra.y + A.focus[1] * ra.w);
      if (next !== null) {
        const B = loaded[next];
        uniforms.uImgB.value = B.tex;
        uniforms.uLevelsB.value.set(...B.levels);
        layout(B, uniforms.uRectB.value, drift);
      }

      // Smear: scroll speed + reveal/switch spikes, eased.
      const target = 1 + Math.min(Math.abs(velocity) * 0.05, 2) + state.spike;
      uniforms.uAmount.value += (target - uniforms.uAmount.value) * 0.12;

      // Cursor
      const r = canvas.getBoundingClientRect();
      const inside = pointer.in && pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
      const k = uniforms.uRes.value.x / Math.max(1, r.width);
      if (inside) uniforms.uMouse.value.set((pointer.x - r.left) * k, (pointer.y - r.top) * k);
      uniforms.uHover.value += ((inside ? 1 : 0) - uniforms.uHover.value) * 0.08;

      renderer.render(scene, camera);
    },
  };
}
