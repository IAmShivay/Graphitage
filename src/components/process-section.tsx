"use client";

import { motion } from "framer-motion";
import { PROCESS_STRINGS } from "@/constants/index";
import { EASE_OUT_EXPO, SectionHeader } from "./reveal";

export function ProcessSection() {
  return (
    <section className="defer-render section-y relative border-t" style={{ borderColor: "var(--card-border)" }}>
      <div className="container-wide">
        <SectionHeader variant="focus" layout="center" eyebrow={PROCESS_STRINGS.EYEBROW} lines={[PROCESS_STRINGS.TITLE]} />

        <div className="stack-lg relative">
          <div aria-hidden className="pointer-events-none absolute left-0 right-0 top-0 hidden h-px lg:block" style={{ backgroundColor: "var(--card-border)" }} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-10">
            {PROCESS_STRINGS.STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.65, delay: 0.08 + i * 0.08, ease: EASE_OUT_EXPO }}
              >
                <div className="relative border-t pt-6 lg:border-t-0" style={{ borderColor: "var(--card-border)" }}>
                  <span
                    aria-hidden
                    className="mb-3 inline-flex h-7 items-center rounded-full border px-2.5 font-mono text-[11px] font-bold tracking-wider"
                    style={{ borderColor: "var(--card-border)", color: "var(--accent-ink)", backgroundColor: "var(--card-bg)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.02em]" style={{ color: "var(--foreground)" }}>
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed lg:pr-4" style={{ color: "var(--text-muted)" }}>
                    {step.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
