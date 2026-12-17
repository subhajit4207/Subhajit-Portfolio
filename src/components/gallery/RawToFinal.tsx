"use client";

import { useEffect, useRef, useState } from "react";
import { near, outline } from "./wall";
import s from "./Gallery.module.css";

/* One big screen on the curved wall, with the same clip on it twice, kept in
   step. The slider decides how much of the raw footage covers the finished
   version. */

const REACH = 0.3; // half the angle the screen takes up
const WIDE = 1280;
const HIGH = 720;

export function RawToFinal({ onWatch }: { onWatch: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const raw = useRef<HTMLVideoElement>(null);
  const final = useRef<HTMLVideoElement>(null);
  const [split, setSplit] = useState(50);
  const cut = useRef(split);
  cut.current = split;

  useEffect(() => {
    const view = canvas.current!;
    const ctx = view.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // What each side shows: its first picture, then the video.
    const sides = [raw.current!, final.current!].map((video) => {
      const face = document.createElement("canvas");
      face.width = WIDE;
      face.height = HIGH;
      const g = face.getContext("2d")!;
      const first = new Image();
      first.onload = () => g.drawImage(first, 0, 0, WIDE, HIGH);
      first.src = video.poster;
      return { video, face, g };
    });

    let dpr = 1;
    const layout = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      view.width = Math.round(view.clientWidth * dpr);
      view.height = Math.round(view.clientHeight * dpr);
    };
    layout();

    const paint = () => {
      const W = view.width;
      const H = view.height;
      const f = W / 2 / Math.tan(REACH);
      const tall = H / near(REACH);
      const wall = 2 * REACH * f;
      // Fill the screen. A squeeze too small to see saves the words near the top
      // and bottom edges.
      const scale = Math.max(wall / WIDE, tall / HIGH);
      const high = Math.min(HIGH, (tall / scale) * 1.06);
      const from = (WIDE - wall / scale) / 2;
      const at = (cut.current / 100) * W;
      const step = dpr > 1 ? 2 : 1;
      ctx.clearRect(0, 0, W, H);
      for (let x = 0; x < W; x += step) {
        const angle = Math.atan((x - W / 2) / f);
        const n = near(angle);
        ctx.drawImage(
          sides[x < at ? 0 : 1].face,
          from + (angle * f + wall / 2) / scale,
          (HIGH - high) / 2,
          step / n / scale,
          high,
          x,
          (H - tall * n) / 2 - 2,
          step,
          tall * n + 4,
        );
      }
      const h = tall * near(Math.atan((at - W / 2) / f));
      ctx.fillStyle = "#fff";
      ctx.fillRect(at - 2 * dpr, (H - h) / 2, 4 * dpr, h);
      // Trim it along the curve, so the edges are smooth.
      ctx.globalCompositeOperation = "destination-in";
      ctx.beginPath();
      outline(
        ctx,
        { cx: W / 2, cy: H / 2, f, reach: REACH },
        -wall,
        wall,
        -tall / 2,
        tall / 2,
      );
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    };

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      sides.forEach(({ video, g }) => {
        if (video.readyState > 1) g.drawImage(video, 0, 0, WIDE, HIGH);
      });
      paint();
    };
    const size = new ResizeObserver(layout);
    size.observe(view);
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
      sides.forEach(({ video }) => {
        if (e.isIntersecting && !still) video.play().catch(() => {});
        else video.pause();
      });
    });
    watch.observe(view);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
    };
  }, []);

  const sync = () => {
    const a = raw.current!;
    const b = final.current!;
    if (Math.abs(a.currentTime - b.currentTime) > 0.07)
      a.currentTime = b.currentTime;
  };

  return (
    <section className={s.raw} aria-labelledby="raw-title">
      <div className={s.head}>
        <h2 id="raw-title">Raw to final</h2>
        <p>
          Drag the line. The plain footage is on the left, and my finished
          opener for Vireon is on the right.{" "}
          <button type="button" onClick={onWatch}>
            Watch it with sound
          </button>
        </p>
      </div>
      <div className={s.compare} data-light="#bfff12" data-dark={split / 100}>
        {[
          { side: final, id: "vireon", onTimeUpdate: sync },
          { side: raw, id: "vireon-raw" },
        ].map(({ side, id, onTimeUpdate }) => (
          <video
            key={id}
            ref={side}
            src={`/gallery/${id}.mp4`}
            poster={`/gallery/${id}.jpg`}
            onTimeUpdate={onTimeUpdate}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            aria-hidden
          />
        ))}
        <canvas ref={canvas} aria-hidden />
        <span className={s.handle} style={{ left: `${split}%` }} aria-hidden />
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Compare the raw footage with the final edit"
          aria-valuetext={`${Math.round(split)}% raw footage`}
        />
      </div>
    </section>
  );
}
