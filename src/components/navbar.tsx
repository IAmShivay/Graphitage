"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useScrolledPast } from "@/hooks/use-scrolled-past";
import { ArrowRight, ArrowUpRight, CornerDownLeft, Radar } from "lucide-react";
import { NAV_STRINGS, ROUTES, SECTION_IDS } from "@/constants/index";
import { trapDialogFocus } from "@/lib/focus-trap";
import { setScrollLocked } from "@/lib/section-scroll";
import { openTrackOverlay } from "@/lib/track-store";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "./reveal";
import { SectionLink } from "./section-link";
import { ThemeSwitcher } from "./theme-switcher";

const NAV_SCROLL_OFFSET = "24px";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE_OUT_EXPO },
});

function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    const onScroll = () => {
      if (window.scrollY < 160) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids]);
  return active;
}

const SECTION_KEYS = NAV_STRINGS.NAV_LINKS.map((link) => link.section);

const openTrackInPlace = (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
  if (openTrackOverlay()) event.preventDefault();
};

function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center" aria-label={`${NAV_STRINGS.BRAND_NAME} — home`}>
      <Image
        src="/brands/graphitage-logo.png"
        alt={NAV_STRINGS.BRAND_NAME}
        width={125}
        height={34}
        priority
        className="gt-logo h-7 w-auto transition-opacity duration-300 group-hover:opacity-80 sm:h-8"
      />
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const activeSection = useActiveSection(SECTION_KEYS);
  const scrolled = useScrolledPast(NAV_SCROLL_OFFSET);
  const menuKeyRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const closeMenu = useCallback((restoreFocus = true) => {
    setScrollLocked(false);
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => menuKeyRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open || !drawerRef.current) return;
    setScrollLocked(true);
    const untrap = trapDialogFocus(drawerRef.current, () => closeMenu(true));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu(true);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      setScrollLocked(false);
      untrap();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeMenu]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      >
        {/* Sticky header: wordmark left, section links centred (no numbering), actions right. Tightens and gains its ground on scroll. */}
        <div className={`masthead${scrolled ? " is-condensed" : ""}`}>
          <span aria-hidden className="masthead__spine" />
          <div className="container-wide">
            <div className="masthead__bar">
              <div className="masthead__logo">
                <Logo />
              </div>

              <nav aria-label="Primary" className="masthead__links">
                {NAV_STRINGS.NAV_LINKS.map((link) => {
                  const current = activeSection === link.section;
                  return (
                    <SectionLink
                      key={link.label}
                      section={link.section}
                      aria-current={current ? "location" : undefined}
                      data-pressed={current ? "true" : undefined}
                      className="masthead__link"
                    >
                      {current && (
                        <motion.span
                          layoutId="nav-thumb"
                          aria-hidden
                          className="masthead__thumb"
                          transition={{ type: "spring", stiffness: 520, damping: 40 }}
                        />
                      )}
                      <span className="relative">{link.label}</span>
                    </SectionLink>
                  );
                })}
              </nav>

              <div className="masthead__actions">
                <Link
                  href={ROUTES.TRACK}
                  onClick={openTrackInPlace}
                  aria-label={NAV_STRINGS.TRACK_PROJECT}
                  className="masthead__textlink hidden lg:inline-flex"
                >
                  <Radar className="h-3.5 w-3.5" aria-hidden />
                  <span>{NAV_STRINGS.TRACK_PROJECT}</span>
                </Link>
                <ThemeSwitcher />
                <SectionLink section={SECTION_IDS.CONTACT} className="nav-cta group">
                  <span>{NAV_STRINGS.LETS_TALK}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </SectionLink>
                <button
                  ref={menuKeyRef}
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-label={NAV_STRINGS.MENU_LABEL}
                  aria-expanded={open}
                  aria-haspopup="dialog"
                  className="nav-menu group md:hidden"
                >
                  <span className="flex h-3.5 w-4 flex-col justify-between" aria-hidden>
                    <span className="block h-[1.5px] w-full rounded-full transition-transform duration-300 group-hover:translate-x-0.5" style={{ backgroundColor: "var(--foreground)" }} />
                    <span className="block h-[1.5px] w-3/4 rounded-full transition-all duration-300 group-hover:w-full" style={{ backgroundColor: "var(--accent-ink)" }} />
                    <span className="block h-[1.5px] w-full rounded-full transition-transform duration-300 group-hover:-translate-x-0.5" style={{ backgroundColor: "var(--foreground)" }} />
                  </span>
                  {NAV_STRINGS.MENU_KEY}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={NAV_STRINGS.MENU_LABEL}
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto md:hidden"
            style={{ backgroundColor: "var(--background)" }}
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.6, ease: EASE_IN_OUT_QUART }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(55% 50% at 85% 10%, var(--brand-accent-glow), transparent 70%)" }} />
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40" style={{ background: "radial-gradient(45% 45% at 5% 95%, var(--brand-accent-glow), transparent 75%)" }} />

            <div className="container-wide relative flex items-center justify-between py-5">
              <Logo />
              <button
                type="button"
                onClick={() => closeMenu(true)}
                aria-label={NAV_STRINGS.CLOSE_LABEL}
                className="group flex h-10 items-center gap-2 rounded-full border px-3.5 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors hover:border-[var(--brand-accent)]"
                style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
              >
                {NAV_STRINGS.ESC_KEY}
                <span className="relative block h-3.5 w-3.5" aria-hidden>
                  <span className="absolute left-0 top-1/2 block h-[1.5px] w-3.5 -translate-y-1/2 rotate-45 rounded-full transition-transform duration-300 group-hover:rotate-90" style={{ backgroundColor: "var(--foreground)" }} />
                  <span className="absolute left-0 top-1/2 block h-[1.5px] w-3.5 -translate-y-1/2 -rotate-45 rounded-full transition-transform duration-300 group-hover:-rotate-90" style={{ backgroundColor: "var(--foreground)" }} />
                </span>
              </button>
            </div>

            <div className="container-wide relative grid flex-1 items-center gap-10 py-6 pb-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="hidden flex-col justify-between gap-10 self-stretch lg:flex"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.26em]" style={{ color: "var(--accent-ink)" }}>
                    Graphitage · Film &amp; CGI Studio
                  </p>
                  <p className="mt-4 max-w-xs font-hand text-2xl leading-snug" style={{ color: "var(--foreground)" }}>
                    {NAV_STRINGS.MENU_NOTE}
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href={ROUTES.TRACK}
                    onClick={(event) => {
                      closeMenu(false);
                      openTrackInPlace(event);
                    }}
                    className="flex h-12 items-center justify-between rounded-full border px-5 text-xs font-bold uppercase tracking-[0.14em] transition-colors hover:border-[var(--brand-accent)]"
                    style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    <span>{NAV_STRINGS.TRACK_PROJECT}</span>
                    <Radar className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
                  </Link>
                  <SectionLink
                    section={SECTION_IDS.CONTACT}
                    onClick={() => closeMenu(false)}
                    className="flex h-12 items-center justify-between rounded-full px-5 text-xs font-bold uppercase tracking-[0.14em]"
                    style={{ background: "var(--brand-fill)", color: "var(--brand-contrast)" }}
                  >
                    <span>{NAV_STRINGS.LETS_TALK}</span>
                    <ArrowRight className="h-4 w-4" />
                  </SectionLink>
                </div>
              </motion.div>

              <nav aria-label={NAV_STRINGS.MENU_LABEL} className="flex flex-col">
                {NAV_STRINGS.NAV_LINKS.map((link, i) => {
                  const current = activeSection === link.section;
                  return (
                    <motion.div
                      key={link.label}
                      initial={{ y: 60, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 24, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 380, damping: 32, delay: 0.14 + i * 0.07 }}
                    >
                      <SectionLink
                        section={link.section}
                        onClick={() => closeMenu(false)}
                        aria-current={current ? "location" : undefined}
                        className="group flex items-center justify-between border-b py-3.5 sm:py-4"
                        style={{ borderColor: "var(--card-border)", color: current ? "var(--accent-ink)" : "var(--foreground)" }}
                      >
                        <span className="flex items-baseline gap-4 sm:gap-6">
                          <span className="font-mono text-[10px] font-bold tracking-[0.16em]" style={{ color: "var(--accent-ink)" }}>
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="font-display text-[clamp(2rem,8vw,5.4rem)] font-black leading-[0.95] tracking-tight transition-transform duration-300 group-hover:translate-x-2">
                            {link.label}
                          </span>
                        </span>
                        <ArrowUpRight className="h-6 w-6 opacity-40 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100 sm:h-8 sm:w-8" style={{ color: "var(--accent-ink)" }} />
                      </SectionLink>
                    </motion.div>
                  );
                })}

                <motion.div
                  className="mt-6 flex flex-col gap-2.5 lg:hidden"
                  initial={{ y: 36, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30, delay: 0.15 + NAV_STRINGS.NAV_LINKS.length * 0.07 }}
                >
                  <Link
                    href={ROUTES.TRACK}
                    onClick={(event) => {
                      closeMenu(false);
                      openTrackInPlace(event);
                    }}
                    className="flex h-11 items-center justify-between rounded-full border px-5 text-xs font-bold uppercase tracking-[0.14em]"
                    style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    <span>{NAV_STRINGS.TRACK_PROJECT}</span>
                    <Radar className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
                  </Link>
                  <SectionLink
                    section={SECTION_IDS.CONTACT}
                    onClick={() => closeMenu(false)}
                    className="flex h-12 items-center justify-between rounded-full px-5 text-sm font-bold uppercase tracking-[0.14em]"
                    style={{ background: "var(--brand-fill)", color: "var(--brand-contrast)" }}
                  >
                    <span>{NAV_STRINGS.LETS_TALK}</span>
                    <CornerDownLeft className="h-4 w-4" />
                  </SectionLink>
                </motion.div>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
