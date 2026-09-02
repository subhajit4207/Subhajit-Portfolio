"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { hasShowreel, identity, projects } from "@/data/portfolio";
import { Magnetic } from "./Magnetic";

const ease = [0.22, 1, 0.36, 1] as const;

/* One orchestrated entrance for the whole page. Nothing else animates on
   load, which is what keeps this moment worth watching. */
const container: Variants = {
  hidden: {},
  shown: { transition: { delayChildren: 0.15, staggerChildren: 0.07 } },
};

const riseLine: Variants = {
  hidden: { y: "112%" },
  shown: { y: "0%", transition: { duration: 0.95, ease } },
};

const settle: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const rule: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1, transition: { duration: 1.1, ease } },
};

const [firstName, ...restName] = identity.name.split(" ");
const lastName = restName.join(" ");

export function Hero() {
  const reduced = useReducedMotion();
  const animate = reduced ? undefined : "shown";
  const initial = reduced ? undefined : "hidden";

  return (
    <section
      id="top"
      aria-labelledby="hero-name"
      className="relative flex min-h-[100svh] flex-col justify-end pb-16 pt-32 md:pb-20"
    >
      <motion.div
        variants={container}
        initial={initial}
        animate={animate}
        className="shell w-full"
      >
        <h1 id="hero-name" className="type-title text-bone">
          <span className="sr-only">
            {identity.name} — {identity.role}
          </span>
          <span aria-hidden className="block overflow-hidden pb-[0.06em]">
            <motion.span variants={riseLine} className="block">
              {firstName}
            </motion.span>
          </span>
          {lastName ? (
            <span aria-hidden className="block overflow-hidden pb-[0.06em]">
              <motion.span variants={riseLine} className="block text-bone-dim">
                {lastName}
              </motion.span>
            </span>
          ) : null}
        </h1>

        <motion.div
          variants={rule}
          style={{ originX: 0 }}
          className="mt-8 h-px w-full bg-stage-edge md:mt-10"
        />

        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <motion.p
              variants={settle}
              className="text-[1.0625rem] text-bone md:text-lg"
            >
              {identity.role}
              {identity.location ? (
                <span className="text-bone-dim"> — {identity.location}</span>
              ) : null}
            </motion.p>

            <motion.div
              variants={settle}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <a href="#work" className="btn btn-solid">
                  See the work
                </a>
              </Magnetic>
              {hasShowreel ? (
                <Magnetic>
                  <a href="#showreel" className="btn btn-line">
                    <PlayGlyph />
                    Watch the showreel
                  </a>
                </Magnetic>
              ) : (
                <Magnetic>
                  <a href="#contact" className="btn btn-line">
                    Start a project
                  </a>
                </Magnetic>
              )}
            </motion.div>
          </div>

          <motion.p
            variants={settle}
            className="type-lead max-w-copy md:col-span-6 md:col-start-7"
          >
            {identity.lead}
          </motion.p>
        </div>

        <motion.div
          variants={settle}
          className="mt-14 flex items-end justify-between gap-6 md:mt-20"
        >
          <p className="flex items-center gap-2.5 text-[0.8125rem] text-bone-dim">
            <span
              aria-hidden
              className={`block h-1.5 w-1.5 rounded-full ${
                identity.booked ? "bg-bone-faint" : "bg-tungsten"
              }`}
            />
            {identity.booked ? "Currently booked" : "Available for new projects"}
          </p>

          {projects.length > 0 ? (
            <p className="type-slate hidden sm:block">
              {String(projects.length).padStart(2, "0")} pieces
            </p>
          ) : null}
        </motion.div>
      </motion.div>

      <ScrollCue reduced={Boolean(reduced)} />
    </section>
  );
}

function ScrollCue({ reduced }: { reduced: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-5 hidden justify-center md:flex"
    >
      <span className="relative block h-10 w-px overflow-hidden bg-stage-edge">
        {reduced ? null : (
          <motion.span
            className="absolute inset-x-0 top-0 block h-4 bg-tungsten"
            animate={{ y: ["-100%", "250%"] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 0.4,
            }}
          />
        )}
      </span>
    </div>
  );
}

export function PlayGlyph({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 14"
      className={`${className} fill-current`}
      focusable="false"
    >
      <path d="M0 .8a.8.8 0 0 1 1.2-.7l10 6.2a.8.8 0 0 1 0 1.4l-10 6.2A.8.8 0 0 1 0 13.2V.8Z" />
    </svg>
  );
}
