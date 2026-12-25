"use client";

import { motion } from "framer-motion";
import { PROCESS_STRINGS, SECTION_IDS } from "@/constants/index";
import { EASE_OUT_EXPO, SectionHeader } from "./reveal";

export function ProcessSection() {
  return (
    <section id={SECTION_IDS.PROCESS} className="defer-render relative overflow-hidden border-t py-14 sm:py-[var(--section-y)]" style={{ borderColor: "var(--card-border)" }}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(50% 45% at 50% 0%, var(--brand-accent-glow), transparent 70%)", opacity: 0.45 }}
      />
      <div className="container-wide relative">
        <SectionHeader variant="focus" layout="center" eyebrow={PROCESS_STRINGS.EYEBROW} lines={[PROCESS_STRINGS.TITLE]} />

        <div className="mt-8 overflow-hidden rounded-3xl border shadow-2xl sm:mt-12" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}>
          <div
            aria-hidden
            className="h-2 w-full"
            style={{
              backgroundImage: "repeating-linear-gradient(90deg, var(--card-border) 0 10px, transparent 10px 22px)",
              backgroundColor: "var(--background)",
            }}
          />
          <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-5">
            {PROCESS_STRINGS.STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.65, delay: 0.06 + i * 0.07, ease: EASE_OUT_EXPO }}
                className="group relative w-[78vw] shrink-0 snap-center border-r p-6 last:border-r-0 sm:w-auto sm:min-h-[15rem] sm:p-7"
                style={{ borderColor: "var(--card-border)" }}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                  style={{ background: "linear-gradient(to top, rgba(var(--brand-accent-rgb), 0.13), transparent 75%)" }}
                />

                <div className="relative flex items-center justify-between">
                  <span
                    aria-hidden
                    className="font-display text-[clamp(2.4rem,5vw,3.6rem)] font-black leading-none tracking-tight"
                    style={{ color: "transparent", WebkitTextStroke: "1px var(--brand-accent)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-150" style={{ background: "var(--brand-fill)" }} />
                </div>

                <div className="relative mt-6">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
                    Step {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl" style={{ color: "var(--foreground)" }}>
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {step.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          <div
            aria-hidden
            className="h-2 w-full"
            style={{
              backgroundImage: "repeating-linear-gradient(90deg, var(--card-border) 0 10px, transparent 10px 22px)",
              backgroundColor: "var(--background)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
