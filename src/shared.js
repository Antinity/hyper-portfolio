/*
  What every page has: the header (hides on the way down, back on the way up),
  the phone menu, smooth scrolling and a few helpers.
*/
import "./style.css";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { site } from "./config.js";
import { esc } from "./video.js";

gsap.registerPlugin(ScrollTrigger);

export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
// Phones and touch screens: lighter rendering (set in the page's <head>).
export const lite = document.documentElement.classList.contains("lite");
export const isHome = location.pathname === "/" || location.pathname === "/index.html";

// Big section heading: the inner span rises through a mask when its section arrives.
export const heading = (text, tag = "h2", cls = "") =>
  `<${tag} class="h-display rough ${cls}"><span class="mask"><span class="mask__in">${esc(text)}</span></span></${tag}>`;

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const fmtDate = (d) => dateFmt.format(new Date(d + "T00:00:00Z"));

/* Fit a single-line word to its box: fills the width, capped at data-fit-max
   (a share of the viewport width, e.g. 0.15). */
export function fitText() {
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
    const cap = parseFloat(el.dataset.fitMax) * window.innerWidth || Infinity;
    el.style.fontSize = Math.min(parseFloat(cs.fontSize) * ratio * 0.985, cap) + "px";
  });
}

export function createShell() {
  // Header
  const header = document.getElementById("header");
  const here = (href) => (href.startsWith("/insights") && location.pathname.startsWith("/insights") ? ' aria-current="page"' : "");
  header.innerHTML = `
    <a class="header__mark" href="/#top" aria-label="${esc(site.wordmark)}, home">${esc(site.monogram)}</a>
    <nav class="header__nav" aria-label="Main">
      <ul>${site.nav.map(([t, h]) => `<li><a class="u" href="${h}"${here(h)}>${esc(t)}</a></li>`).join("")}</ul>
    </nav>
    <div class="header__end">
      <a class="btn-pill header__cta" href="/#contact">${esc(site.cta)}</a>
      <button class="header__menu" type="button" aria-expanded="false" aria-controls="menu">
        <span class="header__menu-lines" aria-hidden="true"></span><span class="header__menu-text">Menu</span>
      </button>
    </div>`;

  // Full-screen menu (phones)
  const menu = document.createElement("div");
  menu.className = "menu";
  menu.id = "menu";
  menu.inert = true;
  menu.innerHTML = `
    <nav aria-label="Menu"><ul>${site.nav.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></nav>
    <a class="menu__mail label" href="mailto:${esc(site.email)}">${esc(site.email)}</a>`;
  document.body.appendChild(menu);

  // Smooth scroll: Lenis on GSAP's ticker so both share one clock.
  const lenis = new Lenis({ lerp: 0.125, wheelMultiplier: 1, smoothWheel: !reduceMotion });
  if (import.meta.env.DEV) window.__lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const state = { menuOpen: false, locks: 0 };
  // Anything that takes over the screen (menu, player) stops the page scroll.
  const lock = () => { if (state.locks++ === 0) lenis.stop(); };
  const unlock = () => { if (--state.locks <= 0) { state.locks = 0; lenis.start(); } };

  // Scroll to a section by where it sits on the page, not where it shows right now
  // (a stacked section can be stuck under later ones, or moved by its transform).
  const pageTop = (el) => {
    el.classList.add("is-measuring");
    let y = 0;
    for (let e = el; e; e = e.offsetParent) y += e.offsetTop;
    el.classList.remove("is-measuring");
    return y;
  };
  const goTo = (hash, immediate = false) => {
    const el = hash && document.querySelector(hash);
    if (el) lenis.scrollTo(pageTop(el), { immediate: immediate || reduceMotion, duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
  };

  // Links to "/#id" scroll on the home page; elsewhere they just navigate.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    const samePage = url.pathname === location.pathname || (isHome && url.pathname === "/");
    if (state.menuOpen) setMenu(false);
    if (samePage && url.hash) {
      e.preventDefault();
      goTo(url.hash);
    }
  });

  // Header: hides on the way down, back as soon as you scroll up.
  const menuBtn = header.querySelector(".header__menu");
  let lastY = 0;
  lenis.on("scroll", ({ scroll }) => {
    const dy = scroll - lastY;
    lastY = scroll;
    if (scroll < 24 || state.menuOpen) header.classList.remove("is-hidden");
    else if (dy > 0 && scroll > header.offsetHeight) header.classList.add("is-hidden");
    else if (dy < -1) header.classList.remove("is-hidden");
  });

  function setMenu(open) {
    if (open === state.menuOpen) return;
    state.menuOpen = open;
    document.documentElement.classList.toggle("menu-open", open);
    menu.classList.toggle("is-open", open);
    menu.inert = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector(".header__menu-text").textContent = open ? "Close" : "Menu";
    if (open) { lock(); header.classList.remove("is-hidden"); menu.querySelector("a").focus(); }
    else unlock();
  }
  menuBtn.addEventListener("click", () => setMenu(!state.menuOpen));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.menuOpen) { setMenu(false); menuBtn.focus(); } });
  window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  if (import.meta.env.DEV) window.__goTo = goTo;
  return { lenis, lock, unlock, goTo, pageTop };
}

/* Section reveals: the heading rises through its mask, then the section's text
   and media come up together. Once per section. */
export function revealSections() {
  if (reduceMotion) return;
  document.querySelectorAll("[data-reveal]").forEach((sec) => {
    const head = sec.querySelectorAll(".mask__in");
    const items = sec.querySelectorAll("[data-r]");
    const media = sec.querySelectorAll("[data-rm]");
    // Plays once. (Not once: true: a trigger that kills itself during a refresh,
    // e.g. when the page loads scrolled down, breaks the triggers made after it.)
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 78%", toggleActions: "play none none none" } });
    if (head.length) tl.fromTo(head, { y: 28, clipPath: "inset(100% 0% -20% 0%)" }, { y: 0, clipPath: "inset(-20% 0% -20% 0%)", duration: 0.95, ease: "power3.out" }, 0);
    if (items.length) tl.fromTo(items, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", clearProps: "transform" }, 0.18);
    if (media.length) tl.fromTo(media, { scale: 1.04, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3, ease: "power2.out", clearProps: "transform" }, 0.12);
  });
}

/* Sections stack like the reference's: each one sticks when its bottom reaches
   the bottom of the screen, and the next slides up over it with a soft,
   feathered top edge (no hard line) while the one underneath drifts up, shrinks
   a little and darkens under a black veil. Measured on the reference: content
   -40% and scale 0.97 by the time the next section covers it, veil to ~95%. */
export function stackPanels() {
  const panels = [...document.querySelectorAll("[data-panel]")];
  panels.forEach((p) => {
    if (!p.querySelector(":scope > .panel__veil")) p.insertAdjacentHTML("beforeend", '<div class="panel__veil" aria-hidden="true"></div>');
  });
  // Sticky top = how far a tall section has to scroll before its bottom is on screen.
  const place = () => panels.forEach((p) => p.style.setProperty("--stick", Math.min(0, innerHeight - p.offsetHeight) + "px"));
  place();
  // ScrollTrigger measures with sticking off, so stuck sections don't skew its positions.
  ScrollTrigger.addEventListener("refreshInit", () => { panels.forEach((p) => p.classList.add("is-measuring")); place(); });
  ScrollTrigger.addEventListener("refresh", () => panels.forEach((p) => p.classList.remove("is-measuring")));
  if (reduceMotion) return;
  panels.forEach((p, i) => {
    const next = panels[i + 1];
    if (!next || p.nextElementSibling !== next) return;
    const st = { trigger: next, start: "top bottom", end: "top top", scrub: true };
    gsap.to(p.querySelector(":scope > .panel__veil"), { opacity: 1, ease: "none", scrollTrigger: st });
    // On phones only the drift (a cheap move of an already-drawn layer); scaling
    // would redraw the whole section every frame.
    const to = lite ? { y: () => -0.25 * innerHeight } : { y: () => -0.38 * innerHeight, scale: 0.97 };
    gsap.fromTo(p, { y: 0, scale: 1 }, { ...to, ease: "none", scrollTrigger: { ...st, invalidateOnRefresh: true } });
  });
}

// Small footer shared by the pages.
export const footerHTML = () => `
  <p class="footer__mark display rough" data-fit aria-hidden="true">${esc(site.wordmark)}</p>
  <div class="footer__bottom label">
    <span>${esc(site.footer)}</span>
    <a class="u" href="#top">Back to top</a>
  </div>`;
