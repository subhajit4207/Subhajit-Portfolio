"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { processSteps } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * How a project runs, as five numbered steps. A thin aqua-to-orange line
 * runs through the step markers and fills as the list scrolls through view,
 * like a playhead crossing a timeline: across the top on wide screens,
 * down the left edge on phones.
 */
export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 85%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const progress = reduced ? 1 : fill;

  if (!processSteps.length) return null;

  return (
    <section id="process" aria-labelledby="process-heading" className="band">
      <div className="shell">
        <SectionHeading
          id="process-heading"
          label="process"
          title="How I work"
          intro="From your first message to the final file, every project runs through the same five steps."
        />

        <ol ref={listRef} className="relative grid gap-3 pl-10 md:gap-4 lg:grid-cols-5 lg:pl-0 lg:pt-14">
          {/* The track and its filling line: vertical on phones, horizontal from lg. */}
          <span aria-hidden className="absolute bottom-6 left-[0.95rem] top-6 w-px bg-ink/10 lg:hidden" />
          <motion.span
            aria-hidden
            style={{ scaleY: progress }}
            className="absolute bottom-6 left-[0.95rem] top-6 w-px origin-top bg-gradient-to-b from-ultra to-iris lg:hidden"
          />
          <span aria-hidden className="absolute left-6 right-6 top-[1.1rem] hidden h-px bg-ink/10 lg:block" />
          <motion.span
            aria-hidden
            style={{ scaleX: progress }}
            className="absolute left-6 right-6 top-[1.1rem] hidden h-px origin-left bg-gradient-to-r from-ultra to-iris shadow-[0_0_12px_rgba(63,208,201,0.6)] lg:block"
          />

          {processSteps.map((step, index) => (
            <li key={step.title} className="relative">
              {/* Marker on the line. */}
              <span
                aria-hidden
                className="absolute -left-10 top-7 flex h-[1.9rem] w-[1.9rem] items-center justify-center rounded-full border border-ultra/40 bg-canvas-deep lg:-top-14 lg:left-6"
              >
                <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_0_4px_rgba(255,138,61,0.18),0_0_12px_rgba(255,138,61,0.8)]" />
              </span>

              <Reveal variant="fade" delay={0.06 * index} className="h-full">
                <div className="card h-full p-6 md:p-7">
                  <p className="font-mono text-[0.75rem] tracking-[0.14em] text-ultra">
                    STEP
                  </p>
                  <p className="mt-1 text-[2.6rem] font-extrabold leading-none tracking-[-0.05em] text-iris">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="type-item mt-6 text-ink">{step.title}</h3>
                  <p className="type-body mt-2">{step.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal variant="fade" delay={0.1}>
          <div className="mt-10 flex flex-col items-start gap-4 md:mt-14 md:flex-row md:items-center md:justify-between">
            <p className="type-lead max-w-[32rem]">
              Clear steps, a fixed quote and two rounds of revisions, so you always know where your video stands.
            </p>
            <a href="#contact" className="btn btn-solid">
              Start a project
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
