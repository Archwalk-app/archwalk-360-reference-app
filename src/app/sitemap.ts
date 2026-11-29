import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/viewer", "/viewer/credits"].map(path => ({ url: `https://demo.archwalk.app${path}` }));
}
