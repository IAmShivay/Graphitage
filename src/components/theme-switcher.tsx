"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useTheme } from "@/context/theme-context";
import { THEME_STRINGS } from "@/constants/index";
import { setSoundEnabled, useSoundEnabled } from "@/lib/interface-sound";

const LABEL_CLASS = "mb-2 block text-[10px] font-bold uppercase tracking-[0.18em]";

export function ThemeSwitcher() {
  const { mode, setMode } = useTheme();
  const soundOn = useSoundEnabled();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const isLight = mode === "light";

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={THEME_STRINGS.MENU_LABEL}
        className="inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-all hover:brightness-110"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
      >
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--brand-accent)", boxShadow: "0 0 8px var(--brand-accent-glow)" }} />
        <span className="hidden sm:inline">{THEME_STRINGS.MENU_LABEL}</span>
        {isLight ? <Sun className="h-4 w-4 opacity-70" /> : <Moon className="h-4 w-4 opacity-70" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={THEME_STRINGS.MENU_LABEL}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            style={{ transformOrigin: "100% 0%", backgroundColor: "var(--background)", borderColor: "var(--nav-pill-border)", color: "var(--foreground)" }}
            className="absolute right-0 top-full z-[60] mt-3 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border p-4 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold">{THEME_STRINGS.MENU_LABEL}</p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label={THEME_STRINGS.CLOSE_LABEL}
                className="flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:border-[var(--brand-accent)]"
                style={{ borderColor: "var(--card-border)" }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <span className={LABEL_CLASS} style={{ color: "var(--text-muted)" }}>
              {THEME_STRINGS.MODE_LABEL}
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ borderColor: "var(--card-border)" }}>
              {(["dark", "light"] as const).map((option) => {
                const active = mode === option;
                const Icon = option === "dark" ? Moon : Sun;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMode(option)}
                    aria-pressed={active}
                    className="flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors"
                    style={active ? { backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" } : { color: "var(--text-muted)" }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {option === "dark" ? THEME_STRINGS.MODE_DARK : THEME_STRINGS.MODE_LIGHT}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={soundOn}
              onClick={() => setSoundEnabled(!soundOn)}
              className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left"
              style={{ borderColor: "var(--card-border)" }}
            >
              <span className="flex items-center gap-2.5">
                {soundOn ? <Volume2 className="h-4 w-4" style={{ color: "var(--accent-ink)" }} /> : <VolumeX className="h-4 w-4 opacity-60" />}
                <span>
                  <span className="block text-xs font-semibold">{THEME_STRINGS.SOUND_LABEL}</span>
                  <span className="block font-hand text-sm" style={{ color: "var(--text-muted)" }}>
                    {THEME_STRINGS.SOUND_HINT}
                  </span>
                </span>
              </span>
              <span className="relative h-5 w-9 rounded-full transition-colors" style={{ backgroundColor: soundOn ? "var(--brand-accent)" : "var(--card-border)" }}>
                <span
                  className="absolute top-0.5 h-4 w-4 rounded-full transition-[left] duration-200"
                  style={{ left: soundOn ? "1.125rem" : "0.125rem", backgroundColor: soundOn ? "var(--brand-contrast)" : "var(--foreground)" }}
                />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
