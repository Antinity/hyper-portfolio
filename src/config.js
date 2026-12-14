// ─────────────────────────────────────────────────────────────
//  Edit this file to change the site. All text, work, articles and
//  media paths live here; the markup is generated from it.
//
//  Media folders:  /public/videos  →  "/videos/name.mp4"
//                  /public/images  →  "/images/name.jpg"
// ─────────────────────────────────────────────────────────────

// Software used on the edits (shown only in About).
const TOOLS = ["Premiere Pro", "After Effects", "DaVinci Resolve", "Photoshop", "Illustrator", "Audition"];

// One edit: its video and poster live in /public/videos/<category>/, with a
// small thumbnail (<file>-thumb.jpg) for the tab and a tiny still
// (<file>-blur.jpg) used as the blurred background on phones.
const edit = (category, file, title) => {
  const base = `/videos/${category}/${file}`;
  return { title, video: `${base}.mp4`, poster: `${base}.jpg`, thumb: `${base}-thumb.jpg`, blur: `${base}-blur.jpg` };
};

export const site = {
  title: "HYVPR — Video editing & motion design by Aashif",

  // Shown huge in the hero (drawn in WebGL) and in the footer.
  wordmark: "HYVPR",
  monogram: "HY",
  tagline: "Your expertise, made clear on screen.",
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

  // ── Work: one full-screen section per category ──────────────
  // title: shown huge.   line: one line on what the edits show.
  // tools: kept here for reference; tools are only shown in About.
  // edits: one tab each, in this order. The selected edit plays, blurred, behind
  //        the section; clicking a tab opens it in the player with sound.
  //   { title: "Topic — What it covers", video: "/videos/<category>/<file>.mp4", poster: "…jpg" }
  categories: [
    {
      title: "Money & finance",
      line: "Deal numbers, pensions and tax rules, made visual and easy to check.",
      tools: TOOLS,
      edits: [
        edit("money-finance", "01-finance-coach", "Finance coach — Checking a rental deal"),
        edit("money-finance", "02-finance-money-desk", "Money desk — Max the 401(k) match"),
        edit("money-finance", "03-pensions", "Pensions — What retirement really costs"),
        edit("money-finance", "04-bookkeeping-business", "Bookkeeping — Bookkeeper or CPA?"),
        edit("money-finance", "05-cfp", "Financial planner — The rules at 71"),
      ],
    },
    {
      title: "Mind & relationships",
      line: "Therapists and coaches, with abstract ideas turned into pictures people get at once.",
      tools: TOOLS,
      edits: [
        edit("mind-relationships", "01-therapist", "Therapist — Saying no without excuses"),
        edit("mind-relationships", "02-dating-playbook", "Dating coach — The approach"),
        edit("mind-relationships", "03-couples-coaching", "Couples coach — How couples meet now"),
        edit("mind-relationships", "04-couples", "Couples therapist — The demand–withdraw loop"),
        edit("mind-relationships", "05-mind-coach", "Mind coach — What anxiety really is"),
      ],
    },
    {
      title: "Business & careers",
      line: "Coaches and consultants, with advice turned into systems you can see.",
      tools: TOOLS,
      edits: [
        edit("business-careers", "01-career", "Career coach — What leadership values"),
        edit("business-careers", "02-leadership", "Leadership — Credibility, earned"),
        edit("business-careers", "03-consulting", "Business coach — Protect your best hours"),
      ],
    },
    {
      title: "Real estate & law",
      line: "Legal news and property know-how as sourced, step-by-step explainers.",
      tools: TOOLS,
      edits: [
        edit("real-estate-law", "01-immigration-law", "Immigration law — H-1B fee update"),
        edit("real-estate-law", "02-real-estate-broker", "Real estate — Storm-season tax holiday"),
        edit("real-estate-law", "03-florida-homes", "Homeowners — Reading your water meter"),
      ],
    },
    {
      title: "Health, fitness & clinical",
      line: "Clinicians and coaches, with the science drawn clearly enough to act on.",
      tools: TOOLS,
      edits: [
        edit("health-fitness-clinical", "01-fitness", "Fitness coach — Healthy food on a budget"),
        edit("health-fitness-clinical", "02-nutrition", "Nutrition — Reading the carbs"),
        edit("health-fitness-clinical", "03-clinical-brief", "Clinical brief — Type 2 diabetes"),
        edit("health-fitness-clinical", "04-fitness-science-lab", "Fitness science — Protein and appetite"),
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
      slug: "clean-edits-sell-expertise",
      published: true,
      date: "2026-12-14",
      tag: "Editing",
      title: "Why clean edits sell expertise better than flashy ones",
      summary: "Effects grab a glance. Clarity earns trust. Why restraint works for experts.",
      cover: null,
      body: [
        "If you sell expertise, your videos have one job: to make the people watching believe you know what you're talking about, and that you can help them. Flashy editing works against that job more often than it helps.",
        { h: "Attention isn't the same as trust" },
        "Fast zooms, sound effects, shaking text and a cut every second are built to stop the scroll. They do. But the viewer who stops for a spectacle is rarely the one who books a call. Someone weighing a financial decision, a treatment or a legal problem is looking for signs that you are calm, careful and clear. An edit that shouts sends the opposite signal.",
        "Clean editing doesn't mean slow or plain. It means every choice serves the point you're making.",
        { h: "What clean looks like" },
        {
          list: [
            "Tight pacing. Pauses, false starts and repeats come out, so the talk moves at the speed of thought, not the speed of recording.",
            "One idea on screen at a time. A number appears when you say it and leaves when you move on, instead of three graphics fighting for the eye.",
            "Graphics that explain, not decorate. A simple chart, a timeline or a before-and-after does more for a viewer than any transition.",
            "A consistent look. The same type, colours and layout from video to video, so your channel feels like one considered body of work.",
          ],
        },
        { h: "Why it works for experts" },
        "Your knowledge is the product. When the edit gets out of the way, the viewer spends their attention on what you know rather than on what the editor can do. They finish the video with your point in their head, not a sound effect.",
        "Clean edits also age better. Trends in effects change every few months; a clear explanation stays useful for years, and keeps bringing in the right people long after it was posted.",
        "And restraint reads as confidence. People trust the expert who doesn't need to oversell. A calm, well-paced video says you have something worth hearing, and that you don't need tricks to hold the room.",
        { h: "Where a little flair helps" },
        "None of this means no motion at all. Movement is useful when it guides the eye: a line drawing itself along a timeline, a figure counting up as you explain it, a label arriving exactly when it's needed. The test is simple. If you removed it, would the viewer understand less? If not, it's decoration, and it can go.",
        { h: "The takeaway" },
        "Flashy edits compete with you for attention. Clean edits hand it to you. For anyone whose business runs on trust, that's the version worth paying for.",
      ],
    },
    {
      slug: "easy-to-follow-explainers",
      published: true,
      date: "2026-12-14",
      tag: "Explainers",
      title: "What makes an explainer easy to follow",
      summary: "One question, one idea at a time, and graphics that do the explaining.",
      cover: null,
      body: [
        "Most explainers don't fail because the expert is wrong. They fail because the viewer gets lost somewhere in the middle and never finds their way back. Explainers that are easy to follow share a few habits, and almost all of them happen in the edit.",
        { h: "Start with the question" },
        "A good explainer answers one question the viewer actually has, and says so early. \"Can I still pay into my pension after I retire?\" is easier to follow than \"Everything you need to know about pensions.\" The question sets up what's coming, and the viewer knows when they've got the answer. It also gives the edit a simple test: anything that doesn't help answer the question is a candidate for the cut.",
        { h: "One idea at a time" },
        "Viewers can hold one new idea in their head comfortably, two with effort, three rarely. So the edit should bring ideas in order and let each one land before the next arrives. Cutting tangents, even interesting ones, is often the biggest favour an editor can do.",
        { h: "Show what you say" },
        "When the expert says a number, show the number. When they compare two options, put them side by side. When something changes over time, draw the timeline. The words and the picture should say the same thing at the same moment; if they don't, the viewer has to choose which to follow, and usually follows neither.",
        "This is where motion graphics earn their place. A diagram that builds as it's explained works far better than a finished chart thrown on screen all at once.",
        { h: "Give the viewer signposts" },
        {
          list: [
            "Short on-screen labels for each part, so people know where they are.",
            "A clear pause or a visual reset between sections.",
            "The key point repeated once, in a different form, before moving on.",
          ],
        },
        { h: "Keep the pace even, on purpose" },
        "Rushing loses people; dragging loses them too. Trimming filler keeps the energy up, but the important moments need room to breathe: a beat after a key number, a second longer on a diagram. Good pacing is uneven by design.",
        { h: "End where you started" },
        "Close by answering the opening question in a sentence or two. The viewer leaves with a complete thought, and a reason to trust you with the next one.",
        "It also helps to remember who's watching. Experts tend to skip the steps that feel obvious to them, and those are exactly the steps a newcomer needs. A good edit puts them back, briefly, without slowing the people who already know.",
        "None of this needs a big budget. It needs an editor who treats clarity as the goal, and who is willing to cut anything that gets in its way.",
      ],
    },
  ],

  // ── About ────────────────────────────────────────────────────
  aboutBody: [
    "I help professionals and consultants take their expertise further. I turn what you know into refined, clean videos that reach the right people and hold their attention.",
    "Every edit is built around your audience: clean cuts that keep the pace, elegant motion graphics that make ideas easy to follow, and visuals that look as considered as your work. From a single explainer to a steady stream of content, you get videos that feel premium, stay on-brand and are ready to publish.",
    "You bring the knowledge. I make sure it lands.",
  ],
  // Tools shown in About (the only place they are listed).
  tools: TOOLS,

  // Photos for the motion-smear block. They alternate.
  // mask:  a black-and-white cut-out of you (white = you); hovering you lights you up
  //        and shows the label below.
  // focus: where your face is in the photo, as [x, y] from 0 to 1 (left/top = 0).
  photos: [
    { src: "/images/aashif-1.jpg", mask: "/images/aashif-1-mask.png", focus: [0.37, 0.55] },
    { src: "/images/aashif-2.jpg", mask: "/images/aashif-2-mask.png", focus: [0.22, 0.48] },
  ],
  // The label that follows the cursor over you in the photo.
  photoLabel: ["Aashif", "Video editor & motion designer"],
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
