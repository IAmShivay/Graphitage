import type { MetadataRoute } from "next";
import { SEO_STRINGS } from "@/constants/index";
import { absoluteUrl, indexable } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl(SEO_STRINGS.SITEMAP_PATH),
  };
}
