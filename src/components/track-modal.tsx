"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Radar, X } from "lucide-react";
import { ADMIN_STRINGS } from "@/constants/index";
import { trapDialogFocus } from "@/lib/focus-trap";
import { closeTrackOverlay, useTrackOverlayOpen } from "@/lib/track-store";
import { setBackgroundPaused, setScrollLocked } from "@/lib/section-scroll";
import { EASE_OUT_EXPO } from "./reveal";
import { TrackLookupForm } from "./track-lookup";

const T = ADMIN_STRINGS.TRACK;

export function TrackModal() {
  const open = useTrackOverlayOpen();
  const dialogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setScrollLocked(true);
    const resumeBackground = setBackgroundPaused();
    const untrap = dialogRef.current ? trapDialogFocus(dialogRef.current, closeTrackOverlay) : undefined;
    return () => {
      setScrollLocked(false);
      resumeBackground();
      untrap?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="track"
          className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button type="button" tabIndex={-1} aria-label={T.CLOSE_LABEL} onClick={closeTrackOverlay} className="absolute inset-0 cursor-default bg-black/70" />
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={T.LOOKUP_TITLE}
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="relative flex max-h-[86svh] w-full flex-col overflow-hidden rounded-t-[24px] border md:w-[min(34rem,100%)] md:rounded-[24px]"
            style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
          >
            <header className="flex items-start justify-between gap-4 border-b px-5 pb-3.5 pt-4 sm:px-6" style={{ borderColor: "var(--card-border)" }}>
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 font-display text-lg font-black uppercase leading-tight tracking-[-0.01em] sm:text-xl">
                  <Radar aria-hidden className="h-5 w-5 shrink-0" style={{ color: "var(--accent-ink)" }} />
                  {T.LOOKUP_TITLE}
                </h2>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{T.LOOKUP_SUBTITLE}</p>
              </div>
              <button
                type="button"
                onClick={closeTrackOverlay}
                aria-label={T.CLOSE_LABEL}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:text-[var(--accent-ink)]"
                style={{ borderColor: "var(--card-border)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="no-scrollbar overflow-y-auto overscroll-contain px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
              <TrackLookupForm autoFocus />
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
