/*
  Video behaviour for the whole site.

  Local MP4s    <div class="vid" data-src="/videos/x.mp4"> with a <video muted loop>
                inside. They play only while on screen, and a click opens the
                full-screen player with sound.
  YouTube       <button class="yt" data-id="…" data-start="30"> showing only the
                thumbnail. The iframe is created on click, so nothing from
                YouTube loads until someone asks for it.
*/

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ── Markup ─────────────────────────────────────────────────── */

export function videoHTML(video, { label = "Play video", sound = false } = {}) {
  if (video.youtube) {
    const id = esc(video.youtube);
    return `
    <button class="yt" type="button" data-id="${id}" data-start="${Number(video.start) || 0}" aria-label="${esc(label)}">
      <img src="https://i.ytimg.com/vi/${id}/maxresdefault.jpg" data-fallback="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async" />
      <span class="play" aria-hidden="true"></span>
    </button>`;
  }
  return `
    <div class="vid" data-src="${esc(video.src)}">
      <video src="${esc(video.src)}" ${video.poster ? `poster="${esc(video.poster)}"` : ""} muted loop playsinline preload="none"></video>
      <button class="vid__open" type="button" aria-label="${esc(label)}, full screen with sound"></button>
      ${sound ? `<button class="vid__sound label" type="button" aria-pressed="false">Sound off</button>` : ""}
    </div>`;
}

/* ── Behaviour ──────────────────────────────────────────────── */

export function initVideos({ onOpen, onClose } = {}) {
  // Full-screen player, shared by every local video.
  const player = document.createElement("div");
  player.className = "player";
  player.hidden = true;
  player.innerHTML = `
    <video class="player__video" controls playsinline></video>
    <button class="player__close label" type="button">Close</button>`;
  document.body.appendChild(player);
  const big = player.querySelector("video");
  let returnFocus = null;
  let source = null; // the inline video the player was opened from

  function open(vid) {
    source = vid.querySelector("video");
    returnFocus = document.activeElement;
    // Carry on from where the inline loop was, with sound.
    big.src = vid.dataset.src;
    big.currentTime = source.currentTime || 0;
    big.muted = false;
    player.hidden = false;
    requestAnimationFrame(() => player.classList.add("is-open"));
    source.pause();
    big.play().catch(() => {}); // if sound is blocked the controls are right there
    player.querySelector(".player__close").focus();
    onOpen?.();
  }

  function close() {
    if (player.hidden) return;
    player.classList.remove("is-open");
    big.pause();
    big.removeAttribute("src");
    big.load();
    player.hidden = true;
    if (source && visible.has(source)) source.play().catch(() => {});
    returnFocus?.focus?.();
    onClose?.();
  }

  player.addEventListener("click", (e) => { if (e.target !== big) close(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  // Local videos: play only while on screen.
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        visible.add(v);
        if (player.hidden) v.play().catch(() => {});
      } else {
        visible.delete(v);
        v.pause();
      }
    }
  }, { threshold: 0.25 });

  document.querySelectorAll(".vid").forEach((vid) => {
    const v = vid.querySelector("video");
    io.observe(v);
    vid.querySelector(".vid__open").addEventListener("click", () => open(vid));
    const sound = vid.querySelector(".vid__sound");
    sound?.addEventListener("click", () => {
      v.muted = !v.muted;
      sound.textContent = v.muted ? "Sound off" : "Sound on";
      sound.setAttribute("aria-pressed", String(!v.muted));
      if (!v.muted) v.play().catch(() => {});
    });
  });

  // YouTube: thumbnail first, iframe on click.
  document.querySelectorAll(".yt").forEach((btn) => {
    const img = btn.querySelector("img");
    // Some videos have no max-resolution thumbnail: YouTube then serves a tiny grey image.
    const useFallback = () => { if (img.dataset.fallback) { img.src = img.dataset.fallback; delete img.dataset.fallback; } };
    img.addEventListener("error", useFallback);
    img.addEventListener("load", () => { if (img.naturalWidth <= 120) useFallback(); });
    btn.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.className = "yt yt--live";
      frame.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.id}?autoplay=1&rel=0&start=${btn.dataset.start}`;
      frame.title = btn.getAttribute("aria-label");
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      btn.replaceWith(frame);
    });
  });

  return { open, close };
}
