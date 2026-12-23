"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { ABOUT_STRINGS, SECTION_IDS } from "@/constants/index";
import { FadeUp, SectionHeader } from "./reveal";
import { ShowreelModal } from "./studio-stage";

export function AboutSection() {
  const [reelOpen, setReelOpen] = useState(false);

  return (
    <section
      id={SECTION_IDS.ABOUT}
      className="defer-render section-y relative border-t overflow-clip"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <SectionHeader layout="stacked" variant="stretch" eyebrow={ABOUT_STRINGS.EYEBROW} lines={[ABOUT_STRINGS.TITLE_LINE_1, ABOUT_STRINGS.TITLE_LINE_2]} />

        <div className="stack-lg grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="flex flex-col gap-8 lg:col-span-7">
            <FadeUp>
              <p className="max-w-2xl text-base sm:text-lg" style={{ color: "var(--text-muted)" }}>
                {ABOUT_STRINGS.PROBLEM_INTRO}
              </p>
            </FadeUp>

            <div className="grid gap-3 md:grid-cols-2">
              {ABOUT_STRINGS.PROBLEMS.map((problem, i) => (
                <FadeUp key={problem} delay={0.1 + i * 0.08}>
                  <div
                    style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
                    className="h-full rounded-[20px] border p-5"
                  >
                    <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--foreground)" }}>
                      {problem}
                    </p>
                  </div>
                </FadeUp>
              ))}
            </div>

            <FadeUp delay={0.18}>
              <p className="max-w-3xl text-lg sm:text-xl leading-relaxed font-medium tracking-[-0.01em]" style={{ color: "var(--foreground)" }}>
                {ABOUT_STRINGS.BRIDGE}
              </p>
            </FadeUp>

            <div className="grid grid-cols-3 gap-4 border-t pt-6" style={{ borderColor: "var(--card-border)" }}>
              {ABOUT_STRINGS.FACTS.map((fact, i) => (
                <FadeUp key={fact.label} delay={0.2 + i * 0.06}>
                  <div className="font-display text-2xl sm:text-3xl font-black tracking-tight" style={{ color: i === 1 ? "var(--accent-ink)" : "var(--foreground)" }}>
                    {fact.value}
                  </div>
                  <div className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    {fact.label}
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>

          <FadeUp delay={0.15} className="lg:col-span-5">
            <aside
              className="relative overflow-hidden rounded-[28px] border p-6 sm:p-7"
              style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
            >
              <div aria-hidden className="grain absolute inset-0" />
              <div className="relative flex flex-col gap-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
                    {ABOUT_STRINGS.DOSSIER_EYEBROW}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-black uppercase leading-tight tracking-[-0.02em]">
                    {ABOUT_STRINGS.DOSSIER_TITLE}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {ABOUT_STRINGS.DOSSIER_BODY}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-4 border-t pt-5" style={{ borderColor: "var(--card-border)" }}>
                  {ABOUT_STRINGS.DOSSIER_POINTS.map((point) => (
                    <div key={point.label}>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
                        {point.label}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold">{point.value}</dd>
                    </div>
                  ))}
                </dl>

                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  className="keycap keycap-accent inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs font-black uppercase tracking-wider"
                >
                  <Play aria-hidden className="h-3.5 w-3.5 fill-current" />
                  <span>{ABOUT_STRINGS.WATCH_SHOWCASE}</span>
                </button>
              </div>
            </aside>
          </FadeUp>
        </div>
      </div>

      <ShowreelModal open={reelOpen} onClose={() => setReelOpen(false)} />
    </section>
  );
}
