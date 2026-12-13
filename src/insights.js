/*
  Insights: its own page. /insights/ lists the articles (row hover swaps the
  cover, as on melon.studio's Insights); /insights/<slug> is one article.
*/
import { site } from "./config.js";
import { createShell, heading, fitText, revealSections, footerHTML, fmtDate } from "./shared.js";
import { initVideos, videoHTML, esc } from "./video.js";
import { icon } from "./icons.js";

const articles = site.articles.filter((a) => a.published);
const readTime = (a) => {
  const words = a.body.map((b) => (typeof b === "string" ? b : b.list ? b.list.join(" ") : b.h || "")).join(" ").split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
};
const slug = location.pathname.replace(/^\/insights\/?/, "").replace(/\/$/, "");
const article = slug && articles.find((a) => a.slug === slug);

const coverHTML = (a, i) => `
  <span class="ins__layer${i === 0 ? " is-on" : ""}" data-slug="${esc(a.slug)}">
    ${a.cover
      ? `<img src="${esc(a.cover)}" alt="" loading="lazy" decoding="async" />`
      : `<span class="ins__type"><span>${esc(a.title)}</span></span>`}
  </span>`;
const rowHTML = (a) => `
  <li>
    <a class="ins__row" href="/insights/${esc(a.slug)}" data-slug="${esc(a.slug)}">
      <span class="ins__fill" aria-hidden="true"></span>
      <time class="ins__date label" datetime="${esc(a.date)}">${fmtDate(a.date)}</time>
      <span class="ins__main">
        <h2 class="ins__title">${esc(a.title)}</h2>
        <span class="ins__sum">${esc(a.summary)}</span>
      </span>
      <span class="ins__meta label"><span>${esc(a.tag)}</span><span>${readTime(a)} ${icon("arrow")}</span></span>
    </a>
  </li>`;

const blockHTML = (b) => {
  if (typeof b === "string") return `<p>${esc(b)}</p>`;
  if (b.h) return `<h2>${esc(b.h)}</h2>`;
  if (b.list) return `<ul>${b.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
  if (b.youtube) return `<figure>${videoHTML({ youtube: b.youtube }, { label: `Play: ${b.title || "video"}` })}${b.title ? `<figcaption class="label">${esc(b.title)}</figcaption>` : ""}</figure>`;
  return "";
};

const app = document.getElementById("app");
if (article) {
  document.title = `${article.title} — ${site.wordmark}`;
  app.innerHTML = `
    <article class="post" id="top">
      <a class="post__back label u" href="/insights/">← All insights</a>
      <p class="post__meta label"><time datetime="${esc(article.date)}">${fmtDate(article.date)}</time><span>${esc(article.tag)}</span><span>${readTime(article)}</span></p>
      <h1 class="post__title">${esc(article.title)}</h1>
      <div class="post__body">${article.body.map(blockHTML).join("")}</div>
    </article>
    <footer class="page-foot">${footerHTML()}</footer>`;
} else {
  document.title = `Insights — ${site.wordmark}`;
  app.innerHTML = `
    <section class="ins ins--page" id="top" data-reveal>
      ${heading("Insights", "h1")}
      <p class="ins__intro" data-r>Notes on editing, explainers and getting expert videos to land.</p>
      ${articles.length ? `
      <div class="ins__grid">
        <div class="ins__cover" data-rm aria-hidden="true"><div class="ins__frame">${articles.map(coverHTML).join("")}</div></div>
        <ol class="ins__list" data-r>${articles.map(rowHTML).join("")}</ol>
      </div>` : `<p class="ins__intro" data-r>Nothing published yet.</p>`}
    </section>
    <footer class="page-foot">${footerHTML()}</footer>`;
}

const { lock, unlock } = createShell();
initVideos({ onOpen: lock, onClose: unlock });

// Row hover swaps the cover.
const layers = [...document.querySelectorAll(".ins__layer")];
const showCover = (s) => {
  const next = layers.find((l) => l.dataset.slug === s);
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

await document.fonts.ready;
fitText();
revealSections();
