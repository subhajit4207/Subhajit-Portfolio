"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { hasShowreel, identity, showreel } from "@/data/portfolio";
import { youtubeId } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { PlayGlyph } from "./Hero";

/**
 * The reel is the single biggest thing on the page. Nothing is fetched until
 * the visitor presses play: the YouTube iframe and the video source are both
 * mounted on demand, so the reel costs a poster image and nothing more.
 */
export function Showreel() {
  const [started, setStarted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const poster =
    showreel.poster ||
    (showreel.youtubeId
      ? `https://i.ytimg.com/vi/${youtubeId(showreel.youtubeId)}/maxresdefault.jpg`
      : "");

  const meta = [showreel.duration, showreel.year].filter(Boolean);

  const start = () => {
    setStarted(true);
    // Local files need an explicit nudge once the source is mounted.
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  };

  return (
    <section
      id="showreel"
      aria-labelledby="showreel-heading"
      className="band rail-top"
    >
      <div className="shell">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <Reveal variant="rise">
            <h2 id="showreel-heading" className="type-section text-bone">
              Showreel
            </h2>
          </Reveal>
          {meta.length ? (
            <Reveal variant="fade">
              <p className="type-slate">{meta.join("  /  ")}</p>
            </Reveal>
          ) : null}
        </div>

        <Reveal variant="wipe">
          <div className="well aspect-video w-full">
            {!hasShowreel ? (
              <EmptyReel />
            ) : started ? (
              showreel.youtubeId ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId(showreel.youtubeId)}?autoplay=1&rel=0`}
                  title={`${identity.name} showreel`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  ref={videoRef}
                  className="absolute inset-0 h-full w-full object-cover"
                  src={showreel.src}
                  poster={poster || undefined}
                  controls
                  playsInline
                  preload="none"
                />
              )
            ) : (
              <button
                type="button"
                onClick={start}
                className="group absolute inset-0 block h-full w-full"
                data-cursor="Play"
                aria-label={`Play the ${identity.name} showreel`}
              >
                {poster ? (
                  <Image
                    src={poster}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 84rem"
                    className="object-cover transition-transform duration-600 ease-cut motion-safe:group-hover:scale-[1.02]"
                  />
                ) : (
                  <span className="absolute inset-0 block bg-stage-riser" />
                )}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-stage-deep/35 transition-colors duration-400 group-hover:bg-stage-deep/20"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 grid place-items-center"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-bone/35 bg-stage-deep/40 backdrop-blur-sm transition-[transform,background-color,border-color] duration-400 ease-cut group-hover:border-tungsten group-hover:bg-tungsten motion-safe:group-hover:scale-105 md:h-20 md:w-20">
                    <PlayGlyph className="ml-0.5 h-4 w-4 text-bone transition-colors duration-400 group-hover:text-stage md:h-5 md:w-5" />
                  </span>
                </span>
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/**
 * Rendered until a reel is supplied. Set `src`/`poster` or `youtubeId` in
 * src/data/portfolio.ts and this is replaced by the real player.
 */
function EmptyReel() {
  return (
    <div className="absolute inset-0 grid place-items-center px-6">
      <div className="text-center">
        <span
          aria-hidden
          className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-stage-edge"
        >
          <PlayGlyph className="ml-0.5 h-3.5 w-3.5 text-bone-faint" />
        </span>
        <p className="type-body">The reel is being cut. Back shortly.</p>
      </div>
    </div>
  );
}
