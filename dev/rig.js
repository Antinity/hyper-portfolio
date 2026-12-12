// Dev-only measuring rig: steps the hero renderer on a simulated clock and records frames.
// Loaded by hand in the console: await import('/dev/rig.js'). Not part of the build.
export const status =
(() => {
const canvas = document.querySelector('canvas.hero-gl');
const H = window.__hero;
H.uniforms.uField.value = 1; H.uniforms.uReveal.value = 1;
const R = window.__rig = { canvas, frames: [], crop: [0,0,1280,800], simT: 100 };
R.origRender = H.render.bind(H); H.render = () => {};
R.move = (x, y) => { R.mouse = [x, y]; const el = document.elementFromPoint(x, y) || document.body; const o = { clientX: x, clientY: y, bubbles: true, cancelable: true, view: window, pointerType: 'mouse', isPrimary: true, pointerId: 1 }; el.dispatchEvent(new PointerEvent('pointermove', o)); };
R.step = () => { R.simT += 1 / 60; H.uniforms.uField.value = 1; H.uniforms.uReveal.value = 1; R.origRender(R.simT); };
R.sim = (start, path, tail, crop, pre = 300) => {
  R.move(...start); for (let i = 0; i < 240; i++) R.step();
  R.crop = crop; R.frames = []; R.t0 = 0;
  const grab = (tms) => { const [x,y,w,h] = crop; const c = document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h); R.frames.push({ t: tms, c, mouse: R.mouse && [...R.mouse] }); };
  let tms = -pre;
  for (; tms < 0; tms += 1000/60) { R.step(); grab(tms); }
  let cur = [...start];
  for (const [x, y, ms] of path) { const from = [...cur]; const n = Math.max(1, Math.round(ms / (1000/60))); for (let i = 1; i <= n; i++) { const k = i / n; cur = [from[0] + (x - from[0]) * k, from[1] + (y - from[1]) * k]; R.move(...cur); R.step(); grab(tms); tms += 1000/60; } }
  const end = tms + tail; for (; tms < end; tms += 1000/60) { R.step(); grab(tms); }
  return R.frames.length;
};
R.lum = (f) => { const w = f.c.width, h = f.c.height; const d = f.c.getContext('2d').getImageData(0, 0, w, h).data; const L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = (d[i*4] * 0.3 + d[i*4+1] * 0.59 + d[i*4+2] * 0.11) / 255; return L; };
R.near = (t) => R.frames.reduce((a, f) => Math.abs(f.t - t) < Math.abs(a.t - t) ? f : a);
R.absprof = (times, xa, xb) => { const w = R.crop[2]; const prof = (L) => { const o = []; for (let y = 5; y < 95; y += 6) { let s = 0, n = 0; for (let yy = y; yy < y + 6; yy++) for (let x = xa; x < xb; x++) { s += L[yy * w + x]; n++; } o.push(Math.round(s / n * 100)); } return o.join(' '); }; return Object.fromEntries(times.map(t => [t, prof(R.lum(R.near(t)))])); };
R.profile = (L, B, xc, y0, hw = 20, span = 64, bin = 4) => { const w = R.crop[2]; const out = []; for (let dy = -span; dy < span; dy += bin) { let s = 0, n = 0; for (let y = y0 + dy; y < y0 + dy + bin; y++) for (let x = xc - hw; x <= xc + hw; x++) { s += L[y * w + x] - B[y * w + x]; n++; } out.push(Math.round(s / n * 100)); } return out; };
R.analyze = (xs, y0, times) => { const [,, w, h] = R.crop; const pre = R.frames.filter(f => f.t < 0); const B = new Float32Array(w * h); pre.forEach(f => { const L = R.lum(f); for (let i = 0; i < L.length; i++) B[i] += L[i] / pre.length; }); const at = (t) => { const fs = R.frames.filter(f => Math.abs(f.t - t) < 40); const A = new Float32Array(w * h); fs.forEach(f => { const L = R.lum(f); for (let i = 0; i < L.length; i++) A[i] += L[i] / fs.length; }); return A; }; const out = {}; for (const t of times) { const A = at(t); out['t' + t] = Object.fromEntries(xs.map(x => [x, R.profile(A, B, x, y0).join(' ')])); } return out; };
R.map = () => { R.step(); const c = document.createElement('canvas'); c.width = 1280; c.height = 800; c.getContext('2d').drawImage(canvas, 0, 0); const L = R.lum({ c }); const rows = []; for (let y = 40; y < 800; y += 80) { const r = []; for (let x = 40; x < 1280; x += 80) { let s = 0, n = 0; for (let yy = y - 15; yy < y + 15; yy++) for (let xx = x - 20; xx < x + 20; xx++) { s += L[yy * 1280 + xx]; n++; } r.push(Math.round(s / n * 100)); } rows.push(`y${y}: ` + r.join(' ')); } return rows; };
R.sheet = (times, cols = 4, scale = 1) => { const pick = times.map(t => R.near(t)); const [,, w, h] = R.crop; const W = w * scale, H2 = h * scale; const rows = Math.ceil(pick.length / cols); const c = document.createElement('canvas'); c.width = cols * W; c.height = rows * (H2 + 16); const g = c.getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, c.width, c.height); pick.forEach((f, i) => { const x = (i % cols) * W, y = Math.floor(i / cols) * (H2 + 16); g.drawImage(f.c, x, y + 16, W - 2, H2); g.fillStyle = '#000'; g.fillRect(x, y, W, 16); g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(`t=${Math.round(f.t)}ms`, x + 4, y + 12); }); let ov = document.getElementById('__ov'); if (!ov) { ov = document.createElement('div'); ov.id = '__ov'; ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#222;overflow:hidden'; document.body.appendChild(ov); } ov.innerHTML = ''; c.style.cssText = 'display:block;max-width:100%;max-height:100%'; ov.appendChild(c); ov.style.display = 'block'; return [c.width, c.height]; };
R.hide = () => { const ov = document.getElementById('__ov'); if (ov) ov.style.display = 'none'; };
return 'rig ok';
})()
;
