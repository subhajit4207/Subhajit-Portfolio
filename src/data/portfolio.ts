/* ============================================================================
 * SITE CONTENT — this is the only file you need to edit.
 *
 * Every section reads from here. Anything left empty (`""`, `[]` or `null`)
 * is hidden gracefully instead of rendering a broken or placeholder section,
 * so you can fill this in a piece at a time and the site stays presentable.
 *
 * Search for "FILL IN" to find everything that still needs your input.
 * ==========================================================================*/

export type Project = {
  /** Stable id — used for React keys and the lightbox. */
  id: string;
  title: string;
  /** Free-text grouping. Filter buttons are generated from these. */
  category: string;
  /** One or two sentences. Shown in the lightbox, truncated in the grid. */
  description: string;
  /**
   * Poster frame. Put files in /public and reference them from the root,
   * e.g. "/work/brand-film.jpg". Export at ~1600px on the long edge.
   */
  poster: string;
  /**
   * Optional silent preview clip for hover-to-play. Keep these SHORT and
   * SMALL — 4-8 seconds, muted, no audio track, under ~2MB. This is a
   * teaser, not the finished piece.
   */
  preview?: string;
  /** Play the preview clip on its own, muted and looping, whenever the card
   *  is on screen — instead of only on hover. Needs `preview`. */
  autoplay?: boolean;
  /** Optional full video shown in the lightbox. Local file or YouTube id. */
  video?: string;
  youtubeId?: string;
  /** Shape of the piece. Drives how much grid width it takes. */
  aspect: "landscape" | "portrait";
  /** Runtime as it should read on screen, e.g. "1:24". Optional. */
  duration?: string;
  /** Year of delivery, e.g. "2024". Optional. */
  year?: string;
  /** Software actually used on this piece. Optional. */
  software?: string[];
  /** Optional outbound link to the piece in the wild. */
  href?: string;
};

export type Service = {
  title: string;
  description: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
};

export type SocialLink = {
  label: string;
  href: string;
};

/* --------------------------------------------------------------------------
 * IDENTITY
 * ------------------------------------------------------------------------*/
export const identity = {
  name: "Subhajit Mondal",
  role: "Video editor & motion designer",
  /** Used for the wordmark in the masthead and footer. */
  initials: "SM",
  /** The one-line positioning statement, shown under the big words. */
  lead: "Launch videos, ads, reels and motion graphics for apps and brands.",
  /** What Google and chat apps show under the title. Keep it under about 155
      characters, or the end gets cut off. */
  summary:
    "Launch videos, ads, reels and motion graphics for apps and brands, edited by Subhajit Mondal. Watch the showreel and recent work, then get in touch.",
  /** Optional location line. Leave empty to hide. */
  location: "",
  /** Set to true once you are not taking new work, to flip the status dot. */
  booked: false,
};

/* --------------------------------------------------------------------------
 * ABOUT
 * ------------------------------------------------------------------------*/
export const about = {
  paragraphs: [
    "I'm a video editor and motion designer who enjoys turning ordinary footage into something people actually want to watch.",
    "With a focus on storytelling, pacing and visual impact, I help creators and brands communicate their message through compelling video content. My approach combines technical precision with creative intuition to deliver work that stands out.",
  ],
  /** Short statement of intent, set as a pull quote. */
  pullQuote: "I edit. You get noticed.",
  /**
   * FILL IN — the software you actually work in, e.g.
   * ["After Effects", "Premiere Pro", "DaVinci Resolve", "Illustrator"].
   * Left empty on purpose: I will not guess your toolkit for you.
   * The Toolkit block hides itself until this has entries.
   */
  toolkit: ["After Effects", "Premiere Pro", "DaVinci Resolve"] as string[],
  /** The discipline you lead with. Shown alongside the toolkit. */
  
  focus: "Motion graphics",
  /**
   * FILL IN — path to your portrait, e.g. "/subhajit.jpg".
   * Leave empty to show the typographic fallback instead.
   */
  portrait: "/subhajit-portrait.jpg",
};

/* --------------------------------------------------------------------------
 * SHOWREEL — this is the hero. It plays muted behind your name, and the
 * "Watch the showreel" button plays it with sound.
 *
 * Provide EITHER a local file (`src` + `poster`) OR a `youtubeId`.
 * A YouTube id is the part after v= in the watch URL.
 *
 * `loop` is optional but makes the biggest difference: a 10–20 second,
 * silent, 1080p MP4 cut from your best shots (no burned-in titles), under
 * ~6MB, e.g. "/showreel-loop.mp4". When it's set, the hero plays that
 * instead of a muted YouTube embed — faster, sharper and no YouTube chrome.
 * ------------------------------------------------------------------------*/
export const showreel = {
  /** Optional silent background loop for the hero, e.g. "/showreel-loop.mp4" */
  loop: "",
  /** FILL IN — e.g. "/showreel.mp4" */
  src: "",
  /** FILL IN — e.g. "/showreel-poster.jpg" */
  poster: "/showreel-poster.jpg",
  /** FILL IN — e.g. "dQw4w9WgXcQ" */
  youtubeId: "k-_xMqklDBE",
  /** Optional runtime, e.g. "1:48". Shown on the slate. */
  preview: "",
  duration: "",
  year: "",
};

/* --------------------------------------------------------------------------
 * WORK
 * FILL IN — add your pieces here. See the Project type above for every
 * available field. A worked example is kept commented out below.
 * ------------------------------------------------------------------------*/
export const projects: Project[] = [
  {
    id: "Lumonote App Promo",
    title: "Lumonote App Promo",
    category: "Ads",
    description: "A product ad for a meeting-notes app: real interface screens fly in and the story is told through the product itself.",
    poster: "/work/lumonote-ad-ui.jpg",
    preview: "/work/lumonote-ad-preview.mp4",
    autoplay: true,
    youtubeId: "gIQed1TNijI",
    aspect: "landscape",
    duration: "0:38",
    year: "2026",
    software: ["After Effects"],
  },
  {
    id: "Cosmos Concept Ad",
    title: "Cosmos Concept Ad",
    category: "Ads",
    description: "A spec ad for Cosmos, the visual inspiration app: a search for ideas blooms into a web of saved images.",
    poster: "/work/cosmos-ad.jpg",
    preview: "/work/cosmos-preview.mp4",
    youtubeId: "00O7b0dYsck",
    aspect: "portrait",
    duration: "0:19",
    year: "2026",
    software: ["After Effects"],
  },
  {
    id: "Cutframe Product Promo",
    title: "Cutframe – Product Promo",
    category: "Ads",
    description: "A SaaS promo for a browser-based editing suite: animated pricing cards, real app footage and four product tiers, closing on a logo end card.",
    poster: "/work/cutframe.jpg",
    preview: "/work/cutframe-preview.mp4",
    youtubeId: "3JvsmL1XaSs",
    aspect: "landscape",
    duration: "0:40",
    year: "2026",
    software: ["After Effects"],
  },
  {
    id: "Fizzlo Soda Promo",
    title: "Fizzlo – Soda Promo",
    category: "Ads",
    description: "A bright product promo for a sparkling soda: bold colour blocks, pop typography and fresh pour and fruit shots.",
    poster: "/work/fizzlo.jpg",
    preview: "/work/fizzlo-preview.mp4",
    youtubeId: "Yd6JgPB0Trg",
    aspect: "landscape",
    duration: "0:31",
    year: "2026",
    software: ["After Effects"],
  },
  {
    id: "Faroa Travel App Opener",
    title: "Faroa – Travel App Opener",
    category: "Motion graphics",
    description: "A stomp-and-clap opener for a travel app: kinetic type cut to the beat over road-trip, coast and city footage.",
    poster: "/work/faroa.jpg",
    preview: "/work/faroa-preview.mp4",
    youtubeId: "wJHh3AoYSAo",
    aspect: "landscape",
    duration: "0:17",
    year: "2026",
    software: ["After Effects"],
  },
  {
    id: "Mintora Logo Reveals",
    title: "Mintora – Logo Reveals",
    category: "Motion graphics",
    description: "Four logo reveal stings for a calm personal-finance app, built from clean shapes, kinetic type and a leaf mark.",
    poster: "/work/mintora.jpg",
    preview: "/work/mintora-preview.mp4",
    youtubeId: "FpuWhQZ84dw",
    aspect: "landscape",
    duration: "0:22",
    year: "2026",
    software: ["After Effects"],
  },
  {
     id: "Light Reveal Animation",
     title: "Light Reveal Animation",
    category: "Motion graphics",
     description: "A light reveal animation created for a client project, showcasing dynamic lighting effects and smooth transitions.",
     poster: "/work/Screenshot 2026-09-02 064026.png",
     preview: "",
     youtubeId: "52qzqF6R96w",
     aspect: "landscape",
     duration: "",
     year: "",
    software: ["After Effects", "Premiere Pro"],
   },
  {
     id: "Simple SaaS Animation",
     title: "Simple SaaS Animation",
    category: "Motion graphics",
     description: "A simple SaaS animation created for a client project, showcasing clean design and smooth transitions.",
     poster: "/work/Screenshot 2026-09-02 064700.png",
     preview: "",
     youtubeId: "xIQAYV-Arnw",
     aspect: "landscape",
     duration: "",
     year: "",
    software: ["After Effects", "Premiere Pro"],
   },
  {
     id: "Motion Graphics Project",
     title: "Motion Graphics Project",
    category: "Motion graphics",
     description: "A motion graphics project created for a client, showcasing dynamic animations and visual effects.",
     poster: "/work/Screenshot 2026-09-02 065637.png",
     preview: "",
     youtubeId: "LXRgWumwCW0",
     aspect: "landscape",
     duration: "",
     year: "",
    software: ["After Effects", "Premiere Pro"],
   },
  {
     id: "Coffee Brand Promo",
     title: "Coffee Brand Promo",
    category: "Motion graphics",
     description: "A motion graphics project created for a client, showcasing dynamic animations and visual effects.",
     poster: "/work/Screenshot 2026-09-02 070020.png",
     preview: "",
     youtubeId: "lm9a0_Z54JU",
     aspect: "landscape",
     duration: "",
     year: "",
    software: ["After Effects", "Premiere Pro"],
   },
  {
     id: "Cinematic Edits",
     title: "Cinematic Edits",
    category: "YouTube videos",
     description: "Narrative pieces cut for mood and rhythm, with grading and sound working together to carry the tone.",
     poster: "/work/Screenshot 2026-09-02 071741.png",
     preview: "",
     youtubeId: "JhOvMsmq_7A",
     aspect: "landscape",
     duration: "",
     year: "",
    software: ["After Effects", "Premiere Pro"],
   },
  {
     id: "Real-Estate Promo",
     title: "Real-Estate Promo",
    category: "Real estate",
     description: "A real-estate promo video created for a client, showcasing dynamic visuals and smooth transitions to highlight the property.",
     poster: "/work/Screenshot 2026-09-02 072127.png",
     preview: "",
     youtubeId: "lmppLrtUSK0",
     aspect: "landscape",
     duration: "",
     year: "",
    software: ["After Effects", "Premiere Pro"],
   },
  {
    id: "Product Ad Edit",
    title: "Product Ad Edit",
    category: "Short-form content",
    description: "A vertical product ad with captions, motion graphics and a silhouette flash intro, cut fast for the scroll.",
    poster: "/work/blue-tea.jpg",
    preview: "/work/blue-tea-preview.mp4",
    youtubeId: "1dbnuurDC_A",
    aspect: "portrait",
    duration: "0:40",
    year: "2026",
    software: ["After Effects", "Premiere Pro"],
  },
  {
    id: "Short-Form Ad Edit",
    title: "Short-Form Ad Edit",
    category: "Short-form content",
    description: "A real-estate reel with colourful kinetic captions, illustrated amenities and flash transitions.",
    poster: "/work/vishnu-crown.jpg",
    preview: "/work/vishnu-crown-preview.mp4",
    youtubeId: "gG3MkvuNE3E",
    aspect: "portrait",
    duration: "0:36",
    year: "2026",
    software: ["After Effects"],
  },
];

/* --------------------------------------------------------------------------
 * PROCESS
 * How a project runs, shown as numbered steps after Services. Edit freely.
 * ------------------------------------------------------------------------*/
export const processSteps: { title: string; description: string }[] = [
  {
    title: "Brief",
    description:
      "A short call or chat about your goal, audience, length, references and deadline.",
  },
  {
    title: "Plan",
    description:
      "A script, storyboard or shot list for you to approve, so there are no surprises later.",
  },
  {
    title: "First cut",
    description:
      "I edit the story and pacing, then send you a draft link for feedback.",
  },
  {
    title: "Polish",
    description:
      "Motion graphics, colour grade, music and sound design bring it to life.",
  },
  {
    title: "Delivery",
    description:
      "Two rounds of revisions, then final exports in every format you need.",
  },
];

/* --------------------------------------------------------------------------
 * BEFORE / AFTER
 * Two versions of the same clip — raw and finished — played in sync under a
 * drag slider. The section stays hidden until both files are set.
 * Keep them the same length and framing, 10-20s, silent-friendly MP4s under
 * ~8MB each, e.g. "/before-after/raw.mp4" and "/before-after/final.mp4".
 * ------------------------------------------------------------------------*/
export const beforeAfter: {
  before: string;
  after: string;
  poster?: string;
  beforeLabel: string;
  afterLabel: string;
  caption: string;
} | null = {
  before: "/before-after/vireon-raw.mp4",
  after: "/before-after/vireon-final.mp4",
  poster: "/before-after/vireon-poster.jpg",
  beforeLabel: "Raw",
  afterLabel: "Final",
  caption: "Vireon, a biotech AI opener: flat, ungraded footage on one side, the finished grade, type and motion on the other.",
};

/* --------------------------------------------------------------------------
 * SERVICES
 * Derived from the disciplines already named on the site. Edit freely.
 * ------------------------------------------------------------------------*/
export const services: Service[] = [
  {
    title: "Short-form content",
    description:
      "Vertical edits built for the scroll. Tight pacing, readable captions and a hook that lands in the first second.",
  },
  {
    title: "YouTube videos",
    description:
      "Long-form edits that hold attention: structured storytelling, considered pacing and graphics that support the script rather than crowd it.",
  },
  {
    title: "Cinematic edits",
    description:
      "Narrative pieces cut for mood and rhythm, with grading and sound working together to carry the tone.",
  },
  {
    title: "Ads",
    description:
      "Concise commercial edits that deliver one clear message inside a fixed runtime.",
  },
  {
    title: "Motion graphics",
    description:
      "Typography, transitions and animated elements designed to move with the edit instead of sitting on top of it.",
  },
];

/* --------------------------------------------------------------------------
 * TESTIMONIALS
 *
 * ⚠️  THESE ARE PLACEHOLDERS, NOT REAL QUOTES.
 *
 * They are written so nobody could mistake them for genuine praise — the
 * names are "Client name" and the quotes say what to do. Replace every field
 * with words a real person actually said, or delete the entries and set this
 * back to `[]`, which hides the section entirely.
 *
 * Do not ship these as-is. Invented testimonials are the fastest way to lose
 * a prospective client's trust, and in most markets presenting them as real
 * is straightforwardly illegal advertising.
 * ------------------------------------------------------------------------*/
export const testimonials: Testimonial[] = [
  {
    id: "placeholder-1",
    quote:
      "Subhajit understood the style I was going for immediately. The pacing, captions and transitions made the videos feel much more engaging without making them feel over-edited.",
    name: "Debrik Chakraborty",
    role: "Founder, Hatchloom",
  },
  {
    id: "placeholder-2",
    quote:
      "The biggest difference was the storytelling. Subhajit took hours of footage and turned it into something that actually kept the video moving. Communication was smooth and revisions were easy.",
    name: "Rudra Sharma",
    role: "Content Creator, Rudra Sharma",
  },
];

/* --------------------------------------------------------------------------
 * CONTACT
 * FILL IN — every field here is empty on purpose. Links render only once
 * they have a value, so nothing fake ships by accident.
 * ------------------------------------------------------------------------*/
export const contact = {
  email: "sm836557@gmail.com",
  /** Full international format. The wa.me link strips everything but digits,
      so the spacing here is purely how it reads on screen. */
  whatsapp: "+91 95931 61286",
  /** The closing line above the contact links. */
  cta: "Let's make something worth watching.",
  socials: [] as SocialLink[],
  // Example:
  // socials: [
  //   { label: "Instagram", href: "https://instagram.com/yourhandle" },
  //   { label: "YouTube", href: "https://youtube.com/@yourhandle" },
  // ],
};

/* --------------------------------------------------------------------------
 * NAVIGATION — sections are filtered automatically if they have no content.
 * ------------------------------------------------------------------------*/
export const navLinks = [
  { label: "Showreel", href: "#showreel" },
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];

/* --------------------------------------------------------------------------
 * DERIVED HELPERS
 * ------------------------------------------------------------------------*/
export const hasShowreel = Boolean(showreel.src || showreel.youtubeId);

export const categories = [
  "All",
  ...Array.from(new Set(projects.map((project) => project.category))),
];

export const contactMethods = [
  contact.email && {
    label: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
  },
  contact.whatsapp && {
    label: "WhatsApp",
    value: contact.whatsapp,
    href: `https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, "")}`,
    external: true,
  },
].filter(Boolean) as {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}[];
