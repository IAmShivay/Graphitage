"use client";

import { ArrowRight } from "lucide-react";
import { SERVICES_STRINGS } from "@/constants/index";

export function CapabilityShowcase() {
  const pillars = SERVICES_STRINGS.PILLARS;

  return (
    <section
      aria-label={SERVICES_STRINGS.TITLE_LINE_1}
      className="relative overflow-hidden border-t py-[clamp(4rem,8vw,7rem)]"
      style={{ borderColor: "var(--card-border)", backgroundColor: "var(--background)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(60% 50% at 50% 0%, var(--brand-accent-glow), transparent 70%)",
          opacity: 0.4,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(var(--card-border) 1px, transparent 1px), linear-gradient(90deg, var(--card-border) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black, transparent 75%)",
        }}
      />

      <div className="container-wide relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
            {SERVICES_STRINGS.EYEBROW}
          </p>
          <h2
            className="display-section mt-6 text-balance font-black tracking-tight"
            style={{ fontSize: "clamp(2rem, 4.6vw, 3.6rem)", lineHeight: 1.05 }}
          >
            Five services.{" "}
            <span className="italic" style={{ color: "var(--text-muted)" }}>One</span> senior team.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
            {SERVICES_STRINGS.INTRO}
          </p>
          <p className="mx-auto mt-3 max-w-md text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
            <span className="hidden sm:inline">Hover a service to see it in motion</span>
            <span className="sm:hidden">Tap a service to dive deeper</span>
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-6xl sm:mt-12">
          <div
            className="overflow-hidden rounded-3xl border"
            style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}
          >
            <nav aria-label="Featured services" className="flex h-[22rem] flex-col sm:h-[27rem] md:h-[31rem]">
              {pillars.map((pillar, i) => (
                <div key={pillar.slug} className="group/row relative flex-1 overflow-hidden border-t first:border-t-0" style={{ borderColor: "var(--card-border)" }}>
                  <a
                    href={`/services/${pillar.slug}`}
                    className="relative flex h-full items-center justify-between gap-4 px-5 sm:gap-6 sm:px-10 md:px-14 lg:px-16"
                  >
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] sm:text-xs" style={{ color: "var(--text-muted)" }}>
                      {String(i + 1).padStart(2, "0")} / {String(pillars.length).padStart(2, "0")}
                    </span>
                    <span
                      className="text-balance text-center text-[clamp(1.15rem,3.6vw,3.4rem)] font-black leading-[1.02] tracking-tight"
                      style={{ color: "var(--foreground)" }}
                    >
                      {pillar.title}
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-hover/row:translate-x-1 sm:h-10 sm:w-10"
                      style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}
                    >
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                  </a>

                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 translate-y-[101%] overflow-hidden transition-transform duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:translate-y-0 group-focus-within/row:translate-y-0"
                    style={{ backgroundColor: "var(--foreground)" }}
                  >
                    <div className="svc-marquee flex h-full w-max items-center">
                      {Array.from({ length: 4 }).map((_, k) => (
                        <div key={k} className="flex shrink-0 items-center">
                          <span
                            className="whitespace-nowrap px-5 text-[clamp(1.4rem,4vw,3.4rem)] font-black uppercase tracking-tight sm:px-8"
                            style={{ color: "var(--background)" }}
                          >
                            {pillar.title}
                          </span>
                          <span
                            className="mx-3 inline-block h-7 w-24 shrink-0 rounded-full shadow-inner sm:mx-6 sm:h-10 sm:w-44 md:h-12 md:w-56"
                            style={{ background: i % 2 === 0 ? "var(--brand-gradient)" : "linear-gradient(135deg, var(--signal), var(--brand-accent))" }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
