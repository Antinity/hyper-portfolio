// ─────────────────────────────────────────────────────────────
//  Edit this file to change the site. All text, work, articles and
//  media paths live here; the markup is generated from it.
//
//  Media folders:  /public/videos  →  "/videos/name.mp4"
//                  /public/images  →  "/images/name.jpg"
// ─────────────────────────────────────────────────────────────


export const site = {
  title: "HYVPR — Video editing & motion design by Aashif",

  // Shown huge in the hero (drawn in WebGL) and in the footer.
  wordmark: "HYVPR",
  monogram: "HY",
  tagline: "Helping experts extend their reach beyond horizons.",
  cta: "Start a project",

  // Header links. "/#id" scrolls to a section of the home page; Insights is its own page.
  nav: [
    ["Work", "/#work"],
    ["Insights", "/insights/"],
    ["About", "/#about"],
    ["Services", "/#services"],
    ["Contact", "/#contact"],
  ],

  // ── Showreel ────────────────────────────────────────────────
  // Off for now. To bring it back, replace null with:
  //   { title: "Showreel", video: { src: "/videos/reel.mp4", poster: "/images/reel.jpg" } }
  // It then appears between the hero and the work.
  showreel: null,

  // ── Work: one full-screen section per client ─────────────────
  // name:  shown huge.   line: one line on what you did.
  // cover: the full-screen background, a video that plays muted.
  // tabs:  1–5 videos, shown as small thumbnails; hover previews, click watches.
  //   { title, youtube: "https://www.youtube.com/watch?v=ID&t=30s" }  (opens in a player)
  //   { title, video: "/videos/file.mp4", thumb: "/images/file.jpg" } (full screen with sound)
  clients: [
    {
      name: "FaceMetrics",
      line: "Value-focused explainers for a cosmetic surgery planning consultant.",
      type: "Long-form YouTube",
      cover: { video: "/videos/chin_filler_mavqen_sample.mp4", poster: "/images/chin_filler_mavqen_sample.jpg" },
      tabs: [
        { title: "The transformation", youtube: "https://www.youtube.com/watch?v=nydNNAPtSDI&t=30s" },
        { title: "Inside a consult", youtube: "https://www.youtube.com/watch?v=byAc4Gjc5X4&t=4s" },
        { title: "Bone vs soft tissue", youtube: "https://www.youtube.com/watch?v=XTxfjBhIxjU&t=8s" },
        { title: "Sample edit", video: "/videos/chin_filler_mavqen_sample.mp4", thumb: "/images/chin_filler_mavqen_sample.jpg" },
      ],
    },
    {
      name: "Sample edits",
      line: "Concept edits showing how I turn expert talks into clear, visual explainers.",
      type: "Short-form explainers",
      cover: { video: "/videos/spec-business-coach-best-hours.mp4", poster: "/images/spec-business-coach-best-hours.jpg" },
      tabs: [
        { title: "Therapist — Saying no without excuses", video: "/videos/spec-therapist-saying-no.mp4", thumb: "/images/spec-therapist-saying-no.jpg" },
        { title: "Leadership — Fairness at work", video: "/videos/spec-leadership-fairness.mp4", thumb: "/images/spec-leadership-fairness.jpg" },
        { title: "Business coach — Protect your best hours", video: "/videos/spec-business-coach-best-hours.mp4", thumb: "/images/spec-business-coach-best-hours.jpg" },
        { title: "Immigration law — H-1B fee update", video: "/videos/spec-immigration-h1b-fee.mp4", thumb: "/images/spec-immigration-h1b-fee.jpg" },
        { title: "Dating coach — How couples meet now", video: "/videos/spec-dating-coach-couples.mp4", thumb: "/images/spec-dating-coach-couples.jpg" },
      ],
    },
  ],

  // ── Insights (articles): their own page at /insights/ ────────
  // Each article gets its own page at /insights/<slug>.
  // Only articles with published: true are shown.
  // body blocks: "a paragraph", { h: "A heading" }, { list: ["…", "…"] },
  //              { youtube: "https://…", title: "Caption" }
  // cover: an image path, or null for a plain typographic cover.
  // Read time is worked out from the text.
  articles: [
    {
      slug: "views-to-consult-bookings",
      published: true,
      date: "2026-12-13",
      tag: "Case study",
      title: "From views to consult bookings: how a cosmetic surgery consultant swapped drama for value",
      summary: "Drama-led videos pulled views but almost no consults. A calmer, value-first edit changed that.",
      cover: "https://i.ytimg.com/vi/nydNNAPtSDI/maxresdefault.jpg",
      body: [
        "FaceMetrics is a consultant who helps people plan cosmetic surgery: which procedures make sense, what they can and can't change, and what to ask a surgeon. The YouTube channel is where most future clients first meet that work, so it has one job: turn viewers into people who book a consult.",
        { h: "The problem" },
        "The earlier videos leaned on drama. Big reactions, cliffhanger edits, stories cut for shock. They pulled a lot of views, and on paper the channel looked healthy. But the audience had come to be entertained, not to plan a procedure. They watched, they commented, and they left. Almost none of them booked a consult.",
        "Views were never the goal. A video with plenty of views and no bookings costs more to make than it earns.",
        { h: "What changed" },
        "We moved the channel to a drama-free, value-focused style, built for the viewer who is actually considering a consult. That person isn't looking for a spectacle. They're trying to understand their options and decide whether this consultant can help them.",
        {
          list: [
            "Clear explanations. Each video is built around one question a future client really has, and answers it in order, without detours.",
            "Clean cuts. Pauses, repeats and filler come out, so the pace stays brisk without feeling rushed. Nothing is cut for shock.",
            "Motion graphics that explain. When the topic is anatomy, bone structure or the order of procedures, a simple diagram on screen does more than a minute of talking.",
          ],
        },
        "The tone got calmer and the information got denser. The edit stopped trying to hold attention with tricks and started earning it with clarity.",
        { h: "The videos" },
        { youtube: "https://www.youtube.com/watch?v=nydNNAPtSDI&t=30s", title: "My Client Had The Best Surgical Transformation" },
        { youtube: "https://www.youtube.com/watch?v=byAc4Gjc5X4&t=4s", title: "What Really Happens in a FaceMetrics Consult?" },
        { youtube: "https://www.youtube.com/watch?v=XTxfjBhIxjU&t=8s", title: "Why Fixing the Bone Doesn't Fix the Soft Tissue" },
        { h: "The results" },
        "Average viewer retention went up by 20%. People stayed longer because every part of the video gave them a reason to: the next point answered the next question they had.",
        "More importantly, the right people kept watching. On average, each video now brings in about $800 in consult bookings, where the drama-led videos brought in almost none.",
        { h: "What I took from it" },
        "Views are easy to buy with drama. Trust isn't. For an expert, the edit should make the expertise easy to see, not compete with it. Calm, clear, well-paced videos speak to the people who are ready to act, and for a business built on consults, those are the viewers that count.",
      ],
    },
    {
      // DRAFT: set published: true once the text is written.
      slug: "clean-edits-sell-expertise",
      published: false,
      date: "2026-12-20",
      tag: "Editing",
      title: "Why clean edits sell expertise better than flashy ones",
      summary: "Effects grab a glance. Clarity earns trust. Why experts win with restraint.",
      cover: null,
      body: ["Draft — write this article here."],
    },
    {
      // DRAFT: set published: true once the text is written.
      slug: "easy-to-follow-explainers",
      published: false,
      date: "2026-12-27",
      tag: "Explainers",
      title: "What makes an explainer easy to follow",
      summary: "One question per video, one idea per shot, and graphics that do the explaining.",
      cover: null,
      body: ["Draft — write this article here."],
    },
  ],

  // ── About ────────────────────────────────────────────────────
  aboutBody: [
    "I help professionals and consultants take their expertise further. I turn what you know into refined, clean videos that reach the right people and hold their attention.",
    "Every edit is built around your audience: clean cuts that keep the pace, elegant motion graphics that make ideas easy to follow, and visuals that look as considered as your work. From a single explainer to a steady stream of content, you get videos that feel premium, stay on-brand and are ready to publish.",
    "You bring the knowledge. I make sure it lands.",
  ],
  // Software logos shown in About (the only place tools are listed).
  tools: ["premiere", "aftereffects", "davinci", "photoshop", "illustrator", "audition"],

  // Photos for the motion-smear block. They alternate.
  // mask:  a black-and-white cut-out of you (white = you); hovering you lights you up
  //        and shows the labels below.
  // focus: where your face is in the photo, as [x, y] from 0 to 1 (left/top = 0).
  photos: [
    { src: "/images/aashif-1.jpg", mask: "/images/aashif-1-mask.png", focus: [0.37, 0.55] },
    { src: "/images/aashif-2.jpg", mask: "/images/aashif-2-mask.png", focus: [0.22, 0.48] },
  ],
  // Labels that follow the cursor over you in the photo (three small groups).
  photoLabels: [
    ["Aashif", "Video editor & motion designer"],
    ["Editing, motion graphics", "& explainers"],
    ["hyvprr@gmail.com"],
  ],
  // Statement over the smeared photo.
  meStatement:
    "Clean cuts, elegant motion and beautiful visuals, so your expertise reaches beyond your current audience.",

  // ── Services ─────────────────────────────────────────────────
  services: ["Video editing", "Thumbnails", "Motion graphics", "Animations", "Explainers", "SaaS videos"],

  // ── Contact ──────────────────────────────────────────────────
  contactAsk: "Have expertise worth sharing? Let's make it land.",
  email: "hyvprr@gmail.com",
  instagram: "https://instagram.com/hyvprr",
  youtube: "https://youtube.com/@hyvpr",
  linkedin: "https://www.linkedin.com/in/hyvpr-aashif-4bbb03452",
  // Discord has no profile link: the handle is shown with a copy button.
  discord: "@hyvprr",
  footer: "© HYVPR — Aashif",
};
