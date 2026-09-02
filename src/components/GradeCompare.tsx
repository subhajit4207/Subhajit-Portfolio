"use client";

import Image from "next/image";
import { useState } from "react";
import { gradeCompare } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * Before/after grade slider. Hidden entirely until `gradeCompare` is set in
 * src/data/portfolio.ts, so no placeholder gradients ship as if they were work.
 *
 * The handle is a real range input: it drags with a pointer, responds to arrow
 * keys, and announces itself properly. The previous version moved on hover
 * only and was unreachable by keyboard.
 */
export function GradeCompare() {
  const [position, setPosition] = useState(50);

  if (!gradeCompare) return null;

  return (
    <section aria-labelledby="grade-heading" className="band rail-top">
      <div className="shell">
        <SectionHeading
          id="grade-heading"
          title="The grade"
          intro={gradeCompare.caption}
        />

        <Reveal variant="wipe">
          <div className="well relative aspect-video w-full">
            <Image
              src={gradeCompare.after}
              alt={gradeCompare.afterLabel}
              fill
              sizes="(max-width: 768px) 100vw, 84rem"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <Image
                src={gradeCompare.before}
                alt={gradeCompare.beforeLabel}
                fill
                sizes="(max-width: 768px) 100vw, 84rem"
                className="object-cover"
              />
            </div>

            <span
              aria-hidden
              className="type-slate absolute bottom-4 left-4 text-bone/80"
            >
              {gradeCompare.beforeLabel}
            </span>
            <span
              aria-hidden
              className="type-slate absolute bottom-4 right-4 text-bone/80"
            >
              {gradeCompare.afterLabel}
            </span>

            {/* Divider follows the input value. */}
            <span
              aria-hidden
              className="absolute inset-y-0 w-px bg-bone"
              style={{ left: `${position}%` }}
            >
              <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bone/60 bg-stage-deep/60 backdrop-blur-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-none stroke-bone"
                  strokeWidth={1.5}
                >
                  <path d="M9.5 8 6 12l3.5 4M14.5 8l3.5 4-3.5 4" />
                </svg>
              </span>
            </span>

            <label className="absolute inset-0 cursor-ew-resize">
              <span className="sr-only">
                Reveal more of the {gradeCompare.beforeLabel} or{" "}
                {gradeCompare.afterLabel} frame
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={position}
                onChange={(event) => setPosition(Number(event.target.value))}
                className="h-full w-full cursor-ew-resize opacity-0"
              />
            </label>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
