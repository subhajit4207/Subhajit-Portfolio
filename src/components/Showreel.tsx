"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { hasShowreel, identity, showreel } from "@/data/portfolio";
import { youtubeId } from "@/lib/utils";
import { PlayGlyph } from "./Hero";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * The showreel in its own section: a large rounded card that plays a
 * muted preview once it's near the screen, and opens the full reel with
 * sound in a dialog. Nothing loads until the card is close to view.
 */

const reelId = showreel.youtubeId ? youtubeId(showreel.youtubeId) : "";

export function Showreel() {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPlaying(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [playing]);

  if (!hasShowreel) return null;

  return (
    <section id="showreel" aria-labelledby="showreel-heading" className="band">
      <div className="shell">
        <SectionHeading
          id="showreel-heading"
          label="showreel"
          title="A minute of my best cuts"
          intro="Short-form, YouTube, ads and motion graphics, cut together. Press play for the full reel with sound."
        />

        <Reveal variant="fade">
          <div ref={cardRef} className="card p-2 md:p-3">
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group relative block aspect-video w-full overflow-hidden rounded-[1.35rem] bg-canvas-deep"
              aria-label={`Play the ${identity.name} showreel with sound`}
              data-cursor="Play"
            >
              {near && reelId && !reduced && !playing ? (
                <iframe
                  title="Showreel preview"
                  tabIndex={-1}
                  className="pointer-events-none absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 scale-[1.2]"
                  src={`https://www.youtube-nocookie.com/embed/${reelId}?autoplay=1&mute=1&loop=1&playlist=${reelId}&controls=0&disablekb=1&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&fs=0`}
                  allow="autoplay; encrypted-media"
                />
              ) : showreel.poster ? (
                <Image src={showreel.poster} alt="" fill sizes="(max-width: 768px) 100vw, 84rem" className="object-cover" />
              ) : null}

              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-canvas-deep/80 via-transparent to-transparent" />

              <span className="absolute bottom-4 left-4 flex items-center gap-3 md:bottom-8 md:left-8">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-ink text-canvas-deep shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)] transition-transform duration-400 ease-cut group-hover:scale-110 md:h-20 md:w-20">
                  <PlayGlyph className="ml-1 h-4 w-4 md:h-5 md:w-5" />
                </span>
                <span className="text-left">
                  <span className="block text-lg font-extrabold tracking-tight text-ink md:text-2xl">
                    Play with sound
                  </span>
                  <span className="type-mono">(full showreel)</span>
                </span>
              </span>
            </button>
          </div>
        </Reveal>
      </div>

      <AnimatePresence>
        {playing && reelId ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${identity.name} showreel`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] grid place-items-center bg-canvas-deep/90 p-4 backdrop-blur-md md:p-10"
            onClick={() => setPlaying(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
              className="relative w-full max-w-6xl overflow-hidden rounded-card bg-black"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="aspect-video">
                <iframe
                  className="h-full w-full"
                  title={`${identity.name} showreel`}
                  src={`https://www.youtube-nocookie.com/embed/${reelId}?autoplay=1&rel=0&modestbranding=1`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </motion.div>
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="btn btn-solid absolute right-4 top-4 md:right-8 md:top-8"
            >
              Close
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
