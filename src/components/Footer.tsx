import { contact, identity } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="rail-top">
      <div className="shell flex flex-col gap-8 py-10 md:flex-row md:items-end md:justify-between md:py-12">
        <div>
          <p className="text-bone" style={{ fontStretch: "112%", fontWeight: 500 }}>
            {identity.name}
          </p>
          <p className="type-label mt-1">{identity.role}</p>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          {contact.socials.length ? (
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {contact.socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-wipe text-[0.875rem] text-bone-dim hover:text-bone"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="type-slate">
            &copy; {new Date().getFullYear()} {identity.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
