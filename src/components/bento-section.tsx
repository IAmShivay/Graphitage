"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Volume2, VolumeX } from "lucide-react";
import { BENTO_STRINGS, NOTE_STRINGS, SECTION_IDS, VISITOR_REGIONS, type VisitorRegion } from "@/constants/index";
import { useVisitorRegion } from "@/hooks/use-visitor-region";
import { playClick, playWhoosh, setSoundEnabled, useSoundEnabled } from "@/lib/interface-sound";
import { Annotation } from "./annotation";
import { EASE_OUT_EXPO, SectionHeader } from "./reveal";
import { ShaderCanvas } from "./shader-canvas";

const KEY_RADIUS = "22px";

interface PlateKeyProps {
  legend: string;
  accent?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

function PlateKey({ legend, accent = false, className = "", style, children }: PlateKeyProps) {
  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") playWhoosh();
      }}
      className={`keycap ${accent ? "keycap-accent" : ""} relative h-full overflow-hidden p-6 sm:p-7 ${className}`}
      style={{ borderRadius: KEY_RADIUS, ...style }}
    >
      <span
        className="absolute left-5 top-4 font-mono text-[10px] uppercase tracking-[0.22em]"
        style={{ opacity: accent ? 0.7 : 0.55 }}
      >
        {legend}
      </span>
      {children}
    </div>
  );
}

function KeyDrop({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: -44, scale: 1.05 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ type: "spring", stiffness: 260, damping: 15, mass: 0.8, delay }}
    >
      {children}
    </motion.div>
  );
}

function SoundSwitch() {
  const enabled = useSoundEnabled();
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={BENTO_STRINGS.SOUND_TOGGLE_LABEL}
      onClick={() => setSoundEnabled(!enabled)}
      className={`keycap ${enabled ? "keycap-accent" : ""} inline-flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider`}
    >
      <Icon className="h-4 w-4" />
      <span>{enabled ? BENTO_STRINGS.SOUND_ON : BENTO_STRINGS.SOUND_OFF}</span>
    </button>
  );
}

/** Both markets side by side, the visitor's own one first. */
function PriceRanges({ region }: { region: VisitorRegion }) {
  const ranges =
    region === VISITOR_REGIONS.NATIONAL
      ? [BENTO_STRINGS.RANGE_NATIONAL, BENTO_STRINGS.RANGE_INTERNATIONAL]
      : [BENTO_STRINGS.RANGE_INTERNATIONAL, BENTO_STRINGS.RANGE_NATIONAL];
  return (
    <div className="grid gap-4">
      {ranges.map((range, i) => (
        <motion.div key={range.code} layout transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
            {range.market} · {range.code}
          </p>
          <p
            className={`mt-1 font-display font-black tracking-[-0.04em] leading-none tabular-nums ${i === 0 ? "text-[2.4rem] sm:text-5xl" : "text-[1.9rem] sm:text-4xl"}`}
            style={{ color: i === 0 ? "var(--foreground)" : "var(--text-muted)" }}
          >
            {range.from}
            <span className="mx-3 align-middle font-hand text-xl font-normal tracking-normal" style={{ color: "var(--text-muted)" }}>
              {BENTO_STRINGS.RANGE_SEPARATOR}
            </span>
            {range.to}
          </p>
        </motion.div>
      ))}
    </div>
  );
}

export function BentoSection() {
  const region = useVisitorRegion();
  const [selectedTier, setSelectedTier] = useState(0);

  return (
    <section
      id={SECTION_IDS.WHY_US}
      className="defer-render section-y relative border-t"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <SectionHeader variant="slide" eyebrow={BENTO_STRINGS.EYEBROW} lines={[BENTO_STRINGS.TITLE_LINE_1, BENTO_STRINGS.TITLE_LINE_2]} />

        <div className="relative mt-10 flex items-center justify-end">
          <Annotation text={NOTE_STRINGS.BENTO_KEYS} arrow="down-right" tilt={-4} delay={0.4} className="absolute right-40 -top-8 hidden md:flex" />
          <SoundSwitch />
        </div>

        <div
          className="relative mt-6 rounded-[34px] border p-3 sm:p-4"
          style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
        >
          <div aria-hidden className="grain absolute inset-0 rounded-[34px]" />
          {["left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3"].map((corner) => (
            <span
              key={corner}
              aria-hidden
              className={`absolute ${corner} hidden h-2 w-2 rounded-full sm:block`}
              style={{ backgroundColor: "var(--card-border)", boxShadow: "inset 0 1px 1px rgba(0,0,0,0.35)" }}
            />
          ))}

          <div className="relative grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
            <KeyDrop className="lg:col-span-7">
              <PlateKey legend={BENTO_STRINGS.WHY_LEGEND} className="flex flex-col justify-between gap-12 pt-14 sm:pt-16 min-h-[30rem]">
                <ShaderCanvas />
                <h3 className="relative max-w-lg text-3xl sm:text-4xl lg:text-[2.9rem] font-bold leading-[1.02] tracking-[-0.03em]">
                  {BENTO_STRINGS.WHY_TITLE}
                </h3>
                <ol className="relative grid gap-0">
                  {BENTO_STRINGS.WHY_POINTS.map((point) => (
                    <li key={point.title} className="border-t py-4" style={{ borderColor: "var(--card-border)" }}>
                      <div>
                        <p className="font-semibold">{point.title}</p>
                        <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                          {point.text}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </PlateKey>
            </KeyDrop>

            <KeyDrop delay={0.1} className="lg:col-span-5">
              <PlateKey legend={BENTO_STRINGS.PRICING_LEGEND} className="flex flex-col gap-8 pt-14 sm:pt-16">
                <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]">{BENTO_STRINGS.PRICING_TITLE}</h3>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--text-muted)" }}>
                    {BENTO_STRINGS.RANGE_LABEL}
                  </p>
                  <div className="mt-4">
                    <PriceRanges region={region} />
                  </div>
                  <p className="mt-2 font-hand text-lg -rotate-1" style={{ color: "var(--text-muted)" }}>
                    {NOTE_STRINGS.PRICING}
                  </p>
                </div>

                <div role="radiogroup" aria-label={BENTO_STRINGS.TIER_SELECT_LABEL} className="mt-auto flex flex-col gap-2">
                  {BENTO_STRINGS.PRICING_TIERS.map((tier, index) => {
                    const active = selectedTier === index;
                    return (
                      <button
                        key={tier.title}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          playClick();
                          setSelectedTier(index);
                        }}
                        className="keycap w-full px-4 py-3.5 text-left"
                        style={{
                          borderRadius: "14px",
                          backgroundColor: active ? "rgba(var(--brand-accent-rgb), 0.14)" : "var(--background)",
                          borderColor: active ? "var(--brand-accent)" : "var(--card-border)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold" style={{ color: active ? "var(--accent-ink)" : "var(--foreground)" }}>
                            {tier.title}
                          </span>
                          <span className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                            <span className="hidden sm:inline">{tier.text}</span>
                            {active && <Check aria-hidden className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-ink)" }} />}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:hidden" style={{ color: "var(--text-muted)" }}>
                          {tier.text}
                        </p>
                        <AnimatePresence initial={false}>
                          {active && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                              className="overflow-hidden pt-2 text-xs leading-relaxed"
                              style={{ color: "var(--foreground)" }}
                            >
                              {tier.detail}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>
              </PlateKey>
            </KeyDrop>
          </div>
        </div>
      </div>
    </section>
  );
}
