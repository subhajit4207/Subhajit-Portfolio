import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  /** The heading text. Rendered as an h2. */
  title: string;
  /** Optional supporting sentence beneath the heading. */
  intro?: string;
  /** Optional right-hand slot, e.g. a count or a filter row. */
  aside?: ReactNode;
  id?: string;
};

/**
 * Left-aligned section header sitting on a hairline rail, so sections read as
 * a continuous document rather than a stack of centred cards.
 */
export function SectionHeading({
  title,
  intro,
  aside,
  id,
}: SectionHeadingProps) {
  return (
    <header className="mb-12 md:mb-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-copy">
          <Reveal variant="rise">
            <h2 id={id} className="type-section text-bone">
              {title}
            </h2>
          </Reveal>
          {intro ? (
            <Reveal variant="fade" delay={0.08}>
              <p className="type-lead mt-5 max-w-prose">{intro}</p>
            </Reveal>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </header>
  );
}
