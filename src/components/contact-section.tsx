"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { CONTACT_STRINGS, NAV_STRINGS, NOTE_STRINGS, ROUTES, SECTION_IDS, SERVICES_STRINGS, UI_MESSAGES } from "@/constants/index";
import { Annotation } from "./annotation";
import { scrollToTop } from "@/lib/section-scroll";
import { openTrackOverlay } from "@/lib/track-store";
import { env } from "@/config/env";
import { EASE_OUT_EXPO, FadeUp, Magnetic, MaskLine, TiltIn } from "./reveal";
import { SectionLink } from "./section-link";
import { FunnelCta } from "./funnel-cta";
import { AssuranceBand } from "./assurance-band";

function CopyEmailChip() {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    void navigator.clipboard?.writeText(CONTACT_STRINGS.EMAIL).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    });
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={UI_MESSAGES.COPY_EMAIL}
      style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
      className="inline-flex items-center gap-2 rounded-full border px-5 py-4 text-sm font-medium transition-all hover:border-[var(--brand-accent)]"
    >
      {copied ? <Check className="h-4 w-4" style={{ color: "var(--accent-ink)" }} /> : <Copy className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />}
      <span>{copied ? UI_MESSAGES.EMAIL_COPIED : UI_MESSAGES.COPY_EMAIL}</span>
    </button>
  );
}

export function ContactSection() {
  return (
    <section
      id={SECTION_IDS.CONTACT}
      className="defer-render relative border-t pt-[var(--section-y)] overflow-clip"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <TiltIn>
          <div
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
            className="relative overflow-hidden rounded-[32px] border px-6 py-[clamp(4rem,10vw,9rem)] text-center"
          >
            <div aria-hidden className="grain absolute inset-0" />

            <h2 className="display-mega relative font-black uppercase">
              <span className="block">
                <MaskLine split style={{ color: "var(--foreground)" }}>{CONTACT_STRINGS.TITLE_LINE_1}</MaskLine>{" "}
                <MaskLine split delay={0.25} style={{ color: "var(--foreground)" }}>{CONTACT_STRINGS.TITLE_LINE_2}</MaskLine>{" "}
                <MaskLine split delay={0.5} style={{ color: "var(--accent-ink)" }}>
                  {CONTACT_STRINGS.TITLE_LINE_3}
                </MaskLine>
              </span>
            </h2>

            <FadeUp delay={0.4} className="relative mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Annotation text={NOTE_STRINGS.CONTACT} arrow="up-left" delay={0.9} tilt={-3} className="absolute left-[calc(50%-11rem)] top-full mt-5 hidden lg:flex" />
              <Magnetic>
              <FunnelCta
                style={{
                  backgroundColor: "var(--brand-accent)",
                  color: "var(--brand-contrast)",
                }}
                className="group inline-flex items-center gap-2 rounded-full px-8 py-4 text-xs font-black uppercase tracking-wider transition-all hover:scale-[1.03] hover:brightness-110"
                trailing={<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
              />
              </Magnetic>
              <a
                href={`mailto:${CONTACT_STRINGS.EMAIL}`}
                style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
                className="inline-flex items-center gap-2 rounded-full border px-6 py-4 text-sm font-medium transition-all hover:border-[var(--brand-accent)]"
              >
                <Mail className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
                <span>{CONTACT_STRINGS.EMAIL}</span>
              </a>
              <CopyEmailChip />
            </FadeUp>
          </div>
        </TiltIn>
        <AssuranceBand />
      </div>

      <SiteFooter />
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="stack-lg">
      <div className="container-wide grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 border-t pt-12 pb-10" style={{ borderColor: "var(--card-border)" }}>
        <div className="col-span-2 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span
              style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
              className="flex h-8 w-8 items-center justify-center rounded-lg font-display text-sm font-black"
            >
              G
            </span>
            <span className="font-display text-lg font-extrabold tracking-widest" style={{ color: "var(--foreground)" }}>
              {NAV_STRINGS.BRAND_NAME}
            </span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {SERVICES_STRINGS.INTRO}
          </p>
        </div>

        <FooterColumn title={CONTACT_STRINGS.NAV_LABEL} className="lg:col-span-2">
          {NAV_STRINGS.NAV_LINKS.map((link) => (
            <li key={link.label}>
              <SectionLink section={link.section} className="inline-block py-0.5 transition-colors hover:text-[var(--accent-ink)]">
                {link.label}
              </SectionLink>
            </li>
          ))}
          <li>
            <Link
              href={ROUTES.TRACK}
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                if (openTrackOverlay()) event.preventDefault();
              }}
              className="inline-block py-0.5 transition-colors hover:text-[var(--accent-ink)]"
            >
              {NAV_STRINGS.TRACK_PROJECT}
            </Link>
          </li>
        </FooterColumn>

        <FooterColumn title={CONTACT_STRINGS.SERVICES_LABEL} className="lg:col-span-2">
          {SERVICES_STRINGS.PILLARS.map((pillar) => (
            <li key={pillar.index}>
              <Link href={ROUTES.service(pillar.slug)} className="transition-colors hover:text-[var(--accent-ink)]">
                {pillar.title}
              </Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title={CONTACT_STRINGS.ADDRESS_LABEL} className="col-span-2 lg:col-span-3">
          <li className="leading-relaxed">{CONTACT_STRINGS.ADDRESS}</li>
          <li className="pt-2">
            <a href={`mailto:${CONTACT_STRINGS.EMAIL}`} className="transition-colors hover:text-[var(--accent-ink)]" style={{ color: "var(--foreground)" }}>
              {CONTACT_STRINGS.EMAIL}
            </a>
          </li>
        </FooterColumn>
      </div>

      {/* Full-bleed outlined wordmark. */}
      <motion.div
        aria-hidden
        initial={{ y: "40%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
        className="container-wide select-none overflow-hidden text-center font-display font-black uppercase leading-[0.8] tracking-[-0.05em] text-[min(14.5vw,13rem)] text-transparent"
        style={{ WebkitTextStroke: "1px var(--card-border)" }}
      >
        {NAV_STRINGS.BRAND_NAME}
      </motion.div>

      <div className="container-wide flex flex-col sm:flex-row items-center justify-between gap-4 border-t py-6 text-xs" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>
        <span>
          © {env.buildYear} {CONTACT_STRINGS.COPYRIGHT}
        </span>
        <button type="button" onClick={scrollToTop} className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent-ink)]">
          <span>{CONTACT_STRINGS.BACK_TO_TOP}</span>
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h4 className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
        {title}
      </h4>
      <ul className="space-y-2.5 text-sm" style={{ color: "var(--foreground)" }}>
        {children}
      </ul>
    </div>
  );
}
