"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { beforeAfter } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * Before/after video slider: the raw clip and the finished edit play in
 * sync, stacked, and a drag handle wipes between them. Hidden until
 * `beforeAfter` is set in src/data/portfolio.ts.
 *
 * The handle is a real range input, so it drags with a pointer or finger,
 * moves with the arrow keys and is announced by screen readers. The videos
 * only load once the section nears the screen and pause when it leaves.
 */
export function BeforeAfter() {
  const [position, setPosition] = useState(50);
  const [near, setNear] = useState(false);
  const [sound, setSound] = useState(false);
  const reduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLVideoElement>(null);
  const afterRef = useRef<HTMLVideoElement>(null);

  // Load when close to view; play only while visible.
  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
        const videos = [beforeRef.current, afterRef.current];
        for (const video of videos) {
          if (!video) continue;
          if (entry.isIntersecting && !reduced) void video.play().catch(() => {});
          else video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near, reduced]);

  // Keep the raw clip locked to the finished one.
  useEffect(() => {
    if (!near) return;
    let raf = 0;
    const sync = () => {
      raf = requestAnimationFrame(sync);
      const a = afterRef.current;
      const b = beforeRef.current;
      if (!a || !b || a.readyState < 2 || b.readyState < 2) return;
      if (Math.abs(b.currentTime - a.currentTime) > 0.08) b.currentTime = a.currentTime;
      if (a.paused !== b.paused) {
        if (a.paused) b.pause();
        else void b.play().catch(() => {});
      }
    };
    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [near]);

  useEffect(() => {
    if (afterRef.current) afterRef.current.muted = !sound;
  }, [sound]);

  if (!beforeAfter) return null;

  return (
    <section id="before-after" aria-labelledby="before-after-heading" className="band">
      <div className="shell">
        <SectionHeading
          id="before-after-heading"
          label="before / after"
          title="Same footage. Different story."
          intro={beforeAfter.caption}
        />

        <Reveal variant="wipe">
          <div className="card p-2 md:p-3">
            <div ref={frameRef} className="well relative aspect-video w-full select-none">
              {/* Finished edit underneath, full width. */}
              <video
                ref={afterRef}
                src={near ? beforeAfter.after : undefined}
                poster={beforeAfter.poster}
                muted
                loop
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* Raw clip on top, cropped to the left of the handle. */}
              <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
                <video
                  ref={beforeRef}
                  src={near ? beforeAfter.before : undefined}
                  poster={beforeAfter.poster}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <span aria-hidden className="type-slate absolute left-4 top-4 rounded-full bg-canvas-deep/70 px-3 py-1.5 text-ink backdrop-blur-sm">
                {beforeAfter.beforeLabel}
              </span>
              <span aria-hidden className="type-slate absolute right-4 top-4 rounded-full bg-canvas-deep/70 px-3 py-1.5 text-iris backdrop-blur-sm">
                {beforeAfter.afterLabel}
              </span>

              {/* Divider and handle follow the input value. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-gradient-to-b from-ultra to-iris shadow-[0_0_16px_rgba(63,208,201,0.7)]"
                style={{ left: `${position}%` }}
              >
                <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ultra/60 bg-canvas-deep/70 shadow-[0_0_24px_rgba(63,208,201,0.45)] backdrop-blur-sm">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-ink" strokeWidth={1.6}>
                    <path d="M9.5 8 6 12l3.5 4M14.5 8l3.5 4-3.5 4" />
                  </svg>
                </span>
              </span>

              <label className="absolute inset-0 cursor-ew-resize">
                <span className="sr-only">
                  Drag to compare the {beforeAfter.beforeLabel} and {beforeAfter.afterLabel} versions
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={position}
                  onChange={(event) => setPosition(Number(event.target.value))}
                  className="h-full w-full cursor-ew-resize opacity-0"
                />
              </label>

              <button
                type="button"
                onClick={() => setSound((on) => !on)}
                className="absolute bottom-4 right-4 z-10 rounded-full bg-canvas-deep/70 px-4 py-2 text-sm font-semibold text-ink backdrop-blur-sm transition-colors duration-250 hover:bg-iris hover:text-canvas-deep"
                aria-pressed={sound}
              >
                {sound ? "Sound on" : "Sound off"}
              </button>
            </div>
          </div>
        </Reveal>

        <p className="type-mono mt-4 text-center">(drag the handle to compare)</p>
      </div>
    </section>
  );
}
