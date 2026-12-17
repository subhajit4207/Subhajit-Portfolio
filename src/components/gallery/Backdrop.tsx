"use client";

import { useEffect, useRef } from "react";
import { Watcher, lamps, lightOf, type Lamp } from "./glow";
import { pieces } from "./pieces";
import { GAP, blank, near, type Curve } from "./wall";
import s from "./Gallery.module.css";

/* The wall of blank screens goes on behind the whole page. It drifts sideways,
   and glides past a little slower than the page, so its lines bend one way as
   they come up and the other way as they leave.

   Any box marked data-light shines on the screens around it: data-light holds a
   colour, or "live" to follow the video inside it. A box whose video is playing
   shines brighter. data-dark is the share of the box, from the left, that does
   not shine at all.

   Screens that no video reaches light up now and then by themselves, each in the
   colour of one of the projects. */

const colours = pieces.map((p) => lightOf(p.glow));
/** A number from 0 to 1 that always belongs to the same screen. */
const own = (col: number, row: number, salt: number) => {
  const n = Math.sin(col * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const ctx = view.getContext("2d")!;
    const page = view.parentElement!;
    const hero = page.querySelector<HTMLElement>("[data-hero]")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const seen = new Set<HTMLElement>();
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) seen.add(el);
          else seen.delete(el);
        }),
      { rootMargin: "240px" },
    );
    page
      .querySelectorAll<HTMLElement>("[data-light]")
      .forEach((b) => watch.observe(b));
    const watchers = new WeakMap<HTMLElement, Watcher>();
    const powers = new WeakMap<HTMLElement, number>();

    let W = 0;
    let H = 0;
    let dpr = 1;
    let curve: Curve = { cx: 0, cy: 0, f: 1, reach: 0.5 };
    let wide = 1;
    let tall = 1;
    const layout = () => {
      W = view.clientWidth;
      H = view.clientHeight;
      dpr = Math.min(1.5, devicePixelRatio || 1);
      view.width = Math.round(W * dpr);
      view.height = Math.round(H * dpr);
      const reach = W < 700 ? 0.42 : 0.6;
      curve = { cx: W / 2, cy: H / 2, f: W / 2 / Math.tan(reach), reach };
      wide = Math.max(150, Math.min(300, W / 6));
      tall = wide * 0.78;
    };
    layout();
    const size = new ResizeObserver(layout);
    size.observe(view);

    const gather = (now: number, dt: number) => {
      const all: Lamp[] = [];
      seen.forEach((box) => {
        const video = Array.from(box.querySelectorAll("video")).find(
          (v) => !v.paused && v.readyState > 1,
        );
        let light;
        if (box.dataset.light === "live") {
          let watcher = watchers.get(box);
          if (!watcher) watchers.set(box, (watcher = new Watcher(colours)));
          if (video) watcher.look(video, now);
          watcher.ease(dt);
          light = watcher.light;
        } else light = lightOf(box.dataset.light!);
        const goal = box.dataset.in === "wait" ? 0 : video ? 1.25 : 0.9;
        const was = powers.get(box) ?? 0;
        const power = was + (goal - was) * (1 - Math.exp(-3 * dt));
        powers.set(box, power);
        const r = box.getBoundingClientRect();
        const dark = r.width * Number(box.dataset.dark ?? 0);
        all.push({
          light,
          power,
          x: r.left + dark,
          y: r.top,
          w: r.width - dark,
          h: r.height,
        });
      });
      lamps.forEach((get) => all.push(...get()));
      return all;
    };

    // Each screen remembers its light, and takes a moment to change.
    const screens = new Map<string, { light: number[]; at: number }>();
    let frame = 0;
    let last = performance.now();
    let count = 0;

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      count++;
      const time = reduced ? 0 : now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const start = hero.getBoundingClientRect().bottom;
      if (start > H) return;

      const all = gather(now, dt);
      const stepX = wide + GAP;
      const stepY = tall + GAP;
      const drift = time * 7;
      const scroll = scrollY * 0.82;
      const half = curve.reach * curve.f;
      const k = 1 - Math.exp(-8 * dt);
      for (
        let row = Math.floor((scroll - H / 2) / stepY);
        row * stepY < scroll + H / 2;
        row++
      ) {
        const down = row * stepY - scroll;
        for (
          let col = Math.floor((-half - drift) / stepX);
          col * stepX + drift < half;
          col++
        ) {
          const left = col * stepX + drift;
          const angle = (left + wide / 2) / curve.f;
          const x = curve.cx + Math.tan(angle) * curve.f;
          const y = curve.cy + (down + tall / 2) * near(angle);
          const on = Math.min(1, Math.max(0, (y - start) / 180));
          if (!on) continue;

          const sum = [0, 0, 0];
          for (const l of all) {
            const dx = Math.max(l.x - x, 0, x - l.x - l.w);
            const dy = Math.max(l.y - y, 0, y - l.y - l.h);
            const share = Math.exp(-(dx * dx + dy * dy) / 170 ** 2) * l.power;
            if (share > 0.01)
              for (let i = 0; i < 3; i++) sum[i] += l.light[i] * share;
          }
          // Two colours that meet would make grey, so leave the grey out. And
          // however many lamps are near, a screen only gets so bright.
          const grey = Math.min(sum[0], sum[1], sum[2]);
          const most = (Math.max(sum[0], sum[1], sum[2]) - grey) / 255;
          const soft = most ? (0.24 * (1 - Math.exp(-1.1 * most))) / most : 0;
          // How far this screen is switched on by itself: mostly not at all.
          const round = time / (9 + 7 * own(col, row, 1)) + own(col, row, 2);
          const idle =
            Math.max(0, Math.sin((round % 1) * Math.PI * 2) - 0.35) * 0.15;
          const tint =
            colours[
              Math.floor(own(col, row, Math.floor(round)) * colours.length)
            ];
          const free = idle * Math.max(0, 1 - most * 4);
          const key = `${col},${row}`;
          let screen = screens.get(key);
          if (!screen) {
            screen = {
              light: sum.map((v, i) => (v - grey) * soft + tint[i] * free),
              at: 0,
            };
            screens.set(key, screen);
          }
          screen.at = count;
          for (let i = 0; i < 3; i++)
            screen.light[i] +=
              ((sum[i] - grey) * soft + tint[i] * free - screen.light[i]) * k;
          // A slow wave, so the wall is never quite still.
          const wave = Math.sin(col * 1.7 + row * 2.3 + time * 0.6);
          ctx.globalAlpha = on;
          blank(
            ctx,
            curve,
            left,
            left + wide,
            -down - tall,
            -down,
            screen.light,
            1 + wave * 0.22,
          );
        }
      }
      ctx.globalAlpha = 1;
      if (count % 300 === 0)
        screens.forEach((v, key) => {
          if (v.at < count - 5) screens.delete(key);
        });
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className={s.backdrop} aria-hidden />;
}
