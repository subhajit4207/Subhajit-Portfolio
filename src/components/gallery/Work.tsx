"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { workRows, type Piece } from "./pieces";
import s from "./Gallery.module.css";

const play = (v: HTMLVideoElement | null) => {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    v?.play().catch(() => {});
};

/* With a mouse a video plays while you point at it. On a touch screen it plays
   while it is well inside the view. */
function Tile({
  piece,
  sizes,
  onOpen,
}: {
  piece: Piece;
  sizes: string;
  onOpen: (p: Piece) => void;
}) {
  const tile = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!piece.clip || matchMedia("(hover: hover)").matches) return;
    const watch = new IntersectionObserver(
      ([e]) =>
        e.intersectionRatio >= 0.75
          ? play(video.current)
          : video.current?.pause(),
      { threshold: [0, 0.75] },
    );
    watch.observe(tile.current!);
    return () => watch.disconnect();
  }, [piece.clip]);

  return (
    <button
      ref={tile}
      type="button"
      className={s.tile}
      style={
        {
          "--ratio": piece.ratio,
          "--glow": piece.glow,
        } as React.CSSProperties
      }
      onClick={() => onOpen(piece)}
      onPointerEnter={(e) => e.pointerType === "mouse" && play(video.current)}
      onPointerLeave={(e) =>
        e.pointerType === "mouse" && video.current?.pause()
      }
      onFocus={(e) =>
        e.currentTarget.matches(":focus-visible") && play(video.current)
      }
      onBlur={() => video.current?.pause()}
      aria-label={`Watch ${piece.title}, ${piece.line}`}
    >
      <span className={s.picture} data-in data-light={piece.glow}>
        <Image src={`/gallery/${piece.id}.jpg`} alt="" fill sizes={sizes} />
        {piece.clip && (
          <video
            ref={video}
            src={`/gallery/${piece.id}.mp4`}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            onPlaying={(e) => (e.currentTarget.dataset.on = "true")}
          />
        )}
        <i className={s.play} aria-hidden>
          Play
        </i>
      </span>
      <span className={s.name}>
        <b>{piece.title}</b> {piece.line}
      </span>
    </button>
  );
}

export function Work({ onOpen }: { onOpen: (p: Piece) => void }) {
  return (
    <section id="work" className={s.work} aria-labelledby="work-title">
      <div className={s.head}>
        <h2 id="work-title">Work</h2>
        <p>
          Ads, openers, promos and reels. Open any of them to watch with sound.
        </p>
      </div>
      {workRows.map((row) => (
        <div key={row.pieces[0].id} className={s[row.shape]}>
          {row.pieces.map((p, i) => (
            <Tile
              key={p.id}
              piece={p}
              onOpen={onOpen}
              sizes={
                row.shape === "four"
                  ? "(max-width: 800px) 50vw, 25vw"
                  : (row.shape === "bigLeft" && i === 0) ||
                      (row.shape === "bigRight" && i === 2)
                    ? "(max-width: 800px) 100vw, 66vw"
                    : row.shape === "level" && i === 0
                      ? "(max-width: 800px) 100vw, 50vw"
                      : "(max-width: 800px) 60vw, 33vw"
              }
            />
          ))}
        </div>
      ))}
    </section>
  );
}
