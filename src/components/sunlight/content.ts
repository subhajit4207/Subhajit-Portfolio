import { showreel } from "@/data/portfolio";

/* The videos on the page and the words that go with them. Everything about
   you (name, services, steps, contact) is in src/data/portfolio.ts.

   Pictures are in /public as <src>.jpg. When `clip` is set, a short silent
   video sits next to it as <src>.mp4. */

export type Film = {
  title: string;
  youtubeId: string;
  /** Width divided by height. */
  ratio: number;
  /** The colour behind the player. */
  tint: string;
};

export type Piece = Film & {
  id: string;
  line: string;
  src: string;
  clip?: boolean;
  /** Where the silent video starts the first time, in seconds. */
  from?: number;
  /** There is a lighter <src>-small.mp4 for phones. */
  small?: boolean;
};

const WIDE = 16 / 9;
const TALL = 9 / 16;

const pieces: Piece[] = [
  {
    id: "unseen",
    title: "Unseen",
    line: "Motion graphics film, 16 seconds",
    youtubeId: "DSfOnWYvKlU",
    ratio: WIDE,
    tint: "#ffe08a",
    src: "/sunlight/unseen",
    clip: true,
  },
  {
    id: "fieldfx",
    title: "FieldFX",
    line: "Launch film, 38 seconds",
    youtubeId: "SJ57GDG49Xs",
    ratio: WIDE,
    tint: "#c6c9fb",
    src: "/sunlight/fieldfx",
    clip: true,
  },
  {
    id: "fizzlo",
    title: "Fizzlo",
    line: "Soda promo",
    youtubeId: "Yd6JgPB0Trg",
    ratio: WIDE,
    tint: "#feb6cb",
    src: "/gallery/fizzlo",
    clip: true,
  },
  {
    id: "owedo",
    title: "Owedo",
    line: "Launch film, 27 seconds",
    youtubeId: "ufpN1zshQBM",
    ratio: WIDE,
    tint: "#bde0b2",
    src: "/sunlight/owedo",
    clip: true,
  },
  {
    id: "lumonote",
    title: "Lumonote",
    line: "App ad",
    youtubeId: "gIQed1TNijI",
    ratio: WIDE,
    tint: "#bde0b2",
    src: "/gallery/lumonote",
    clip: true,
  },
  {
    id: "blue-tea",
    title: "Product ad",
    line: "Short-form",
    youtubeId: "1dbnuurDC_A",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/blue-tea",
    clip: true,
  },
  {
    id: "vishnu-crown",
    title: "Real-estate reel",
    line: "Short-form",
    youtubeId: "gG3MkvuNE3E",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/vishnu-crown",
    clip: true,
  },
  {
    id: "travis-bickle",
    title: "Travis Bickle",
    line: "Character reel",
    youtubeId: "uXO1rS9cCKw",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/travis-bickle",
    clip: true,
  },
  {
    id: "mrbeast",
    title: "MrBeast",
    line: "Podcast clip",
    youtubeId: "IbOFUl3PbGo",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/mrbeast",
    clip: true,
  },
  {
    id: "dropshipping",
    title: "Dropshipping",
    line: "Poster-style reel",
    youtubeId: "vUDsDQ4u4G4",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/dropshipping",
    clip: true,
  },
  {
    id: "kiyosaki",
    title: "This is fake",
    line: "Podcast clip",
    youtubeId: "EZTOeJdWtGM",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/kiyosaki",
    clip: true,
  },
  {
    id: "luke",
    title: "Self-realization",
    line: "Podcast clip",
    youtubeId: "6HxdtWJ7Jps",
    ratio: TALL,
    tint: "#d4c2fe",
    src: "/gallery/luke",
    clip: true,
  },
  {
    id: "iman",
    title: "Going numb",
    line: "Podcast edit",
    youtubeId: "-LFSvGs6xPQ",
    ratio: WIDE,
    tint: "#d8ee9a",
    src: "/gallery/iman",
    clip: true,
  },
  {
    id: "vireon",
    title: "Vireon",
    line: "Biotech opener",
    youtubeId: "7gassoW96a8",
    ratio: WIDE,
    tint: "#c9e47f",
    src: "/gallery/vireon",
    clip: true,
  },
  {
    id: "faroa",
    title: "Faroa",
    line: "Travel app opener",
    youtubeId: "wJHh3AoYSAo",
    ratio: WIDE,
    tint: "#a8e2e7",
    src: "/gallery/faroa",
    clip: true,
  },
  {
    id: "mintora",
    title: "Mintora",
    line: "Logo reveals",
    youtubeId: "FpuWhQZ84dw",
    ratio: WIDE,
    tint: "#aae4c7",
    src: "/gallery/mintora",
    clip: true,
  },
  {
    id: "cosmos",
    title: "Cosmos",
    line: "Concept ad",
    youtubeId: "00O7b0dYsck",
    ratio: 1,
    tint: "#f0c1e7",
    src: "/gallery/cosmos",
    clip: true,
  },
  {
    id: "coffee",
    title: "Coffee brand promo",
    line: "Motion graphics",
    youtubeId: "lm9a0_Z54JU",
    ratio: WIDE,
    tint: "#e7cfb3",
    src: "/gallery/coffee",
    clip: true,
  },
  {
    id: "tumbler",
    title: "Tumbler promo",
    line: "Motion graphics",
    youtubeId: "LXRgWumwCW0",
    ratio: WIDE,
    tint: "#d7e29b",
    src: "/gallery/tumbler",
    clip: true,
  },
  {
    id: "real-estate",
    title: "Real-estate promo",
    line: "Real estate",
    youtubeId: "lmppLrtUSK0",
    ratio: WIDE,
    tint: "#b2e1ba",
    src: "/gallery/real-estate",
    clip: true,
  },
  {
    id: "cinematic",
    title: "Cinematic edit",
    line: "YouTube",
    youtubeId: "JhOvMsmq_7A",
    ratio: WIDE,
    tint: "#dccfba",
    src: "/gallery/cinematic",
  },
  {
    id: "light-reveal",
    title: "Light reveal",
    line: "Motion graphics",
    youtubeId: "52qzqF6R96w",
    ratio: WIDE,
    tint: "#cdc2ff",
    src: "/gallery/light-reveal",
    clip: true,
  },
  {
    id: "saas",
    title: "SaaS animation",
    line: "Motion graphics",
    youtubeId: "xIQAYV-Arnw",
    ratio: WIDE,
    tint: "#bbe9ac",
    src: "/gallery/saas",
    clip: true,
  },
];

export const piece = (id: string) => pieces.find((p) => p.id === id)!;

/** It starts on your name, not on the dark first seconds. */
export const reel: Piece = {
  id: "reel",
  title: "Showreel",
  line: "",
  youtubeId: showreel.youtubeId,
  ratio: WIDE,
  tint: "#a7e3d3",
  src: "/sunlight/showreel",
  clip: true,
  from: 7.95,
  small: true,
};

/** All the vertical ones, in the order you see them. */
const shorts = [
  "mrbeast",
  "dropshipping",
  "blue-tea",
  "kiyosaki",
  "luke",
  "travis-bickle",
  "vishnu-crown",
];

/** The big ones. Each has its own daylight, named in wall/days.ts. */
export const featured: {
  day: string;
  title: string;
  line: string;
  text: string;
  pieces: Piece[];
}[] = [
  {
    day: "unseen",
    title: "Unseen",
    line: piece("unseen").line,
    text: "A roll of film, one word and a lot of quick cuts. When light gets in, the title changes.",
    pieces: [piece("unseen")],
  },
  {
    day: "fieldfx",
    title: "FieldFX",
    line: piece("fieldfx").line,
    text: "A launch film for my own After Effects tool. Every feature gets its own light.",
    pieces: [piece("fieldfx")],
  },
  {
    day: "owedo",
    title: "Owedo",
    line: piece("owedo").line,
    text: "A concept for an app that chases unpaid invoices. The bill goes out in a meadow and gets paid above the clouds.",
    pieces: [piece("owedo")],
  },
  {
    day: "reels",
    title: "Reels and Shorts",
    line: "Vertical, 11 to 40 seconds",
    text: "A hook in the first second, and captions you can read with the sound off. The podcast clips are my own practice edits.",
    pieces: shorts.map(piece),
  },
];

/** The two rows under "More work". */
export const rows: Piece[][] = [
  ["vireon", "lumonote", "faroa", "mintora", "cosmos", "coffee"].map(piece),
  ["fizzlo", "real-estate", "tumbler", "light-reveal", "cinematic", "saas"].map(piece),
];

/** The videos under each service title in src/data/portfolio.ts. One video can
    be in more than one place. */
export const serviceVideos: Record<string, Piece[]> = {
  "Short-form content": shorts.map(piece),
  "YouTube videos": ["iman", "cinematic"].map(piece),
  "Cinematic edits": ["real-estate", "faroa", "cinematic"].map(piece),
  Ads: ["owedo", "fieldfx", "fizzlo", "lumonote", "cosmos", "coffee"].map(
    piece,
  ),
  "Motion graphics": [
    "unseen",
    "vireon",
    "mintora",
    "tumbler",
    "light-reveal",
    "saas",
  ].map(piece),
};
