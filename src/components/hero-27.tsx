"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { FOUNDER_STRINGS, HERO_STRINGS, SECTION_IDS } from "@/constants/index";
import { scrollToSection } from "@/lib/section-scroll";

export function Hero27() {
  const [muted, setMuted] = useState(true);
  const reduceMotion = useReducedMotion();
  const embedSrc = reduceMotion
    ? FOUNDER_STRINGS.YOUTUBE_EMBED_URL.replace("autoplay=1", "autoplay=0")
    : FOUNDER_STRINGS.YOUTUBE_EMBED_URL;

  const toggleMute = () => {
    const frame = document.getElementById("founder-hero-video") as HTMLIFrameElement | null;
    const next = !muted;
    frame?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: next ? "unMute" : "mute", args: [] }),
      "*"
    );
    setMuted(next);
  };

  return (
    <section
      aria-label={FOUNDER_STRINGS.VIDEO_TITLE}
      className="hero-27 relative isolate flex min-h-[70svh] flex-col justify-end overflow-hidden rounded-b-[1.5rem] sm:min-h-[100svh] sm:rounded-b-[2rem]"
      style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-[4.5rem] z-0 overflow-hidden bg-black">
        <iframe
          id="founder-hero-video"
          src={embedSrc}
          title={FOUNDER_STRINGS.VIDEO_TITLE}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          tabIndex={-1}
          className="hero-27-video pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 border-0"
          style={{ width: "max(100vw, 177.78vh)", height: "max(100vh, 56.25vw)" }}
          
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[55%] sm:h-[42%]"
        style={{
          background:
            "linear-gradient(to top, color-mix(in srgb, var(--background) 92%, transparent) 0%, color-mix(in srgb, var(--background) 55%, transparent) 45%, transparent 100%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="container-wide relative z-10 flex flex-col gap-5 pb-8 sm:flex-row sm:items-end sm:justify-between sm:pb-10"
      >
        <div className="max-w-md">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em]" style={{ color: "var(--accent-ink)" }}>
            {HERO_STRINGS.STUDIO_NAME}
          </p>
          <p className="mt-2 font-hand text-[clamp(1.25rem,2vw,1.6rem)] leading-snug" style={{ color: "var(--foreground)" }}>
            {`${HERO_STRINGS.TAGLINE_LEAD} ${HERO_STRINGS.TAGLINE_REST}`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={!muted}
            aria-label={muted ? FOUNDER_STRINGS.UNMUTE_LABEL : FOUNDER_STRINGS.MUTE_LABEL}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-colors hover:border-[var(--brand-accent)]"
            style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)", color: "var(--foreground)" }}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection(SECTION_IDS.CONTACT)}
            className="group inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-bold transition-transform hover:-translate-y-0.5"
            style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)", boxShadow: "0 12px 40px var(--brand-accent-glow)" }}
          >
            Start a project
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
