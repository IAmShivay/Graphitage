"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cookie } from "lucide-react";
import { COOKIE_STRINGS, STORAGE_KEYS } from "@/constants/index";
import { createPersistedStore } from "@/lib/persisted-store";
import { EASE_OUT_EXPO } from "./reveal";

type ConsentState =
  | typeof COOKIE_STRINGS.CONSENT_ACCEPTED
  | typeof COOKIE_STRINGS.CONSENT_REJECTED
  | typeof COOKIE_STRINGS.CONSENT_UNSET
  | typeof COOKIE_STRINGS.CONSENT_UNKNOWN;

const isConsentState = (value: string): value is ConsentState =>
  value === COOKIE_STRINGS.CONSENT_ACCEPTED || value === COOKIE_STRINGS.CONSENT_REJECTED;

export const consentStore = createPersistedStore<ConsentState>(
  STORAGE_KEYS.COOKIE_CONSENT,
  COOKIE_STRINGS.CONSENT_UNSET,
  COOKIE_STRINGS.CONSENT_UNKNOWN,
  isConsentState,
);

export function useAnalyticsAllowed() {
  return consentStore.useValue() === COOKIE_STRINGS.CONSENT_ACCEPTED;
}

export function CookieConsent() {
  const consent = consentStore.useValue();

  return (
    <AnimatePresence>
      {consent === COOKIE_STRINGS.CONSENT_UNSET && (
        <motion.section
          role="dialog"
          aria-label={COOKIE_STRINGS.ARIA_LABEL}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { duration: 0.7, delay: 1.2, ease: EASE_OUT_EXPO } }}
          exit={{ y: 40, opacity: 0, transition: { duration: 0.35 } }}
          className="fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[45] mx-auto max-w-md rounded-3xl border p-5 shadow-2xl md:inset-x-auto md:left-6 md:bottom-6 md:mx-0"
          style={{ backgroundColor: "var(--background)", borderColor: "var(--nav-pill-border)", color: "var(--foreground)" }}
        >
          <div className="flex items-start gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: "rgba(var(--brand-accent-rgb), 0.14)", color: "var(--accent-ink)" }}
            >
              <Cookie className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-bold">{COOKIE_STRINGS.TITLE}</p>
              <p className="mt-1 text-[13px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {COOKIE_STRINGS.TEXT}
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => consentStore.write(COOKIE_STRINGS.CONSENT_ACCEPTED)}
              className="keycap-accent keycap flex-1 px-4 py-2.5 text-xs font-black uppercase tracking-wider"
            >
              {COOKIE_STRINGS.ACCEPT}
            </button>
            <button
              type="button"
              onClick={() => consentStore.write(COOKIE_STRINGS.CONSENT_REJECTED)}
              className="keycap flex-1 px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              {COOKIE_STRINGS.REJECT}
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
