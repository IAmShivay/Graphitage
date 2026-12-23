"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HERO_MEDIA } from "@/constants/index";
import { EASE_OUT_EXPO } from "./reveal";

/**
 * Curved hero canvas. The rounded frame is always there; the looping video fades in over it only once
 * it can actually play, so a missing or loading file just leaves a clean empty canvas.
 */
export function HeroVideoCanvas({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<"loading" | "playing" | "failed">("loading");
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] select-none ${className}`}
      style={{ backgroundColor: "var(--card-bg)" }}
      initial={{ scale: 1.04, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 1.3, ease: EASE_OUT_EXPO }}
    >
      <div className="grain absolute inset-0" />

      {status !== "failed" && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: status === "playing" ? 1 : 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <motion.video
            className="h-full w-full object-cover"
            src={HERO_MEDIA.BG_VIDEO}
            poster={HERO_MEDIA.BG_POSTER}
            autoPlay={!reduceMotion}
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setStatus("playing")}
            onError={() => setStatus("failed")}
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: EASE_OUT_EXPO }}
          />
          {/* Scrim keeps headline contrast in both themes. */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, var(--background) 0%, color-mix(in srgb, var(--background) 70%, transparent) 45%, color-mix(in srgb, var(--background) 25%, transparent) 100%), linear-gradient(to top, color-mix(in srgb, var(--background) 85%, transparent) 0%, transparent 40%)",
            }}
          />
        </motion.div>
      )}
    </motion.div>
  );
}
