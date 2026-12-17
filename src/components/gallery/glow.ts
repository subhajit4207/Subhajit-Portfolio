/* Every project has a colour, taken from the video itself, and lights the wall
   around it with that colour. */

/** A light, as what it takes away from white: red, green and blue, 0 to 255. */
export type Light = number[];

/** Turn "#ff2e74" into a light. */
export const lightOf = (hex: string): Light =>
  [1, 3, 5].map((i) => 255 - parseInt(hex.slice(i, i + 2), 16));

const COLS = 8;
const ROWS = 5;
let scratch: CanvasRenderingContext2D | null = null;

/** How alike two lights are in colour, whatever their strength. */
const alike = (a: Light, b: Light) =>
  (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) /
  (Math.hypot(...a) * Math.hypot(...b) || 1);

/** Watches a playing video: which of `colours` it shows now, and when it cuts. */
export class Watcher {
  constructor(private colours: Light[] = []) {}
  light: Light = [0, 0, 0];
  private goal: Light = [0, 0, 0];
  private before: Uint8ClampedArray | null = null;
  private at = 0;

  /** Look again, a few times a second. Gives back how hard the picture just
      changed: 0 is the same shot, 1 is a hard cut. */
  look(src: HTMLVideoElement | HTMLCanvasElement, now: number) {
    if (now - this.at < 80) return 0;
    this.at = now;
    if (!scratch) {
      const c = document.createElement("canvas");
      c.width = COLS;
      c.height = ROWS;
      scratch = c.getContext("2d", { willReadFrequently: true })!;
    }
    scratch.drawImage(src, 0, 0, COLS, ROWS);
    const d = scratch.getImageData(0, 0, COLS, ROWS).data;
    const sum = [0, 0, 0];
    let cover = 0;
    let change = 0;
    for (let i = 0; i < d.length; i += 4) {
      const max = Math.max(d[i], d[i + 1], d[i + 2], 1);
      const min = Math.min(d[i], d[i + 1], d[i + 2]);
      // Grey and near-black parts light nothing.
      const strength =
        Math.min(1, Math.max(0, ((max - min) / max - 0.12) / 0.45)) *
        Math.min(1, Math.max(0, (max - 24) / 130));
      cover += strength / (COLS * ROWS);
      for (let k = 0; k < 3; k++) {
        sum[k] += strength * (255 - (255 * d[i + k]) / max);
        if (this.before) change += Math.abs(d[i + k] - this.before[i + k]);
      }
    }
    // The closest clean colour, so dull footage never makes the wall look dull.
    if (this.colours.length)
      this.goal = this.colours
        .reduce((a, b) => (alike(b, sum) > alike(a, sum) ? b : a))
        .map((v) => v * Math.min(1, cover * 3));
    this.before = d;
    change /= COLS * ROWS * 3 * 255;
    return Math.min(1, Math.max(0, (change - 0.07) * 5));
  }

  ease(dt: number) {
    const k = 1 - Math.exp(-16 * dt);
    this.light = this.light.map((v, i) => v + (this.goal[i] - v) * k);
  }
}

/** Something that shines on the wall, where it is on the screen right now. */
export type Lamp = {
  light: Light;
  power: number;
  x: number;
  y: number;
  w: number;
  h: number;
};
/** Lamps that are not ordinary elements, such as the pieces in the top row. */
export const lamps = new Set<() => Lamp[]>();
