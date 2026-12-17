"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { services } from "@/data/portfolio";
import { servicePictures } from "./pieces";
import s from "./Gallery.module.css";

const all = services.map((service) => ({
  ...service,
  ...(servicePictures[service.title] ?? servicePictures.Ads),
}));

/* The screen goes through the services by itself until you pick one. */
export function Services() {
  const [on, setOn] = useState(0);
  const [picked, setPicked] = useState(false);
  const [seen, setSeen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const pick = (i: number) => {
    setPicked(true);
    setOn(i);
  };

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), {
      threshold: 0.3,
    });
    watch.observe(panel.current!);
    return () => watch.disconnect();
  }, []);

  // Only the clip that is showing plays, and only while you can see it.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.current!.querySelectorAll("video").forEach((v) => {
      if (seen && !still && v.parentElement!.dataset.on === "true")
        v.play().catch(() => {});
      else v.pause();
    });
    if (!seen || still || picked) return;
    const next = setTimeout(() => setOn((on + 1) % all.length), 3800);
    return () => clearTimeout(next);
  }, [on, seen, picked]);

  return (
    <section
      id="services"
      className={s.services}
      aria-labelledby="services-title"
    >
      <div className={s.names}>
        <h2 id="services-title">What I can edit for you</h2>
        <ul>
          {all.map(({ title }, i) => (
            <li key={title}>
              <button
                type="button"
                aria-pressed={i === on}
                onPointerMove={(e) => e.pointerType === "mouse" && pick(i)}
                onClick={() => pick(i)}
                onFocus={(e) =>
                  e.currentTarget.matches(":focus-visible") && pick(i)
                }
              >
                {title}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.shown}>
        <div
          ref={panel}
          className={s.panel}
          data-light={all[on].glow}
          aria-hidden
        >
          {all.map(({ title, still, clip, at }, i) => (
            <div key={title} data-on={i === on}>
              <Image
                src={`/gallery/${still}.jpg`}
                alt=""
                fill
                sizes="(max-width: 800px) 100vw, 50vw"
                loading="eager"
                style={{ objectPosition: at }}
              />
              {clip && (
                <video
                  src={`/gallery/${clip}.mp4`}
                  muted
                  loop
                  playsInline
                  preload="none"
                  tabIndex={-1}
                  style={{ objectPosition: at }}
                  onPlaying={(e) => (e.currentTarget.dataset.on = "true")}
                />
              )}
            </div>
          ))}
        </div>
        <div className={s.texts}>
          {all.map(({ title, description }, i) => (
            <p key={title} data-on={i === on}>
              {description}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
