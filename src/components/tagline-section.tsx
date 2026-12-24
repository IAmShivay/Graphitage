import { SECTION_IDS, TAGLINE_STRINGS } from "@/constants/index";

export function TaglineSection() {
  return (
    <section
      id={SECTION_IDS.TAGLINE}
      aria-label={TAGLINE_STRINGS.EYEBROW}
      className="relative border-t overflow-hidden text-center"
      style={{ borderColor: "var(--card-border)", backgroundColor: "var(--background)" }}
    >
      <div className="container-wide flex flex-col items-center justify-center gap-3 py-8 text-center sm:py-10">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em]" style={{ color: "var(--accent-ink)" }}>
          {TAGLINE_STRINGS.EYEBROW}
        </p>
        <h2
          className="display-section mx-auto max-w-4xl text-balance font-black tracking-tight"
          style={{ fontSize: "clamp(1.05rem, 2vw, 1.7rem)", lineHeight: 1.2, textAlign: "center" }}
        >
          <span>{TAGLINE_STRINGS.LEAD}</span>{" "}
          <span style={{ color: "var(--text-muted)" }}>{TAGLINE_STRINGS.REST}</span>
        </h2>
      </div>
    </section>
  );
}
