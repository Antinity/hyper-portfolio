import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "./config.js";
import { createShell, heading, fitText, revealSections, stackPanels, footerHTML, reduceMotion, finePointer, lite } from "./shared.js";
import { createHero } from "./gl/hero.js";
import { createSmear } from "./gl/smear.js";
import { createViewer } from "./viewer.js";
import { esc } from "./video.js";
import { icon, toolGlyph } from "./icons.js";

document.title = site.title;

/* ═══════════════════════════════════════════════════════════════
   Markup, generated from config.js
   ═══════════════════════════════════════════════════════════════ */

const pad = (n) => String(n).padStart(2, "0");
const chars = (text) => [...text].map((c) => `<span class="char">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
const titleParts = (t) => {
  const [a, b] = t.split(" — ");
  return b ? `<span class="tab__kicker">${esc(a)}</span><span class="tab__name">${esc(b)}</span>` : `<span class="tab__name">${esc(a)}</span>`;
};

// Work: one full-screen section per category, laid out like the reference's
// projects: the name huge in the top left, the selected edit playing heavily
// blurred behind everything, the edits as a row of tabs low in the section,
// an info row along the bottom.
const catHTML = (c, ci, all) => `
  <section class="cat" data-panel ${ci === 0 ? 'id="work"' : ""} data-cat="${ci}" aria-labelledby="cat-${ci}">
    <div class="cat__bg" aria-hidden="true">
      ${lite
        // Phones: a tiny still stretched over the section reads as a heavy blur
        // at no cost (a live video under a CSS blur is what made phones lag).
        ? `<img class="cat__layer is-on" src="${esc(c.edits[0].blur)}" alt="" decoding="async" />
      <img class="cat__layer" alt="" decoding="async" />`
        : `<video class="cat__layer is-on" src="${esc(c.edits[0].video)}" poster="${esc(c.edits[0].poster)}" muted loop playsinline preload="metadata"></video>
      <video class="cat__layer" muted loop playsinline preload="none"></video>`}
    </div>
    <div class="cat__head">
      <h2 class="cat__name rough" id="cat-${ci}" data-fit data-fit-max="0.15" aria-label="${esc(c.title)}"><span class="cat__mask" aria-hidden="true">${chars(c.title)}</span></h2>
      <p class="cat__line"><span class="cat__line-in">${esc(c.line)}</span></p>
    </div>
    <div class="cat__tabs-wrap">
      <ul class="cat__tabs" aria-label="${esc(c.title)}: edits">
        ${c.edits.map((e, i) => `
        <li class="tab">
          <button class="tab__btn${i === 0 ? " is-selected" : ""}" type="button" data-cat="${ci}" data-edit="${i}" aria-label="Watch: ${esc(e.title)}">
            <span class="tab__thumb"><img src="${esc(e.thumb)}" alt="" loading="lazy" decoding="async" /></span>
            <span class="tab__title">${titleParts(e.title)}</span>
          </button>
        </li>`).join("")}
      </ul>
    </div>
    <div class="cat__infos label">
      <p class="cat__info"><span class="dim">Work</span><span>${pad(ci + 1)} / ${pad(all.length)}</span></p>
      <p class="cat__info"><span class="dim">Edits</span><span>${pad(c.edits.length)}</span></p>
      <p class="cat__info cat__info--end"><span>${finePointer ? "Click an edit to watch" : "Tap an edit to watch"}</span></p>
    </div>
  </section>`;

// Contact rows
const row = ({ href, name, value = "", ic, ext = false }) => `
  <li>
    <a class="link-row" href="${esc(href)}" ${ext ? 'target="_blank" rel="noopener"' : ""}>
      <span class="link-row__fill" aria-hidden="true"></span>
      <span class="link-row__icon" aria-hidden="true">${icon(ic)}</span>
      <span class="link-row__name">${esc(name)}</span>
      <span class="link-row__value">${esc(value)}</span>
      <span class="link-row__go" aria-hidden="true">${icon("arrow")}</span>
    </a>
  </li>`;

document.getElementById("app").innerHTML = `
  <section class="hero" id="top">
    <div class="hero__inner">
      <h1 class="hero__name">${esc(site.wordmark)}</h1>
      <p class="hero__tag">${esc(site.tagline)}</p>
    </div>
    <span class="hero__scroll label" aria-hidden="true">(Scroll)</span>
  </section>

  ${site.showreel ? `
  <section class="reel" id="showreel" data-reveal>
    ${heading(site.showreel.title || "Showreel")}
    <button class="reel__frame" type="button" data-rm aria-label="Play the showreel">
      <img src="${esc(site.showreel.video.poster || "")}" alt="" />
      <span class="play" aria-hidden="true"></span>
    </button>
  </section>` : ""}

  <h2 class="sr-only">Work</h2>
  ${site.categories.map(catHTML).join("")}

  <section class="about" id="about" data-panel data-reveal>
    ${heading("About")}
    <div class="about__body" data-r>
      ${site.aboutBody.map((t, i, a) => `<p class="${i === a.length - 1 ? "about__close" : ""}">${esc(t)}</p>`).join("")}
      <div class="tools">
        <p class="label dim">Tools</p>
        <ul class="tools__list">
          ${site.tools.map((t) => `<li class="tool">${icon(toolGlyph[t] || "layers")}<span>${esc(t)}</span></li>`).join("")}
        </ul>
      </div>
    </div>
  </section>

  <div class="me" data-panel data-reveal>
    <canvas class="me__gl" aria-hidden="true"></canvas>
    <p class="me__statement" data-r>${esc(site.meStatement)}</p>
    <div class="me__labels" aria-hidden="true">
      <p class="me__label"><span class="me__label-name">${esc(site.photoLabel[0])}</span><span class="label">${esc(site.photoLabel[1])}</span></p>
    </div>
  </div>

  <section class="services" id="services" data-panel data-reveal>
    <div class="services__bg" aria-hidden="true"><canvas class="services__gl"></canvas></div>
    ${heading("Services")}
    <ol class="svc" data-r>
      ${site.services.map((s, i) => `<li class="svc__item"><span class="svc__num">${pad(i + 1)}</span><span class="svc__name">${esc(s)}</span></li>`).join("")}
    </ol>
  </section>

  <section class="contact" id="contact" data-panel data-reveal>
    ${heading("Contact")}
    <p class="contact__ask" data-r>${esc(site.contactAsk)}</p>
    <ul class="links" data-r>
      ${row({ href: `mailto:${site.email}`, name: "Email", value: site.email, ic: "mail" })}
      ${row({ href: site.instagram, name: "Instagram", value: "@" + site.instagram.split("/").filter(Boolean).pop(), ic: "instagram", ext: true })}
      ${row({ href: site.youtube, name: "YouTube", value: site.youtube.split("/").filter(Boolean).pop(), ic: "youtube", ext: true })}
      ${row({ href: site.linkedin, name: "LinkedIn", ic: "linkedin", ext: true })}
      <li>
        <button class="link-row" type="button" data-copy="${esc(site.discord)}" aria-label="Copy Discord handle ${esc(site.discord)}">
          <span class="link-row__fill" aria-hidden="true"></span>
          <span class="link-row__icon" aria-hidden="true">${icon("discord")}</span>
          <span class="link-row__name">Discord</span>
          <span class="link-row__value">${esc(site.discord)}</span>
          <span class="link-row__go link-row__copy label"><span data-copy-label>Copy</span><span class="ic-copy">${icon("copy")}</span><span class="ic-check">${icon("check")}</span></span>
        </button>
      </li>
    </ul>
    ${footerHTML()}
  </section>
`;

/* ═══════════════════════════════════════════════════════════════
   Shell: header, menu, smooth scroll
   ═══════════════════════════════════════════════════════════════ */
const { lenis, lock, unlock, goTo } = createShell();

/* ═══════════════════════════════════════════════════════════════
   Work: the selected edit plays blurred behind its section and
   cross-fades when the selection changes; tabs open the viewer.
   ═══════════════════════════════════════════════════════════════ */
const cats = [...document.querySelectorAll(".cat")].map((sec) => {
  const ci = Number(sec.dataset.cat);
  const layers = [...sec.querySelectorAll(".cat__layer")];
  const btns = [...sec.querySelectorAll(".tab__btn")];
  const state = { sec, ci, layers, btns, selected: 0, front: 0, inView: false };
  state.select = (i) => {
    if (i === state.selected) return;
    state.selected = i;
    btns.forEach((b, k) => b.classList.toggle("is-selected", k === i));
    const e = site.categories[ci].edits[i];
    const back = layers[1 - state.front];
    const front = layers[state.front];
    if (lite) {
      back.src = e.blur;
      const show = () => {
        if (state.selected !== i) return;
        back.classList.add("is-on");
        front.classList.remove("is-on");
        state.front = 1 - state.front;
      };
      if (back.complete && back.naturalWidth) show();
      else back.addEventListener("load", show, { once: true });
      return;
    }
    back.src = e.video;
    back.poster = e.poster;
    back.currentTime = 0;
    const swap = () => {
      if (state.selected !== i) return; // a newer choice came in meanwhile
      back.classList.add("is-on");
      front.classList.remove("is-on");
      state.front = 1 - state.front;
      setTimeout(() => { if (!front.classList.contains("is-on")) front.pause(); }, 900);
    };
    if (state.inView && !viewer?.isOpen) back.play().then(swap, swap);
    else back.addEventListener("loadeddata", swap, { once: true }), back.load();
  };
  return state;
});

const playFront = (c) => { if (!lite && c.inView && !viewer.isOpen) c.layers[c.front].play().catch(() => {}); };
const pauseAll = (c) => { if (!lite) c.layers.forEach((v) => v.pause()); };
const bgIO = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const c = cats.find((x) => x.sec === e.target);
    c.inView = e.isIntersecting;
    if (c.inView) playFront(c);
    else pauseAll(c);
  }
}, { threshold: 0.02 });
cats.forEach((c) => bgIO.observe(c.sec));

let viewerCat = null;
const viewer = createViewer({
  reduceMotion,
  onOpen: () => { lock(); cats.forEach(pauseAll); },
  onClose: () => { unlock(); cats.forEach(playFront); viewerCat = null; },
  onChange: (i) => viewerCat?.select(i), // arrows in the viewer move the section's selection too
});

cats.forEach((c) => c.btns.forEach((b, i) => {
  if (finePointer) b.addEventListener("pointerenter", () => c.select(i));
  b.addEventListener("focus", () => c.select(i));
  b.addEventListener("click", () => {
    viewerCat = c;
    c.select(i);
    viewer.open(site.categories[c.ci].edits, i, b.querySelector(".tab__thumb"));
  });
}));

document.querySelector(".reel__frame")?.addEventListener("click", (e) =>
  viewer.open([{ title: site.showreel.title || "Showreel", video: site.showreel.video.src, poster: site.showreel.video.poster }], 0, e.currentTarget));

/* ═══════════════════════════════════════════════════════════════
   Discord: copy to clipboard
   ═══════════════════════════════════════════════════════════════ */
document.querySelectorAll("[data-copy]").forEach((btn) =>
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = Object.assign(document.createElement("textarea"), { value: text });
      t.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    const label = btn.querySelector("[data-copy-label]");
    label.textContent = "Copied";
    btn.classList.add("is-copied");
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { label.textContent = "Copy"; btn.classList.remove("is-copied"); }, 1800);
  })
);

/* ═══════════════════════════════════════════════════════════════
   WebGL
   ═══════════════════════════════════════════════════════════════ */
await document.fonts.load('700 100px "Inter Tight"');
await document.fonts.ready;
fitText();

const hero = createHero({ canvas: document.querySelector(".hero-gl"), textEl: document.querySelector(".hero__name"), maxDpr: lite ? 1 : 2 });
if (import.meta.env.DEV) window.__hero = hero;
// Same grain field + cursor effect behind the services list (no wordmark).
// On phones a CSS gradient stands in for it (one WebGL scene less).
const servicesField = lite ? null : createHero({ canvas: document.querySelector(".services__gl") });
if (servicesField) {
  servicesField.uniforms.uField.value = 1;
  servicesField.uniforms.uReveal.value = 1;
  servicesField.setVisible(false);
}

const smear = createSmear({ canvas: document.querySelector(".me__gl"), photos: site.photos, lite });
if (import.meta.env.DEV) window.__smear = smear;
let meProgress = 0.5;

// The label follows the cursor over the person, trailing slightly.
const me = document.querySelector(".me");
const labelBox = me.querySelector(".me__labels");
const label = labelBox.firstElementChild;
const follow = { x: gsap.quickTo(label, "x", { duration: 0.35, ease: "power3.out" }), y: gsap.quickTo(label, "y", { duration: 0.35, ease: "power3.out" }) };
const cursor = { x: -1e4, y: -1e4 };
if (finePointer) window.addEventListener("pointermove", (e) => { cursor.x = e.clientX; cursor.y = e.clientY; });
let labelOn = false;
// Every frame while shown, so it also keeps up when the page scrolls under a still cursor.
function placeLabel(on) {
  const r = me.getBoundingClientRect();
  const x = cursor.x - r.left, y = cursor.y - r.top;
  if (on && !labelOn) gsap.set(label, { x, y }); // appear at the cursor
  if (on) { follow.x(x); follow.y(y); }
  labelOn = on;
  labelBox.classList.toggle("is-on", on);
  labelBox.classList.toggle("is-flip", x > r.width - 320); // near the right edge: to the cursor's left
}

gsap.ticker.add((time) => {
  const t = reduceMotion ? 0 : time;
  hero.uniforms.uScroll.value = lenis.scroll / window.innerHeight; // wordmark moves 1:1 with the page
  hero.setVisible(lenis.scroll < window.innerHeight * 1.2); // the first section covers it by then
  hero.render(t);
  smear.render(t, reduceMotion ? 0 : lenis.velocity, meProgress);
  if (smear.state.hovering || labelOn) placeLabel(smear.state.hovering);
  servicesField?.render(t);
});

ScrollTrigger.create({
  trigger: ".services",
  start: "top bottom",
  end: "bottom top",
  onToggle: (self) => servicesField?.setVisible(self.isActive),
});

/* Photos: alternate on every return to the section and every ~6s while it's on
   screen (not while you're hovering). The switch runs through the smear. */
let swapTimer = null;
let meSeen = false;
let switching = false;
function switchPhoto() {
  if (switching || smear.state.hovering) return;
  const mix = smear.beginSwitch();
  if (!mix) return;
  switching = true;
  const d = reduceMotion ? 0.6 : 1.6;
  const tl = gsap.timeline({ onComplete: () => { smear.endSwitch(); switching = false; } });
  tl.to(mix, { value: 1, duration: d, ease: "power2.inOut" }, 0);
  if (!reduceMotion) tl.to(smear.state, { spike: 3.2, duration: d / 2, ease: "power2.in", yoyo: true, repeat: 1 }, 0);
}
const startTimer = () => { clearInterval(swapTimer); swapTimer = setInterval(switchPhoto, 6000); };
ScrollTrigger.create({
  trigger: ".me",
  start: "top bottom",
  end: "bottom top",
  onUpdate: (self) => (meProgress = self.progress),
  onToggle: (self) => {
    smear.setVisible(self.isActive);
    if (!self.isActive) { clearInterval(swapTimer); return; }
    if (!meSeen) {
      meSeen = true;
      if (reduceMotion) smear.uniforms.uReveal.value = 1;
      else {
        smear.state.spike = 4;
        gsap.to(smear.uniforms.uReveal, { value: 1, duration: 1.8, ease: "power2.out" });
        gsap.to(smear.state, { spike: 0, duration: 2.2, ease: "power3.out" });
      }
    } else switchPhoto(); // back in view: the other photo
    startTimer();
  },
});

let resizeTimer;
let lastWidth = window.innerWidth;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Phone browsers fire resize when the address bar slides away: only the
    // canvases care about that, the type doesn't need refitting.
    if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; fitText(); }
    hero.resize();
    servicesField?.resize();
    smear.resize();
    ScrollTrigger.refresh();
  }, 120);
});

/* ═══════════════════════════════════════════════════════════════
   Intro: once per visit. HYVPR rises through a mask while a counter runs,
   the loader lifts away, the hero comes up underneath.
   ═══════════════════════════════════════════════════════════════ */
const loader = document.querySelector(".loader");
const seen = sessionStorage.getItem("hyvpr-intro");
const heroIn = (tl, at) => {
  tl.to(hero.uniforms.uField, { value: 1, duration: 2, ease: "power2.out" }, at)
    .to(hero.uniforms.uReveal, { value: 1, duration: 1.6, ease: "power2.inOut" }, at + 0.1)
    .from(".header > *, .hero__tag, .hero__scroll", { y: 24, opacity: 0, duration: 1, ease: "power3.out" }, at + 0.35);
};
// Arrived from another page with a section in the address (e.g. /#about).
const arrivedAt = location.hash && location.hash !== "#top" && document.querySelector(location.hash) ? location.hash : null;
if (reduceMotion || arrivedAt) {
  loader?.remove();
  hero.uniforms.uField.value = 1;
  hero.uniforms.uReveal.value = 1;
} else if (seen || !loader) {
  loader?.remove();
  heroIn(gsap.timeline(), 0);
} else {
  sessionStorage.setItem("hyvpr-intro", "1");
  window.scrollTo(0, 0);
  lock();
  const pct = loader.querySelector(".loader__pct");
  const count = { v: 0 };
  const tl = gsap.timeline({ onComplete: () => { loader.remove(); unlock(); } });
  tl.to(".loader__word", { yPercent: 0, duration: 0.8, ease: "expo.out" }, 0.05)
    .to(count, { v: 100, duration: 1.15, ease: "power2.inOut", onUpdate: () => (pct.textContent = `${Math.round(count.v)}%`) }, 0)
    .to(".loader__word", { yPercent: -105, duration: 0.6, ease: "power3.in" }, 1.2)
    .to(loader, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 1.3);
  heroIn(tl, 1.6);
}

/* ═══════════════════════════════════════════════════════════════
   Scroll animations
   ═══════════════════════════════════════════════════════════════ */
stackPanels();
revealSections();

// Category entrance, measured on the reference's projects:
// - when the section's top reaches ~75% of the screen, the title's letters rise
//   out of their mask one after another (1s, power3.out, 0.07s apart; with
//   eight letters the last is a third of the way up 0.8s in, as measured);
// - the line under it follows through its own mask;
// - at ~45% the tabs fly in from spread-out positions (the outer ones from
//   twice their width away, slightly up/down, at 60% size) and the info row
//   comes up;
// - the background drifts with the scroll and the tab row moves slightly faster
//   than the page.
gsap.utils.toArray(".cat").forEach((c) => {
  if (reduceMotion) return;
  if (!lite) {
    const pass = { trigger: c, start: "top bottom", end: "bottom top", scrub: true };
    gsap.fromTo(c.querySelector(".cat__bg"), { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: pass });
    gsap.fromTo(c.querySelector(".cat__tabs"), { yPercent: 40 }, { yPercent: -40, ease: "none", scrollTrigger: pass });
  }
  const enter = { trigger: c, start: "top 75%", toggleActions: "play none none none" };
  gsap.fromTo(c.querySelectorAll(".char"), { yPercent: 100 }, { yPercent: 0, duration: 1, ease: "power3.out", stagger: 0.07, scrollTrigger: enter });
  gsap.fromTo(c.querySelector(".cat__line-in"), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power3.out", delay: 0.3, scrollTrigger: enter });
  const items = [...c.querySelectorAll(".tab")];
  const half = (items.length - 1) / 2;
  const at = (i) => (half ? (i - half) / half : 0);
  const later = { trigger: c, start: lite ? "top 70%" : "top 45%", toggleActions: "play none none none" };
  // Phones: the tabs (a grid there) simply come up together and stay put, so
  // they're easy to tap. Larger screens: they fly in from spread-out positions.
  if (lite) gsap.fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", scrollTrigger: later, clearProps: "transform" });
  else gsap.fromTo(items, { xPercent: (i) => at(i) * 200, yPercent: (i) => -at(i) * 20, scale: 0.6, opacity: 0 },
    { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: 0.9, ease: "power3.out", scrollTrigger: later });
  gsap.fromTo(c.querySelectorAll(".cat__info"), { yPercent: 110, opacity: 0 },
    { yPercent: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.06, scrollTrigger: later });
});

// Footer wordmark: arrives eaten away and fills in.
if (!reduceMotion) {
  const st = { trigger: ".footer__mark", start: "top bottom", end: "bottom bottom", scrub: true };
  gsap.fromTo("#rough-foot feDisplacementMap", { attr: { scale: 70 } }, { attr: { scale: 4 }, ease: "power2.out", scrollTrigger: st });
}

if (arrivedAt) requestAnimationFrame(() => { ScrollTrigger.refresh(); goTo(arrivedAt, true); });
