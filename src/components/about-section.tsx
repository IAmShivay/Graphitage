"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { ABOUT_STRINGS, SECTION_IDS } from "@/constants/index";
import { FadeUp, MaskLine } from "./reveal";
import { ShowreelModal } from "./studio-stage";

/** "Graphitage bridges the gap." gets the accent; the evidence behind it stays in body ink. */
function BridgeStatement() {
  const [lead, ...rest] = ABOUT_STRINGS.BRIDGE.split(". ");
  const tail = rest.join(". ");
  return (
    <p className="max-w-5xl font-display text-[clamp(1.55rem,3vw,2.65rem)] font-semibold leading-[1.14] tracking-[-0.02em] text-balance">
      <span style={{ color: "var(--accent-ink)" }}>{lead}.</span>{" "}
      <span style={{ color: "var(--foreground)" }}>{tail}</span>
    </p>
  );
}

export function AboutSection() {
  const [reelOpen, setReelOpen] = useState(false);

  return (
    <section
      id={SECTION_IDS.ABOUT}
      className="defer-render relative border-t pt-[var(--section-y)] pb-[clamp(3.5rem,7vw,6rem)] overflow-clip"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        {/* Headline on the left, the two-sided problem it answers on the right. */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <FadeUp>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
                {ABOUT_STRINGS.EYEBROW}
              </p>
            </FadeUp>
            <h2 className="mt-5 font-display text-[clamp(2.35rem,5.1vw,4.6rem)] font-black uppercase leading-[0.92] tracking-[-0.03em]">
              <MaskLine style={{ color: "var(--foreground)" }}>{ABOUT_STRINGS.TITLE_LINE_1}</MaskLine>
              <MaskLine delay={0.12} style={{ color: "var(--accent-ink)" }}>{ABOUT_STRINGS.TITLE_LINE_2}</MaskLine>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <FadeUp delay={0.1}>
              <p className="text-sm font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
                {ABOUT_STRINGS.PROBLEM_INTRO}
              </p>
            </FadeUp>
            <ul className="mt-4 border-t" style={{ borderColor: "var(--card-border)" }}>
              {ABOUT_STRINGS.PROBLEMS.map((problem, i) => (
                <li
                  key={problem}
                  className="flex items-start gap-4 border-b py-4"
                  style={{ borderColor: "var(--card-border)" }}
                >
                  <span
                    aria-hidden
                    className="font-display text-xl font-black leading-none tracking-tight"
                    style={{ color: "var(--accent-ink)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[15px] leading-relaxed" style={{ color: "var(--foreground)" }}>
                    {problem}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* The point of view, given the space and size it deserves. */}
        <FadeUp delay={0.12} className="mt-12 lg:mt-16">
          <BridgeStatement />
        </FadeUp>

        {/* Proof strip: numbers, studio facts, showreel — one compact band. */}
        <FadeUp delay={0.16} className="mt-10 lg:mt-14">
          <div
            className="grid gap-7 rounded-[24px] border p-6 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-8"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
          >
            <div className="grid grid-cols-3 gap-4 lg:col-span-4">
              {ABOUT_STRINGS.FACTS.map((fact, i) => (
                <div key={fact.label}>
                  <div
                    className="font-display text-2xl font-black leading-none tracking-tight sm:text-3xl"
                    style={{ color: i === 1 ? "var(--accent-ink)" : "var(--foreground)" }}
                  >
                    {fact.value}
                  </div>
                  <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider sm:text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {fact.label}
                  </div>
                </div>
              ))}
            </div>

            <dl
              className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
              style={{ borderColor: "var(--card-border)" }}
            >
              {ABOUT_STRINGS.DOSSIER_POINTS.map((point) => (
                <div key={point.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
                    {point.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">{point.value}</dd>
                </div>
              ))}
            </dl>

            <div className="lg:col-span-3 lg:flex lg:justify-end">
              <button
                type="button"
                onClick={() => setReelOpen(true)}
                className="keycap keycap-accent inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 text-xs font-black uppercase tracking-wider sm:w-auto"
              >
                <Play aria-hidden className="h-3.5 w-3.5 fill-current" />
                <span>{ABOUT_STRINGS.WATCH_SHOWCASE}</span>
              </button>
            </div>
          </div>
        </FadeUp>
      </div>

      <ShowreelModal open={reelOpen} onClose={() => setReelOpen(false)} />
    </section>
  );
}
