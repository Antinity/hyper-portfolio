/*
  The viewing window for edits: a macOS-style window (title bar, traffic-light
  dots, the edit's title centred) over a dimmed, blurred page.

  - Opens by growing out of the element that was clicked (FLIP: measure the
    window's final box, start it scaled down onto the clicked tab, animate to
    its own size); closes with the same animation in reverse.
  - Plays with sound and normal controls.
  - Esc, the red dot or a click outside closes it; left/right arrows (and the
    two small buttons in the bar) step through the edits of that category.
*/
import gsap from "gsap";
import { icon } from "./icons.js";

export function createViewer({ onOpen, onClose, onChange, reduceMotion = false } = {}) {
  const root = document.createElement("div");
  root.className = "viewer";
  root.hidden = true;
  root.innerHTML = `
    <div class="viewer__backdrop"></div>
    <div class="viewer__win" role="dialog" aria-modal="true" aria-labelledby="viewer-title">
      <div class="viewer__bar">
        <div class="viewer__dots">
          <button class="viewer__dot viewer__dot--red" type="button" aria-label="Close"></button>
          <span class="viewer__dot viewer__dot--yellow" aria-hidden="true"></span>
          <button class="viewer__dot viewer__dot--green" type="button" aria-label="Full screen"></button>
        </div>
        <p class="viewer__title" id="viewer-title"></p>
        <div class="viewer__nav">
          <button class="viewer__step" type="button" data-step="-1" aria-label="Previous edit">${icon("arrow")}</button>
          <span class="viewer__count label" aria-live="polite"></span>
          <button class="viewer__step" type="button" data-step="1" aria-label="Next edit">${icon("arrow")}</button>
        </div>
      </div>
      <div class="viewer__screen"><video class="viewer__video" controls playsinline preload="auto"></video></div>
    </div>`;
  document.body.appendChild(root);

  const win = root.querySelector(".viewer__win");
  const backdrop = root.querySelector(".viewer__backdrop");
  const video = root.querySelector("video");
  const title = root.querySelector(".viewer__title");
  const count = root.querySelector(".viewer__count");
  const steps = root.querySelectorAll(".viewer__step");

  let list = [];
  let index = 0;
  let origin = null;     // the element it grew out of
  let returnFocus = null;
  let tl = null;

  function show(i) {
    index = (i + list.length) % list.length;
    const e = list[index];
    title.textContent = e.title;
    count.textContent = list.length > 1 ? `${index + 1} / ${list.length}` : "";
    steps.forEach((s) => (s.hidden = list.length < 2));
    video.poster = e.poster || "";
    video.src = e.video;
    video.muted = false;
    video.play().catch(() => {}); // if sound is blocked the controls are right there
    onChange?.(index);
  }

  // Transform that puts the window exactly over `el` (scale from the centre).
  function fromRect(el) {
    const keep = win.style.transform;
    win.style.transform = "none"; // measure the window at its real size, not mid-animation
    const a = win.getBoundingClientRect();
    win.style.transform = keep;
    const b = el?.getBoundingClientRect();
    if (!b || !b.width || b.bottom < 0 || b.top > innerHeight) return { x: 0, y: 40, scale: 0.9, opacity: 0 };
    return {
      x: b.left + b.width / 2 - (a.left + a.width / 2),
      y: b.top + b.height / 2 - (a.top + a.height / 2),
      scale: Math.max(b.width / a.width, 0.05),
      opacity: 1,
    };
  }

  function open(items, i, from) {
    list = items;
    origin = from;
    returnFocus = document.activeElement;
    root.hidden = false;
    show(i);
    onOpen?.();
    tl?.kill();
    if (reduceMotion) {
      gsap.set(backdrop, { opacity: 1 });
      gsap.set(win, { x: 0, y: 0, scale: 1, opacity: 1 });
    } else {
      tl = gsap.timeline();
      tl.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0)
        .fromTo(win, fromRect(origin), { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.75, ease: "expo.out" }, 0);
    }
    root.querySelector(".viewer__dot--red").focus({ preventScroll: true });
  }

  function close() {
    if (root.hidden || root.classList.contains("is-closing")) return;
    video.pause();
    const done = () => {
      root.classList.remove("is-closing");
      root.hidden = true;
      video.removeAttribute("src");
      video.load();
      returnFocus?.focus?.({ preventScroll: true });
      onClose?.();
    };
    tl?.kill();
    if (reduceMotion) return done();
    root.classList.add("is-closing");
    tl = gsap.timeline({ onComplete: done });
    tl.to(win, { ...fromRect(origin), duration: 0.55, ease: "expo.inOut" }, 0)
      .to(backdrop, { opacity: 0, duration: 0.45, ease: "power2.in" }, 0.1);
  }

  const step = (d) => { if (list.length > 1) show(index + d); };

  root.querySelector(".viewer__dot--red").addEventListener("click", close);
  root.querySelector(".viewer__dot--green").addEventListener("click", () => video.requestFullscreen?.().catch(() => {}));
  steps.forEach((s) => s.addEventListener("click", () => step(Number(s.dataset.step))));
  backdrop.addEventListener("click", close);
  root.addEventListener("click", (e) => { if (e.target === root) close(); });
  window.addEventListener("keydown", (e) => {
    if (root.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "Tab") {
      // Keep focus inside the window.
      const f = [...win.querySelectorAll("button:not([hidden]), video")];
      const at = f.indexOf(document.activeElement);
      if (e.shiftKey && at <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  return { open, close, get isOpen() { return !root.hidden; } };
}
