"use client";

import { useEffect, useRef, useState } from "react";
import {
  about,
  contact,
  contactMethods,
  identity,
  services,
} from "@/data/portfolio";
import { apply, hold, useClip } from "./clips";
import { featured, piece, reel, type Film, type Piece } from "./content";
import { Frame } from "./Frame";
import { startLoading } from "./loading";
import { Process } from "./Process";
import { RawToFinal } from "./RawToFinal";
import { Rows } from "./Rows";
import { Services } from "./Services";
import { day } from "./wall/days";
import { startWall } from "./wall/engine";
import s from "./Sunlight.module.css";

type Open = (film: Film) => void;

function Big({
  film,
  label = "Watch with sound",
  sizes,
  onOpen,
}: {
  film: Piece;
  label?: string;
  sizes?: string;
  onOpen: Open;
}) {
  // The showreel waits until most of it is in view, so you see it start.
  const button = useClip("view", film === reel ? 0.6 : undefined);
  return (
    <button
      ref={button}
      type="button"
      className={s.big}
      style={{ "--ratio": film.ratio } as React.CSSProperties}
      onClick={() => onOpen(film)}
      aria-label={`Watch ${film.title} with sound`}
      data-fit={film === reel ? "" : undefined}
    >
      <Frame
        still={film.src}
        clip={film.src}
        from={film.from}
        small={film.small}
        sizes={
          sizes ??
          (film.ratio < 1
            ? "(max-width: 760px) 50vw, (max-width: 1000px) 25vw, 14vw"
            : "(max-width: 760px) 100vw, 66vw")
        }
      />
      <i className={s.play}>{label}</i>
    </button>
  );
}

export function Sunlight() {
  const page = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const player = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState<Film | null>(null);

  const open: Open = (film) => {
    setPlaying(film);
    player.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    hold(true);
  };
  const onClose = () => {
    setPlaying(null);
    document.documentElement.style.overflow = "";
    hold(false);
  };

  useEffect(() => startLoading(page.current!, apply), []);

  // Once the plain page is on the screen, bring in the wall behind it.
  useEffect(() => {
    let stop = () => {};
    const soon = setTimeout(() => {
      stop = startWall(
        page.current!,
        wall.current!,
        services.map((x) => x.title),
      );
    }, 60);
    return () => {
      clearTimeout(soon);
      stop();
    };
  }, []);

  // The menu lies on the wall at the top and gathers into a bar after that.
  useEffect(() => {
    const check = () => {
      bar.current!.dataset.small = String(scrollY > 24);
    };
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);

  const [email, whatsapp] = contactMethods;

  return (
    <div className={s.page} id="top" ref={page}>
      <div className={s.wall} ref={wall} aria-hidden />

      <header className={s.top} ref={bar}>
        <div>
          <a href="#top">{identity.name}</a>
          <nav aria-label="Primary">
            <a href="#work">Work</a>
            <a href="#services">Services</a>
            <a href="#about">About</a>
            <a href="#contact" className={s.contactLink}>
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className={s.hero} {...day("hero")} aria-labelledby="hello">
          <h1 id="hello" data-ink>
            I edit.
            <br />
            You get noticed.
          </h1>
          <i data-spot />
          <div className={s.intro}>
            <p data-ink>{identity.lead}</p>
            <button
              type="button"
              className={s.button}
              onClick={() => open(reel)}
            >
              Watch the showreel
            </button>
          </div>
        </section>

        <section className={s.show} {...day("reel")} aria-label="Showreel">
          <Big
            film={reel}
            sizes="(max-width: 760px) 100vw, 88vw"
            onOpen={open}
          />
          <i data-spot />
        </section>

        <div id="work">
          <h2 className={s.hidden}>Work</h2>
          {featured.map((f) => (
            <section
              key={f.day}
              className={s.piece}
              {...day(f.day)}
              data-tall={f.pieces.length > 1}
              aria-label={f.title}
            >
              <div className={s.films}>
                {f.pieces.map((p) => (
                  <Big
                    key={p.id}
                    film={p}
                    label={p.ratio < 1 ? "Play" : undefined}
                    onOpen={open}
                  />
                ))}
              </div>
              <div className={s.about}>
                <div data-ink>
                  <h3>{f.title}</h3>
                  <p>{f.line}</p>
                  <p>{f.text}</p>
                </div>
              </div>
              <i data-spot />
            </section>
          ))}
          <Rows onOpen={open} />
        </div>

        <RawToFinal onWatch={() => open(piece("iman"))} />
        <Process />
        <Services onOpen={open} />

        <section
          id="about"
          className={s.me}
          {...day("about")}
          aria-labelledby="about-title"
        >
          <h2 id="about-title" data-ink>
            I take ordinary footage and turn it into something people actually
            want to watch.
          </h2>
          <Big
            film={{ ...reel, src: "/gallery/cuts", small: false, from: 0 }}
            label="Watch the showreel"
            sizes="(max-width: 760px) 100vw, 50vw"
            onOpen={open}
          />
          <div className={s.story}>
            <i data-spot />
            <div data-ink>
              <p>
                I&rsquo;m {identity.name}, a video editor and motion designer.
                I&rsquo;ve been editing since 2023, for creators and brands.
              </p>
              <p>
                I get the story and the pacing right first. Then I add the
                graphics, colour and sound the video needs, and nothing it
                doesn&rsquo;t.
              </p>
              <p>
                I work in {new Intl.ListFormat("en-GB").format(about.toolkit)}.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className={s.contact} {...day("contact")}>
        <div data-ink>
          <h2>{contact.cta.replace("'", "’")}</h2>
          <p>Tell me what you&rsquo;re making and when you need it.</p>
        </div>
        <div className={s.ways}>
          <a className={s.button} href={email.href}>
            {email.value}
          </a>
          <a
            className={s.button}
            href={whatsapp.href}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp {whatsapp.value}
          </a>
        </div>
        <i data-spot />
        <div className={s.foot}>
          <span>{identity.name}, video editor and motion designer</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>

      <dialog
        ref={player}
        className={s.player}
        style={{ background: playing?.tint }}
        aria-label={playing?.title}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && player.current?.close()}
      >
        {playing && (
          <div style={{ "--ratio": playing.ratio } as React.CSSProperties}>
            <div className={s.playerBar}>
              <strong>{playing.title}</strong>
              <button type="button" onClick={() => player.current?.close()}>
                Close
              </button>
            </div>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${playing.youtubeId}?autoplay=1&rel=0&playsinline=1`}
              title={playing.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        )}
      </dialog>
    </div>
  );
}
