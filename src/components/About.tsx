import Image from "next/image";
import { about, identity } from "@/data/portfolio";
import { Reveal } from "./Reveal";

export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="band rail-top">
      <div className="shell grid gap-12 md:grid-cols-12 md:gap-x-12">
        <div className="md:col-span-5">
          <Reveal variant="wipe">
            <div className="well aspect-[4/5] w-full">
              {about.portrait ? (
                <Image
                  src={about.portrait}
                  alt={`Portrait of ${identity.name}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 34rem"
                  className="object-cover"
                />
              ) : (
                /* Typographic stand-in until a portrait is supplied.
                   Set `about.portrait` in src/data/portfolio.ts. */
                <div className="absolute inset-0 grid place-items-center">
                  <span
                    aria-hidden
                    className="text-[7rem] leading-none text-stage-edge"
                    style={{ fontStretch: "118%", fontWeight: 600 }}
                  >
                    {identity.initials}
                  </span>
                </div>
              )}
            </div>
          </Reveal>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <Reveal variant="rise">
            <h2 id="about-heading" className="type-section text-bone">
              About
            </h2>
          </Reveal>

          <div className="mt-7 space-y-5">
            {about.paragraphs.map((paragraph, index) => (
              <Reveal key={index} variant="fade" delay={0.05 * index}>
                <p className="type-lead max-w-copy">{paragraph}</p>
              </Reveal>
            ))}
          </div>

          {about.pullQuote ? (
            <Reveal variant="fade" delay={0.1}>
              <blockquote className="mt-10 border-l border-tungsten pl-6">
                <p
                  className="text-[1.375rem] leading-tight text-bone md:text-[1.75rem]"
                  style={{ fontStretch: "105%", letterSpacing: "-0.02em" }}
                >
                  {about.pullQuote}
                </p>
              </blockquote>
            </Reveal>
          ) : null}

          {about.toolkit.length || about.focus ? (
            <Reveal variant="fade" delay={0.15}>
              <dl className="mt-12 space-y-6 border-t border-stage-edge pt-8">
                {about.focus ? (
                  <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
                    <dt className="type-label w-28 shrink-0">Focus</dt>
                    <dd className="text-bone">{about.focus}</dd>
                  </div>
                ) : null}
                {/* Hidden until `about.toolkit` has entries. */}
                {about.toolkit.length ? (
                  <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
                    <dt className="type-label w-28 shrink-0">Toolkit</dt>
                    <dd className="flex-1 text-bone">
                      {about.toolkit.join(", ")}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
