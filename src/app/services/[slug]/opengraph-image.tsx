import { ImageResponse } from "next/og";
import { NAV_STRINGS, SEO_STRINGS, SERVICES_STRINGS, SHARE_IMAGE_COLORS } from "@/constants/index";

export const alt = SEO_STRINGS.OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const { GROUND, INK, MUTED, ACCENT, ACCENT_2, ACCENT_INK, CONTRAST } = SHARE_IMAGE_COLORS;

export function generateStaticParams() {
  return SERVICES_STRINGS.PILLARS.map((pillar) => ({ slug: pillar.slug }));
}

export default async function ServiceOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pillar = SERVICES_STRINGS.PILLARS.find((item) => item.slug === slug) ?? SERVICES_STRINGS.PILLARS[0];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", backgroundColor: GROUND, color: INK }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: ACCENT, color: CONTRAST, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 900 }}>G</div>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 6 }}>{NAV_STRINGS.BRAND_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 24, color: ACCENT_INK, letterSpacing: 4, textTransform: "uppercase" }}>{SEO_STRINGS.OG_SERVICE_EYEBROW}</div>
          <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1, letterSpacing: -3, maxWidth: 1000 }}>{pillar.title}</div>
          <div style={{ fontSize: 28, color: MUTED, maxWidth: 940, lineHeight: 1.35 }}>{pillar.summary}</div>
        </div>
        <div style={{ height: 8, width: 360, borderRadius: 8, background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT_2})` }} />
      </div>
    ),
    size,
  );
}
