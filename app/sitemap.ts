import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://portfolio.parijaatsrivastav.workers.dev/",
      lastModified: new Date("2026-11-28T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 1.0,
    },
  ];
}
