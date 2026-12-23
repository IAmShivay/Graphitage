import type { MetadataRoute } from "next";
import { ROUTES, SEO_STRINGS } from "@/constants/index";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SEO_STRINGS.TITLE_DEFAULT,
    short_name: SEO_STRINGS.MANIFEST_SHORT_NAME,
    description: SEO_STRINGS.DESCRIPTION,
    start_url: ROUTES.HOME,
    display: "standalone",
    background_color: SEO_STRINGS.THEME_COLOR_DARK,
    theme_color: SEO_STRINGS.THEME_COLOR_DARK,
    lang: SEO_STRINGS.LANGUAGE,
    icons: [{ src: SEO_STRINGS.FAVICON_PATH, sizes: "any", type: "image/x-icon" }],
  };
}
