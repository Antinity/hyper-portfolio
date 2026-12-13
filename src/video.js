/*
  Video behaviour for the whole site.

  Local MP4s    <div class="vid" data-src="/videos/x.mp4"> with a <video muted loop>
                inside. They play only while on screen and not inside an [inert]
                (hidden) tab, and a click opens the full-screen player with sound.
  YouTube       <div class="yt"> with a thumbnail button. The iframe is created on
                click, so nothing from YouTube loads until someone asks for it.
                resetEmbeds() takes live iframes out again (used when a tab is hidden).
*/

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// "https://www.youtube.com/watch?v=ID&t=30s" (or youtu.be/ID?t=30) -> { id, start }
export function parseYouTube(url) {
  const u = new URL(url);
  const id = u.hostname.includes("youtu.be") ? u.pathname.slice(1) : u.searchParams.get("v");
  const t = u.searchParams.get("t") || u.searchParams.get("start") || "0";
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/) || [];
  const start = (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0);
  return { id, start };
}

export const ytThumb = (id, size = "hqdefault") => `https://i.ytimg.com/vi/${id}/${size}.jpg`;

/* ── Markup ─────────────────────────────────────────────────── */

// video: { youtube: "https://…" } or { src: "/videos/x.mp4", poster? }
export function videoHTML(video, { label = "Play video" } = {}) {
  if (video.youtube) {
    const { id, start } = parseYouTube(video.youtube);
    return `
    <div class="yt" data-id="${esc(id)}" data-start="${start}">
      <button class="yt__btn" type="button" aria-label="${esc(label)}">
        <img src="${ytThumb(id, "maxresdefault")}" data-fallback="${ytThumb(id)}" alt="" loading="lazy" decoding="async" />
        <span class="play" aria-hidden="true"></span>
      </button>
    </div>`;
  }
  return `
    <div class="vid" data-src="${esc(video.src)}">
      <video src="${esc(video.src)}" ${video.poster ? `poster="${esc(video.poster)}"` : ""} muted loop playsinline preload="none"></video>
      <button class="vid__open" type="button" aria-label="${esc(label)}, full screen with sound">
        <span class="vid__hint label" aria-hidden="true">Play with sound</span>
      </button>
    </div>`;
}

/* ── Behaviour ──────────────────────────────────────────────── */

export function initVideos({ onOpen, onClose } = {}) {
  // Full-screen player, shared by every local video.
  const player = document.createElement("div");
  player.className = "player";
  player.hidden = true;
  player.setAttribute("role", "dialog");
  player.setAttribute("aria-modal", "true");
  player.setAttribute("aria-label", "Video player");
  player.innerHTML = `
    <video class="player__video" controls playsinline></video>
    <div class="player__yt" hidden></div>
    <button class="player__close btn-pill" type="button">Close</button>`;
  document.body.appendChild(player);
  const big = player.querySelector("video");
  const ytBox = player.querySelector(".player__yt");
  let returnFocus = null;
  let source = null; // the inline video the player was opened from

  // Local videos: play only while on screen and in a visible tab.
  const visible = new Set();
  const canPlay = (v) => visible.has(v) && player.hidden && !v.closest("[inert]");
  const sync = () => {
    document.querySelectorAll(".vid video").forEach((v) => {
      if (canPlay(v)) v.play().catch(() => {});
      else if (!v.paused) v.pause();
    });
  };

  function show() {
    returnFocus = document.activeElement;
    player.hidden = false;
    requestAnimationFrame(() => player.classList.add("is-open"));
    sync();
    player.querySelector(".player__close").focus();
    onOpen?.();
  }

  // A local file, full screen with sound (from: seconds to start at).
  function openFile(src, from = 0) {
    big.hidden = false;
    ytBox.hidden = true;
    big.src = src;
    big.currentTime = from;
    big.muted = false;
    show();
    big.play().catch(() => {}); // if sound is blocked the controls are right there
  }

  // A YouTube video in the same player.
  function openYouTube(url) {
    const { id, start } = parseYouTube(url);
    big.hidden = true;
    ytBox.hidden = false;
    ytBox.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&start=${start}" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    show();
  }

  // An inline loop: carry on from where it was, with sound.
  function open(vid) {
    source = vid.querySelector("video");
    openFile(vid.dataset.src, source.currentTime || 0);
  }

  function close() {
    if (player.hidden) return;
    player.classList.remove("is-open");
    big.pause();
    big.removeAttribute("src");
    big.load();
    ytBox.innerHTML = "";
    player.hidden = true;
    sync();
    returnFocus?.focus?.();
    onClose?.();
  }

  player.addEventListener("click", (e) => { if (e.target === player || e.target.closest(".player__close")) close(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    }
    sync();
  }, { threshold: 0.25 });

  // Wire up every video inside root (call again for markup added later).
  function bind(root = document) {
    root.querySelectorAll(".vid:not([data-bound])").forEach((vid) => {
      vid.dataset.bound = "";
      io.observe(vid.querySelector("video"));
      vid.querySelector(".vid__open").addEventListener("click", () => open(vid));
    });

    root.querySelectorAll(".yt:not([data-bound])").forEach((yt) => {
      yt.dataset.bound = "";
      const btn = yt.querySelector(".yt__btn");
      const img = btn.querySelector("img");
      // Some videos have no max-resolution thumbnail: YouTube then serves a tiny grey image.
      const useFallback = () => { if (img.dataset.fallback) { img.src = img.dataset.fallback; delete img.dataset.fallback; } };
      img.addEventListener("error", useFallback);
      img.addEventListener("load", () => { if (img.naturalWidth <= 120) useFallback(); });
      btn.addEventListener("click", () => {
        const frame = document.createElement("iframe");
        frame.className = "yt__live";
        frame.src = `https://www.youtube-nocookie.com/embed/${yt.dataset.id}?autoplay=1&rel=0&start=${yt.dataset.start}`;
        frame.title = btn.getAttribute("aria-label");
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        yt.appendChild(frame);
        yt.classList.add("is-live");
        btn.hidden = true;
        frame.focus();
      });
    });
  }
  bind();

  // Stop any playing YouTube embed inside root by putting the thumbnail back.
  function resetEmbeds(root) {
    root.querySelectorAll(".yt.is-live").forEach((yt) => {
      yt.querySelector(".yt__live")?.remove();
      yt.classList.remove("is-live");
      yt.querySelector(".yt__btn").hidden = false;
    });
  }

  return { open, openFile, openYouTube, close, sync, bind, resetEmbeds, get isOpen() { return !player.hidden; } };
}
