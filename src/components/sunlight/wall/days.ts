/* One wall, a different daylight for every part of the page. */

/** Where the light comes in. The numbers are the order in shaders.ts. */
export const WINDOW = {
  panes: 0,
  blinds: 1,
  water: 2,
  arches: 3,
  lowSun: 4,
  round: 5,
  trees: 6,
  five: 7,
  lattice: 8,
  door: 9,
  curtain: 10,
} as const;

/** What the glass is shaped like. The numbers are the order in shaders.ts. */
export const GLASS = {
  cube: 0,
  prism: 1,
  bubbles: 2,
  lens: 3,
  phone: 4,
  rod: 5,
  ring: 6,
  gem: 7,
  play: 8,
  speech: 9,
  ball: 10,
  can: 11,
  keyframe: 12,
} as const;

export type Day = {
  /** The wall in the shade, and in the sun. */
  shade: string;
  light: string;
  window: number;
  glass: number;
  /** Which way the light travels: right, up, into the wall. */
  sun: [number, number, number];
  /** 0 is no leaves in front of the window, 1 is plenty. */
  leaves?: number;
  size: number;
  /** Where the light falls: 0,0 is the middle of the screen, 1 the top. */
  at?: [number, number];
};

export const DAYS: Record<string, Day> = {
  hero: {
    shade: "#8fbcf7",
    light: "#fffaef",
    window: WINDOW.panes,
    glass: GLASS.cube,
    sun: [0.6, -0.5, -0.76],
    leaves: 1,
    size: 0.7,
    at: [0.38, -0.02],
  },
  reel: {
    shade: "#5fceb7",
    light: "#f8fff6",
    window: WINDOW.curtain,
    glass: GLASS.play,
    sun: [0.6, -0.46, -0.74],
    size: 0.6,
  },
  unseen: {
    shade: "#ffc93f",
    light: "#fffbe6",
    window: WINDOW.trees,
    glass: GLASS.ball,
    sun: [0.6, -0.44, -0.74],
    size: 0.6,
  },
  fieldfx: {
    shade: "#a5abf6",
    light: "#faf9ff",
    window: WINDOW.blinds,
    glass: GLASS.prism,
    sun: [0.42, -0.62, -0.72],
    size: 0.66,
    at: [0.1, 0],
  },
  fizzlo: {
    shade: "#ff86ae",
    light: "#fff0f2",
    window: WINDOW.water,
    glass: GLASS.bubbles,
    sun: [0.62, -0.42, -0.74],
    size: 0.64,
  },
  lumonote: {
    shade: "#8ad494",
    light: "#fbffec",
    window: WINDOW.arches,
    glass: GLASS.lens,
    sun: [0.5, -0.58, -0.74],
    leaves: 1,
    size: 0.56,
    at: [0.15, -0.22],
  },
  reels: {
    shade: "#b89bf7",
    light: "#fff1e6",
    window: WINDOW.lowSun,
    glass: GLASS.phone,
    sun: [0.78, -0.34, -0.7],
    leaves: 0.6,
    size: 0.6,
    at: [0.05, -0.06],
  },
  more: {
    shade: "#5ccbd9",
    light: "#f3fffd",
    window: WINDOW.round,
    glass: GLASS.ball,
    sun: [0.55, -0.55, -0.74],
    size: 0.62,
    at: [0.1, 0.02],
  },
  raw: {
    shade: "#b4df4c",
    light: "#fcffe4",
    window: WINDOW.trees,
    glass: GLASS.rod,
    sun: [0.66, -0.36, -0.72],
    size: 0.9,
  },
  process: {
    shade: "#ffd15c",
    light: "#fffbea",
    window: WINDOW.five,
    glass: GLASS.gem,
    sun: [0.5, -0.6, -0.74],
    size: 0.5,
  },
  services: {
    shade: "#a5a3fb",
    light: "#fcfaff",
    window: WINDOW.panes,
    glass: GLASS.phone,
    sun: [0.6, -0.5, -0.76],
    size: 0.56,
    at: [-0.35, 0.05],
  },
  about: {
    shade: "#ff9f86",
    light: "#fff5ec",
    window: WINDOW.lattice,
    glass: GLASS.ring,
    sun: [0.56, -0.52, -0.74],
    size: 0.6,
    at: [0.35, -0.1],
  },
  contact: {
    shade: "#9b94f8",
    light: "#ffdcc6",
    window: WINDOW.door,
    glass: GLASS.speech,
    sun: [0.72, -0.4, -0.7],
    size: 0.72,
  },
};

/** Goes on a section of the page: its name for the wall, and a plain colour
    for browsers that cannot show the wall. */
export const day = (name: string) => ({
  "data-day": name,
  style: {
    "--flat": `color-mix(in srgb, ${DAYS[name].shade} 62%, ${DAYS[name].light})`,
  } as React.CSSProperties,
});

/** The wall and the glass change with the service you point at, in the order
    the services have in src/data/portfolio.ts. */
export const SERVICE_LOOKS: Record<
  string,
  { shade: string; light: string; glass: number }
> = {
  "Short-form content": {
    shade: "#a5a3fb",
    light: "#fcfaff",
    glass: GLASS.phone,
  },
  "YouTube videos": { shade: "#ff9089", light: "#fff3ee", glass: GLASS.play },
  "Cinematic edits": { shade: "#66c5d6", light: "#f4fffd", glass: GLASS.lens },
  Ads: { shade: "#ffcf50", light: "#fffbe8", glass: GLASS.can },
  "Motion graphics": {
    shade: "#6fd79f",
    light: "#f7fff4",
    glass: GLASS.keyframe,
  },
};
