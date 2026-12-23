import { ImageResponse } from "next/og";
import { NAV_STRINGS, SEO_STRINGS, SHARE_IMAGE_COLORS } from "@/constants/index";

export const alt = SEO_STRINGS.OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const { GROUND, INK, MUTED, ACCENT, ACCENT_INK, ACCENT_EDGE, CONTRAST, KEY, KEY_EDGE } = SHARE_IMAGE_COLORS;

export default function OpengraphImage() {
  const [headline, lastWord] = [SEO_STRINGS.OG_HEADLINE.split(" ").slice(0, -1).join(" "), SEO_STRINGS.OG_HEADLINE.split(" ").slice(-1)[0]];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: GROUND,
          backgroundImage: `linear-gradient(${KEY} 1px, transparent 1px)`,
          backgroundSize: "100% 48px",
          color: INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              backgroundColor: ACCENT,
              color: CONTRAST,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 900,
              borderBottom: `6px solid ${ACCENT_EDGE}`,
            }}
          >
            G
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6 }}>{NAV_STRINGS.BRAND_NAME}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase" }}>{headline}</div>
          <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start" }}>
            <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, letterSpacing: -4, textTransform: "uppercase", color: ACCENT_INK }}>
              {lastWord}
            </div>
            <div style={{ height: 10, borderRadius: 10, backgroundColor: ACCENT, opacity: 0.8, marginTop: -6, transform: "rotate(-1deg)" }} />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", gap: 12 }}>
            {SEO_STRINGS.OG_TAGS.map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: 12,
                  backgroundColor: KEY,
                  border: `1px solid ${KEY_EDGE}`,
                  borderBottom: `5px solid ${KEY_EDGE}`,
                  fontSize: 22,
                  fontWeight: 700,
                  color: INK,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 22, color: MUTED }}>{SEO_STRINGS.SITE_NAME}</div>
        </div>
      </div>
    ),
    size,
  );
}
