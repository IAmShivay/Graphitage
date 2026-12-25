"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { CONTACT_STRINGS, NAV_STRINGS, ROUTES, SECTION_IDS, SERVICES_STRINGS, UI_MESSAGES } from "@/constants/index";
import { scrollToTop } from "@/lib/section-scroll";
import { openTrackOverlay } from "@/lib/track-store";
import { env } from "@/config/env";
import { EASE_OUT_EXPO, FadeUp, Magnetic, MaskLine, TiltIn } from "./reveal";
import { SectionLink } from "./section-link";
import { MarkerUnderline } from "./annotation";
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
      className="inline-flex items-center gap-2 rounded-full border px-4 py-3 text-xs font-semibold sm:text-sm transition-all hover:border-[var(--brand-accent)]"
    >
      {copied ? <Check className="h-4 w-4" style={{ color: "var(--accent-ink)" }} /> : <Copy className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />}
      <span>{copied ? UI_MESSAGES.EMAIL_COPIED : UI_MESSAGES.COPY_EMAIL}</span>
    </button>
  );
}

export function ContactSection() {
  const tickerItems = CONTACT_STRINGS.TICKER;
  return (
    <section
      id={SECTION_IDS.CONTACT}
      className="defer-render relative border-t pt-[clamp(3rem,5.5vw,4.75rem)] overflow-clip"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <TiltIn>
          <div
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" }}
            className="relative overflow-hidden rounded-[32px] border"
          >
            <div aria-hidden className="grain absolute inset-0" />
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[42rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl"
              style={{ background: "var(--brand-fill)" }}
            />

            {/* Ticker runs across the top of the card. */}
            <div
              aria-hidden
              className="relative overflow-hidden border-b py-3 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
              style={{ borderColor: "var(--card-border)" }}
            >
              <div className="animate-marquee gap-8 sm:gap-10">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex shrink-0 items-center gap-8 sm:gap-10">
                    {tickerItems.map((item) => (
                      <span
                        key={`${copy}-${item}`}
                        className="flex items-center gap-8 font-display text-base font-black uppercase tracking-tight sm:gap-10 sm:text-lg"
                        style={{ color: "var(--foreground)" }}
                      >
                        {item}
                        <span className="h-1.5 w-1.5 rotate-45" style={{ backgroundColor: "var(--accent-ink)" }} />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Centered poster: one statement, one action, no columns. */}
            <div className="relative px-6 pb-11 pt-10 text-center sm:px-10 sm:pb-12 sm:pt-12 lg:pb-14 lg:pt-14">
              <p
                className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em]"
                style={{ color: "var(--accent-ink)" }}
              >
                <span>{CONTACT_STRINGS.EYEBROW}</span>
                <span aria-hidden className="h-1 w-1 rounded-full" style={{ backgroundColor: "var(--text-muted)" }} />
                <span style={{ color: "var(--text-muted)" }}>{CONTACT_STRINGS.REPLY_NOTE}</span>
              </p>

              <h2 className="mx-auto mt-5 max-w-5xl font-display font-black uppercase leading-[0.9] tracking-[-0.035em] text-[clamp(2.3rem,6.1vw,5.6rem)]">
                <MaskLine style={{ color: "var(--foreground)" }}>
                  {CONTACT_STRINGS.TITLE_LINE_1} {CONTACT_STRINGS.TITLE_LINE_2}
                </MaskLine>
                <MaskLine delay={0.12} className="relative inline-block" innerClassName="relative inline-block" style={{ color: "var(--accent-ink)" }}>
                  {CONTACT_STRINGS.TITLE_LINE_3}
                  <MarkerUnderline delay={0.55} className="absolute -bottom-[0.1em] left-0 h-[0.2em] w-full" />
                </MaskLine>
              </h2>

              <FadeUp delay={0.2}>
                <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
                  {CONTACT_STRINGS.SUBLINE}
                </p>
              </FadeUp>

              <FadeUp delay={0.28} className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
                <Magnetic>
                  <FunnelCta
                    style={{
                      background: "var(--brand-fill)",
                      color: "var(--brand-contrast)",
                      boxShadow: "0 6px 0 -1px color-mix(in srgb, var(--brand-accent) 55%, black), 0 18px 34px -16px var(--brand-accent-glow)",
                    }}
                    className="group inline-flex items-center gap-2 rounded-[16px] px-7 py-4 text-xs font-black uppercase tracking-wider transition-all hover:translate-y-[2px] hover:brightness-110 active:translate-y-[4px]"
                    trailing={<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
                  />
                </Magnetic>
                <a
                  href={`mailto:${CONTACT_STRINGS.EMAIL}`}
                  style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-all hover:border-[var(--brand-accent)]"
                >
                  <Mail className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
                  <span>{CONTACT_STRINGS.EMAIL}</span>
                </a>
                <CopyEmailChip />
              </FadeUp>

              <FadeUp delay={0.34}>
                <ol
                  className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] sm:text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  {CONTACT_STRINGS.NEXT_STEPS.map((step, i) => (
                    <li key={step.title} className="inline-flex items-center gap-2.5">
                      {i > 0 && <span aria-hidden style={{ color: "var(--accent-ink)" }}>→</span>}
                      <span>{step.title}</span>
                    </li>
                  ))}
                </ol>
              </FadeUp>
            </div>
          </div>
        </TiltIn>
        <AssuranceBand />
      </div>

      <SiteFooter />
    </section>
  );
}

export function SiteFooter() {
  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);

  return (
    <footer
      ref={footerRef}
      onPointerMove={(event) => {
        const el = footerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--fx", `${event.clientX - rect.left}px`);
        el.style.setProperty("--fy", `${event.clientY - rect.top}px`);
        const word = wordmarkRef.current;
        if (word) {
          const wr = word.getBoundingClientRect();
          word.style.setProperty("--wx", `${event.clientX - wr.left}px`);
          word.style.setProperty("--wy", `${event.clientY - wr.top}px`);
        }
      }}
      className="stack-lg relative isolate overflow-hidden"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--brand-accent) 9%, transparent) 100%)" }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, var(--brand-accent), var(--signal), transparent)" }}
        />
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            backgroundImage: "radial-gradient(var(--card-border) 1.2px, transparent 1.2px)",
            backgroundSize: "20px 20px",
            maskImage: "radial-gradient(340px circle at var(--fx, 50%) var(--fy, 50%), black 0%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(340px circle at var(--fx, 50%) var(--fy, 50%), black 0%, transparent 72%)",
          }}
        />
        <div className="absolute inset-0 sm:hidden" style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--brand-accent) 12%, transparent), transparent 70%)" }} />
      </div>
      <div className="container-wide relative grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 border-t pt-12 pb-10" style={{ borderColor: "var(--card-border)" }}>
        <div className="col-span-2 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span
              style={{ background: "var(--brand-fill)", color: "var(--brand-contrast)" }}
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

      <motion.div
        ref={wordmarkRef}
        aria-hidden
        initial={{ y: "40%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
        className="footer-wordmark container-wide relative select-none overflow-hidden text-center font-display font-black uppercase leading-[0.8] tracking-[-0.05em] text-[min(14.5vw,13rem)] text-transparent"
        style={{ WebkitTextStroke: "1px var(--card-border)" }}
      >
        {NAV_STRINGS.BRAND_NAME}
        {/* Soft sheen that is always on, so the wordmark reads as branded before anyone hovers. */}
        <span aria-hidden className="footer-wordmark__fill footer-wordmark__fill--base">
          {NAV_STRINGS.BRAND_NAME}
        </span>
        {/* Cursor-following spotlight that takes over on hover. */}
        <span aria-hidden className="footer-wordmark__fill footer-wordmark__fill--pointer">
          {NAV_STRINGS.BRAND_NAME}
        </span>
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
