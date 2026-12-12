// ─────────────────────────────────────────────────────────────
//  Edit this file to change the site. All text, projects and media
//  paths live here; the markup is generated from it.
//
//  Media folders:  /public/videos  →  "/videos/name.mp4"
//                  /public/images  →  "/images/name.jpg"
//  A video is either a local file   { src, poster }
//  or a YouTube video               { youtube: "VIDEO_ID", start: seconds }
// ─────────────────────────────────────────────────────────────

const FACEMETRICS_SAMPLE = {
  src: "/videos/chin_filler_mavqen_sample.mp4",
  poster: "/images/chin_filler_mavqen_sample.jpg",
};

// PLACEHOLDER: the software used on each edit. Replace with your real tools.
const TOOLS = "Add your tools";

export const site = {
  title: "HYVPR — Video editing & motion design by Aashif",

  // Shown huge in the hero (drawn in WebGL) and in the footer.
  wordmark: "HYVPR",
  // Small line under the hero name.
  heroSub: "Aashif — Video editor & motion designer",
  // Small mark in the top-left corner.
  monogram: "HY",
  // Two short lines next to the mark.
  nameLines: ["Aashif", "Video editor & motion designer"],
  tagline: "Helping experts extend their reach beyond horizons.",
  // The header shows the tagline split over two lines.
  taglineLines: ["Helping experts extend", "their reach beyond horizons."],
  cta: "Start a project",

  // Location and the live clock (any IANA time zone name).
  location: "Amravati, India",
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST (UTC+5:30)",

  // ── Showreel, right after the hero ───────────────────────────
  showreel: {
    label: "Showreel",
    // PLACEHOLDER: this is the FaceMetrics sample until the real reel exists.
    // Put the reel in /public/videos, a still in /public/images, and point here.
    note: "(Sample — FaceMetrics)",
    video: FACEMETRICS_SAMPLE,
    hint: "Play with sound",
  },

  // ── Case study ───────────────────────────────────────────────
  caseStudy: {
    label: "Case study",
    client: "FaceMetrics",
    clientLine: "A professional consultant for cosmetic surgery planning.",
    headline: "From views to consult bookings",
    blocks: [
      {
        label: "The problem",
        text: "His earlier videos leaned on drama. They pulled a lot of views, but the audience came for entertainment, not for the information, and very few booked consults.",
      },
      {
        label: "What I did",
        text: "Moved his channel to a drama-free, value-focused style. Clear explanations, clean cuts and motion graphics that make the planning information easy to follow, aimed at people actually considering a consult.",
      },
    ],
    sample: {
      label: "Sample edit for FaceMetrics",
      video: FACEMETRICS_SAMPLE,
    },
    resultsLabel: "Results",
    // value: a number that counts up. text: shown as is (no number to count).
    results: [
      { prefix: "+", value: 20, suffix: "%", label: "Average viewer retention" },
      { prefix: "~$", value: 800, suffix: "", label: "In consult bookings per video, on average" },
      { text: "↑", label: "A substantial increase in sales" },
    ],
  },

  // ── Work ─────────────────────────────────────────────────────
  // Every item shows: title, client, type of edit, tools.
  // short: the big headline on the panel. title: the full title under it.
  workLabel: "Selected work",
  work: [
    {
      short: "The transformation",
      title: "My Client Had The Best Surgical Transformation",
      client: "FaceMetrics",
      type: "Long-form YouTube edit — clean cuts & motion graphics",
      tools: TOOLS,
      video: { youtube: "nydNNAPtSDI", start: 30 },
    },
    {
      short: "Inside a consult",
      title: "What Really Happens in a FaceMetrics Consult?",
      client: "FaceMetrics",
      type: "Long-form YouTube edit — clean cuts & motion graphics",
      tools: TOOLS,
      video: { youtube: "byAc4Gjc5X4", start: 4 },
    },
    {
      short: "Bone vs soft tissue",
      title: "Why Fixing the Bone Doesn’t Fix the Soft Tissue",
      client: "FaceMetrics",
      type: "Long-form YouTube explainer — motion graphics",
      tools: TOOLS,
      video: { youtube: "XTxfjBhIxjU", start: 8 },
    },
  ],

  // ── Spec work (hidden until you switch this on) ──────────────
  showSpecWork: false,
  specLabel: "Spec work",
  specNote: "Spec edit — not commissioned",
  specIntro: "Edits I made on public creator clips to show how I think. None of these were commissioned.",
  specWork: [
    {
      short: "Saying no without excuses",
      title: "An abstract idea turned into a picture the viewer gets instantly: reasons become reply arrows, a seven-day week, a sourced 2012 study.",
      client: "Therapist",
      type: "Short-form explainer — motion graphics",
      tools: TOOLS,
      video: { src: "/videos/spec-therapist-saying-no.mp4", poster: "/images/spec-therapist-saying-no.jpg" },
    },
    {
      short: "Fairness at work",
      title: "Complex workplace logic made visual, with a sourced Gallup figure.",
      client: "Leadership",
      type: "Short-form explainer — motion graphics",
      tools: TOOLS,
      video: { src: "/videos/spec-leadership-fairness.mp4", poster: "/images/spec-leadership-fairness.jpg" },
    },
    {
      short: "Protect your best hours",
      title: "Advice turned into a system you can see: a calendar, a 90-minute block, a true-scale morning ruler.",
      client: "Business coach",
      type: "Short-form explainer — motion graphics",
      tools: TOOLS,
      video: { src: "/videos/spec-business-coach-best-hours.mp4", poster: "/images/spec-business-coach-best-hours.jpg" },
    },
    {
      short: "H-1B fee update",
      title: "Legal news as a sourced timeline, with figures drawn to scale.",
      client: "Immigration law",
      type: "Short-form news explainer — motion graphics",
      tools: TOOLS,
      video: { src: "/videos/spec-immigration-h1b-fee.mp4", poster: "/images/spec-immigration-h1b-fee.jpg" },
    },
    {
      short: "How couples meet now",
      title: "A study drawn to scale and a before/after diagram, in a different style that adapts to the footage.",
      client: "Dating coach",
      type: "Short-form explainer — motion graphics",
      tools: TOOLS,
      video: { src: "/videos/spec-dating-coach-couples.mp4", poster: "/images/spec-dating-coach-couples.jpg" },
    },
  ],

  // ── About ────────────────────────────────────────────────────
  aboutLabel: "About",
  aboutBody: [
    "I help professionals and consultants take their expertise further. I turn what you know into refined, clean videos that reach the right people and hold their attention.",
    "Every edit is built around your audience: clean cuts that keep the pace, elegant motion graphics that make ideas easy to follow, and visuals that look as considered as your work. From a single explainer to a steady stream of content, you get videos that feel premium, stay on-brand and are ready to publish.",
    "You bring the knowledge. I make sure it lands.",
  ],
  // PLACEHOLDER: your photo for the motion-smear block, e.g. "/images/aashif.jpg".
  // While this is null a drawn stand-in portrait is used.
  photo: null,
  // Statement over the smeared photo.
  meStatement:
    "Clean cuts, elegant motion and beautiful visuals, so your expertise reaches beyond your current audience.",

  // ── Services ─────────────────────────────────────────────────
  servicesIntro: "What I do",
  services: ["Video editing", "Thumbnails", "Motion graphics", "Animations", "Explainers", "SaaS videos"],

  // ── Contact ──────────────────────────────────────────────────
  contactAsk: ["Have expertise worth sharing?", "Let's make it land."],
  email: "hyvprr@gmail.com",
  // [label, handle shown, link]
  socials: [
    ["Instagram", "@hyvprr", "https://instagram.com/hyvprr"],
    ["YouTube", "@hyvpr", "https://youtube.com/@hyvpr"],
    ["LinkedIn", "hyvpr-aashif", "https://www.linkedin.com/in/hyvpr-aashif-4bbb03452"],
  ],
  // Discord has no profile link: the handle is shown with a copy button.
  discord: "@hyvprr",
  footer: "© HYVPR — Aashif, Amravati",
};
