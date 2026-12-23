"use client";

import { Fragment } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SectionLabel } from "./section-label";
import { EASE_IN_OUT_QUART, FadeUp, MaskLine } from "./reveal";

interface Crumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  crumbs: Crumb[];
  eyebrow: string;
  lines: readonly string[];
  intro: string;
}

/** Inner-page hero: same stage-grow + letter-by-letter headline language as the home hero, sized for content pages. */
export function PageHeader({ crumbs, eyebrow, lines, intro }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden pt-[clamp(8rem,18vh,11rem)] pb-[clamp(3.5rem,8vw,6rem)]">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        initial={{ clipPath: "inset(30% 30% 30% 30% round 32px)", opacity: 0.4 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", opacity: 1, transitionEnd: { clipPath: "none" } }}
        transition={{ duration: 1.2, ease: EASE_IN_OUT_QUART }}
      >
        <div className="grain absolute inset-0" />
      </motion.div>

      <div className="container-wide relative">
        <FadeUp delay={0.3}>
          <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
            {crumbs.map((crumb, i) => (
              <span key={crumb.label} className="inline-flex items-center gap-2">
                {i > 0 && <span aria-hidden className="opacity-40">/</span>}
                {crumb.href ? (
                  <Link href={crumb.href} className="transition-colors hover:text-[var(--accent-ink)]">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-medium" style={{ color: "var(--foreground)" }}>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        </FadeUp>

        <SectionLabel text={eyebrow} delay={0.4} className="mb-6" />

        <h1 className="display-hero max-w-5xl font-black uppercase">
          {lines.map((line, i) => {
            const isLast = i === lines.length - 1;
            return (
              <Fragment key={line}>
              {i > 0 && " "}
              <MaskLine
                split
                delay={0.5 + i * 0.25}
                style={{ color: isLast ? "var(--accent-ink)" : "var(--foreground)" }}
              >
                {line}
              </MaskLine>
              </Fragment>
            );
          })}
        </h1>

        <FadeUp delay={0.9} className="mt-8 max-w-2xl text-lg sm:text-xl leading-relaxed" style={{ color: "var(--text-muted)" }}>
          <p>{intro}</p>
        </FadeUp>
      </div>
    </section>
  );
}
