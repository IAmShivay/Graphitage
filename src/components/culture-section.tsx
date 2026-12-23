"use client";

import { CULTURE_STRINGS, SECTION_IDS } from "@/constants/index";
import { FadeUp, ScrollWords } from "./reveal";
import { SectionLabel } from "./section-label";

export function CultureSection() {
  return (
    <section
      id={SECTION_IDS.CULTURE}
      className="defer-render section-y relative border-t"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <SectionLabel text={CULTURE_STRINGS.EYEBROW} className="mb-10" />

        <ScrollWords
          text={CULTURE_STRINGS.MANIFESTO}
          className="max-w-[22ch] sm:max-w-none lg:max-w-[28ch] text-[clamp(2rem,4.6vw,5rem)] font-bold leading-[1.04] tracking-[-0.035em]"
          style={{ color: "var(--foreground)" }}
        />

        <div className="stack-lg grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {CULTURE_STRINGS.PRINCIPLES.map((principle, i) => (
            <FadeUp key={principle.title} delay={i * 0.1}>
              <div
                style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
                className="h-full rounded-3xl border p-6 sm:p-8 transition-colors duration-300 hover:border-[var(--brand-accent)]"
              >
                <span className="mb-3 block font-mono text-[11px] font-bold tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-2xl font-bold tracking-[-0.02em]" style={{ color: "var(--foreground)" }}>
                  {principle.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {principle.text}
                </p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
