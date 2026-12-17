/* A curved wall of screens, seen from its middle. Everything on it is placed by
   angle (left and right) and by height from the eye line (up and down). */

import type { Light } from "./glow";

/** The gap between two screens, and the colour of one that is switched off. */
export const GAP = 10;
const BLANK = [243, 245, 250];

/** How much bigger the wall is at this angle than in the middle. Width and
    height grow alike, so shapes keep their proportions. */
export const near = (angle: number) => 1 / Math.cos(angle) ** 2;

export type Curve = {
  /** middle of the view, across */
  cx: number;
  /** eye line, down */
  cy: number;
  /** distance to the wall, in px */
  f: number;
  /** the widest angle in view */
  reach: number;
};

/** Add the outline of one screen to the path. `left`/`right` run along the wall,
    `low`/`high` up it. */
export function outline(
  ctx: CanvasRenderingContext2D,
  { cx, cy, f, reach }: Curve,
  left: number,
  right: number,
  low: number,
  high: number,
) {
  const a = Math.max(left / f, -reach - 0.04);
  const b = Math.min(right / f, reach + 0.04);
  if (b <= a) return;
  const steps = Math.max(2, Math.ceil((b - a) / 0.05));
  for (let i = 0; i <= steps; i++) {
    const t = a + ((b - a) * i) / steps;
    ctx[i ? "lineTo" : "moveTo"](cx + Math.tan(t) * f, cy - high * near(t));
  }
  for (let i = steps; i >= 0; i--) {
    const t = a + ((b - a) * i) / steps;
    ctx.lineTo(cx + Math.tan(t) * f, cy - low * near(t));
  }
  ctx.closePath();
}

/** Paint a blank screen with light on it. The gap around it catches less. */
export function blank(
  ctx: CanvasRenderingContext2D,
  curve: Curve,
  left: number,
  right: number,
  low: number,
  high: number,
  light: Light,
  power: number,
) {
  const most = (Math.max(light[0], light[1], light[2]) / 255) * power;
  const half = GAP / 2 + 0.5;
  if (most > 0.01) {
    ctx.beginPath();
    outline(ctx, curve, left - half, right + half, low - half, high + half);
    ctx.fillStyle = `rgb(${light.map((v) => 255 - v * power * 0.4)})`;
    ctx.fill();
  }
  ctx.beginPath();
  outline(ctx, curve, left, right, low, high);
  // A lit screen is clean white underneath, so colours never look dusty.
  const clean = Math.min(1, most * 8);
  ctx.fillStyle = `rgb(${BLANK.map(
    (v, i) => v + (255 - v) * clean - light[i] * power,
  )})`;
  ctx.fill();
}
