"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { CHAT_STRINGS, STICKY_CTA_STRINGS } from "@/constants/index";
import { useScrolledPast } from "@/hooks/use-scrolled-past";
import { setChatOpen, useChatOpen } from "@/lib/chat-store";
import { EASE_OUT_EXPO } from "./reveal";
import { FunnelCta } from "./funnel-cta";

const SHOW_AFTER = `${STICKY_CTA_STRINGS.SHOW_AFTER_VIEWPORT_RATIO * 100}vh`;

export function StickyCta() {
  const visible = useScrolledPast(SHOW_AFTER);
  const chatOpen = useChatOpen();

  return (
    <AnimatePresence>
      {visible && !chatOpen && (
        <motion.nav
          aria-label={STICKY_CTA_STRINGS.ARIA_LABEL}
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex gap-2 rounded-full border p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.35)] md:hidden"
          style={{ backgroundColor: "var(--background)", borderColor: "var(--nav-pill-border)" }}
        >
          <FunnelCta
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-[11px] font-black uppercase tracking-wider whitespace-nowrap active:scale-[0.97] transition-transform"
            style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
          />
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border px-4 text-[11px] font-black uppercase tracking-wider active:scale-[0.95] transition-transform"
            style={{ borderColor: "var(--nav-pill-border)", color: "var(--foreground)" }}
          >
            <MessageCircle className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
            {CHAT_STRINGS.LAUNCHER_SHORT}
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
