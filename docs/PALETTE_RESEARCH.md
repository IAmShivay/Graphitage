# Palette research — Graphitage 2026

The five themes in `src/app/globals.css` were rebuilt from 2026 colour forecasting and
WCAG 2.2 / APCA accessibility guidance instead of ad-hoc picks.

## What the research says

- **Pantone Color of the Year 2026 is Cloud Dancer (`#F0EEE9`)** — a warm, soft off-white
  meant as a structural neutral that lets accents carry the brand. It is the light-mode
  paper for every palette rather than pure `#FFFFFF`.
- **Dark mode should not be pure black with pure white text.** Material Design recommends
  dark grey surfaces with a faint brand tint (elevation via lighter overlays), and softer
  off-white text (around 15–17:1 rather than 21:1) to reduce halation.
- **2026 forecasters split between quiet neutrals and deep saturated tones.** WGSN/Coloro
  picked Transformative Teal (`#1F4E4A`) and Luminous Blue; Graham & Brown picked Divine
  Damson (`#5C2A3A`); Behr picked Hidden Gem smoky jade (`#596D69`). Earthy neutrals
  (terracotta, warm sand, umber) and restrained acid/chartreuse accents complete the year.
- **Accessibility:** WCAG 2.2 AA requires 4.5:1 for normal text and 3:1 for large text and
  UI components. APCA guidance reinforces avoiding both weak contrast and harsh
  white-on-black. Each mode therefore gets its own accent lightness (lighter accent in dark
  mode, deeper accent in light mode) instead of reusing one hex.

## The five palettes

| Theme | Direction | Dark mode | Light mode |
|---|---|---|---|
| **Plum & Cloud** | Cloud Dancer + Divine Damson heritage | Warm plum-charcoal `#171316`, blush `#E3A9B8` | Cloud Dancer `#F0EEE9`, damson `#5C2A3A` |
| **Graphite & Amber** | Industrial brass on warm graphite | `#15140F`, amber `#E8B93A` | `#F4F1E8`, deep brass `#946608` |
| **Ink & Cobalt** | WGSN Luminous Blue, tech-forward | `#0F131C`, periwinkle `#7FA4FF` | `#F1F3F8`, cobalt `#2449D8` |
| **Bone & Forest** | Hidden Gem smoky jade + sage | `#111611`, sage `#9FC7AC` | `#F0EFE5`, jade `#2F5D50` |
| **Slate & Terracotta** | 2026 earthy neutrals | `#171513`, terracotta `#E89A72` | `#F2EEE7`, terracotta `#A9492A` |

Accent pairs in dark mode use the lighter tonal step; light mode uses the darker step.
Cards, nav glass and borders are derived from the foreground at 5–18% alpha so every
theme shares one elevation system.

## Contrast audit (WCAG 2.2 AA ≥ 4.5:1 for normal text)

| Palette | Mode | Body text | Muted text | Accent ink | Button label on accent | Signal |
|---|---|---|---|---|---|---|
| Plum & Cloud | dark | 16.14:1 | 8.75:1 | 10.31:1 | 9.18:1 | 9.72:1 |
| Plum & Cloud | light | 15.38:1 | 6.27:1 | 9.80:1 | 10.66:1 | 5.90:1 |
| Graphite & Amber | dark | 16.05:1 | 8.34:1 | 11.00:1 | 9.91:1 | 6.93:1 |
| Graphite & Amber | light | 15.55:1 | 6.25:1 | 6.13:1 | 5.04:1 | 5.33:1 |
| Ink & Cobalt | dark | 16.73:1 | 9.01:1 | 9.46:1 | 7.76:1 | 8.00:1 |
| Ink & Cobalt | light | 16.57:1 | 5.79:1 | 7.51:1 | 6.95:1 | 4.99:1 |
| Bone & Forest | dark | 16.18:1 | 8.45:1 | 11.59:1 | 9.50:1 | 8.39:1 |
| Bone & Forest | light | 14.53:1 | 5.48:1 | 7.32:1 | 6.93:1 | 5.39:1 |
| Slate & Terracotta | dark | 15.54:1 | 8.13:1 | 9.22:1 | 8.07:1 | 10.90:1 |
| Slate & Terracotta | light | 15.06:1 | 6.06:1 | 5.84:1 | 5.43:1 | 5.13:1 |

All audited text pairs pass AA in both modes. Decorative borders and card tints are
intentionally low-contrast surfaces, not text carriers.

## Sources

- Pantone, Color of the Year 2026 — Cloud Dancer: https://www.pantone.com/color-of-the-year/2026
- Jukebox Print, Color trends 2026 (round-up of Pantone, WGSN/Coloro, Behr, Graham & Brown): https://www.jukeboxprint.com/blog/color-trends-2026
- Material Design, Dark theme: https://m2.material.io/design/color/dark-theme.html
- W3C, WCAG 2.2 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- W3C, WCAG 2.2 Non-text Contrast: https://www.w3.org/TR/WCAG22/#non-text-contrast
- APCA contrast background: https://apcacontrast.com/
