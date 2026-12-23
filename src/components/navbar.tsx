"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useScrolledPast } from "@/hooks/use-scrolled-past";

const NAV_SCROLL_OFFSET = "24px";
import { ArrowRight, CornerDownLeft, Radar } from "lucide-react";
import { NAV_STRINGS, ROUTES, SECTION_IDS } from "@/constants/index";
import { trapDialogFocus } from "@/lib/focus-trap";
import { setScrollLocked } from "@/lib/section-scroll";
import { openTrackOverlay } from "@/lib/track-store";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "./reveal";
import { SectionLink } from "./section-link";
import { Annotation } from "./annotation";
import { ThemeSwitcher } from "./theme-switcher";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE_OUT_EXPO },
});

/** Hand-drawn pencil line under the nav link for the section you're in. */
function PencilUnderline({ drawn }: { drawn: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 100 8" preserveAspectRatio="none" fill="none" className="absolute -bottom-1.5 left-0 h-2 w-full">
      <motion.path
        d="M2 5 C 18 2.5, 34 6.5, 52 4.2 S 84 2.8, 98 4.6"
        stroke="var(--brand-accent)"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={false}
        animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? 1 : 0 }}
        transition={{ duration: drawn ? 0.45 : 0.25, ease: EASE_IN_OUT_QUART }}
      />
    </svg>
  );
}

/** The home-page section currently in the middle of the viewport (updates only on crossings). */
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
        className="relative w-8 h-8 rounded-lg flex items-center justify-center font-display font-black text-sm"
      >
        G
      </span>
      <span className="font-display font-extrabold tracking-widest text-base sm:text-lg" style={{ color: "var(--foreground)" }}>
        {NAV_STRINGS.BRAND_NAME}
      </span>
    </Link>
  );
}

/**
 * A plain full-width header: no box, no translucency. Transparent at the top of the page; once you
 * scroll it gets a solid background and one hairline, and stays put (sticky). Links change colour on hover; a hand-drawn pencil line marks the section
 * you're in. Mobile: "Menu" opens a macro pad of big keys; a real Esc key closes it.
 */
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
    return () => {
      setScrollLocked(false);
      untrap();
    };
  }, [open, closeMenu]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300"
        style={{
          backgroundColor: scrolled ? "var(--nav-bg)" : "transparent",
          borderColor: scrolled ? "var(--card-border)" : "transparent",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
        }}
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      >
        <nav className="container-wide flex items-center justify-between gap-4 py-4">
          <motion.div {...fadeUp(0.08)}>
            <Logo />
          </motion.div>

          <motion.div {...fadeUp(0.14)} className="hidden md:flex items-center md:gap-5 lg:gap-7">
            {NAV_STRINGS.NAV_LINKS.map((link) => {
              const current = activeSection === link.section;
              return (
                <SectionLink
                  key={link.label}
                  section={link.section}
                  aria-current={current ? "location" : undefined}
                  className="relative py-1 text-sm lg:text-[15px] font-medium transition-colors duration-200 hover:text-[var(--foreground)]"
                  style={current ? { color: "var(--foreground)" } : { color: "var(--text-muted)" }}
                >
                  {link.label}
                  <PencilUnderline drawn={current} />
                </SectionLink>
              );
            })}
          </motion.div>

          <motion.div {...fadeUp(0.2)} className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href={ROUTES.TRACK}
              onClick={openTrackInPlace}
              aria-label={NAV_STRINGS.TRACK_PROJECT}
              title={NAV_STRINGS.TRACK_PROJECT}
              className="hidden h-10 items-center gap-2 rounded-full border px-3 lg:px-3.5 text-sm font-semibold transition-all hover:brightness-110 md:inline-flex"
              style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
            >
              <Radar className="h-4 w-4 shrink-0" style={{ color: "var(--accent-ink)" }} />
              <span className="hidden lg:inline">{NAV_STRINGS.TRACK_PROJECT}</span>
            </Link>
            <ThemeSwitcher />
            <SectionLink
              section={SECTION_IDS.CONTACT}
              style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
              className="group hidden sm:inline-flex items-center gap-2 rounded-full px-4 lg:px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              <span>{NAV_STRINGS.LETS_TALK}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </SectionLink>

            <button
              ref={menuKeyRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label={NAV_STRINGS.MENU_LABEL}
              aria-expanded={open}
              className="inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold md:hidden"
              style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
            >
              {NAV_STRINGS.MENU_KEY}
            </button>
          </motion.div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={NAV_STRINGS.MENU_LABEL}
            className="fixed inset-0 z-[60] flex flex-col md:hidden"
            style={{ backgroundColor: "var(--background)" }}
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.55, ease: EASE_IN_OUT_QUART }}
          >
            <div className="grain absolute inset-0" />

            <div className="container-wide relative flex items-center justify-between pt-5">
              <button
                type="button"
                onClick={() => closeMenu(true)}
                aria-label={NAV_STRINGS.CLOSE_LABEL}
                className="keycap flex h-12 min-w-[4.5rem] items-start justify-start px-3 pt-2 text-xs font-semibold"
                style={{ color: "var(--foreground)" }}
              >
                {NAV_STRINGS.ESC_KEY}
              </button>
              <Logo />
            </div>

            <div className="container-wide relative grid flex-1 grid-cols-2 content-center gap-3">
              {NAV_STRINGS.NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.label}
                  className={i === 0 ? "col-span-2" : undefined}
                  initial={{ y: -36, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 520, damping: 22, delay: 0.25 + i * 0.07 }}
                >
                  <SectionLink
                    section={link.section}
                    onClick={() => closeMenu(false)}
                    className="keycap flex h-24 items-end p-4 font-display text-2xl font-bold tracking-[-0.02em]"
                    style={{ color: "var(--foreground)" }}
                  >
                    {link.label}
                  </SectionLink>
                </motion.div>
              ))}

              <motion.div
                className="col-span-2"
                initial={{ y: -36, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 22, delay: 0.25 + NAV_STRINGS.NAV_LINKS.length * 0.07 }}
              >
                <Link
                  href={ROUTES.TRACK}
                  onClick={(event) => {
                    closeMenu(false);
                    openTrackInPlace(event);
                  }}
                  className="keycap mb-3 flex h-14 items-center justify-between px-5 text-sm font-bold uppercase tracking-wider"
                  style={{ color: "var(--foreground)" }}
                >
                  <span>{NAV_STRINGS.TRACK_PROJECT}</span>
                  <Radar className="h-5 w-5" style={{ color: "var(--accent-ink)" }} />
                </Link>
                <SectionLink
                  section={SECTION_IDS.CONTACT}
                  onClick={() => closeMenu(false)}
                  className="keycap keycap-accent flex h-20 items-center justify-between px-5 text-sm font-bold uppercase tracking-wider"
                >
                  <span>{NAV_STRINGS.LETS_TALK}</span>
                  <CornerDownLeft className="h-5 w-5" />
                </SectionLink>
              </motion.div>
            </div>

            <Annotation
              text={NAV_STRINGS.MENU_NOTE}
              arrow="up-left"
              delay={0.9}
              tilt={-4}
              play="mount"
              className="relative mx-auto mb-10 flex"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
