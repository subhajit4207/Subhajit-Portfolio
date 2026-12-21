import type { MetadataRoute } from "next";

/* Same origin the canonical and Open Graph URLs use — see .env.example. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://subhajit-portfolio-xi.vercel.app";

/**
 * The site is a single page; its sections are anchors rather than routes, so
 * there is exactly one URL worth listing.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
