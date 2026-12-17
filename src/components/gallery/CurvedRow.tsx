"use client";

import { useEffect, useRef, useState } from "react";
import { Watcher, lamps, lightOf, type Lamp, type Light } from "./glow";
import type { Piece } from "./pieces";
import { GAP, blank, near, outline, type Curve } from "./wall";
import s from "./Gallery.module.css";

/* A curved wall of videos. Every thin column of the canvas looks up the angle
   it faces, so the pictures bend and grow toward the edges. Width and height
   grow by the same amount, so a circle in a video stays a circle.

   At rest each video shows a slice, so more of the work fits. The row drifts
   on its own and the pieces nearest the middle play. It can be dragged, and it
   stops under the mouse, where the piece you point at opens to its full width.

   The wall goes on above and below the row as blank screens, lit by the colour
   of the video in their column. Every cut in a playing video sends a pulse of
   light up the wall. */

const DRIFT = 22; // px per second at the centre

type Tile = Piece & {
  still: HTMLCanvasElement | null;
  face: HTMLCanvasElement | null; // what you see: the still, or the video over it
  video: HTMLVideoElement | null;
  shown: number; // how far the video has faded in, 0 to 1
  start: number; // where it sits along the row, in px
  width: number;
  light: Light;
  watcher: Watcher;
  pulse: number[]; // the last cuts, on their way up the wall
  open: number; // 0 is the resting slice, 1 is the full picture
};

export function CurvedRow({
  pieces,
  onOpen,
}: {
  pieces: Piece[];
  onOpen: (piece: Piece) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const open = useRef(onOpen);
  open.current = onOpen;
  const [active, setActive] = useState<Piece | null>(null);
  const focus = useRef<string | null>(null);

  useEffect(() => {
    const view = canvas.current!;
    const ctx = view.getContext("2d")!;
    const wall = back.current!;
    const wtx = wall.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles: Tile[] = pieces.map((p) => ({
      ...p,
      still: null,
      face: null,
      video: null,
      shown: 0,
      start: 0,
      width: 0,
      light: lightOf(p.glow),
      watcher: new Watcher(),
      pulse: [0, 0, 0, 0, 0, 0],
      open: 0,
    }));

    let W = 0;
    let H = 0;
    let dpr = 1;
    let fine = 1; // the same, for the wall
    let tall = 0; // height of a picture at the centre
    let f = 1; // distance to the wall, in px
    let total = 1;
    let gone = false;
    let curve: Curve = { cx: 0, cy: 0, f: 1, reach: 0.68 };

    const place = () => {
      // The widest shape a resting piece may have, width / height.
      const slice = W < 480 ? 0.64 : W < 700 ? 0.84 : 1.02;
      total = 0;
      tiles.forEach((t) => {
        const rest = Math.min(t.ratio, slice);
        t.start = total;
        t.width = tall * (rest + (t.ratio - rest) * t.open);
        total += t.width + GAP;
      });
    };

    const layout = () => {
      const before = H * dpr;
      W = view.clientWidth;
      H = view.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      view.width = Math.round(W * dpr);
      view.height = Math.round(H * dpr);
      const reach = W < 700 ? 0.5 : 0.68; // half the angle you can see
      f = W / 2 / Math.tan(reach);
      tall = H / near(reach);
      // Its edges are soft, so it can be drawn a little coarser.
      fine = Math.min(1.5, dpr);
      wall.width = Math.round(wall.clientWidth * fine);
      wall.height = Math.round(wall.clientHeight * fine);
      const from = wall.getBoundingClientRect().top;
      const row = view.getBoundingClientRect();
      curve = { cx: W / 2, cy: row.top - from + H / 2, f, reach };
      place();
      if (H * dpr !== before) tiles.forEach(load);
    };

    // Stills are drawn once at the size they are needed, so they stay smooth.
    const load = (t: Tile) => {
      const img = new Image();
      img.decoding = "async";
      img.fetchPriority = "high";
      img.onload = () => {
        if (gone) return;
        const c = document.createElement("canvas");
        c.height = Math.round(Math.min(img.naturalHeight, H * dpr));
        c.width = Math.round(c.height * t.ratio);
        const k = Math.max(
          c.width / img.naturalWidth,
          c.height / img.naturalHeight,
        );
        const g = c.getContext("2d")!;
        g.imageSmoothingQuality = "high";
        g.drawImage(
          img,
          (c.width - img.naturalWidth * k) / 2,
          (c.height - img.naturalHeight * k) / 2,
          img.naturalWidth * k,
          img.naturalHeight * k,
        );
        t.still = c;
        t.face = document.createElement("canvas");
        t.face.width = c.width;
        t.face.height = c.height;
        t.face.getContext("2d")!.drawImage(c, 0, 0);
      };
      img.src = `/gallery/${t.id}.jpg`;
    };

    const wrap = (v: number) => ((v % total) + total) % total;
    let offset = 0;
    // Distance from the middle of the view to the middle of a piece.
    const away = (t: Tile) => {
      const d = wrap(t.start + t.width / 2 - offset);
      return d > total / 2 ? d - total : d;
    };
    const tileAt = (x: number) => {
      const along = wrap(offset + Math.atan((x - W / 2) / f) * f);
      return (
        tiles.find((t) => along >= t.start && along < t.start + t.width) ?? null
      );
    };

    let over: Tile | null = null;
    let anchor: Tile | null = null;
    const point = (t: Tile | null) => {
      if (t === over) return;
      over = t;
      anchor = t ?? anchor;
      setActive(t);
      view.style.cursor = t ? "pointer" : "";
    };

    // Which pieces play: the ones nearest the middle, or only the one you point
    // at. Videos load when they are first needed, never all at once.
    let blocked =
      reduced ||
      Boolean(
        (navigator as { connection?: { saveData?: boolean } }).connection
          ?.saveData,
      );
    const run = (now: number, dt: number) => {
      let playing: Tile[] = [];
      if (over) playing = [over];
      else if (!blocked && now - begun > 1300 && Math.abs(speed) < 90)
        playing = tiles
          .filter((t) => t.clip && Math.abs(away(t)) < curve.reach * f * 0.8)
          .sort((a, b) => Math.abs(away(a)) - Math.abs(away(b)))
          .slice(0, W < 700 ? 1 : 2);
      tiles.forEach((t) => {
        const on = Boolean(t.clip) && !reduced && playing.includes(t);
        if (on && !t.video) {
          t.video = document.createElement("video");
          Object.assign(t.video, {
            muted: true,
            loop: true,
            playsInline: true,
            src: `/gallery/${t.id}.mp4`,
          });
        }
        if (on && t.video!.paused)
          t.video!.play().catch((e: DOMException) => {
            if (e.name === "NotAllowedError") blocked = true;
          });
        const goal = on && t.video!.readyState >= 2 ? 1 : 0;
        const was = t.shown;
        t.shown += (goal - was) * (1 - Math.exp(-7 * dt));
        if (Math.abs(goal - t.shown) < 0.01) t.shown = goal;
        if (!t.face || !t.still || (!t.shown && !was)) return;
        const g = t.face.getContext("2d")!;
        g.globalAlpha = 1;
        g.drawImage(t.still, 0, 0);
        g.globalAlpha = t.shown;
        if (t.shown) g.drawImage(t.video!, 0, 0, t.face.width, t.face.height);
        else t.video?.pause();
        if (was === 1)
          t.pulse[0] = Math.max(t.pulse[0], t.watcher.look(t.face, now));
      });
    };

    // Open the piece under the mouse and close the rest, without letting the
    // piece itself move: everything else makes room around it.
    const stretch = (dt: number) => {
      if (!anchor) return;
      const d = away(anchor);
      let moving = false;
      tiles.forEach((t) => {
        const goal = t === over ? 1 : 0;
        if (t.open === goal) return;
        moving = true;
        t.open += (goal - t.open) * (reduced ? 1 : 1 - Math.exp(-9 * dt));
        if (Math.abs(goal - t.open) < 0.001) t.open = goal;
      });
      if (!moving) return;
      place();
      offset = wrap(anchor.start + anchor.width / 2 - d);
    };

    // `grow` opens the row from its middle line outward, without squashing it.
    const paint = (grow: number) => {
      ctx.clearRect(0, 0, view.width, view.height);
      const step = dpr > 1 ? 2 : 1;
      for (let px = 0; px < view.width; px += step) {
        const angle = Math.atan(((px + step / 2) / dpr - W / 2) / f);
        const along = wrap(offset + angle * f);
        const t = tiles.find(
          (q) => along > q.start - 2 && along < q.start + q.width + 2,
        );
        if (!t) continue;
        const src = t.face;
        // A little taller than it should be. The edges are trimmed below.
        const h = tall * near(angle) * grow * dpr + 4;
        const y = (view.height - h) / 2;
        if (!src) {
          ctx.fillStyle = `rgb(${t.light.map((v) => 255 - v * 0.45)})`;
          ctx.fillRect(px, y, step, h);
          continue;
        }
        const sw = src.width;
        const sh = src.height;
        const full = tall * t.ratio;
        const u =
          (along - t.start + (full - t.width) * (t.focus ?? 0.5)) / full;
        // How much of the picture this column covers shrinks toward the edges.
        const span = ((step / dpr) * sw) / near(angle) / full;
        ctx.drawImage(
          src,
          Math.max(0, Math.min(u * sw, sw - span)),
          (sh * (1 - grow)) / 2,
          Math.max(span, 0.5),
          sh * grow,
          px,
          y,
          step,
          h,
        );
      }
      // Trim every piece along its curve, so the edges are smooth.
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = "destination-in";
      ctx.beginPath();
      tiles.forEach((t) => {
        const left = away(t) - t.width / 2;
        const half = (tall / 2) * grow;
        outline(
          ctx,
          { ...curve, cy: H / 2 },
          left,
          left + t.width,
          -half,
          half,
        );
      });
      ctx.fill();
      ctx.restore();
    };

    // Where the mouse shines on the wall.
    const spot = { x: 0, y: 0, on: 0, goal: 0 };

    // The blank screens. They light up outward from the row as it opens.
    const paintWall = (ease: number, time: number, dt: number) => {
      wtx.setTransform(fine, 0, 0, fine, 0, 0);
      wtx.clearRect(0, 0, W, wall.height / fine);
      spot.on += (spot.goal - spot.on) * (1 - Math.exp(-5 * dt));
      const { cy, reach } = curve;
      const step = tall + GAP;
      const up = Math.ceil((cy + tall / 2) / step);
      tiles.forEach((t, i) => {
        const p = t.pulse;
        for (let k = p.length - 1; k > 0; k--)
          p[k] += (p[k - 1] - p[k]) * (1 - Math.exp(-9 * dt));
        p[0] *= Math.exp(-4 * dt);
        const middle = away(t);
        const left = middle - t.width / 2;
        const right = middle + t.width / 2;
        if (right / f < -reach || left / f > reach) return;
        for (let k = -1; k <= up; k++) {
          if (!k) continue;
          const far = Math.abs(k) - 1;
          const on = Math.max(0, Math.min(1, ease * (up + 1) - far));
          if (!on) continue;
          // The screens next to the row catch the most, and a slow wave runs up
          // the wall.
          const wave = 1 + 0.16 * Math.sin(time * 0.9 + i * 1.9 - k * 1.1);
          const dx = middle - spot.x;
          const dy = k * step - spot.y;
          const lamp =
            spot.on * Math.exp(-(dx * dx + dy * dy) / (tall * 1.1) ** 2);
          const power =
            (0.27 * wave + 0.38 * (p[far + 1] ?? 0)) * Math.pow(0.62, far) +
            0.1 * lamp;
          wtx.globalAlpha = on;
          blank(
            wtx,
            curve,
            left,
            right,
            k * step - tall / 2,
            k * step + tall / 2,
            t.light,
            power,
          );
        }
      });
      wtx.globalAlpha = 1;
    };

    // What the row throws on the rest of the page.
    const shine = (): Lamp[] => {
      if (!seen || !W) return [];
      const top = view.getBoundingClientRect().top + H / 2;
      return tiles.flatMap((t) => {
        const a = away(t) / f;
        if (Math.abs(a) > curve.reach + 0.3) return [];
        const n = near(a);
        return {
          light: t.light,
          power: 0.9,
          x: W / 2 + Math.tan(a) * f - (t.width * n) / 2,
          y: top - (tall * n) / 2,
          w: t.width * n,
          h: tall * n,
        };
      });
    };
    lamps.add(shine);

    let last = 0;
    let begun = 0;
    let speed = reduced ? 0 : DRIFT;
    let held: { x: number; moved: number } | null = null;
    let frame = 0;
    let seen = true;
    let keyed = false;
    let dragged = false;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!seen || !W) return;
      if (!begun) begun = last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = reduced ? 1 : Math.min(1, (now - begun) / 1800);
      const ease = 1 - Math.pow(1 - t, 4);

      stretch(dt);
      if (keyed && !focus.current) point(null);
      keyed = Boolean(focus.current);
      if (focus.current) {
        // Keyboard: bring the focused piece to the middle.
        const q = tiles.find((p) => p.id === focus.current)!;
        offset = wrap(offset + away(q) * (1 - Math.exp(-7 * dt)));
        point(q);
      } else if (!held) {
        const rest = reduced || over ? 0 : DRIFT;
        speed += (rest - speed) * (1 - Math.exp(-3.5 * dt));
        offset = wrap(offset + speed * dt + (1 - ease) * 1500 * dt);
      }
      run(now, dt);
      paint(reduced ? 1 : 0.35 + 0.65 * ease);
      paintWall(ease, reduced ? 0 : now / 1000, dt);

      if (over && label.current) {
        const turn = Math.max(-1.2, Math.min(1.2, away(over) / f));
        const x = W / 2 + Math.tan(turn) * f;
        const y =
          H / 2 + (tall * near(Math.max(-0.6, Math.min(0.6, turn)))) / 2 - 14;
        const half = label.current.offsetWidth / 2 + 12;
        label.current.style.transform = `translate(${Math.min(W - half, Math.max(half, x))}px, ${y}px) translate(-50%, -100%)`;
      }
    };

    const at = (e: MouseEvent) => {
      const r = view.getBoundingClientRect();
      const x = e.clientX - r.left;
      const a = Math.atan((x - W / 2) / f);
      const inside =
        Math.abs(e.clientY - r.top - H / 2) <= (tall * near(a)) / 2;
      return { x, tile: inside ? tileAt(x) : null };
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      held = { x: e.clientX, moved: 0 };
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (held) {
        const dx = e.clientX - held.x;
        held.x = e.clientX;
        held.moved += Math.abs(dx);
        if (held.moved > 6) {
          if (!view.hasPointerCapture(e.pointerId))
            view.setPointerCapture(e.pointerId);
          point(null);
          offset = wrap(offset - dx);
          speed = speed * 0.6 - dx * 60 * 0.4;
        }
        return;
      }
      if (e.pointerType === "mouse") point(at(e).tile);
    };
    const up = () => {
      dragged = Boolean(held && held.moved > 6);
      held = null;
    };
    // Opening on click, not on release: after a tap the browser still sends a
    // click, and that one would land on the player and close it.
    const click = (e: MouseEvent) => {
      const t = at(e).tile;
      if (!dragged && t) open.current(t);
    };
    const leave = () => {
      if (!held) point(null);
    };
    const hero = wall.closest<HTMLElement>("[data-hero]")!;
    const shineAt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = wall.getBoundingClientRect();
      const a = Math.atan((e.clientX - r.left - curve.cx) / f);
      spot.x = a * f;
      spot.y = (curve.cy - (e.clientY - r.top)) / near(a);
      spot.goal = 1;
    };
    const shineOff = () => {
      spot.goal = 0;
    };
    const cancel = () => {
      held = null;
    };

    layout();
    const size = new ResizeObserver(layout);
    size.observe(view);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      last = performance.now();
    });
    watch.observe(view);
    hero.addEventListener("pointermove", shineAt);
    hero.addEventListener("pointerleave", shineOff);
    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("click", click);
    view.addEventListener("pointerleave", leave);
    view.addEventListener("pointercancel", cancel);
    frame = requestAnimationFrame(loop);

    return () => {
      gone = true;
      lamps.delete(shine);
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      tiles.forEach((t) => t.video?.pause());
      hero.removeEventListener("pointermove", shineAt);
      hero.removeEventListener("pointerleave", shineOff);
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("click", click);
      view.removeEventListener("pointerleave", leave);
      view.removeEventListener("pointercancel", cancel);
    };
  }, [pieces]);

  return (
    <div className={s.row}>
      <canvas ref={back} className={s.wall} aria-hidden />
      <canvas ref={canvas} className={s.screens} aria-hidden />
      <span ref={label} className={s.tag} data-on={Boolean(active)} aria-hidden>
        <b>{active?.title}</b> {active?.line}
      </span>
      {/* The same pieces for keyboards and screen readers. */}
      <ul className={s.list}>
        {pieces.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onOpen(p)}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible"))
                  focus.current = p.id;
              }}
              onBlur={() => (focus.current = null)}
            >
              Watch {p.title}, {p.line}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
