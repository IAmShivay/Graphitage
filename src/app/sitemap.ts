import type { MetadataRoute } from "next";
import { ROUTES, SERVICES_STRINGS } from "@/constants/index";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: absoluteUrl(ROUTES.HOME), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl(ROUTES.SERVICES), lastModified, changeFrequency: "monthly", priority: 0.9 },
    ...SERVICES_STRINGS.PILLARS.map((pillar) => ({
      url: absoluteUrl(ROUTES.service(pillar.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
