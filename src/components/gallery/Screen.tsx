"use client";

import { useEffect, useRef } from "react";
import s from "./Gallery.module.css";

/* Quick cuts from the work, always running while it is in view. */
export function Screen({ onOpen }: { onOpen: () => void }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = video.current!;
    const watch = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.2 },
    );
    watch.observe(v);
    return () => watch.disconnect();
  }, []);

  return (
    <button
      type="button"
      className={s.screen}
      onClick={onOpen}
      data-light="live"
    >
      <video
        ref={video}
        src="/gallery/cuts.mp4"
        poster="/gallery/cuts.jpg"
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
      />
      <span className={s.button}>Watch the showreel</span>
    </button>
  );
}
