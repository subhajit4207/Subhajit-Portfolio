"use client";

import { useEffect, useRef } from "react";
import { near, outline, type Curve } from "./wall";
import s from "./Gallery.module.css";

/* The end of the page stands in front of the same curved wall, with every
   screen switched to Mintora green. Light wanders over it, and follows the
   mouse. */

const GAP = 5;
const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t));
const DEEP = [49, 226, 134];
const GREEN = [75, 243, 155];
const PALE = [190, 255, 220];

export function EndWall() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const ctx = view.getContext("2d")!;
    const area = view.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let curve: Curve = { cx: 0, cy: 0, f: 1, reach: 0.5 };
    let tall = 1;
    const layout = () => {
      W = view.clientWidth;
      H = view.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      view.width = Math.round(W * dpr);
      view.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const reach = W < 700 ? 0.46 : 0.54;
      const dip = W < 700 ? 60 : 110; // how far the top edge hangs in the middle
      const top = dip / (near(reach) - 1);
      curve = { cx: W / 2, cy: dip + top, f: W / 2 / Math.tan(reach), reach };
      tall = top / 2;
    };

    // Where the light is on the wall, and where it is heading.
    const spot = { x: 0, y: 0, on: 0 };
    let target = { x: 0, y: 0, on: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = view.getBoundingClientRect();
      const a = Math.atan((e.clientX - r.left - curve.cx) / curve.f);
      target = {
        x: a * curve.f,
        y: (curve.cy - (e.clientY - r.top)) / near(a),
        on: 1,
      };
      if (spot.on < 0.02) Object.assign(spot, { x: target.x, y: target.y });
    };
    const leave = () => (target.on = 0);

    const paint = (time: number) => {
      ctx.clearRect(0, 0, W, H);
      const lowest = -(H - curve.cy) - 40;
      ctx.fillStyle = `rgb(${GREEN})`;
      const half = curve.reach * curve.f * 1.1;
      ctx.beginPath();
      outline(ctx, curve, -half, half, lowest, tall * 2);
      ctx.fill();
      const wide = tall * 1.3;
      const drift = time * 7;
      const first = Math.floor((-half - drift) / wide);
      const last = Math.ceil((half - drift) / wide);
      for (let i = first; i <= last; i++) {
        const left = i * wide + drift;
        for (let k = 1; k * tall > lowest; k--) {
          // Slow waves that never line up the same way twice.
          const wave =
            Math.sin(i * 1.9 + k * 0.7 + time * 0.34) +
            Math.sin(i * 0.6 - k * 1.7 - time * 0.23) +
            Math.sin(i * 3.1 + k * 2.3 + time * 0.17);
          const dx = left + wide / 2 - spot.x;
          const dy = (k + 0.5) * tall - spot.y;
          const lamp =
            spot.on * Math.exp(-(dx * dx + dy * dy) / (tall * 1.5) ** 2);
          const t = Math.max(-1, Math.min(1, wave / 2.4 + lamp * 1.6));
          const c =
            t < 0 ? mix(GREEN, DEEP, -t * 0.5) : mix(GREEN, PALE, t * 0.5);
          ctx.fillStyle = `rgb(${c})`;
          const inset = GAP / 2;
          ctx.beginPath();
          outline(
            ctx,
            curve,
            left + inset,
            left + wide - inset,
            k * tall + inset,
            (k + 1) * tall - (k === 1 ? 0 : inset),
          );
          ctx.fill();
        }
      }
    };

    let frame = 0;
    let seen = false;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!seen) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-6 * dt);
      spot.x += (target.x - spot.x) * k;
      spot.y += (target.y - spot.y) * k;
      spot.on += (target.on - spot.on) * k * 0.7;
      paint(reduced ? 0 : now / 1000);
    };

    layout();
    const size = new ResizeObserver(() => {
      layout();
      paint(reduced ? 0 : performance.now() / 1000);
    });
    size.observe(view);
    const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    watch.observe(view);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} className={s.endWall} aria-hidden />;
}
