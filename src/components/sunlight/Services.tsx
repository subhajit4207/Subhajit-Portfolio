"use client";

import { useEffect, useState } from "react";
import { services } from "@/data/portfolio";
import { serviceVideos, type Film } from "./content";
import { Tile } from "./Rows";
import { day } from "./wall/days";
import { stage, touch } from "./wall/stage";
import s from "./Sunlight.module.css";

const all = services.map((service) => ({
  ...service,
  videos: serviceVideos[service.title] ?? [],
}));

/* Pick a kind of work and every video of that kind lies under it. The colour
   of the wall and the shape of the glass go with it (wall/days.ts). */
export function Services({ onOpen }: { onOpen: (film: Film) => void }) {
  const [on, setOn] = useState(0);

  useEffect(() => {
    stage.service = on;
    touch();
  }, [on]);

  /** The arrow keys go from one name to the next. */
  const keys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const last = all.length - 1;
    const to = {
      ArrowRight: on === last ? 0 : on + 1,
      ArrowLeft: on === 0 ? last : on - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setOn(to);
    (e.currentTarget.children[to] as HTMLElement).focus();
  };

  return (
    <section
      id="services"
      className={s.services}
      {...day("services")}
      aria-labelledby="services-title"
    >
      <div className={s.head}>
        <div data-ink>
          <h2 id="services-title">What I can edit for you</h2>
          <p>Pick a kind of video to see all of them.</p>
        </div>
        <i data-spot />
      </div>
      <div
        className={s.names}
        role="tablist"
        aria-labelledby="services-title"
        onKeyDown={keys}
      >
        {all.map(({ title }, i) => (
          <button
            key={title}
            type="button"
            role="tab"
            id={`service-${i}`}
            aria-controls={`videos-${i}`}
            aria-selected={i === on}
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
          >
            {title}
          </button>
        ))}
      </div>
      {all.map(({ title, description, videos }, i) => (
        <div
          key={title}
          role="tabpanel"
          id={`videos-${i}`}
          aria-labelledby={`service-${i}`}
          hidden={i !== on}
        >
          <p className={s.what} data-ink>
            {description}
          </p>
          <ul
            className={s.videos}
            data-tall={videos.every((v) => v.ratio < 1)}
            data-few={videos.length < 3}
          >
            {videos.map((v) => (
              <Tile key={v.id} piece={v} service={i} onOpen={onOpen} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
