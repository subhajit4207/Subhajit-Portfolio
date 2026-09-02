import { services } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/**
 * Set as a definition list on hairline rules. Services are not a sequence, so
 * there is no numbering, and each row is one line of type rather than a card.
 */
export function Services() {
  if (!services.length) return null;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="band rail-top"
    >
      <div className="shell">
        <SectionHeading id="services-heading" title="What I do" />

        <dl className="border-t border-stage-edge">
          {services.map((service, index) => (
            <Reveal key={service.title} variant="fade" delay={0.04 * index}>
              <div className="group grid gap-2 border-b border-stage-edge py-7 md:grid-cols-12 md:gap-8 md:py-9">
                <dt className="md:col-span-5">
                  <span className="type-item text-bone transition-colors duration-250 group-hover:text-tungsten">
                    {service.title}
                  </span>
                </dt>
                <dd className="type-body max-w-copy md:col-span-6 md:col-start-7">
                  {service.description}
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
