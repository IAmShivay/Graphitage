"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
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
    <Link href="/" className="flex items-center gap-2.5 group">
      <span
        style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast, #000000)" }}
        className="relative w-8 h-8 rounded-lg flex items-center justify-center font-display font-black text-sm transition-transform duration-300 group-hover:-rotate-6"
      >
        G
      </span>
      <span className="font-display font-extrabold tracking-widest text-base sm:text-lg" style={{ color: "var(--foreground)" }}>
        {NAV_STRINGS.BRAND_NAME}
      </span>
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const activeSection = useActiveSection(SECTION_KEYS);
  const scrolled = useScrolledPast(NAV_SCROLL_OFFSET);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.4 });
  const [hidden, setHidden] = useState(false);
  const lastScroll = useRef(0);
  const menuKeyRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (open) return;
    const goingDown = latest > lastScroll.current && latest > 160;
    const goingUp = latest < lastScroll.current;
    if (goingDown) setHidden(true);
    else if (goingUp || latest <= 160) setHidden(false);
    lastScroll.current = latest;
  });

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
        className="fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-300"
        style={{
          backgroundColor: scrolled ? "var(--nav-bg)" : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: `1px solid ${scrolled ? "var(--card-border)" : "transparent"}`,
        }}
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: hidden ? "-110%" : 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      >
        <nav className="container-wide flex items-center justify-between gap-4 py-3.5">
          <motion.div {...fadeUp(0.05)} className="flex items-center gap-4">
            <Logo />
            <span className="hidden items-center gap-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--signal)" }} />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
                Available for launches
              </span>
            </span>
          </motion.div>

          <motion.nav
            aria-label="Primary"
            {...fadeUp(0.1)}
            className="hidden items-center md:flex"
          >
            {NAV_STRINGS.NAV_LINKS.map((link, i) => {
              const current = activeSection === link.section;
              return (
                <SectionLink
                  key={link.label}
                  section={link.section}
                  aria-current={current ? "location" : undefined}
                  className="group relative flex items-center gap-3 px-4 py-2 lg:px-6"
                  style={{ color: current ? "var(--foreground)" : "var(--text-muted)" }}
                >
                  {i > 0 && (
                    <span aria-hidden className="absolute left-0 top-1/2 h-3 w-px -translate-y-1/2" style={{ backgroundColor: "var(--card-border)" }} />
                  )}
                  <span className="relative block overflow-hidden text-[13px] font-semibold tracking-wide leading-5">
                    <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                      {link.label}
                    </span>
                    <span aria-hidden className="absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full" style={{ color: "var(--brand-accent)" }}>
                      {link.label}
                    </span>
                  </span>
                  {current && (
                    <motion.span
                      layoutId="desktop-nav-line"
                      aria-hidden
                      className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full lg:inset-x-6"
                      style={{ background: "var(--brand-gradient)" }}
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    />
                  )}
                </SectionLink>
              );
            })}
          </motion.nav>

          <motion.div {...fadeUp(0.16)} className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href={ROUTES.TRACK}
              onClick={openTrackInPlace}
              aria-label={NAV_STRINGS.TRACK_PROJECT}
              title={NAV_STRINGS.TRACK_PROJECT}
              className="hidden h-10 w-10 items-center justify-center rounded-full border transition-all hover:-translate-y-0.5 hover:border-[var(--brand-accent)] md:inline-flex"
              style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--accent-ink)" }}
            >
              <Radar className="h-4 w-4" />
            </Link>
            <ThemeSwitcher />
            <SectionLink
              section={SECTION_IDS.CONTACT}
              style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
              className="group hidden items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold whitespace-nowrap transition-all hover:brightness-110 md:inline-flex"
            >
              <span>{NAV_STRINGS.LETS_TALK}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </SectionLink>
            <button
              ref={menuKeyRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label={NAV_STRINGS.MENU_LABEL}
              aria-expanded={open}
              aria-haspopup="dialog"
              className="group inline-flex h-11 items-center gap-2.5 rounded-full border px-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors hover:border-[var(--brand-accent)] md:hidden"
              style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
            >
              <span className="flex h-3.5 w-4 flex-col justify-between" aria-hidden>
                <span className="block h-[1.5px] w-full rounded-full transition-transform duration-300 group-hover:translate-x-0.5" style={{ backgroundColor: "var(--foreground)" }} />
                <span className="block h-[1.5px] w-3/4 rounded-full transition-all duration-300 group-hover:w-full" style={{ backgroundColor: "var(--accent-ink)" }} />
                <span className="block h-[1.5px] w-full rounded-full transition-transform duration-300 group-hover:-translate-x-0.5" style={{ backgroundColor: "var(--foreground)" }} />
              </span>
              {NAV_STRINGS.MENU_KEY}
            </button>
          </motion.div>
        </nav>
        <motion.span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left"
          style={{ background: "var(--brand-gradient)", scaleX: progress }}
        />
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
                    {NAV_STRINGS.MENU_NOTE === "press any key" ? "Durgapur, India. Building launch films for hardware and consumer brands." : NAV_STRINGS.MENU_NOTE}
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
                    style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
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
                    style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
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
