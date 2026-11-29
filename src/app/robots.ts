import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Keep HTML crawlable so crawlers can observe noindex; authentication protects data.
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: "https://demo.archwalk.app/sitemap.xml",
  };
}
