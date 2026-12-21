import type { Metadata, Viewport } from "next";
import { DM_Mono, Manrope } from "next/font/google";
import { about, identity } from "@/data/portfolio";
import "./globals.css";

/* Manrope carries everything — ExtraBold for headlines, regular for
   reading. DM Mono is only for small technical labels. Self-hosted. */
const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

/* Set NEXT_PUBLIC_SITE_URL in your host's environment (see .env.example) so
   canonical and Open Graph URLs resolve to the live domain. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://subhajit-portfolio-xi.vercel.app";

const description = identity.lead;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${identity.name} — ${identity.role}`,
    template: `%s — ${identity.name}`,
  },
  description,
  applicationName: identity.name,
  authors: [{ name: identity.name }],
  creator: identity.name,
  keywords: [
    "video editor",
    "motion designer",
    "motion graphics",
    "video editing",
    "showreel",
    identity.name,
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: identity.name,
    title: `${identity.name} — ${identity.role}`,
    description,
    images: [
      {
        url: "/share-card.jpg",
        width: 1200,
        height: 630,
        alt: `${identity.name} — ${identity.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${identity.name} — ${identity.role}`,
    description,
    images: ["/share-card.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

/* Describes the person behind the site for search engines. Only facts that
   already appear on the page are included. */
const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: identity.name,
  jobTitle: identity.role,
  description: about.paragraphs[0],
  url: siteUrl,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
    >
      <head>
        {/* Without JavaScript, reveal animations never run — make sure the
            content is visible anyway. */}
        <noscript>
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body>
        <a
          href="#work"
          className="btn btn-solid sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80]"
        >
          Skip to the work
        </a>
        {children}
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
