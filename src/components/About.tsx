import Image from "next/image";
import { about, identity } from "@/data/portfolio";
import { Reveal } from "./Reveal";

const [firstName] = identity.name.split(" ");

/**
 * One large card: the portrait in a rounded frame on the left, a friendly
 * introduction and the toolkit as chips on the right. The hero already
 * carries the pull quote, so this heading is a plain hello.
 */
export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="band">
      <div className="shell">
        <Reveal variant="fade">
          <div className="card grid gap-6 p-3 md:grid-cols-12 md:gap-10 md:p-4">
            <div className="md:col-span-5">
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
                  <div className="absolute inset-0 grid place-items-center">
                    <span aria-hidden className="text-[7rem] font-extrabold leading-none text-canvas-edge">
                      {identity.initials}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center px-2 pb-4 md:col-span-7 md:px-4 md:py-8">
              <p className="type-mono mb-4">(about)</p>
              <h2 id="about-heading" className="type-section text-ink">
                Hi, I&apos;m {firstName}.
              </h2>

              <div className="mt-6 space-y-4 md:mt-8">
                {about.paragraphs.map((paragraph, index) => (
                  <p key={index} className="type-lead max-w-copy">
                    {paragraph}
                  </p>
                ))}
              </div>

              {about.toolkit.length || about.focus ? (
                <dl className="mt-8 grid gap-5 sm:grid-cols-2 md:mt-10">
                  {about.focus ? (
                    <div>
                      <dt className="type-mono mb-2">(focus)</dt>
                      <dd>
                        <span className="inline-flex rounded-full bg-iris px-3.5 py-1.5 text-sm font-bold text-canvas-deep">
                          {about.focus}
                        </span>
                      </dd>
                    </div>
                  ) : null}
                  {about.toolkit.length ? (
                    <div>
                      <dt className="type-mono mb-2">(toolkit)</dt>
                      <dd className="flex flex-wrap gap-2">
                        {about.toolkit.map((tool) => (
                          <span
                            key={tool}
                            className="inline-flex rounded-full bg-canvas px-3.5 py-1.5 text-sm font-semibold text-ink"
                          >
                            {tool}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
