"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Play, X } from "lucide-react";
import { FOUNDER_STRINGS, HERO_STRINGS, ROUTES, SERVICES_PAGE_STRINGS, SERVICES_STRINGS } from "@/constants/index";
import { trapDialogFocus } from "@/lib/focus-trap";
import { playClick } from "@/lib/interface-sound";
import { setBackgroundPaused, setScrollLocked } from "@/lib/section-scroll";
import { EASE_OUT_EXPO } from "./reveal";
import { ServiceVisual } from "./service-visuals";

const PILLARS = SERVICES_STRINGS.PILLARS;

export function ShowreelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setScrollLocked(true);
    const resume = setBackgroundPaused();
    const untrap = dialogRef.current ? trapDialogFocus(dialogRef.current, onClose) : undefined;
    return () => {
      setScrollLocked(false);
      resume();
      untrap?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="showreel"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={HERO_STRINGS.SHOWREEL_CLOSE}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-sm"
          />
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={FOUNDER_STRINGS.VIDEO_TITLE}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="relative w-full max-w-4xl overflow-hidden rounded-[26px] border shadow-2xl"
            style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
          >
            <header className="flex items-center justify-between gap-4 border-b px-5 py-3.5 sm:px-6" style={{ borderColor: "var(--card-border)" }}>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
                  {HERO_STRINGS.SHOWREEL_DURATION}
                </p>
                <h2 className="truncate font-display text-base font-black uppercase tracking-[-0.01em] sm:text-lg">
                  {FOUNDER_STRINGS.VIDEO_TITLE}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={FOUNDER_STRINGS.YOUTUBE_DIRECT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors hover:border-[var(--brand-accent)]"
                  style={{ borderColor: "var(--card-border)" }}
                >
                  <span>{HERO_STRINGS.SHOWREEL_DURATION}</span>
                  <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={HERO_STRINGS.SHOWREEL_CLOSE}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-[var(--brand-accent)]"
                  style={{ borderColor: "var(--card-border)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={FOUNDER_STRINGS.YOUTUBE_EMBED_URL.replace("mute=1", "mute=0").replace("controls=0", "controls=1")}
                title={FOUNDER_STRINGS.VIDEO_TITLE}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StudioStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reelOpen, setReelOpen] = useState(false);
  const active = PILLARS[activeIndex];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.35, ease: EASE_OUT_EXPO }}
        className="w-full rounded-[24px] border p-4 sm:p-5 backdrop-blur-md"
        style={{ backgroundColor: "color-mix(in srgb, var(--background) 82%, transparent)", borderColor: "var(--card-border)" }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--brand-accent)" }} />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
              {HERO_STRINGS.STAGE_LABEL}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReelOpen(true)}
            className="keycap inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: "var(--foreground)" }}
          >
            <Play aria-hidden className="h-3 w-3 fill-current" style={{ color: "var(--accent-ink)" }} />
            <span>{HERO_STRINGS.SHOWREEL_LABEL}</span>
          </button>
        </div>

        <div className="mt-3.5">
          <ServiceVisual key={active.slug} slug={active.slug} media={active.media} />
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
              {SERVICES_PAGE_STRINGS.EXPLORE_PILLAR(active.index, PILLARS.length)}
            </p>
            <h2 className="mt-1 truncate font-display text-lg font-black uppercase tracking-[-0.01em] sm:text-xl">
              {active.title}
            </h2>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-muted)" }}>
              {active.summary}
            </p>
          </div>
          <Link
            href={ROUTES.service(active.slug)}
            aria-label={`${SERVICES_STRINGS.VIEW_SERVICE}: ${active.title}`}
            className="keycap keycap-accent flex h-10 w-10 shrink-0 items-center justify-center"
            style={{ borderRadius: "999px" }}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div
          role="tablist"
          aria-label={HERO_STRINGS.STAGE_LABEL}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              setActiveIndex((prev) => (prev + 1) % PILLARS.length);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              setActiveIndex((prev) => (prev - 1 + PILLARS.length) % PILLARS.length);
            } else if (event.key === "Home") {
              event.preventDefault();
              setActiveIndex(0);
            } else if (event.key === "End") {
              event.preventDefault();
              setActiveIndex(PILLARS.length - 1);
            }
          }}
          className="mt-4 grid grid-cols-5 gap-1.5"
        >
          {PILLARS.map((pillar, i) => {
            const selected = i === activeIndex;
            return (
              <button
                key={pillar.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={pillar.title}
                onClick={() => {
                  playClick();
                  setActiveIndex(i);
                }}
                className={`keycap px-2 py-2 font-mono text-[11px] font-bold tracking-wider ${selected ? "keycap-accent" : ""}`}
                style={selected ? undefined : { color: "var(--text-muted)" }}
              >
                {pillar.index}
              </button>
            );
          })}
        </div>
      </motion.div>

      <ShowreelModal open={reelOpen} onClose={() => setReelOpen(false)} />
    </>
  );
}
