import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "./config.js";
import { createShell, heading, fitText, revealSections, footerHTML, reduceMotion, finePointer } from "./shared.js";
import { createHero } from "./gl/hero.js";
import { createSmear } from "./gl/smear.js";
import { initVideos, parseYouTube, ytThumb, esc } from "./video.js";
import { icon, socialIcon, TOOLS } from "./icons.js";

document.title = site.title;

/* ═══════════════════════════════════════════════════════════════
   Markup, generated from config.js
   ═══════════════════════════════════════════════════════════════ */

const pad = (n) => String(n).padStart(2, "0");
const thumbOf = (t) => t.thumb || (t.youtube ? ytThumb(parseYouTube(t.youtube).id, "mqdefault") : "");
const bigOf = (t) => (t.youtube ? ytThumb(parseYouTube(t.youtube).id, "maxresdefault") : t.thumb);
const chars = (text) =>
  [...text].map((c) => `<span class="char">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");

// Work: one full-screen section per client, laid out like the reference's
// projects: full-bleed media, the name huge in the top left, a row of small
// thumbnails in the middle, an info row along the bottom.
const caseHTML = (c, ci) => {
  const tabs = c.tabs.slice(0, 5);
  return `
  <section class="case" ${ci === 0 ? 'id="work"' : ""} aria-labelledby="case-${ci}">
    <div class="case__media" aria-hidden="true">
      <video class="case__bg" src="${esc(c.cover.video)}" poster="${esc(c.cover.poster || "")}" muted loop playsinline preload="metadata"></video>
    </div>
    <div class="case__shade" aria-hidden="true"></div>
    <h2 class="case__name rough" id="case-${ci}" data-fit data-fit-max="0.15" aria-label="${esc(c.name)}"><span class="case__line" aria-hidden="true">${chars(c.name)}</span></h2>
    <div class="case__assets-wrap">
      <ul class="case__assets" aria-label="${esc(c.name)} videos">
        ${tabs.map((t, i) => `
        <li class="asset">
          <button class="asset__btn" type="button" data-case="${ci}" data-tab="${i}" aria-label="Watch: ${esc(t.title)}">
            <img src="${esc(thumbOf(t))}" alt="" loading="lazy" decoding="async" />
          </button>
        </li>`).join("")}
      </ul>
    </div>
    <div class="case__infos label">
      <p class="case__info case__info--wide"><span class="dim">What</span><span>${esc(c.line)}</span></p>
      <p class="case__info"><span class="dim">Format</span><span>${esc(c.type || "")}</span></p>
      <p class="case__info"><span class="dim">Videos</span><span>${pad(tabs.length)}</span></p>
      <p class="case__info case__info--end"><span>${finePointer ? "Hover to preview — click to watch" : "Tap a video to watch"}</span></p>
    </div>
  </section>`;
};

// Contact rows
const row = ({ href, name, value = "", ic, ext = false }) => `
  <li>
    <a class="link-row" href="${esc(href)}" ${ext ? 'target="_blank" rel="noopener"' : ""}>
      <span class="link-row__fill" aria-hidden="true"></span>
      <span class="link-row__icon" aria-hidden="true">${socialIcon(ic)}</span>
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
    <div class="reel__frame" data-rm>
      <div class="vid" data-src="${esc(site.showreel.video.src)}">
        <video src="${esc(site.showreel.video.src)}" poster="${esc(site.showreel.video.poster || "")}" muted loop playsinline preload="none"></video>
        <button class="vid__open" type="button" aria-label="Play the showreel, full screen with sound"><span class="vid__hint label" aria-hidden="true">Play with sound</span></button>
      </div>
    </div>
  </section>` : ""}

  <div class="cases">
    <h2 class="sr-only">Work</h2>
    ${site.clients.map(caseHTML).join("")}
  </div>

  <section class="about" id="about" data-reveal>
    ${heading("About")}
    <div class="about__body" data-r>
      ${site.aboutBody.map((t, i, a) => `<p class="${i === a.length - 1 ? "about__close" : ""}">${esc(t)}</p>`).join("")}
      <div class="tools">
        <p class="label dim">Tools</p>
        <ul class="tools__list">
          ${site.tools.map((k) => TOOLS[k]).filter(Boolean).map((t) => `<li class="tool">${t.svg}<span>${esc(t.name)}</span></li>`).join("")}
        </ul>
      </div>
    </div>
  </section>

  <div class="me" data-reveal>
    <p class="me__statement" data-r>${esc(site.meStatement)}</p>
    <div class="me__frame" data-rm>
      <canvas class="me__gl" aria-hidden="true"></canvas>
    </div>
    <div class="me__labels label" aria-hidden="true">
      ${site.photoLabels.map((g) => `<p class="me__label">${g.map(esc).join("<br />")}</p>`).join("")}
    </div>
  </div>

  <section class="services" id="services" data-reveal>
    <div class="services__bg" aria-hidden="true"><canvas class="services__gl"></canvas></div>
    ${heading("Services")}
    <ul class="services__list" data-r>
      ${site.services.map((s) => `<li class="rough">${esc(s)}</li>`).join("")}
    </ul>
  </section>

  <section class="contact" id="contact" data-reveal>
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
          <span class="link-row__icon" aria-hidden="true">${socialIcon("discord")}</span>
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
const videos = initVideos({
  onOpen: lock,
  onClose: () => {
    unlock();
    // Background loops on screen pick up again.
    document.querySelectorAll(".case__bg").forEach((v) => {
      const r = v.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {});
    });
  },
});

/* ═══════════════════════════════════════════════════════════════
   Work
   ═══════════════════════════════════════════════════════════════ */

// Background loops play only while their section is on screen.
const bgIO = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting && !videos.isOpen) e.target.play().catch(() => {});
    else e.target.pause();
  }
}, { threshold: 0.05 });
document.querySelectorAll(".case__bg").forEach((v) => bgIO.observe(v));

// Hover a thumbnail: the row turns into empty frames and a large preview of
// that video appears in the middle of the screen (as on the reference).
const peek = document.createElement("div");
peek.className = "peek";
peek.setAttribute("aria-hidden", "true");
peek.innerHTML = `<img class="peek__img" alt="" /><video class="peek__vid" muted loop playsinline></video>`;
document.querySelector(".cases").appendChild(peek); // same stacking context as the thumbnail rows, which sit above it
const peekImg = peek.querySelector("img");
const peekVid = peek.querySelector("video");
let peekKey = null;
function showPeek(t, key) {
  if (key === peekKey) return;
  peekKey = key;
  peek.classList.remove("is-sharp");
  peekImg.src = bigOf(t) || "";
  if (t.video) {
    peekVid.src = t.video;
    peekVid.play().catch(() => {});
    peek.classList.add("has-video");
  } else {
    peekVid.pause();
    peekVid.removeAttribute("src");
    peek.classList.remove("has-video");
  }
  const ready = () => { if (peekKey === key) peek.classList.add("is-sharp"); };
  if (t.video) peekVid.addEventListener("playing", ready, { once: true });
  else if (peekImg.complete) requestAnimationFrame(ready);
  else peekImg.addEventListener("load", ready, { once: true });
  peek.classList.add("is-on");
}
function hidePeek() {
  peekKey = null;
  peek.classList.remove("is-on", "is-sharp");
  peekVid.pause();
}

document.querySelectorAll(".case__assets").forEach((list) => {
  list.addEventListener("pointerleave", () => { list.classList.remove("is-hovered"); hidePeek(); });
});
document.querySelectorAll(".asset__btn").forEach((b) => {
  const t = site.clients[b.dataset.case].tabs[b.dataset.tab];
  if (finePointer) {
    b.addEventListener("pointerenter", () => { b.closest(".case__assets").classList.add("is-hovered"); showPeek(t, b.dataset.case + "-" + b.dataset.tab); });
  }
  b.addEventListener("click", () => {
    hidePeek();
    b.closest(".case__assets").classList.remove("is-hovered");
    document.querySelectorAll(".case__bg").forEach((v) => v.pause());
    if (t.youtube) videos.openYouTube(t.youtube);
    else videos.openFile(t.video);
  });
});
// The page can scroll the hovered thumbnail away from under a still cursor.
lenis.on("scroll", () => { if (peekKey && !document.querySelector(".case__assets:hover")) { document.querySelectorAll(".case__assets").forEach((l) => l.classList.remove("is-hovered")); hidePeek(); } });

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

const hero = createHero({ canvas: document.querySelector(".hero-gl"), textEl: document.querySelector(".hero__name") });
if (import.meta.env.DEV) window.__hero = hero;
// Same grain field + cursor effect behind the services list (no wordmark).
const servicesField = createHero({ canvas: document.querySelector(".services__gl") });
servicesField.uniforms.uField.value = 1;
servicesField.uniforms.uReveal.value = 1;
servicesField.setVisible(false);

const smear = createSmear({ canvas: document.querySelector(".me__gl"), photos: site.photos });
if (import.meta.env.DEV) window.__smear = smear;
let meProgress = 0.5;

// Labels follow the cursor over the person, each group with its own lag
// (on the reference they trail at slightly different speeds).
const me = document.querySelector(".me");
const labelBox = me.querySelector(".me__labels");
const labelFollow = [...labelBox.children].map((el, i) => ({
  x: gsap.quickTo(el, "x", { duration: 0.3 + i * 0.12, ease: "power3.out" }),
  y: gsap.quickTo(el, "y", { duration: 0.3 + i * 0.12, ease: "power3.out" }),
}));
const cursor = { x: -1e4, y: -1e4 };
if (finePointer) window.addEventListener("pointermove", (e) => { cursor.x = e.clientX; cursor.y = e.clientY; });
let labelsOn = false;
// Every frame while shown, so they also keep up when the page scrolls under a still cursor.
function placeLabels(on) {
  const r = me.getBoundingClientRect();
  const x = cursor.x - r.left, y = cursor.y - r.top;
  if (on && !labelsOn) [...labelBox.children].forEach((el) => gsap.set(el, { x, y })); // appear at the cursor
  if (on) labelFollow.forEach((f) => { f.x(x); f.y(y); });
  labelsOn = on;
  labelBox.classList.toggle("is-on", on);
  labelBox.classList.toggle("is-flip", x > r.width - 300); // near the right edge: to the cursor's left
}

gsap.ticker.add((time) => {
  const t = reduceMotion ? 0 : time;
  hero.uniforms.uScroll.value = lenis.scroll / window.innerHeight; // wordmark moves 1:1 with the page
  hero.setVisible(lenis.scroll < window.innerHeight * 1.2); // the next section covers it by then
  hero.render(t);
  smear.render(t, reduceMotion ? 0 : lenis.velocity, meProgress);
  if (smear.state.hovering || labelsOn) placeLabels(smear.state.hovering);
  servicesField.render(t);
});

ScrollTrigger.create({
  trigger: ".services",
  start: "top bottom",
  end: "bottom top",
  onToggle: (self) => servicesField.setVisible(self.isActive),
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
    servicesField.resize();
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
if (arrivedAt) requestAnimationFrame(() => { ScrollTrigger.refresh(); goTo(arrivedAt, true); });

/* ═══════════════════════════════════════════════════════════════
   Scroll animations
   ═══════════════════════════════════════════════════════════════ */
revealSections();

// Work, measured on the reference:
// - the media drifts from -20% to +20% of the section's height while the
//   section crosses the screen (scrubbed, linear);
// - the thumbnail row moves from +200% to -200% of its own height over the
//   same distance, so it travels faster than the page;
// - when the section's top reaches ~75% of the screen the name's letters rise
//   out of their mask one after another;
// - at ~45% the thumbnails fly in from spread-out positions (the outer ones
//   from twice their width away, slightly up/down, at 60% size).
gsap.utils.toArray(".case").forEach((c) => {
  if (reduceMotion) return;
  const pass = { trigger: c, start: "top bottom", end: "bottom top", scrub: true };
  gsap.fromTo(c.querySelector(".case__media"), { yPercent: -20 }, { yPercent: 20, ease: "none", scrollTrigger: pass });
  gsap.fromTo(c.querySelector(".case__assets"), { yPercent: 200 }, { yPercent: -200, ease: "none", scrollTrigger: pass });
  gsap.fromTo(c.querySelectorAll(".char"), { yPercent: 100 }, {
    yPercent: 0, duration: 1, ease: "power3.out", stagger: 0.07,
    scrollTrigger: { trigger: c, start: "top 75%", toggleActions: "play none none none" },
  });
  const items = [...c.querySelectorAll(".asset")];
  const half = (items.length - 1) / 2;
  const at = (i) => (half ? (i - half) / half : 0);
  gsap.fromTo(items, {
    xPercent: (i) => at(i) * 200, yPercent: (i) => -at(i) * 20, scale: 0.6, opacity: 0,
  }, {
    xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: c, start: "top 45%", toggleActions: "play none none none" },
  });
  gsap.fromTo(c.querySelectorAll(".case__info"), { yPercent: 110, opacity: 0 }, {
    yPercent: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.06,
    scrollTrigger: { trigger: c, start: "top 45%", toggleActions: "play none none none" },
  });
});

// Footer wordmark: arrives eaten away and fills in.
if (!reduceMotion) {
  const st = { trigger: ".footer__mark", start: "top bottom", end: "bottom bottom", scrub: true };
  gsap.fromTo("#rough-foot feDisplacementMap", { attr: { scale: 70 } }, { attr: { scale: 4 }, ease: "power2.out", scrollTrigger: st });
}
