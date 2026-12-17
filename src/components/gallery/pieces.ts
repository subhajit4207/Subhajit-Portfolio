/* Every video on the page. Pictures live in /public/gallery/<id>.jpg and,
   when `clip` is set, a short silent clip sits next to it as <id>.mp4. */

export type Piece = {
  id: string;
  title: string;
  line: string;
  youtubeId: string;
  /** The colour it throws on the wall. */
  glow: string;
  /** width divided by height */
  ratio: number;
  clip?: boolean;
  /** Which part the resting slice shows: 0 is the left side, 1 the right. */
  focus?: number;
};

const WIDE = 16 / 9;

/** The curved row at the top, in order. */
export const pieces: Piece[] = [
  {
    id: "fizzlo",
    title: "Fizzlo",
    line: "Soda promo",
    youtubeId: "Yd6JgPB0Trg",
    glow: "#ff2e74",
    ratio: WIDE,
    clip: true,
    focus: 0.14,
  },
  {
    id: "mintora",
    title: "Mintora",
    line: "Logo reveals",
    youtubeId: "FpuWhQZ84dw",
    glow: "#38f08d",
    ratio: WIDE,
    clip: true,
  },
  {
    id: "faroa",
    title: "Faroa",
    line: "Travel app opener",
    youtubeId: "wJHh3AoYSAo",
    glow: "#ff8a1f",
    ratio: WIDE,
    clip: true,
    focus: 0.15,
  },
  {
    id: "vireon",
    title: "Vireon",
    line: "Biotech opener",
    youtubeId: "7gassoW96a8",
    glow: "#bfff12",
    ratio: WIDE,
    clip: true,
    focus: 0.82,
  },
  {
    id: "blue-tea",
    title: "Product ad",
    line: "Short-form",
    youtubeId: "1dbnuurDC_A",
    glow: "#4f7bff",
    ratio: 9 / 16,
    clip: true,
  },
  {
    id: "vishnu-crown",
    title: "Real-estate reel",
    line: "Short-form",
    youtubeId: "gG3MkvuNE3E",
    glow: "#ff5fa8",
    ratio: 9 / 16,
    clip: true,
  },
  {
    id: "real-estate",
    title: "Real-estate promo",
    line: "Real estate",
    youtubeId: "lmppLrtUSK0",
    glow: "#4db4ff",
    ratio: WIDE,
  },
  {
    id: "cosmos",
    title: "Cosmos",
    line: "Concept ad",
    youtubeId: "00O7b0dYsck",
    glow: "#ff85dc",
    ratio: 1,
    clip: true,
  },
  {
    id: "cutframe",
    title: "Cutframe",
    line: "Software promo",
    youtubeId: "3JvsmL1XaSs",
    glow: "#6a5cff",
    ratio: WIDE,
    clip: true,
  },
  {
    id: "lumonote",
    title: "Lumonote",
    line: "App promo",
    youtubeId: "gIQed1TNijI",
    glow: "#ff6f52",
    ratio: WIDE,
    clip: true,
  },
  {
    id: "tumbler",
    title: "Tumbler promo",
    line: "Motion graphics",
    youtubeId: "LXRgWumwCW0",
    glow: "#709cff",
    ratio: WIDE,
  },
  {
    id: "coffee",
    title: "Coffee brand promo",
    line: "Motion graphics",
    youtubeId: "lm9a0_Z54JU",
    glow: "#ffab4a",
    ratio: WIDE,
  },
];

/** Shown in Work only. */
const extra: Piece[] = [
  {
    id: "light-reveal",
    title: "Light reveal",
    line: "Motion graphics",
    youtubeId: "52qzqF6R96w",
    glow: "#a64dff",
    ratio: WIDE,
  },
  {
    id: "saas",
    title: "SaaS animation",
    line: "Motion graphics",
    youtubeId: "xIQAYV-Arnw",
    glow: "#5dff2e",
    ratio: WIDE,
  },
  {
    id: "cinematic",
    title: "Cinematic edit",
    line: "YouTube",
    youtubeId: "JhOvMsmq_7A",
    glow: "#ffb938",
    ratio: WIDE,
  },
];

const pick = (...ids: string[]) =>
  ids.map((id) => [...pieces, ...extra].find((p) => p.id === id)!);

/** Work, row by row. bigLeft: big one first. bigRight: big one last.
    level: every piece at the same height. four: a row of small ones. */
export const workRows: {
  shape: "bigLeft" | "bigRight" | "level" | "four";
  pieces: Piece[];
}[] = [
  { shape: "bigLeft", pieces: pick("fizzlo", "faroa", "mintora") },
  {
    shape: "level",
    pieces: pick("lumonote", "cosmos", "blue-tea", "vishnu-crown"),
  },
  { shape: "bigRight", pieces: pick("coffee", "tumbler", "cutframe") },
  {
    shape: "four",
    pieces: pick("real-estate", "cinematic", "light-reveal", "saas"),
  },
];

/** What each service title in src/data/portfolio.ts shows: a picture, and a clip
    that plays over it if there is one. */
export const servicePictures: Record<
  string,
  { still: string; clip?: string; at: string; glow: string }
> = {
  "Short-form content": {
    still: "blue-tea",
    clip: "blue-tea",
    at: "50% 35%",
    glow: "#4f7bff",
  },
  "YouTube videos": { still: "cinematic", at: "60% 50%", glow: "#ffb938" },
  "Cinematic edits": {
    still: "faroa-van",
    clip: "faroa",
    at: "62% 50%",
    glow: "#ff8a1f",
  },
  Ads: { still: "fizzlo", clip: "fizzlo", at: "22% 50%", glow: "#ff2e74" },
  "Motion graphics": {
    still: "mintora",
    clip: "mintora",
    at: "50% 50%",
    glow: "#38f08d",
  },
};
