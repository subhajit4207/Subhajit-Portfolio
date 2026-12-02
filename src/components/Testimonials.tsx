import { testimonials } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * Quote cards. Hidden until `testimonials` in src/data/portfolio.ts has
 * entries — nothing is invented to fill the space.
 */
export function Testimonials() {
  if (!testimonials.length) return null;

  return (
    <section aria-labelledby="words-heading" className="band pt-0">
      <div className="shell">
        <SectionHeading id="words-heading" label="kind words" title="What clients say" />

        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.id} variant="fade" delay={0.08 * index}>
              <figure className="card flex h-full flex-col justify-between gap-10 p-7 md:p-10">
                <blockquote>
                  <p className="text-[1.25rem] font-semibold leading-snug tracking-[-0.015em] text-ink md:text-[1.5rem]">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-iris to-ultra text-sm font-extrabold text-canvas-deep"
                  >
                    {testimonial.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-bold text-ink">{testimonial.name}</span>
                    <span className="type-mono">{testimonial.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
