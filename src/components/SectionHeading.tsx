import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  /** The heading text. Rendered as an h2. */
  title: string;
  /** Optional small mono label above the heading, e.g. "selected work". */
  label?: string;
  /** Optional supporting sentence beside the heading. */
  intro?: string;
  /** Optional right-hand slot, e.g. a count or a filter row. */
  aside?: ReactNode;
  id?: string;
};

/**
 * Section header: a small mono label, a bold headline, and an optional
 * supporting line set to the right on wide screens.
 */
export function SectionHeading({
  title,
  label,
  intro,
  aside,
  id,
}: SectionHeadingProps) {
  return (
    <header className="mb-10 md:mb-14">
      {label ? <p className="type-mono mb-4 md:mb-5">({label})</p> : null}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-12">
        {/* The width cap sits on the heading itself: `ch` follows the
            element's own font size, so on a wrapper it would be tiny. */}
        <Reveal variant="rise" className="md:flex-1">
          <h2 id={id} className="type-section glow-text max-w-[16ch] pb-[0.06em] text-ink">
            {title}
          </h2>
        </Reveal>
        {intro ? (
          <Reveal variant="fade" delay={0.08}>
            <p className="type-lead max-w-[30rem] md:pb-2">{intro}</p>
          </Reveal>
        ) : null}
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </header>
  );
}
