import { contact, contactMethods } from "@/data/portfolio";
import { Reveal } from "./Reveal";

/**
 * The closing panel: violet into ultramarine, the line large in white, and
 * the ways to reach you as big buttons. Every link comes from `contact` in
 * src/data/portfolio.ts — an empty field renders nothing.
 */
export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="p-[var(--frame)] pt-0">
      <Reveal variant="fade">
        <div
          className="relative overflow-hidden rounded-frame px-6 py-20 text-white md:px-14 md:py-28"
          style={{
            background:
              "radial-gradient(70% 110% at 88% 10%, rgba(255,138,61,0.6) 0%, transparent 55%), radial-gradient(80% 120% at 10% 100%, rgba(63,208,201,0.45) 0%, transparent 60%), linear-gradient(135deg, #12474e 0%, #0a2328 100%)",
          }}
        >
          {/* A soft orb, echoing the aperture's gloss. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full opacity-60 blur-2xl"
            style={{ background: "radial-gradient(closest-side, #ffffff55, transparent)" }}
          />

          <div className="relative mx-auto max-w-[var(--shell)]">
            <p className="type-mono mb-5 !text-white/70">(let&apos;s work together)</p>
            <h2
              id="contact-heading"
              className="max-w-[14ch] text-[clamp(2.75rem,7vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]"
            >
              {contact.cta}
            </h2>

            {contactMethods.length ? (
              <ul className="mt-10 flex flex-wrap gap-3 md:mt-14">
                {contactMethods.map((method) => (
                  <li key={method.label}>
                    <a
                      href={method.href}
                      {...(method.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="group inline-flex min-h-[3.5rem] items-center gap-3 rounded-full bg-iris px-6 text-[1rem] font-bold text-canvas-deep no-underline transition-transform duration-250 hover:-translate-y-0.5 md:min-h-[4rem] md:px-8 md:text-lg"
                    >
                      <span className="type-mono !text-[#5c5770]">{method.label.toLowerCase()}</span>
                      {method.value}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}

            {contact.socials.length ? (
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
                {contact.socials.map((social) => (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-wipe font-semibold !text-white"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
