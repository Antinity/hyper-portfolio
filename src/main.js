import "./style.css";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { site } from "./config.js";
import { createHero } from "./gl/hero.js";
import { createSmear } from "./gl/smear.js";
import { videoHTML, initVideos } from "./video.js";

gsap.registerPlugin(ScrollTrigger, SplitText);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const pad = (n) => String(n).padStart(2, "0");
const lines = (arr) => arr.map((t) => `<span class="line"><span>${t}</span></span>`).join("");

document.title = site.title;

/* ═══════════════════════════════════════════════════════════════
   Markup, generated from config.js
   ═══════════════════════════════════════════════════════════════ */
const clock = `<span data-clock>--:--:--</span>`;
const place = `${site.location} — ${site.timeZoneLabel}`;

// Section numbers follow the sections that are actually on the page.
const order = ["top", "showreel", "case-study", "work", ...(site.showSpecWork ? ["spec"] : []), "about", "services", "contact"];
const num = (id) => `/${pad(order.indexOf(id) + 1)}`;

document.getElementById("header").innerHTML = `
  <a class="header__mark" href="#top" data-scroll>${site.monogram}</a>
  <p class="header__name">${lines(site.nameLines)}</p>
  <div class="header__tag">
    <p>${lines(site.taglineLines)}</p>
    <p>${lines([site.location, `${site.timeZoneLabel} — ${clock}`])}</p>
  </div>
  <a class="header__cta tape" href="#contact" data-scroll>${lines([site.cta])}</a>
`;

// One full-screen panel per work item: title, client, type of edit, tools.
const caseHTML = (list, tag, note) => (p, i) => {
  const yt = p.video.youtube;
  const still = yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : p.video.poster;
  return `
  <article class="case">
    <div class="case__media"><div style="background-image:url('${still}')"></div></div>
    <div class="case__head grid label">
      <span>${tag} ${pad(i + 1)}/${pad(list.length)}</span>
      ${note ? `<span class="case__note">${note}</span>` : ""}
    </div>
    <h3 class="case__title display rough" data-fit data-fit-max="21.5">${p.short}</h3>
    <div class="case__frame">${videoHTML(p.video, { label: `Play: ${p.short}` })}</div>
    <div class="case__info grid label">
      <p class="case__sub">${p.title}</p>
      <dl>
        <div><dt>Client</dt><dd>${p.client}</dd></div>
        <div><dt>Type of edit</dt><dd>${p.type}</dd></div>
        <div><dt>Tools</dt><dd>${p.tools}</dd></div>
      </dl>
      ${yt ? `<a class="tape" href="https://www.youtube.com/watch?v=${yt}&t=${p.video.start || 0}s" target="_blank" rel="noopener">Watch on YouTube</a>` : `<span>Click to play with sound</span>`}
    </div>
  </article>`;
};

const cs = site.caseStudy;
const statHTML = (r) => `
  <li class="stat">
    ${r.text
      ? `<span class="stat__num stat__num--text" aria-hidden="true"><span>${r.text}</span></span>`
      : `<span class="stat__num" data-value="${r.value}" data-prefix="${r.prefix || ""}" data-suffix="${r.suffix || ""}">${r.prefix || ""}${r.value}${r.suffix || ""}</span>`}
    <span class="stat__label small">${r.label}</span>
  </li>`;

document.getElementById("app").innerHTML = `
  <section class="hero" id="top">
    <h1 class="hero__sr">${site.wordmark} — ${site.heroSub}</h1>
    <p class="hero__sub small" aria-hidden="true">${lines([site.heroSub])}</p>
    <div class="hero__foot grid label">
      <span>(Scroll)</span>
      <span>${num("top")}</span>
    </div>
  </section>

  <section class="reel" id="showreel">
    <div class="reel__top grid label"><span>${num("showreel")}</span><span>${site.nameLines[0]}</span><span>${place}</span></div>
    <div class="grid"><p class="reel__statement large" data-lines>${site.tagline}</p></div>
    <div class="reel__row grid">
      <div class="reel__meta label"><h2>${site.showreel.label}</h2><p>${site.showreel.note}</p></div>
      <div class="reel__frame" data-follow>
        ${videoHTML(site.showreel.video, { label: "Play the showreel", sound: true })}
        <span class="reel__cta label" aria-hidden="true"><span class="reel__cta-track">${`<span>${site.showreel.hint} — Full screen — </span>`.repeat(4)}</span></span>
      </div>
    </div>
  </section>

  <section class="study" id="case-study">
    <div class="study__top grid label"><span>${num("case-study")}</span><span>${cs.label}</span><span>${cs.client}</span></div>
    <h2 class="study__client display rough" data-fit>${cs.client}</h2>
    <div class="grid"><p class="study__headline large" data-lines>${cs.headline}</p></div>
    <div class="study__block grid">
      <span class="label">Client</span>
      <p class="body" data-lines>${cs.client}. ${cs.clientLine}</p>
    </div>
    ${cs.blocks.map((b) => `
    <div class="study__block grid">
      <h3 class="label">${b.label}</h3>
      <p class="medium" data-lines>${b.text}</p>
    </div>`).join("")}
    <div class="study__sample grid">
      <p class="label">${cs.sample.label}</p>
      <div class="study__frame">${videoHTML(cs.sample.video, { label: cs.sample.label })}</div>
    </div>
    <div class="study__results">
      <div class="grid label"><h3>${cs.resultsLabel}</h3><span>${cs.client}</span></div>
      <ul class="stats grid">${cs.results.map(statHTML).join("")}</ul>
      <div class="study__dim" aria-hidden="true"></div>
    </div>
  </section>

  <section class="cases" id="work">
    <h2 class="hero__sr">${site.workLabel}</h2>
    ${site.work.map(caseHTML(site.work, site.workLabel)).join("")}
  </section>

  ${site.showSpecWork ? `
  <section class="cases cases--spec" id="spec">
    <div class="spec__intro">
      <div class="grid label"><span>${num("spec")}</span><h2>${site.specLabel}</h2><span>${site.specNote}</span></div>
      <div class="grid"><p class="large" data-lines>${site.specIntro}</p></div>
    </div>
    ${site.specWork.map(caseHTML(site.specWork, site.specLabel, site.specNote)).join("")}
  </section>` : ""}

  <section class="about" id="about">
    <div class="about__top grid label"><span>${num("about")}</span><h2>${site.aboutLabel}</h2><span>${site.nameLines[0]}</span></div>
    <div class="about__body grid">
      <div>${site.aboutBody.map((t, i, a) => `<p class="${i === a.length - 1 ? "large" : "medium"}" data-lines>${t}</p>`).join("")}</div>
    </div>
    <div class="me">
      <div class="me__sticky">
        <canvas class="me__gl" aria-hidden="true"></canvas>
        <div class="me__top grid label"><span>${site.nameLines[0]}</span><span>${site.nameLines[1]}</span><span>${site.wordmark}</span></div>
        <div class="me__statement grid"><p class="medium" data-lines>${site.meStatement}</p></div>
        <div class="me__foot grid label"><span>${place} — ${clock}</span><span>${site.email}</span></div>
      </div>
    </div>
  </section>

  <section class="services" id="services">
    <div class="services__bg" aria-hidden="true"><canvas class="services__gl"></canvas></div>
    <div class="services__top grid label">
      <h2>Services</h2><span>${site.servicesIntro}</span><span>${num("services")}</span>
    </div>
    <ul class="services__list">
      ${site.services.map((s) => `<li><span class="display rough">${s}</span></li>`).join("")}
    </ul>
  </section>

  <section class="contact" id="contact">
    <div class="contact__top grid label"><h2>Contact</h2><span>${place} — ${clock}</span><span>${num("contact")}</span></div>
    <div class="contact__ask grid"><p class="large" data-lines>${site.contactAsk.join("<br />")}</p></div>
    <div class="contact__mail grid large"><span>E:</span><a href="mailto:${site.email}">${site.email}</a></div>
    <div class="contact__discord grid">
      <span class="label">Discord</span>
      <p class="medium"><span>${site.discord}</span> <button class="copy label" type="button" data-copy="${site.discord}">Copy</button></p>
    </div>
    <nav class="contact__links grid label" aria-label="Footer">
      <a href="#top" data-scroll>${site.monogram}</a>
      <ul>
        <li><a class="tape" href="#top" data-scroll>Intro</a></li>
        <li><a class="tape" href="#showreel" data-scroll>Showreel</a></li>
        <li><a class="tape" href="#case-study" data-scroll>Case study</a></li>
        <li><a class="tape" href="#work" data-scroll>Work</a></li>
        <li><a class="tape" href="#about" data-scroll>About</a></li>
        <li><a class="tape" href="#services" data-scroll>Services</a></li>
      </ul>
      <ul>${site.socials.map(([n, handle, href]) => `<li><a class="tape" href="${href}" target="_blank" rel="noopener">${n} — ${handle}</a></li>`).join("")}</ul>
    </nav>
    <p class="footer__mark display" data-fit aria-hidden="true">${site.wordmark}</p>
    <div class="footer__bottom grid label">
      <span>${site.footer}</span>
      <span>${place}</span>
      <a class="tape" href="#top" data-scroll>Back to top</a>
    </div>
  </section>
`;

/* ═══════════════════════════════════════════════════════════════
   Live local clock
   ═══════════════════════════════════════════════════════════════ */
const clockFormat = new Intl.DateTimeFormat("en-GB", { timeZone: site.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const clocks = document.querySelectorAll("[data-clock]");
const tick = () => { const t = clockFormat.format(new Date()); clocks.forEach((c) => (c.textContent = t)); };
tick();
setInterval(tick, 1000);

/* ═══════════════════════════════════════════════════════════════
   Smooth scroll: Lenis on GSAP's ticker so both share one clock
   ═══════════════════════════════════════════════════════════════ */
// Measured on the reference: one wheel notch = 100px, ~75% there after 150ms,
// settled by ~500ms. Re-measured with a 600px wheel: 58% after 118ms, 80% after
// 218ms, 95% after 402ms, which is lerp 0.124.
const lenis = new Lenis({ lerp: 0.125, wheelMultiplier: 1, smoothWheel: !reduceMotion });
lenis.stop(); // locked during the intro
if (import.meta.env.DEV) window.__lenis = lenis; // handy in the console: __lenis.scrollTo(2000, { immediate: true })
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

document.querySelectorAll("[data-scroll]").forEach((a) =>
  a.addEventListener("click", (e) => {
    const el = document.querySelector(a.getAttribute("href"));
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { duration: 1.8, easing: (x) => 1 - Math.pow(1 - x, 4) });
  })
);

/* Fit a single-line display word to the full content width.
   data-fit-max caps the size (in rem) so short words don't get enormous. */
function fitText() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  document.querySelectorAll("[data-fit]").forEach((el) => {
    el.style.fontSize = "";
    const box = el.parentElement.matches("li") ? el.parentElement : el;
    const bcs = getComputedStyle(box);
    const avail = box.clientWidth - parseFloat(bcs.paddingLeft) - parseFloat(bcs.paddingRight);
    const probe = document.createElement("span");
    probe.textContent = el.textContent;
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    el.appendChild(probe);
    const ratio = avail / probe.getBoundingClientRect().width;
    probe.remove();
    const size = parseFloat(getComputedStyle(el).fontSize) * ratio * 0.985;
    el.style.fontSize = Math.min(size, (parseFloat(el.dataset.fitMax) || Infinity) * rem) + "px";
  });
}

/* ═══════════════════════════════════════════════════════════════
   Video: in-view playback, full-screen player, YouTube on click
   ═══════════════════════════════════════════════════════════════ */
initVideos({ onOpen: () => lenis.stop(), onClose: () => lenis.start() });

// Showreel: a small label follows the cursor over the frame, as on the reference.
const follow = document.querySelector("[data-follow]");
if (follow && finePointer) {
  const cta = follow.querySelector(".reel__cta");
  const x = gsap.quickTo(cta, "x", { duration: 0.5, ease: "power3.out" });
  const y = gsap.quickTo(cta, "y", { duration: 0.5, ease: "power3.out" });
  follow.addEventListener("pointermove", (e) => {
    const r = follow.getBoundingClientRect();
    x(e.clientX - r.left);
    y(e.clientY - r.top);
    // Not over the sound button: that has its own label.
    follow.classList.toggle("is-hover", !e.target.closest(".vid__sound"));
  });
  follow.addEventListener("pointerleave", () => follow.classList.remove("is-hover"));
}

// Discord handle: copy to clipboard.
document.querySelectorAll("[data-copy]").forEach((btn) =>
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers / non-secure pages: select-and-copy fallback.
      const t = Object.assign(document.createElement("textarea"), { value: text });
      t.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    btn.textContent = "Copied";
    setTimeout(() => (btn.textContent = "Copy"), 1600);
  })
);

/* ═══════════════════════════════════════════════════════════════
   WebGL
   ═══════════════════════════════════════════════════════════════ */
await document.fonts.load('700 100px "Inter Tight"');
await document.fonts.ready;
fitText();

const hero = createHero({
  canvas: document.querySelector(".hero-gl"),
  text: site.wordmark,
  font: '700 100px "Inter Tight"',
});
if (import.meta.env.DEV) window.__hero = hero;
// The small line sits just under the WebGL wordmark, wherever that ends up.
const placeSub = () => document.documentElement.style.setProperty("--wm-bottom", hero.textBottom + "px");
placeSub();
// Same grain field + cursor effect behind the services list (no wordmark).
const servicesField = createHero({ canvas: document.querySelector(".services__gl") });
servicesField.uniforms.uField.value = 1;
servicesField.uniforms.uReveal.value = 1;
servicesField.setVisible(false);
const smear = createSmear({ canvas: document.querySelector(".me__gl"), src: site.photo });

const header = document.getElementById("header");
gsap.ticker.add((time) => {
  // Header collapses to just the CTA once the hero has scrolled away.
  header.classList.toggle("header--compact", lenis.scroll > window.innerHeight * 0.4);
  hero.uniforms.uScroll.value = lenis.scroll / window.innerHeight; // wordmark moves 1:1 with the page
  hero.setVisible(lenis.scroll < window.innerHeight * 2.15); // the showreel section is solid black from there on
  hero.render(reduceMotion ? 0 : time);
  smear.render(reduceMotion ? 0 : time, lenis.velocity);
  servicesField.render(reduceMotion ? 0 : time);
});

ScrollTrigger.create({
  trigger: ".services",
  start: "top bottom",
  end: "bottom top",
  onToggle: (self) => servicesField.setVisible(self.isActive),
});

ScrollTrigger.create({
  trigger: ".me",
  start: "top bottom",
  end: "bottom top",
  onToggle: (self) => smear.setVisible(self.isActive),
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
    placeSub();
    servicesField.resize();
    smear.resize();
    ScrollTrigger.refresh();
  }, 120);
});

/* ═══════════════════════════════════════════════════════════════
   Intro: dot -> light field -> wordmark dissolves in -> header lines
   ═══════════════════════════════════════════════════════════════ */
window.scrollTo(0, 0);
const intro = gsap.timeline({ onComplete: () => lenis.start() });
intro
  .fromTo(".loader__dot", { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(3)" })
  .to(".loader__dot", { scale: 0, duration: 0.35, ease: "power2.in" }, "+=0.35")
  .to(".loader", { autoAlpha: 0, duration: 0.01 })
  .to(hero.uniforms.uField, { value: 1, duration: 2.2, ease: "power2.out" })
  .to(hero.uniforms.uReveal, { value: 1, duration: 1.8, ease: "power2.inOut" }, "-=1.7")
  .from(".header .line > span, .hero__sub .line > span, .hero__foot", { yPercent: 110, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.04 }, "-=1.2");

/* ═══════════════════════════════════════════════════════════════
   Scroll animations
   ═══════════════════════════════════════════════════════════════ */

// Text reveal, measured on the reference: the text is split into lines, each
// line sits one line-height below its own clipping mask and rises into place.
// The curve fits expo.out over 1s (51px -> 18 -> 6 -> 2.3 -> 0.4 at +0.15,
// +0.32, +0.45, +0.65s), 0.1s between lines, starting when the block's top
// reaches ~70% of the viewport height. It plays once.
if (!reduceMotion) {
  document.querySelectorAll("[data-lines]").forEach((el) => {
    // Near the very bottom of the page 70% can't be reached, so trigger later.
    const late = el.closest(".contact");
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "ln",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 120, // a little more than the line height: the mask has room for descenders
          duration: 1,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: late ? "top 92%" : "top 72%", once: true },
        }),
    });
  });
}

// Results: numbers count up when the block arrives.
document.querySelectorAll(".stat__num").forEach((el) => {
  const st = { trigger: ".stats", start: "top 75%", once: true };
  if (el.dataset.value === undefined) {
    if (!reduceMotion) gsap.from(el.firstElementChild, { yPercent: 110, duration: 1.4, ease: "expo.out", scrollTrigger: st });
    return;
  }
  const end = Number(el.dataset.value);
  const show = (v) => (el.textContent = `${el.dataset.prefix}${Math.round(v)}${el.dataset.suffix}`);
  if (reduceMotion) return show(end);
  const o = { v: 0 };
  show(0);
  gsap.to(o, { v: end, duration: 1.8, ease: "expo.out", onUpdate: () => show(o.v), scrollTrigger: st });
});

// Section transition, as on the reference: the last block of one section stays
// put (CSS sticky) and dims while the first work panel slides up over it.
gsap.to(".study__dim", {
  opacity: 0.8,
  ease: "none",
  scrollTrigger: { trigger: "#work", start: "top bottom", end: "top top", scrub: true },
});

// Work panels: the backdrop moves slower than the page (parallax), the title
// drifts in from the right, and the player rises into place.
gsap.utils.toArray(".case").forEach((c) => {
  gsap.fromTo(c.querySelector(".case__media"), { yPercent: -10 }, {
    yPercent: 10,
    ease: "none",
    scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true },
  });
  if (reduceMotion) return;
  gsap.fromTo(c.querySelector(".case__title"), { xPercent: 8 }, {
    xPercent: -8, // dead centre when the panel fills the screen
    ease: "none",
    scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true },
  });
  gsap.from(c.querySelector(".case__frame"), {
    yPercent: 30,
    opacity: 0,
    duration: 1,
    ease: "expo.out",
    scrollTrigger: { trigger: c, start: "top 55%" },
  });
});

// Services: each giant word rises out of its mask as it arrives (same reveal as the text).
if (!reduceMotion) {
  gsap.utils.toArray(".services__list li").forEach((li) => {
    gsap.from(li.firstElementChild, {
      yPercent: 100,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: li, start: "top 88%", once: true },
    });
  });

  // Footer wordmark: arrives eaten away and fills in, as on the reference.
  const st = { trigger: ".footer__mark", start: "top bottom", end: "bottom bottom", scrub: true };
  gsap.fromTo("#rough-foot feDisplacementMap", { attr: { scale: 70 } }, { attr: { scale: 4 }, ease: "power2.out", scrollTrigger: st });
  gsap.from(".footer__mark", { yPercent: 25, ease: "none", scrollTrigger: st });
}
