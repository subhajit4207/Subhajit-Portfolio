"use client";

import { useEffect, useRef, useState } from "react";
import {
  about,
  contact,
  contactMethods,
  identity,
  showreel,
} from "@/data/portfolio";
import { Backdrop } from "./Backdrop";
import { CurvedRow } from "./CurvedRow";
import { EndWall } from "./EndWall";
import { pieces } from "./pieces";
import { Process } from "./Process";
import { RawToFinal } from "./RawToFinal";
import { Screen } from "./Screen";
import { Services } from "./Services";
import { Work } from "./Work";
import s from "./Gallery.module.css";

type Playing = { youtubeId: string; title: string; ratio: number };

export function Gallery() {
  const page = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const player = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);

  const open = (video: Playing) => {
    setPlaying(video);
    player.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const openReel = () =>
    open({ youtubeId: showreel.youtubeId, title: "Showreel", ratio: 16 / 9 });
  const onClose = () => {
    setPlaying(null);
    document.documentElement.style.overflow = "";
  };

  // Pictures further down open from their middle line, like the row at the top.
  // Without this script they are simply there.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      (seen) =>
        seen.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).dataset.in = "true";
          watch.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    page.current!.querySelectorAll<HTMLElement>("[data-in]").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.dataset.in = "wait";
      watch.observe(el);
    });
    return () => watch.disconnect();
  }, []);

  // The menu is see-through at the very top and white after that.
  useEffect(() => {
    const check = () => {
      bar.current!.dataset.solid = String(scrollY > 24);
    };
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);

  const [email, whatsapp] = contactMethods;

  return (
    <div className={s.page} id="top" ref={page}>
      <Backdrop />
      <header className={s.top} ref={bar}>
        <a href="#top">{identity.name}</a>
        <nav aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#contact" className={s.pill}>
            Contact
          </a>
        </nav>
      </header>

      <main>
        <div className={s.hero} data-hero>
          <div className={s.words}>
            <h1>
              I edit.
              <br />
              You get noticed.
            </h1>
            <p>Ads, reels, YouTube videos and motion graphics.</p>
            <button type="button" className={s.button} onClick={openReel}>
              Watch the showreel
            </button>
          </div>
          <CurvedRow pieces={pieces} onOpen={open} />
        </div>

        <Work onOpen={open} />
        <RawToFinal
          onWatch={() => open(pieces.find((p) => p.id === "vireon")!)}
        />
        <Process />
        <Services />

        <section id="about" className={s.about} aria-labelledby="about-title">
          <h2 id="about-title">
            I take ordinary footage and turn it into something people actually
            want to watch.
          </h2>
          <div className={s.me}>
            <Screen onOpen={openReel} />
            <div>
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

      <footer id="contact" className={s.contact}>
        <EndWall />
        <h2>{contact.cta.replace("'", "’")}</h2>
        <p>Tell me what you&rsquo;re making and when you need it.</p>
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
        <div className={s.foot}>
          <span>{identity.name}</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>

      <dialog
        ref={player}
        className={s.player}
        aria-label={playing?.title}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && player.current?.close()}
      >
        {playing && (
          <div
            className={s.frame}
            style={{ "--ratio": playing.ratio } as React.CSSProperties}
          >
            <div className={s.bar}>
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
