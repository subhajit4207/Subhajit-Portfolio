"use client";

import { useEffect, useRef, useState } from "react";
import { early, latest, want } from "./clips";
import { piece } from "./content";
import { Frame } from "./Frame";
import { day } from "./wall/days";
import { reducedMotion, smooth, stage, tick, touch } from "./wall/stage";
import s from "./Sunlight.module.css";

/* The same clip twice, kept in step. The slider decides how much of the raw
   footage covers the finished version. */
export function RawToFinal({ onWatch }: { onWatch: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(50);
  const at = useRef(50);
  const used = useRef(false);
  const move = (to: number) => {
    at.current = to;
    setSplit(to);
  };

  useEffect(() => {
    stage.split = split;
    touch();
  }, [split]);

  useEffect(() => {
    const el = box.current!;
    const raw = el.querySelector<HTMLVideoElement>("[data-picture=raw] video")!;
    const final = el.querySelector<HTMLVideoElement>(
      "[data-picture=final] video",
    )!;
    const sync = () => {
      if (Math.abs(raw.currentTime - final.currentTime) > 0.07)
        raw.currentTime = final.currentTime;
    };
    final.addEventListener("timeupdate", sync);
    const rest = [early(raw), early(final)];

    // The first time it is well in view, the line moves a little to show that
    // it can.
    let stop = () => {};
    const watch = new IntersectionObserver(
      (steps) => {
        const e = latest(steps);
        want(raw, e.isIntersecting);
        want(final, e.isIntersecting);
        if (e.intersectionRatio < 0.8 || used.current || reducedMotion())
          return;
        used.current = true;
        let t = 0;
        let last = 50;
        stop = tick((_, dt) => {
          t += dt / 2.4;
          const now =
            50 + 16 * Math.sin(6.2832 * smooth(t)) * (1 - 0.35 * smooth(t));
          // Someone took hold of it.
          if (at.current !== last) return stop();
          last = t < 1 ? now : 50;
          move(last);
          if (t >= 1) stop();
        });
      },
      { threshold: [0, 0.8] },
    );
    watch.observe(el);
    return () => {
      stop();
      watch.disconnect();
      rest.forEach((stop) => stop());
      final.removeEventListener("timeupdate", sync);
    };
  }, []);

  return (
    <section className={s.raw} {...day("raw")} aria-labelledby="raw-title">
      <div className={s.head}>
        <div data-ink>
          <h2 id="raw-title">Raw to final</h2>
          <p>
            Drag the glass. The plain footage is on the left, and my finished
            opener for Vireon is on the right.
          </p>
        </div>
        <button type="button" className={s.button} onClick={onWatch}>
          Watch it with sound
        </button>
      </div>
      <div
        ref={box}
        className={s.compare}
        data-compare
        style={{ "--split": `${split}%` } as React.CSSProperties}
      >
        <Frame
          kind="final"
          still={piece("vireon").src}
          clip={piece("vireon").src}
          sizes="(max-width: 760px) 100vw, 80vw"
        />
        <Frame
          kind="raw"
          still="/gallery/vireon-raw"
          clip="/gallery/vireon-raw"
          sizes="(max-width: 760px) 100vw, 80vw"
        />
        <span className={s.side} data-side="raw">
          Raw
        </span>
        <span className={s.side} data-side="final">
          Final
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={split}
          onChange={(e) => {
            used.current = true;
            move(Number(e.target.value));
          }}
          aria-label="Compare the raw footage with the final edit"
          aria-valuetext={`${Math.round(split)}% raw footage`}
        />
        <span className={s.handle} aria-hidden>
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>
    </section>
  );
}
