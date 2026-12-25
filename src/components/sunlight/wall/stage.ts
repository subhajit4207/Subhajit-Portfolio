/* What the page and the wall tell each other, and the one clock both run on. */

export const stage = {
  /** Raw to final: how much of the raw footage shows, 0 to 100. */
  split: 50,
  /** Which service shows. */
  service: 0,
  /** The picture under the mouse. */
  over: null as Element | null,
  /** True while the video player is open. */
  paused: false,
  /** The last time something moved because of the visitor. */
  touched: 0,
};

export const touch = () => {
  stage.touched = performance.now();
};

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

/** A value on a spring. Call `to` every frame with where it should go. */
export class Spring {
  v = 0;
  constructor(
    public x = 0,
    public speed = 2.2,
    public damping = 0.55,
  ) {}
  to(goal: number, dt: number) {
    const o = 6.2832 * this.speed;
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.v += (o * o * (goal - this.x) - 2 * this.damping * o * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  set(x: number) {
    this.x = x;
    this.v = 0;
  }
}

type Tick = (now: number, dt: number) => void;
let ticks: { fn: Tick; order: number }[] = [];
let frame = 0;
let last = 0;

const run = (now: number) => {
  frame = requestAnimationFrame(run);
  // On fast screens, only go past 80 pictures a second while someone is using
  // the page. It saves battery and nobody can see the difference.
  if (now - last < 12 && now - stage.touched > 1200) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  ticks.forEach((t) => t.fn(now, dt));
};

/** Run something every frame. The wall draws last, so it always sees where
    things are now. */
export const tick = (fn: Tick, order = 0) => {
  ticks = [...ticks, { fn, order }].sort((a, b) => a.order - b.order);
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(run);
  }
  return () => {
    ticks = ticks.filter((t) => t.fn !== fn);
    if (!ticks.length) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
};
