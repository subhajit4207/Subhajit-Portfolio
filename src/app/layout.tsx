import type { Metadata, Viewport } from "next";
import { identity, services } from "@/data/portfolio";
import "./globals.css";

/* Set NEXT_PUBLIC_SITE_URL in your host's environment (see .env.example) so
   canonical and Open Graph URLs resolve to the live domain. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://subhajit-portfolio-xi.vercel.app";

const description = identity.summary;

/* Change the number whenever the picture changes, so chat apps fetch it again
   instead of showing the one they kept. */
const card = "/share-card.jpg?v=2";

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
        url: card,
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
    images: [card],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#8fbcf7",
  colorScheme: "light",
};

/* Tells search engines what to call this site and whose it is. Only facts that
   already appear on the page are included. */
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#site`,
      name: identity.name,
      url: `${siteUrl}/`,
      inLanguage: "en",
      about: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: identity.name,
      jobTitle: identity.role,
      url: `${siteUrl}/`,
      knowsAbout: services.map((service) => service.title),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@500&display=swap"
        />
        {/* Without JavaScript, reveal animations never run — make sure the
            content is visible anyway. */}
        <noscript>
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </head>
      <body>
        <a
          href="#work"
          className="skip"
        >
          Skip to the work
        </a>
        {children}
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
