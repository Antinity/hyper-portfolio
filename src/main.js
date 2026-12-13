import "./style.css";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { site } from "./config.js";
import { createHero } from "./gl/hero.js";
import { createSmear } from "./gl/smear.js";
import { videoHTML, initVideos, parseYouTube, ytThumb, esc } from "./video.js";
import { icon } from "./icons.js";

gsap.registerPlugin(ScrollTrigger);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE_OUT = "power3.out";

document.title = site.title;

/* ═══════════════════════════════════════════════════════════════
   Markup, generated from config.js
   ═══════════════════════════════════════════════════════════════ */

// Big section heading: the inner span rises through a mask when the section arrives.
const heading = (text, tag = "h2", cls = "") =>
  `<${tag} class="h-display rough ${cls}"><span class="mask"><span class="mask__in">${esc(text)}</span></span></${tag}>`;

const toolsLine = (tools) => tools.map(esc).join(" · ");
const articles = site.articles.filter((a) => a.published);
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtDate = (d) => dateFmt.format(new Date(d + "T00:00:00Z"));
const readTime = (a) => {
  const words = a.body.map((b) => (typeof b === "string" ? b : b.list ? b.list.join(" ") : b.h || "")).join(" ").split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
};

// Header
document.getElementById("header").innerHTML = `
  <a class="header__mark" href="#top" data-scroll aria-label="${esc(site.wordmark)}, back to top">${esc(site.monogram)}</a>
  <nav class="header__nav" aria-label="Main">
    <ul>${site.nav.map(([t, h]) => `<li><a class="u" href="${h}" data-scroll>${esc(t)}</a></li>`).join("")}</ul>
  </nav>
  <div class="header__end">
    <a class="btn-pill header__cta" href="#contact" data-scroll>${esc(site.cta)}</a>
    <button class="header__menu" type="button" aria-expanded="false" aria-controls="menu">
      <span class="header__menu-lines" aria-hidden="true"></span><span class="header__menu-text">Menu</span>
    </button>
  </div>
`;

// Full-screen menu (phones)
const menu = document.createElement("div");
menu.className = "menu";
menu.id = "menu";
menu.setAttribute("aria-label", "Menu");
menu.inert = true;
menu.innerHTML = `
  <nav aria-label="Menu"><ul>${site.nav.map(([t, h]) => `<li><a href="${h}" data-scroll>${esc(t)}</a></li>`).join("")}</ul></nav>
  <a class="menu__mail label" href="mailto:${esc(site.email)}">${esc(site.email)}</a>
`;
document.body.appendChild(menu);

// Work: one full section per client
const tabParts = (title) => {
  const [a, b] = title.split(" — ");
  return b ? `<span class="tab__kicker">${esc(a)}</span><span>${esc(b)}</span>` : `<span>${esc(a)}</span>`;
};
const tabMedia = (t) => (t.youtube ? { youtube: t.youtube } : { src: t.video, poster: t.thumb });
const tabThumb = (t) => t.thumb || (t.youtube ? ytThumb(parseYouTube(t.youtube).id, "mqdefault") : "");

const clientHTML = (c, ci) => {
  const id = `c${ci}`;
  const tabs = c.tabs.slice(0, 5);
  return `
  <section class="client" ${ci === 0 ? 'id="work"' : ""} data-reveal aria-labelledby="${id}-name">
    <div class="client__head">
      <h2 class="h-display rough client__name" id="${id}-name"><span class="mask"><span class="mask__in">${esc(c.name)}</span></span></h2>
      <div class="client__about" data-r>
        <p class="client__line">${esc(c.line)}</p>
        <p class="client__tools label"><span class="dim">Tools</span> ${toolsLine(c.tools)}</p>
      </div>
    </div>
    <div class="client__stage" data-rm>
      ${tabs.map((t, i) => `
      <div class="client__panel${i === 0 ? " is-active" : ""}" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" ${i ? "inert" : ""}>
        ${videoHTML(tabMedia(t), { label: `Play: ${t.title}` })}
      </div>`).join("")}
    </div>
    ${tabs.length > 1 ? `
    <div class="client__tabs" role="tablist" aria-label="${esc(c.name)} videos" data-r>
      ${tabs.map((t, i) => `
      <button class="tab" type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
        <span class="tab__thumb"><img src="${esc(tabThumb(t))}" alt="" loading="lazy" decoding="async" /></span>
        <span class="tab__title">${tabParts(t.title)}</span>
      </button>`).join("")}
    </div>` : ""}
  </section>`;
};

// Insights
const coverHTML = (a, i) => `
  <span class="ins__layer${i === 0 ? " is-on" : ""}" data-slug="${esc(a.slug)}">
    ${a.cover
      ? `<img src="${esc(a.cover)}" alt="" loading="lazy" decoding="async" />`
      : `<span class="ins__type"><span>${esc(a.title)}</span></span>`}
  </span>`;
const rowHTML = (a) => `
  <li>
    <a class="ins__row" href="#/insights/${esc(a.slug)}" data-slug="${esc(a.slug)}">
      <span class="ins__fill" aria-hidden="true"></span>
      <time class="ins__date label" datetime="${esc(a.date)}">${fmtDate(a.date)}</time>
      <span class="ins__main">
        <h3 class="ins__title">${esc(a.title)}</h3>
        <span class="ins__sum">${esc(a.summary)}</span>
      </span>
      <span class="ins__meta label"><span>${esc(a.tag)}</span><span>${readTime(a)} ${icon("arrow")}</span></span>
    </a>
  </li>`;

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
    <div class="reel__frame" data-rm>${videoHTML(site.showreel.video, { label: "Play the showreel" })}</div>
  </section>` : ""}

  ${site.clients.map(clientHTML).join("")}

  ${articles.length ? `
  <section class="ins" id="insights" data-reveal>
    ${heading("Insights")}
    <div class="ins__grid">
      <div class="ins__cover" data-rm aria-hidden="true"><div class="ins__frame">${articles.map(coverHTML).join("")}</div></div>
      <ol class="ins__list" data-r>${articles.map(rowHTML).join("")}</ol>
    </div>
  </section>` : ""}

  <section class="about" id="about" data-reveal>
    ${heading("About")}
    <div class="about__body" data-r>
      ${site.aboutBody.map((t, i, a) => `<p class="${i === a.length - 1 ? "about__close" : ""}">${esc(t)}</p>`).join("")}
      <p class="about__tools label"><span class="dim">Tools</span> ${toolsLine(site.tools)}</p>
    </div>
  </section>
  <div class="me" data-reveal>
    <canvas class="me__gl" aria-hidden="true"></canvas>
    <p class="me__statement" data-r>${esc(site.meStatement)}</p>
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
          <span class="link-row__icon" aria-hidden="true">${icon("discord")}</span>
          <span class="link-row__name">Discord</span>
          <span class="link-row__value">${esc(site.discord)}</span>
          <span class="link-row__go link-row__copy label"><span data-copy-label>Copy</span><span class="ic-copy">${icon("copy")}</span><span class="ic-check">${icon("check")}</span></span>
        </button>
      </li>
    </ul>
    <p class="footer__mark display rough" data-fit aria-hidden="true">${esc(site.wordmark)}</p>
    <div class="footer__bottom label">
      <span>${esc(site.footer)}</span>
      <a class="u" href="#top" data-scroll>Back to top</a>
    </div>
  </section>
`;

/* ═══════════════════════════════════════════════════════════════
   Smooth scroll: Lenis on GSAP's ticker so both share one clock
   ═══════════════════════════════════════════════════════════════ */
const lenis = new Lenis({ lerp: 0.125, wheelMultiplier: 1, smoothWheel: !reduceMotion });
if (import.meta.env.DEV) window.__lenis = lenis;
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const goTo = (hash) => {
  const el = document.querySelector(hash);
  if (el) lenis.scrollTo(el, { duration: reduceMotion ? 0 : 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
};
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-scroll]");
  if (!a) return;
  e.preventDefault();
  if (menuOpen) setMenu(false);
  goTo(a.getAttribute("href"));
});

/* ═══════════════════════════════════════════════════════════════
   Header: hides on the way down, back as soon as you scroll up
   ═══════════════════════════════════════════════════════════════ */
const header = document.getElementById("header");
const menuBtn = header.querySelector(".header__menu");
let lastY = 0;
let menuOpen = false;
lenis.on("scroll", ({ scroll }) => {
  const dy = scroll - lastY;
  lastY = scroll;
  if (scroll < 24 || menuOpen) header.classList.remove("is-hidden");
  else if (dy > 0 && scroll > header.offsetHeight) header.classList.add("is-hidden");
  else if (dy < -1) header.classList.remove("is-hidden");
});

function setMenu(open) {
  menuOpen = open;
  document.documentElement.classList.toggle("menu-open", open);
  menu.classList.toggle("is-open", open);
  menu.inert = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".header__menu-text").textContent = open ? "Close" : "Menu";
  if (open) { lenis.stop(); header.classList.remove("is-hidden"); menu.querySelector("a").focus(); }
  else lenis.start();
}
menuBtn.addEventListener("click", () => setMenu(!menuOpen));
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) { setMenu(false); menuBtn.focus(); } });
window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches && menuOpen) setMenu(false); });

/* ═══════════════════════════════════════════════════════════════
   Video + client tabs
   ═══════════════════════════════════════════════════════════════ */
const videos = initVideos({ onOpen: () => lenis.stop(), onClose: () => { if (!readerOpen && !menuOpen) lenis.start(); } });

document.querySelectorAll(".client").forEach((sec) => {
  const tabs = [...sec.querySelectorAll('[role="tab"]')];
  const panels = [...sec.querySelectorAll('[role="tabpanel"]')];
  const strip = sec.querySelector(".client__tabs");
  let active = 0;
  const select = (i, focus = false) => {
    if (i === active) return;
    const prev = panels[active];
    prev.classList.remove("is-active");
    prev.inert = true;
    videos.resetEmbeds(prev);
    tabs[active].setAttribute("aria-selected", "false");
    tabs[active].tabIndex = -1;
    active = i;
    panels[i].classList.add("is-active");
    panels[i].inert = false;
    tabs[i].setAttribute("aria-selected", "true");
    tabs[i].tabIndex = 0;
    if (focus) tabs[i].focus({ preventScroll: true });
    // Keep the chosen tab in view in the swipeable row (phones), without moving the page.
    if (strip && strip.scrollWidth > strip.clientWidth) {
      const t = tabs[i];
      strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
    }
    videos.sync();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    // Hover switches too, unless a YouTube video is playing here (don't cut it off).
    if (finePointer) t.addEventListener("pointerenter", () => { if (!sec.querySelector(".yt.is-live")) select(i); });
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); select((active + k + tabs.length) % tabs.length, true); }
      if (e.key === "Home") { e.preventDefault(); select(0, true); }
      if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });
});

/* ═══════════════════════════════════════════════════════════════
   Insights: row hover swaps the cover; rows open a reading overlay
   ═══════════════════════════════════════════════════════════════ */
const layers = [...document.querySelectorAll(".ins__layer")];
const showCover = (slug) => {
  const next = layers.find((l) => l.dataset.slug === slug);
  const cur = layers.find((l) => l.classList.contains("is-on"));
  if (!next || next === cur) return;
  layers.forEach((l) => l.classList.remove("was-on"));
  cur?.classList.replace("is-on", "was-on");
  next.classList.add("is-on");
};
document.querySelectorAll(".ins__row").forEach((r) => {
  r.addEventListener("pointerenter", () => showCover(r.dataset.slug));
  r.addEventListener("focus", () => showCover(r.dataset.slug));
});

const reader = document.createElement("div");
reader.className = "reader";
reader.setAttribute("role", "dialog");
reader.setAttribute("aria-modal", "true");
reader.setAttribute("aria-labelledby", "reader-title");
reader.dataset.lenisPrevent = "";
reader.inert = true;
document.body.appendChild(reader);
let readerOpen = false;
let readerFrom = null;
let openedInPage = false;

const blockHTML = (b) => {
  if (typeof b === "string") return `<p>${esc(b)}</p>`;
  if (b.h) return `<h2>${esc(b.h)}</h2>`;
  if (b.list) return `<ul>${b.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
  if (b.youtube) return `<figure>${videoHTML({ youtube: b.youtube }, { label: `Play: ${b.title || "video"}` })}${b.title ? `<figcaption class="label">${esc(b.title)}</figcaption>` : ""}</figure>`;
  return "";
};

function openArticle(slug) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return false;
  reader.innerHTML = `
    <div class="reader__bar">
      <span class="label">Insights</span>
      <button class="btn-pill reader__close" type="button">Close</button>
    </div>
    <article class="reader__article">
      <p class="reader__meta label"><time datetime="${esc(a.date)}">${fmtDate(a.date)}</time><span>${esc(a.tag)}</span><span>${readTime(a)}</span></p>
      <h1 id="reader-title">${esc(a.title)}</h1>
      ${a.body.map(blockHTML).join("")}
    </article>`;
  videos.bind(reader);
  reader.querySelector(".reader__close").addEventListener("click", closeArticle);
  reader.scrollTop = 0;
  if (!readerOpen) readerFrom = document.activeElement;
  readerOpen = true;
  reader.inert = false;
  reader.classList.add("is-open");
  document.documentElement.classList.add("reader-open");
  document.title = `${a.title} — ${site.wordmark}`;
  lenis.stop();
  reader.querySelector(".reader__close").focus({ preventScroll: true });
  return true;
}
function hideArticle() {
  if (!readerOpen) return;
  readerOpen = false;
  reader.classList.remove("is-open");
  reader.inert = true;
  videos.resetEmbeds(reader);
  document.documentElement.classList.remove("reader-open");
  document.title = site.title;
  if (!menuOpen) lenis.start();
  readerFrom?.focus?.({ preventScroll: true });
}
function closeArticle() {
  // Opened from the list: go back to the page entry. Opened from a link: drop the hash.
  if (openedInPage) history.back();
  else { history.replaceState(null, "", location.pathname + location.search); hideArticle(); }
}
const route = () => {
  const m = location.hash.match(/^#\/insights\/([\w-]+)$/);
  if (m) openArticle(m[1]);
  else hideArticle();
};
document.querySelectorAll(".ins__row").forEach((r) => r.addEventListener("click", () => (openedInPage = true)));
window.addEventListener("hashchange", route);
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && readerOpen && document.querySelector(".player")?.hidden !== false) closeArticle(); });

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

/* Fit a single-line display word to the full content width (footer wordmark). */
function fitText() {
  document.querySelectorAll("[data-fit]").forEach((el) => {
    el.style.fontSize = "";
    const cs = getComputedStyle(el);
    const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const probe = document.createElement("span");
    probe.textContent = el.textContent;
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    el.appendChild(probe);
    const ratio = avail / probe.getBoundingClientRect().width;
    probe.remove();
    el.style.fontSize = parseFloat(cs.fontSize) * ratio * 0.985 + "px";
  });
}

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

gsap.ticker.add((time) => {
  const t = reduceMotion ? 0 : time;
  hero.uniforms.uScroll.value = lenis.scroll / window.innerHeight; // wordmark moves 1:1 with the page
  hero.setVisible(lenis.scroll < window.innerHeight * 1.2); // the next section is solid black by then
  hero.render(t);
  smear.render(t, reduceMotion ? 0 : lenis.velocity, meProgress);
  servicesField.render(t);
});

ScrollTrigger.create({
  trigger: ".services",
  start: "top bottom",
  end: "bottom top",
  onToggle: (self) => servicesField.setVisible(self.isActive),
});

/* Photos: alternate on every return to the section and every ~6s while it's on
   screen. The switch runs through the smear. */
let swapTimer = null;
let meSeen = false;
let switching = false;
function switchPhoto() {
  if (switching) return;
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
    .from(".header > *, .hero__tag, .hero__scroll", { y: 24, opacity: 0, duration: 1, ease: EASE_OUT }, at + 0.35);
};
if (reduceMotion) {
  loader?.remove();
  hero.uniforms.uField.value = 1;
  hero.uniforms.uReveal.value = 1;
} else if (seen || !loader) {
  loader?.remove();
  heroIn(gsap.timeline(), 0);
} else {
  sessionStorage.setItem("hyvpr-intro", "1");
  if (location.hash === "" || location.hash === "#top") window.scrollTo(0, 0);
  lenis.stop();
  const pct = loader.querySelector(".loader__pct");
  const count = { v: 0 };
  const tl = gsap.timeline({ onComplete: () => { loader.remove(); if (!readerOpen && !menuOpen) lenis.start(); } });
  tl.to(".loader__word", { yPercent: 0, duration: 0.8, ease: "expo.out" }, 0.05)
    .to(count, { v: 100, duration: 1.15, ease: "power2.inOut", onUpdate: () => (pct.textContent = `${Math.round(count.v)}%`) }, 0)
    .to(".loader__word", { yPercent: -105, duration: 0.6, ease: "power3.in" }, 1.2)
    .to(loader, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 1.3);
  heroIn(tl, 1.6);
}

/* ═══════════════════════════════════════════════════════════════
   Section reveals: heading rises through its mask, then the section's
   text and media come up together. Once per section.
   ═══════════════════════════════════════════════════════════════ */
if (!reduceMotion) {
  document.querySelectorAll("[data-reveal]").forEach((sec) => {
    const head = sec.querySelectorAll(".mask__in");
    const items = sec.querySelectorAll("[data-r]");
    const media = sec.querySelectorAll("[data-rm]");
    // Plays once. (Not once: true: a trigger that kills itself during a refresh,
    // e.g. when the page loads scrolled down, breaks the triggers made after it.)
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 78%", toggleActions: "play none none none" } });
    if (head.length) tl.fromTo(head, { y: 28, clipPath: "inset(100% 0% -20% 0%)" }, { y: 0, clipPath: "inset(-20% 0% -20% 0%)", duration: 0.95, ease: EASE_OUT }, 0);
    if (items.length) tl.fromTo(items, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EASE_OUT, clearProps: "transform" }, 0.18);
    if (media.length) tl.fromTo(media, { scale: 1.04, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3, ease: "power2.out", clearProps: "transform" }, 0.12);
  });

  // Footer wordmark: arrives eaten away and fills in.
  const st = { trigger: ".footer__mark", start: "top bottom", end: "bottom bottom", scrub: true };
  gsap.fromTo("#rough-foot feDisplacementMap", { attr: { scale: 70 } }, { attr: { scale: 4 }, ease: "power2.out", scrollTrigger: st });
}

// A shared article link (#/insights/slug) opens straight away.
route();
