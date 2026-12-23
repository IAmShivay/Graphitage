"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ROUTES, SERVICES_PAGE_STRINGS, SERVICES_STRINGS, type ServicePillar } from "@/constants/index";
import { FunnelCta } from "./funnel-cta";
import { ClipReveal, FadeUp, SectionHeader } from "./reveal";

/** Deliverables grid for one service: cards wipe open in sequence, like the home services bento. */
export function ServiceDeliverables({ pillar }: { pillar: ServicePillar }) {
  const hasOddCount = pillar.items.length % 2 === 1;

  return (
    <section className="relative pb-[var(--section-y)]">
      <div className="container-wide">
        <SectionHeader eyebrow={SERVICES_PAGE_STRINGS.DELIVERABLES_LABEL} lines={[SERVICES_PAGE_STRINGS.DELIVERABLES_TITLE]} />

        <div className="stack-lg grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {pillar.items.map((item, i) => (
            <ClipReveal
              key={item.title}
              delay={i * 0.1}
              duration={1}
              radius="28px"
              className={hasOddCount && i === pillar.items.length - 1 ? "md:col-span-2" : undefined}
            >
              <article
                style={{
                  backgroundColor: i === 0 ? "var(--brand-accent)" : "var(--card-bg)",
                  color: i === 0 ? "var(--brand-contrast)" : "var(--foreground)",
                  borderColor: i === 0 ? "transparent" : "var(--card-border)",
                }}
                className="h-full min-h-[15rem] flex flex-col justify-end rounded-[28px] border p-6 sm:p-8"
              >
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] leading-[1.05]">{item.title}</h3>
                  <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed opacity-85">{item.text}</p>
                </div>
              </article>
            </ClipReveal>
          ))}
        </div>

        <FadeUp delay={0.2}>
          <div
            className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[24px] border px-6 py-5 sm:flex-row sm:items-center"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
                {pillar.title}
              </p>
              <p className="mt-1 text-sm sm:text-base font-semibold">{SERVICES_PAGE_STRINGS.BOOK_DISCIPLINE_HINT}</p>
            </div>
            <FunnelCta
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-black uppercase tracking-wider transition-all hover:brightness-110"
              style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
              trailing={<ArrowRight className="h-4 w-4" />}
            />
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

/** "Next service" feature link plus the list of every other service. */
export function ServiceNavigator({ current }: { current: ServicePillar }) {
  const pillars = SERVICES_STRINGS.PILLARS;
  const next = pillars[(pillars.findIndex((p) => p.slug === current.slug) + 1) % pillars.length];
  const others = pillars.filter((p) => p.slug !== current.slug);

  return (
    <section className="relative border-t pb-[var(--section-y)] pt-[var(--section-y)]" style={{ borderColor: "var(--card-border)" }}>
      <div className="container-wide grid gap-10 lg:grid-cols-12">
        <FadeUp className="lg:col-span-7">
          <Link
            href={ROUTES.service(next.slug)}
            className="group block rounded-[32px] border p-8 sm:p-10 transition-colors duration-500 hover:border-[var(--brand-accent)]"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: "var(--text-muted)" }}>
              {SERVICES_PAGE_STRINGS.NEXT_SERVICE}
            </span>
            <div className="mt-10 flex items-end justify-between gap-6">
              <h2 className="display-section font-black uppercase" style={{ color: "var(--foreground)" }}>
                {next.title}
              </h2>
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-transform duration-500 group-hover:translate-x-1"
                style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
              >
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        </FadeUp>

        <FadeUp delay={0.15} className="lg:col-span-5">
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: "var(--text-muted)" }}>
            {SERVICES_PAGE_STRINGS.OTHER_SERVICES}
          </h3>
          <ul className="border-t" style={{ borderColor: "var(--card-border)" }}>
            {others.map((p) => (
              <li key={p.slug} className="border-b" style={{ borderColor: "var(--card-border)" }}>
                <Link
                  href={ROUTES.service(p.slug)}
                  className="group flex items-center justify-between gap-4 py-4 transition-colors hover:text-[var(--accent-ink)]"
                  style={{ color: "var(--foreground)" }}
                >
                  <span className="text-lg font-semibold tracking-[-0.01em]">{p.title}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={ROUTES.SERVICES}
                className="inline-flex items-center gap-2 py-4 text-sm font-semibold transition-colors hover:text-[var(--accent-ink)]"
                style={{ color: "var(--text-muted)" }}
              >
                {SERVICES_PAGE_STRINGS.ALL_SERVICES}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </li>
          </ul>
        </FadeUp>
      </div>
    </section>
  );
}
