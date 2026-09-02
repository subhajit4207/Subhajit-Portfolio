import { testimonials } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * Hidden until real quotes are added to `testimonials` in
 * src/data/portfolio.ts. Nothing is invented to fill the space.
 */
export function Testimonials() {
  if (!testimonials.length) return null;

  return (
    <section aria-labelledby="words-heading" className="band rail-top">
      <div className="shell">
        <SectionHeading id="words-heading" title="What people say" />

        <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          {testimonials.map((testimonial, index) => (
            <Reveal
              key={testimonial.id}
              variant="fade"
              delay={0.05 * index}
              className="border-t border-stage-edge pt-7"
            >
              <figure>
                <blockquote>
                  <p className="type-lead max-w-copy text-bone">
                    {testimonial.quote}
                  </p>
                </blockquote>
                <figcaption className="mt-5 text-[0.9375rem] text-bone-dim">
                  {testimonial.name}
                  <span className="text-bone-faint"> — {testimonial.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
