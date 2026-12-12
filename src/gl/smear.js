import * as THREE from "three";
import { noiseGLSL } from "./noise.glsl.js";

/*
  Motion-smeared photo, like a long exposure of someone moving.

  The image is sampled many times along a horizontal line and averaged.
  The length of that line changes per row (driven by noise), so some
  horizontal bands smear far and others stay almost sharp. The smear also
  grows with scroll speed. Output is black and white with grain.
*/

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uImage;
uniform vec2  uRes;
uniform vec2  uImgRes;
uniform float uTime;
uniform float uAmount;
uniform float uDpr;

${noiseGLSL}

void main() {
  // object-fit: cover
  float sc = max(uRes.x / uImgRes.x, uRes.y / uImgRes.y);
  vec2 uv = (vUv - 0.5) * uRes / (uImgRes * sc) + 0.5;

  // Per-row smear length: wide noisy bands drifting over time.
  float band = vnoise(vec2(uv.y * 14.0, uTime * 0.25));
  float fine = vnoise(vec2(uv.y * 90.0, uTime * 0.6));
  float len = uAmount * (0.015 + 0.16 * pow(band, 2.2) + 0.03 * fine);

  // Drift direction flips slowly so the smear "breathes".
  float dir = sin(uTime * 0.3 + uv.y * 3.0) * 0.35;

  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  for (int i = 0; i < 40; i++) {
    float k = float(i) / 39.0 - 0.5;
    float w = 1.0 - abs(k) * 1.5;
    acc += texture2D(uImage, uv + vec2((k + dir) * len, 0.0)).rgb * w;
    wsum += w;
  }
  vec3 col = acc / wsum;

  // Black and white, contrasty
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  l = smoothstep(0.04, 0.92, l);

  // Darken top so white type on top stays readable
  l *= mix(0.45, 1.0, smoothstep(1.0, 0.45, vUv.y));

  vec2 px = gl_FragCoord.xy / uDpr;
  float n = hash12(floor(px) + fract(uTime * 9.0) * vec2(41.0, 77.0));
  l += (n - 0.5) * 0.14;

  gl_FragColor = vec4(vec3(l), 1.0);
}
`;

// Stand-in portrait so the effect is visible before you add your photo.
function placeholderPortrait() {
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 1100;
  const g = c.getContext("2d");
  const bg = g.createLinearGradient(0, 0, 0, c.height);
  bg.addColorStop(0, "#2b2b2b");
  bg.addColorStop(1, "#0b0b0b");
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  // shoulders
  g.fillStyle = "#7a7a7a";
  g.beginPath();
  g.ellipse(450, 1120, 380, 300, 0, Math.PI, 0);
  g.fill();
  // neck + head
  g.fillStyle = "#9c9c9c";
  g.fillRect(400, 640, 100, 180);
  g.beginPath();
  g.ellipse(450, 520, 150, 190, 0, 0, Math.PI * 2);
  g.fill();
  // hair
  g.fillStyle = "#151515";
  g.beginPath();
  g.ellipse(450, 410, 165, 120, 0, Math.PI, 0);
  g.fill();
  return c;
}

export function createSmear({ canvas, src }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  const dpr = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uImage: { value: null },
    uRes: { value: new THREE.Vector2() },
    uImgRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uAmount: { value: 1 },
    uDpr: { value: dpr },
  };

  const setTexture = (tex, w, h) => {
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
    uniforms.uImage.value = tex;
    uniforms.uImgRes.value.set(w, h);
  };

  const fallback = () => {
    const c = placeholderPortrait();
    setTexture(new THREE.CanvasTexture(c), c.width, c.height);
  };
  if (src) {
    new THREE.TextureLoader().load(src, (t) => setTexture(t, t.image.width, t.image.height), undefined, fallback);
  } else {
    fallback();
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: fragment,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  function resize() {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    renderer.getDrawingBufferSize(uniforms.uRes.value);
  }
  resize();

  let visible = false;
  return {
    resize,
    setVisible(v) { visible = v; },
    render(time, velocity = 0) {
      if (!visible || !uniforms.uImage.value) return;
      uniforms.uTime.value = time;
      const target = 1 + Math.min(Math.abs(velocity) * 0.06, 2.5);
      uniforms.uAmount.value += (target - uniforms.uAmount.value) * 0.08;
      renderer.render(scene, camera);
    },
  };
}
