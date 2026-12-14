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
    while the rest streaks.
  - Hover: the person under the cursor is lit and sharper while everything
    else dims, and labels follow the cursor (main.js). Here the person is a
    cut-out mask per photo.
  - Scroll speed stretches the smear; the photo drifts with the scroll.
  - Reveal: rows come in staggered out of a heavy smear that settles.
  - Switching photos: rows hand over from one photo to the other at
    different times while the smear spikes, so it streaks from one into
    the other instead of crossfading.
  The photo always covers its frame (object-fit: cover around the face), so
  nothing outside the photo is ever shown.
*/

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uImgA;
uniform sampler2D uImgB;
uniform sampler2D uMaskA;
uniform sampler2D uMaskB;
uniform vec4  uRectA;   // photo A: top-left xy and size zw, canvas px, y down
uniform vec4  uRectB;
uniform vec4  uBgA;     // the same photo cropped to fill the frame (smeared background)
uniform vec4  uBgB;
uniform vec2  uLevelsA; // black and white point of photo A (auto-levels)
uniform vec2  uLevelsB;
uniform vec2  uRes;
uniform float uDpr;
uniform float uTime;
uniform float uAmount;  // smear length multiplier
uniform float uMix;     // 0 = A, 1 = B
uniform float uReveal;  // 0 -> 1 on first view
uniform float uHover;   // 0..1, eased: the cursor is on the person
uniform vec2  uFace;    // the face in the current photo, canvas px, y down

${noiseGLSL}

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

vec2 uvOf(vec4 rect, vec2 p) {
  vec2 uv = (p - rect.xy) / rect.zw;
  return vec2(uv.x, 1.0 - uv.y);
}

float pick(sampler2D img, vec4 rect, vec2 p) { return luma(texture2D(img, uvOf(rect, p)).rgb); }

// Long-exposure trail along x: the ghost fades along its tail.
float trail(sampler2D img, vec4 rect, vec2 p, float len, float dir) {
  float acc = 0.0, ws = 0.0;
  for (int i = 0; i < TAPS; i++) {
    float k = float(i) / float(TAPS - 1);
    float w = exp(-k * 2.4);
    acc += pick(img, rect, p + vec2(dir * (k - 0.1) * len, 0.0)) * w;
    ws += w;
  }
  return acc / ws;
}

// The background copy: a heavier, cheaper smear (16 taps).
float trailBg(sampler2D img, vec4 rect, vec2 p, float len, float dir) {
  float acc = 0.0, ws = 0.0;
  for (int i = 0; i < BG_TAPS; i++) {
    float k = float(i) / float(BG_TAPS - 1);
    float w = exp(-k * 1.6);
    acc += pick(img, rect, p + vec2(dir * (k - 0.3) * len, 0.0)) * w;
    ws += w;
  }
  return acc / ws;
}

// One photo: smear, keep some of it sharp, auto-levels, then the hover light.
float shotFg(sampler2D img, sampler2D mask, vec4 rect, vec2 lv, vec2 p, float len, float keep, float dir) {
  float person = texture2D(mask, uvOf(rect, p)).r;
  float k = clamp(keep + uHover * person * 0.45, 0.0, 1.0);
  float s = trail(img, rect, p, len * (1.0 - uHover * person * 0.4), dir);
  float sharp = pick(img, rect, p);
  // Sharp where kept, ghost elsewhere; bright ghosts still glow over dark sharp parts.
  float l = max(mix(s, sharp, k), s * 0.9);
  l = clamp((l - lv.x) / max(lv.y - lv.x, 0.05), 0.0, 1.0);
  // ~40% dark overlay at rest; on hover the person is lit and the rest dims.
  return l * mix(0.64, mix(0.42, 1.0, person), uHover);
}

// The framed photo over its own smeared, fill-the-frame copy. Where the framed
// photo ends (wide screens) its edges fade into the copy, so the frame is always
// filled and there's no hard edge or flat bar.
float shot(sampler2D img, sampler2D mask, vec4 rect, vec4 bg, vec2 lv, vec2 p, float len, float keep, float dir) {
  float fx = (p.x - rect.x) / rect.z;
  // Fade only the edges that are on screen.
  float m = (rect.x > 0.5 ? smoothstep(0.0, 0.2, fx) : 1.0) * (rect.x + rect.z < uRes.x - 0.5 ? smoothstep(1.0, 0.8, fx) : 1.0);
  float f = m > 0.001 ? shotFg(img, mask, rect, lv, p, len, keep, dir) : 0.0;
  if (m >= 0.999) return f;
  float b = trailBg(img, bg, p, uRes.x * 0.12 + len * 1.5, dir);
  b = clamp((b - lv.x) / max(lv.y - lv.x, 0.05), 0.0, 1.0) * 0.5 * mix(1.0, 0.7, uHover);
  return mix(b, f, m);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;   // canvas px, y down
  float yN = p.y / uRes.y;

  // Smear length per row: wide drifting bands + thin streak lines.
  float row = floor(p.y / (2.0 * uDpr));
  float band = vnoise(vec2(yN * 7.0, uTime * 0.12));
  float line = hash12(vec2(row, 3.0));
  float len = uRes.y * uAmount * (0.025 + 0.3 * pow(band, 1.8) + 0.08 * step(0.82, line));

  // The face stays partly sharp, as the faces on the reference do.
  float face = 0.5 * smoothstep(0.3, 0.06, length(p - uFace) / uRes.y);
  float keep = (1.0 - smoothstep(0.2, 0.7, band)) * 0.8;
  keep = clamp(keep + face, 0.0, 1.0) / (1.0 + (uAmount - 1.0) * 0.6);

  float l;
  if (uMix <= 0.001) {
    l = shot(uImgA, uMaskA, uRectA, uBgA, uLevelsA, p, len, keep, 1.0);
  } else if (uMix >= 0.999) {
    l = shot(uImgB, uMaskB, uRectB, uBgB, uLevelsB, p, len, keep, -1.0);
  } else {
    // Rows hand over at different moments, so it streaks across.
    float r = vnoise(vec2(yN * 22.0, 5.0)) * 0.7 + line * 0.3;
    float m = smoothstep(r - 0.12, r + 0.12, uMix * 1.3 - 0.15);
    l = mix(shot(uImgA, uMaskA, uRectA, uBgA, uLevelsA, p, len, keep, 1.0),
            shot(uImgB, uMaskB, uRectB, uBgB, uLevelsB, p, len, keep, -1.0), m);
  }

  // Tone: contrasty black and white.
  l = smoothstep(0.02, 0.95, l);

  // Thin bright streak lines, stronger while it's smearing hard.
  l += 0.05 * step(0.985, line) * min(uAmount, 3.0);

  // Darker towards the bottom, where text may sit.
  l *= 1.0 - 0.4 * smoothstep(0.55, 1.0, yN);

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

// lite (phones): fewer samples per pixel and a lower resolution; the smear and
// grain hide both.
export function createSmear({ canvas, photos, lite = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: import.meta.env.DEV });
  const dpr = Math.min(window.devicePixelRatio, lite ? 0.75 : 1.5); // many taps a pixel: keep the pixel count sane
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uImgA: { value: null },
    uImgB: { value: null },
    uRectA: { value: new THREE.Vector4() },
    uRectB: { value: new THREE.Vector4() },
    uBgA: { value: new THREE.Vector4() },
    uBgB: { value: new THREE.Vector4() },
    uLevelsA: { value: new THREE.Vector2(0, 1) },
    uLevelsB: { value: new THREE.Vector2(0, 1) },
    uRes: { value: new THREE.Vector2() },
    uDpr: { value: dpr },
    uTime: { value: 0 },
    uAmount: { value: 1 },
    uMix: { value: 0 },
    uReveal: { value: 0 },
    uMaskA: { value: null },
    uMaskB: { value: null },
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

  // Load every photo and its cut-out mask. The mask is also kept as pixels,
  // to tell whether the cursor is on the person.
  const loaded = photos.map(() => null);
  const loader = new THREE.TextureLoader();
  const setup = (tex) => {
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };
  const maskPixels = (img) => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = Math.round((128 * img.height) / img.width);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, c.width, c.height);
    return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data };
  };
  photos.forEach((ph, i) => {
    Promise.all([loader.loadAsync(ph.src), loader.loadAsync(ph.mask)]).then(([tex, mask]) => {
      loaded[i] = {
        ...ph, tex: setup(tex), mask: setup(mask), w: tex.image.width, h: tex.image.height,
        levels: levelsOf(tex.image), hit: maskPixels(mask.image),
      };
    });
  });

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `#define TAPS ${lite ? 12 : 28}\n#define BG_TAPS ${lite ? 8 : 16}\n` + fragment,
  })));

  // The framed photo: tall enough to show your head and shoulders (62% of the
  // photo's height fills the frame's height), your face at ~60% across on wide
  // screens and centred on narrow ones, kept inside the frame where it's wider.
  // The background copy: object-fit cover, centred on the face.
  function layout(ph, out, bg, drift) {
    const W = uniforms.uRes.value.x, H = uniforms.uRes.value.y;
    const wide = W / H > 1;
    const s = Math.max(H / (0.62 * ph.h), H / ph.h);
    const w = ph.w * s, h = ph.h * s;
    let x = W * (wide ? 0.6 : 0.5) - ph.focus[0] * w;
    if (w >= W) x = Math.min(0, Math.max(W - w, x));
    const y = Math.min(0, Math.max(H - h, H * (0.45 + drift) - ph.focus[1] * h));
    out.set(x, y, w, h);
    const sb = Math.max(W / ph.w, H / ph.h) * 1.05;
    const bw = ph.w * sb, bh = ph.h * sb;
    bg.set(Math.min(0, Math.max(W - bw, W / 2 - ph.focus[0] * bw)), Math.min(0, Math.max(H - bh, H * 0.45 - ph.focus[1] * bh)), bw, bh);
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

  // Is the cursor on the person in the current photo?
  function onPerson(r, ph, rect) {
    if (!pointer.in || pointer.x < r.left || pointer.x > r.right || pointer.y < r.top || pointer.y > r.bottom) return false;
    const k = uniforms.uRes.value.x / Math.max(1, r.width);
    const u = ((pointer.x - r.left) * k - rect.x) / rect.z;
    const v = ((pointer.y - r.top) * k - rect.y) / rect.w;
    const { w, h, d } = ph.hit;
    const px = Math.min(w - 1, Math.max(0, Math.floor(u * w)));
    const py = Math.min(h - 1, Math.max(0, Math.floor(v * h)));
    return d[(py * w + px) * 4] > 127;
  }

  let visible = false;
  let current = 0;      // index of the photo in A
  let next = null;      // index of the photo in B while switching
  const state = { spike: 0, hovering: false }; // extra smear while revealing / switching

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
      uniforms.uMaskA.value = A.mask;
      uniforms.uLevelsA.value.set(...A.levels);
      const drift = (0.5 - progress) * 0.06; // parallax
      const ra = uniforms.uRectA.value;
      layout(A, ra, uniforms.uBgA.value, drift);
      uniforms.uFace.value.set(ra.x + A.focus[0] * ra.z, ra.y + A.focus[1] * ra.w);
      if (next !== null) {
        const B = loaded[next];
        uniforms.uImgB.value = B.tex;
        uniforms.uMaskB.value = B.mask;
        uniforms.uLevelsB.value.set(...B.levels);
        layout(B, uniforms.uRectB.value, uniforms.uBgB.value, drift);
      } else {
        uniforms.uMaskB.value = A.mask; // never sampled, but keeps the sampler bound
        uniforms.uImgB.value = A.tex;
      }

      // Smear: scroll speed + reveal/switch spikes, eased.
      const target = 1 + Math.min(Math.abs(velocity) * 0.05, 2) + state.spike;
      uniforms.uAmount.value += (target - uniforms.uAmount.value) * 0.12;

      // Hover: on the person (not while switching).
      const r = canvas.getBoundingClientRect();
      state.hovering = next === null && onPerson(r, A, ra);
      uniforms.uHover.value += ((state.hovering ? 1 : 0) - uniforms.uHover.value) * 0.1;

      renderer.render(scene, camera);
    },
  };
}
