import { contact, identity } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="relative z-10">
      <div className="shell flex flex-col items-center gap-4 py-8 text-center md:flex-row md:justify-between md:text-left">
        <p className="font-bold tracking-tight text-ink">{identity.name}</p>

        {contact.socials.length ? (
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {contact.socials.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-wipe text-sm font-semibold"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        <p className="type-mono">
          © {new Date().getFullYear()} · {identity.role.toLowerCase()}
        </p>
      </div>
    </footer>
  );
}
