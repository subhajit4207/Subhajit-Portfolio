import { contact, contactMethods } from "@/data/portfolio";
import { Reveal } from "./Reveal";

/**
 * The closing moment. Every link here is generated from `contact` in
 * src/data/portfolio.ts — an empty field renders nothing rather than a
 * placeholder address, so no invented contact details can ship by accident.
 */
export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="band rail-top"
    >
      <div className="shell">
        <Reveal variant="rise">
          <h2 id="contact-heading" className="type-section max-w-[16ch] text-bone">
            {contact.cta}
          </h2>
        </Reveal>

        {contactMethods.length ? (
          <ul className="mt-14 border-t border-stage-edge">
            {contactMethods.map((method, index) => (
              <Reveal key={method.label} variant="fade" delay={0.05 * index}>
                <li className="border-b border-stage-edge">
                  <a
                    href={method.href}
                    {...(method.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-6 no-underline md:py-8"
                  >
                    <span className="type-label w-24 shrink-0">
                      {method.label}
                    </span>
                    <span className="type-item flex-1 text-bone transition-colors duration-250 group-hover:text-tungsten">
                      {method.value}
                    </span>
                  </a>
                </li>
              </Reveal>
            ))}
          </ul>
        ) : null}

        {contact.socials.length ? (
          <Reveal variant="fade" delay={0.1}>
            <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
              {contact.socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-wipe text-[0.9375rem]"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
