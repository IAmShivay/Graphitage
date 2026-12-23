"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NOTE_STRINGS, ROUTES, SECTION_IDS, SERVICES_PAGE_STRINGS, SERVICES_STRINGS, type ServicePillar } from "@/constants/index";
import { SectionHeader } from "./reveal";
import { ServiceVisual } from "./service-visuals";

type CardTone = "accent" | "inverse" | "card";

const TONE_STYLES: Record<CardTone, React.CSSProperties> = {
  accent: {
    background: "linear-gradient(135deg, var(--brand-accent) 0%, color-mix(in srgb, var(--brand-accent) 78%, #000000) 100%)",
    color: "var(--brand-contrast)",
    borderColor: "transparent",
  },
  inverse: { backgroundColor: "var(--foreground)", color: "var(--background)", borderColor: "transparent" },
  card: { backgroundColor: "var(--background)", color: "var(--foreground)", borderColor: "var(--card-border)" },
};

const TONES: CardTone[] = ["accent", "inverse", "card", "inverse", "card"];
const STACK_TOP_REM = 6.5;
const STACK_STEP_REM = 1.1;
const SCALE_STEP = 0.035;

interface StackCardProps {
  pillar: ServicePillar;
  index: number;
  total: number;
}

function StackCard({ pillar, index, total }: StackCardProps) {
  const targetScale = 1 - (total - 1 - index) * SCALE_STEP;
  const rangeStart = Math.round((index / total) * 100);
  const tone = TONES[index % TONES.length];

  return (
    <div className="lg:sticky" style={{ top: `${STACK_TOP_REM + index * STACK_STEP_REM}rem` }}>
      <div
        className="sd-stack"
        style={{ transformOrigin: "50% 0%", animationRange: `contain ${rangeStart}% contain 100%`, "--stack-to": targetScale } as React.CSSProperties}
      >
        <Link
          href={ROUTES.service(pillar.slug)}
          aria-label={`${SERVICES_STRINGS.VIEW_SERVICE}: ${pillar.title}`}
          style={TONE_STYLES[tone]}
          className="group grid min-h-[26rem] gap-8 rounded-[28px] border p-6 shadow-[0_-18px_40px_-28px_rgba(0,0,0,0.6)] transition-colors duration-300 hover:border-[var(--brand-accent)] sm:p-8 lg:min-h-[30rem] lg:grid-cols-12 lg:gap-10"
        >
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] opacity-70">
                  {SERVICES_PAGE_STRINGS.EXPLORE_PILLAR(pillar.index, total)}
                </p>
                <h3 className="text-3xl font-bold leading-[1.02] tracking-[-0.025em] sm:text-4xl lg:text-[3.1rem]">{pillar.title}</h3>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-current/25 transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div>
              <p className="max-w-lg text-base leading-relaxed opacity-85 sm:text-lg">{pillar.summary}</p>
              <ul className="mt-6 grid gap-x-6 text-sm sm:grid-cols-2">
                {pillar.items.map((item) => (
                  <li key={item.title} className="flex items-center gap-3 border-t border-current/15 py-3">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                    <span className="opacity-90">{item.title}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-85 transition-opacity group-hover:opacity-100">
                <span>{SERVICES_STRINGS.VIEW_SERVICE}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ServiceVisual slug={pillar.slug} media={pillar.media} />
          </div>
        </Link>
      </div>
    </div>
  );
}

export function ServicesSection({ headless = false }: { headless?: boolean }) {
  const pillars = SERVICES_STRINGS.PILLARS;

  return (
    <section id={SECTION_IDS.SERVICES} className={`defer-render relative ${headless ? "pb-[var(--section-y)]" : "section-y"}`}>
      <div className="container-wide">
        {!headless && (
          <SectionHeader
            layout="stacked"
            note={NOTE_STRINGS.SERVICES}
            eyebrow={SERVICES_STRINGS.EYEBROW}
            lines={[SERVICES_STRINGS.TITLE_LINE_1, SERVICES_STRINGS.TITLE_LINE_2]}
            intro={SERVICES_STRINGS.INTRO}
          />
        )}

        <div className={`sd-stack-root ${headless ? "" : "stack-lg "}flex flex-col gap-6 pb-[12vh]`}>
          {pillars.map((pillar, i) => (
            <StackCard key={pillar.index} pillar={pillar} index={i} total={pillars.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
