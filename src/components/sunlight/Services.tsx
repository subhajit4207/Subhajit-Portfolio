"use client";

import { useEffect, useRef, useState } from "react";
import { services } from "@/data/portfolio";
import { latest, want } from "./clips";
import { servicePictures } from "./content";
import { Frame } from "./Frame";
import { day } from "./wall/days";
import { reducedMotion, stage, touch } from "./wall/stage";
import s from "./Sunlight.module.css";

const all = services.map((service) => ({
  ...service,
  ...(servicePictures[service.title] ?? servicePictures.Ads),
}));

/* Goes through the services by itself until you pick one. The colour of the
   wall and the shape of the glass go with it (wall/days.ts). */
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
    const watch = new IntersectionObserver(
      (steps) => setSeen(latest(steps).isIntersecting),
      { threshold: 0.3 },
    );
    watch.observe(panel.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    stage.service = on;
    touch();
    panel.current!
      .querySelectorAll("video")
      .forEach((v, i) => want(v, seen && i === on));
    if (!seen || picked || reducedMotion()) return;
    // Wait while the player is open.
    const next = setInterval(() => {
      if (!stage.paused) setOn((on + 1) % all.length);
    }, 3800);
    return () => clearInterval(next);
  }, [on, seen, picked]);

  return (
    <section
      id="services"
      className={s.services}
      {...day("services")}
      aria-labelledby="services-title"
    >
      <div className={s.names}>
        <h2 id="services-title" data-ink>
          What I can edit for you
        </h2>
        <ul>
          {all.map(({ title }, i) => (
            <li key={title}>
              <button
                type="button"
                aria-pressed={i === on}
                data-ink="name"
                data-service={i}
                onPointerMove={(e) =>
                  e.pointerType === "mouse" && i !== on && pick(i)
                }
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
        <div className={s.texts}>
          {all.map(({ title, description }, i) => (
            <p key={title} data-on={i === on} data-ink="text" data-service={i}>
              {description}
            </p>
          ))}
        </div>
      </div>
      <div className={s.shown}>
        <div ref={panel} className={s.panel} aria-hidden>
          {all.map(({ title, still, clip, at }, i) => (
            <div key={title} data-on={i === on}>
              <Frame
                kind="service"
                service={i}
                still={still}
                clip={clip}
                at={at}
                sizes="(max-width: 760px) 100vw, 55vw"
              />
            </div>
          ))}
        </div>
        <i data-spot />
      </div>
    </section>
  );
}
