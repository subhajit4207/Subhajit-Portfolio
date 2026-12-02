import { services } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/* A soft tint per card, cycling through the palette, so the grid reads as
   a set without numbering — services aren't a sequence. */
const tints = [
  "from-[#1b4a50]/70 to-[#143840]/30",
  "from-[#5a3a22]/55 to-[#143840]/30",
  "from-[#18454c]/70 to-[#143840]/30",
  "from-[#553823]/55 to-[#143840]/30",
  "from-[#1d4d52]/70 to-[#143840]/30",
];

export function Services() {
  if (!services.length) return null;

  return (
    <section id="services" aria-labelledby="services-heading" className="band">
      <div className="shell">
        <SectionHeading
          id="services-heading"
          label="services"
          title="What I can make for you"
        />

        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.title} variant="fade" delay={0.05 * index}>
              <li
                className={`card group h-full bg-gradient-to-br ${tints[index % tints.length]} p-6 transition-transform duration-400 ease-cut hover:-translate-y-1 md:p-8`}
              >
                <span
                  aria-hidden
                  className="mb-10 block h-10 w-10 rounded-full bg-gradient-to-br from-iris to-ultra shadow-[0_10px_24px_-10px_rgba(255,138,61,0.5)] transition-transform duration-600 ease-cut group-hover:scale-110 md:mb-14"
                />
                <h3 className="type-item text-ink">{service.title}</h3>
                <p className="type-body mt-3">{service.description}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
