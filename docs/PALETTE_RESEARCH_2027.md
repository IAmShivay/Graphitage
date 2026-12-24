# 2027 colour research & conversion layout

## 2027 forecast used for the themes

- **Pantone Color of the Year 2027: Aqua Splash (PANTONE 14-4812)** — a waterborne blue-green chosen for balance, renewal and ecological stewardship. It is the default theme (`aqua`), paired with deep blue-black ink and a warm signal orange.
- **WGSN x Coloro Colour of the Year 2027: Luminous Blue (125-28-38)** — a lapis/cobalt blue tied to "Interconnectedness" between craft and technology. Used as the `cobalt` theme.
- **WGSN x Coloro S/S 27 key colours** — Energy Orange, Pop Pink, Meadowland Green and Clay. Deep Green (082-30-14) is the A/W 27/28 alternative to black. These drive the `ember`, `forest` and `clay` themes.
- **2027 web/UX direction** — near-monochrome dark surfaces with one decisive accent, very large display type, light mode as a first-class option, accessible contrast and fast restrained motion. The homepage follows that: one loud accent per theme, calm tinted surfaces and one conversion path.

## Five themes (dark + light)

| Theme | Dark mode | Light mode |
|---|---|---|
| Aqua Splash (default) | `#081416` ground · `#4FD1D9` accent · `#EAF5F3` text | `#F2F1EA` ground · `#0E7C86` accent · `#0D1B1D` text |
| Luminous Blue | `#0C1122` · `#7FA6FF` · `#EEF2FF` | `#F1F3FA` · `#2449D8` · `#0D1330` |
| Deep Green | `#0B1410` · `#5FC79A` · `#EAF4EE` | `#F0F0E8` · `#1E6B4E` · `#0E1A15` |
| Energy Orange | `#16100C` · `#FF8547` · `#FAF0E8` | `#F7F1EA` · `#C24A12` · `#1F1510` |
| Clay & Pop | `#151210` · `#F08CA8` · `#F6EEE8` | `#F4EFE9` · `#A8452A` · `#1F1815` |

Dark surfaces are tinted near-black, not pure black; foreground text is warm or cool off-white. Light modes use paper tones, not pure white. Each mode has its own accent lightness rather than reusing one hex.

## Contrast audit (WCAG 2.2 AA, normal text >= 4.5:1)

| Palette | Mode | Body text | Muted text | Accent ink | Button label on accent | Signal |
|---|---|---|---|---|---|---|
| Aqua Splash | dark | 16.80:1 | 9.81:1 | 12.48:1 | 8.96:1 | 8.01:1 |
| Aqua Splash | light | 15.56:1 | 5.57:1 | 5.50:1 | 4.95:1 | 4.90:1 |
| Luminous Blue | dark | 16.78:1 | 9.10:1 | 9.82:1 | 7.64:1 | 8.04:1 |
| Luminous Blue | light | 16.43:1 | 5.66:1 | 7.71:1 | 6.95:1 | 5.00:1 |
| Deep Green | dark | 16.65:1 | 8.92:1 | 11.11:1 | 7.96:1 | 8.94:1 |
| Deep Green | light | 15.57:1 | 5.59:1 | 7.03:1 | 6.28:1 | 5.26:1 |
| Energy Orange | dark | 16.79:1 | 9.36:1 | 9.43:1 | 7.38:1 | 13.08:1 |
| Energy Orange | light | 15.96:1 | 6.08:1 | 5.72:1 | 4.70:1 | 4.84:1 |
| Clay & Pop | dark | 16.27:1 | 8.92:1 | 9.79:1 | 7.82:1 | 11.61:1 |
| Clay & Pop | light | 15.31:1 | 5.79:1 | 6.36:1 | 5.63:1 | 5.18:1 |

## Homepage architecture ("Proof Engine")

1. **Hero (`hero-27`)** — one oversized promise, one primary CTA ("Start a project"), one secondary CTA ("View our work"), and a live studio-signal proof panel with the four headline metrics.
2. **Tagline band** — a single editorial statement that restates the offer.
3. **Video testimonials** — real client films immediately after the promise.
4. **Brand wall** — moved out of the hero to directly under the testimonials so logos work as proof, not decoration.
5. **Services → Work → Bento → Process → About → Culture → Contact** — capability follows proof, and every major CTA leads to Contact.

## Sources

- Pantone Color of the Year 2027: https://www.pantone.com/color-of-the-year/2027
- WGSN x Coloro Colour of the Year 2027, Luminous Blue: https://www.wgsn.com/en/blog/colour-year-2027-luminous-blue
- WGSN x Coloro S/S 27 Key Colours: https://www.wgsn.com/en/wgsn/press/press-releases/wgsn-and-coloro-reveal-colour-year-2027-luminous-blue-and-s-s-27-key
- Coloro Key Colors: https://coloro.com/key-colors
- Vogue Business on 2027 colours: https://www.vogue.com/article/pantones-color-of-the-year-is-aqua-splash-what-other-colors-will-dominate-2027
- Web design trends 2027: https://siter.io/blog/web-design-trends and https://tilda.education/en/web-design-trends-2027
- WCAG 2.2 contrast: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
