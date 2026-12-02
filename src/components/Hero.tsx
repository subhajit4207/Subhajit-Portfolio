"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { about, identity } from "@/data/portfolio";
import { createParticleForm, type ParticleForm } from "./particleForm";

/**
 * The opening screen: a deep-teal frame with a glowing particle form at
 * its heart and the headline split around it — the first line on the
 * left, the second stepping out to the right. The form breathes, scatters
 * from the pointer, and dissolves outward as the page scrolls.
 */

const ease = [0.22, 1, 0.36, 1] as const;
const container: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const rise: Variants = {
  hidden: { y: "105%" },
  shown: { y: "0%", transition: { duration: 1, ease } },
};
const settle: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: 0.55 } },
};

const lines = (about.pullQuote || identity.name).split(/(?<=[.!?])\s+/);
const clamp = (v: number) => Math.min(Math.max(v, 0), 1);

export function Hero() {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const initial = reduced ? undefined : "hidden";
  const animate = reduced ? undefined : "shown";

  useEffect(() => {
    const wrap = wrapRef.current;
    const host = canvasRef.current;
    if (!wrap || !host) return;

    let form: ParticleForm | null = null;
    let raf = 0;
    let visible = true;
    let cancelled = false;
    let progressEase = 0;
    let leanX = 0;
    let leanY = 0;
    let px = 0;
    let py = 0;
    const start = performance.now();

    const onPointer = (event: PointerEvent) => {
      px = event.clientX / window.innerWidth - 0.5;
      py = event.clientY / window.innerHeight - 0.5;
    };
    if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

    /* Progress through the pinned hero: the lens holds for a moment,
       morphs into the play button, holds again, then dissolves. */
    const tick = (now: number) => {
      raf = visible ? requestAnimationFrame(tick) : 0;
      const rect = wrap.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const target = clamp(-rect.top / travel);
      progressEase += (target - progressEase) * (reduced ? 1 : 0.1);
      leanX += (px - leanX) * 0.05;
      leanY += (py - leanY) * 0.05;
      const p = progressEase;
      form?.render({
        morph: clamp((p - 0.08) / 0.5),
        scatter: clamp((p - 0.74) / 0.26),
        leanX,
        leanY,
        t: reduced ? 0 : (now - start) / 1000,
      });
    };

    const onResize = () => form?.resize(host.clientWidth, host.clientHeight);
    window.addEventListener("resize", onResize);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    observer.observe(wrap);

    createParticleForm(host)
      .then((instance) => {
        if (cancelled) {
          instance.dispose();
          return;
        }
        form = instance;
        setReady(true);
      })
      .catch(() => {
        /* No WebGL: the gradient and headline stand on their own. */
      });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      form?.dispose();
    };
  }, [reduced]);

  return (
    <section
      ref={wrapRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[190svh]"
    >
      {/* Pinned for a short stretch so the lens → play button morph can
          play out, then the page carries on. */}
      <div className="sticky top-0 h-[100svh] min-h-[40rem] p-[var(--frame)]">
      {/* A glass frame: the page's glowing background shows through it,
          with one soft halo centred behind the form so it reads as lit. */}
      <div className="glass-frame relative h-full overflow-hidden rounded-frame">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[6%] h-[70vmin] w-[70vmin] -translate-x-1/2 rounded-full opacity-50 blur-[100px] md:left-[66%]"
          style={{ background: "radial-gradient(closest-side, #3fd0c9, rgba(63,208,201,0))" }}
        />

        {/* The particle form. */}
        <div
          ref={canvasRef}
          aria-hidden
          className="absolute inset-0 transition-opacity duration-1200"
          style={{ opacity: ready ? 1 : 0 }}
        />

        {/* Headline and bottom row. On phones they stack in one column at
            the foot of the frame so they can never overlap; from md up each
            is placed on its own. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end gap-7 px-5 pb-6 pt-16 md:block md:p-0">
        {/* Headline, split around the form. */}
        <div className="md:absolute md:inset-0 md:flex md:flex-col md:justify-center md:px-10 md:pt-16">
          <p className="type-mono mb-5 md:mb-8">({identity.role.toLowerCase()})</p>
          <motion.h1
            id="hero-title"
            variants={container}
            initial={initial}
            animate={animate}
            className="glow-text text-[clamp(3.4rem,10.2vw,10.75rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ink"
          >
            <span className="sr-only">{identity.name}, {identity.role}. </span>
            {lines.map((line, index) => (
              <span
                key={line}
                aria-hidden
                className={`-mb-[0.08em] block overflow-hidden pb-[0.14em] ${
                  index > 0 ? "md:pl-[18%] md:text-right" : ""
                }`}
              >
                <motion.span variants={rise} className="block">
                  {line}
                </motion.span>
              </span>
            ))}
          </motion.h1>
        </div>

        {/* Bottom row: what you do, and the two ways in. */}
        <motion.div
          variants={settle}
          initial={initial}
          animate={animate}
          className="pointer-events-auto z-10 flex flex-col gap-5 md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:items-end md:justify-between md:px-10 md:pb-10"
        >
          <p className="type-lead max-w-[30rem]">{identity.lead}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#showreel" className="btn btn-solid">
              Watch the showreel
            </a>
            <a href="#work" className="btn btn-line">
              See the work
            </a>
          </div>
        </motion.div>
        </div>

        {/* Status, top right under the menu. */}
        <div className="absolute right-5 top-24 z-10 hidden text-right md:right-10 md:block">
          <p className="type-mono flex items-center justify-end gap-2">
            <span
              aria-hidden
              className={
                identity.booked
                  ? "h-2 w-2 rounded-full bg-ink-faint"
                  : "h-2 w-2 rounded-full bg-iris shadow-[0_0_0_4px_rgba(255,138,61,0.22),0_0_14px_rgba(255,138,61,0.8)]"
              }
            />
            {identity.booked ? "currently booked" : "available for projects"}
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}

export function PlayGlyph({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 12 14" className={`${className} fill-current`} focusable="false">
      <path d="M0 .8a.8.8 0 0 1 1.2-.7l10 6.2a.8.8 0 0 1 0 1.4l-10 6.2A.8.8 0 0 1 0 13.2V.8Z" />
    </svg>
  );
}
