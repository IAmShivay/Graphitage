"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { INTRO_STRINGS, NAV_STRINGS, STORAGE_KEYS } from "@/constants/index";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "./reveal";

/**
 * "The first mark" — a graphite intro.
 *
 * A pencil tip draws the G in one continuous stroke, dust falls from the line, the wordmark is
 * pressed in underneath, and then a soft eraser pass wipes the whole sheet away to reveal the page.
 * It plays once per session, never for reduced-motion visitors, and can be skipped with Escape.
 */

const G_PATH = "M184.3 66A84 84 0 1 0 168.2 188.8V148H134";
const TIP = { x: 134, y: 148 };

const T = {
  drawDelay: 0.16,
  draw: 1.06,
  word: 1.16,
  letterStagger: 0.03,
  tagline: 1.56,
  accent: 1.26,
  reveal: 2.3,
};

const REVEAL_MS = 860;
const TOTAL_MS = 3320;

// Round caps render a dot even at zero path length, so each stroke is held invisible until its
// very first frame of drawing. The opacity snap is near-instant, so no start cap is ever visible.
const STROKE_REVEAL = { delay: T.drawDelay, duration: 0.01 } as const;

const INTRO_CLASS = "gt-intro";
const SEEN_CLASS = "gt-intro-seen";
const LOCK_CLASS = "gt-intro-lock";
const FORCE_CLASS = "gt-intro-force";

const DUST = [
  { x: 58, y: 150, r: 1.1, delay: 0.52, drift: 13, sway: -2 },
  { x: 46, y: 168, r: 0.8, delay: 0.62, drift: 10, sway: 2 },
  { x: 66, y: 184, r: 1.4, delay: 0.7, drift: 16, sway: -1 },
  { x: 82, y: 198, r: 1, delay: 0.8, drift: 12, sway: 2 },
  { x: 54, y: 132, r: 0.7, delay: 0.45, drift: 8, sway: 1 },
  { x: 74, y: 166, r: 0.9, delay: 0.88, drift: 14, sway: -2 },
] as const;

const CORNERS = [
  "left-5 top-5 border-l border-t",
  "right-5 top-5 border-r border-t",
  "bottom-5 left-5 border-b border-l",
  "bottom-5 right-5 border-b border-r",
] as const;

const INLINE_SCRIPT = `(function(){try{var d=document.documentElement,k='${STORAGE_KEYS.INTRO_SEEN}';
if(location.search.indexOf('intro=1')!==-1){d.classList.add('${FORCE_CLASS}');d.classList.remove('${SEEN_CLASS}');
d.classList.add('${LOCK_CLASS}');window.setTimeout(function(){d.classList.remove('${LOCK_CLASS}')},7000);}
else if(sessionStorage.getItem(k)==='1'){d.classList.add('${SEEN_CLASS}');}
else if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('${LOCK_CLASS}');
window.setTimeout(function(){d.classList.remove('${LOCK_CLASS}')},7000);}}catch(e){}})();`;

function GraphiteMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 240 240"
      fill="none"
      className="relative z-10 h-auto"
      style={{ width: "clamp(10rem, 23vw, 18rem)" }}
    >
      {/* Soft graphite bloom under the line. */}
      <motion.path
        d={G_PATH}
        stroke="var(--foreground)"
        strokeOpacity={0.05}
        strokeWidth={30}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          pathLength: { delay: T.drawDelay, duration: T.draw, ease: "linear" },
          opacity: STROKE_REVEAL,
        }}
      />

      {/* A looser second pass, as if the pencil went over the line twice. */}
      <motion.path
        d={G_PATH}
        transform="translate(1.6 -1.8)"
        stroke="var(--foreground)"
        strokeOpacity={0.24}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          pathLength: { delay: T.drawDelay, duration: T.draw, ease: "linear" },
          opacity: STROKE_REVEAL,
        }}
      />

      <motion.path
        d={G_PATH}
        stroke="var(--foreground)"
        strokeWidth={15}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          pathLength: { delay: T.drawDelay, duration: T.draw, ease: "linear" },
          opacity: STROKE_REVEAL,
        }}
      />

      {/* Graphite dust shaken loose while the G is drawn. */}
      {DUST.map((d) => (
        <motion.circle
          key={`${d.x}-${d.y}`}
          cx={d.x}
          cy={d.y}
          r={d.r}
          fill="var(--text-muted)"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.55, 0], cx: d.x + d.sway, cy: d.y + d.drift }}
          transition={{ delay: d.delay, duration: 1, ease: "easeOut", times: [0, 0.2, 1] }}
        />
      ))}

      {/* The tip is a short accent dash riding the same trim values as the stroke, so it can never
          drift ahead of the line. */}
      <motion.path
        d={G_PATH}
        stroke="var(--brand-accent)"
        strokeWidth={9}
        strokeLinecap="round"
        initial={{ pathLength: 0.01, pathOffset: 0, opacity: 0 }}
        animate={{ pathOffset: 0.995, opacity: 1 }}
        transition={{
          pathOffset: { delay: T.drawDelay, duration: T.draw, ease: "linear" },
          opacity: STROKE_REVEAL,
        }}
      />

      {/* One sharpening flick off the end of the stroke. */}
      <motion.path
        d={`M${TIP.x} ${TIP.y} L118 164`}
        stroke="var(--brand-accent)"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay: T.accent, duration: 0.3, ease: EASE_OUT_EXPO }}
      />
      <motion.circle
        cx={TIP.x}
        cy={TIP.y}
        r={4}
        fill="none"
        stroke="var(--brand-accent)"
        strokeWidth={1.4}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: [0, 0.55, 0], scale: [0.4, 3.4] }}
        transition={{ delay: T.accent + 0.05, duration: 0.8, ease: "easeOut", times: [0, 0.22, 1] }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
    </svg>
  );
}

export function GraphiteIntro() {
  const [done, setDone] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const started = useRef(false);

  const finish = useCallback(() => {
    document.documentElement.classList.add(SEEN_CLASS);
    document.documentElement.classList.remove(LOCK_CLASS, FORCE_CLASS);
    setDone(true);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forced = new URLSearchParams(window.location.search).get("intro") === "1";

    let alreadySeen = html.classList.contains(SEEN_CLASS);
    if (!alreadySeen && !started.current) {
      try {
        alreadySeen = sessionStorage.getItem(STORAGE_KEYS.INTRO_SEEN) === "1";
      } catch {
        // Storage blocked — treat it as a first visit.
      }
    }

    if (!forced && (alreadySeen || reduced)) {
      html.classList.add(SEEN_CLASS);
      html.classList.remove(LOCK_CLASS, FORCE_CLASS);
      setDone(true);
      return;
    }

    started.current = true;

    try {
      sessionStorage.setItem(STORAGE_KEYS.INTRO_SEEN, "1");
    } catch {
      // Storage blocked — the intro simply plays again on the next visit.
    }

    if (forced) html.classList.add(FORCE_CLASS);
    html.classList.add(LOCK_CLASS);
    html.classList.remove(SEEN_CLASS);

    const revealTimer = window.setTimeout(() => setRevealing(true), T.reveal * 1000);
    const finishTimer = window.setTimeout(finish, TOTAL_MS);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      window.removeEventListener("keydown", onKey);
      html.classList.remove(LOCK_CLASS);
      if (forced) html.classList.remove(FORCE_CLASS);
    };
  }, [finish]);

  if (done) return null;

  return (
    <div className={`${INTRO_CLASS} fixed inset-0 z-[200]`} role="dialog" aria-modal="true" aria-label={INTRO_STRINGS.ARIA_LABEL}>
      <script dangerouslySetInnerHTML={{ __html: INLINE_SCRIPT }} />

      <motion.div
        className="absolute inset-0 overflow-hidden"
        style={{ backgroundColor: "var(--background)" }}
        initial={false}
        animate={{ clipPath: revealing ? "inset(0% 0% 0% 100%)" : "inset(0% 0% 0% 0%)" }}
        transition={{ duration: REVEAL_MS / 1000, ease: EASE_IN_OUT_QUART }}
      >
        {/* Paper tone + a low accent glow behind the mark. */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(58% 52% at 50% 44%, rgba(var(--brand-accent-rgb), 0.09), transparent 72%)",
          }}
        />
        <div className="grain absolute inset-0" />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at center, transparent 34%, var(--background) 100%)", opacity: 0.55 }}
        />

        {CORNERS.map((position) => (
          <span
            key={position}
            aria-hidden
            className={`absolute h-3 w-3 ${position}`}
            style={{ borderColor: "var(--text-muted)", opacity: 0.28 }}
          />
        ))}

        <div className="relative flex h-full flex-col items-center justify-center px-6">
          <div className="flex flex-col items-center" style={{ rotate: "-1.5deg" }}>
            <GraphiteMark />

            <div
              aria-hidden
              className="mt-7 flex items-end justify-center sm:mt-8"
              style={{ letterSpacing: "0.34em", paddingLeft: "0.34em" }}
            >
              {[...NAV_STRINGS.BRAND_NAME].map((char, i) => (
                <span key={`${char}-${i}`} className="inline-block overflow-hidden pb-[0.06em] leading-none">
                  <motion.span
                    className="font-display inline-block font-black uppercase"
                    style={{ fontSize: "clamp(1.05rem, 2.6vw, 1.8rem)", lineHeight: 0.9 }}
                    initial={{ y: "118%" }}
                    animate={{ y: "0%" }}
                    transition={{ delay: T.word + i * T.letterStagger, duration: 0.55, ease: EASE_OUT_EXPO }}
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
            </div>
            <span className="sr-only">{NAV_STRINGS.BRAND_NAME}</span>

            <motion.div
              className="mt-4 flex items-center gap-3 sm:mt-5"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: T.tagline, duration: 0.5, ease: EASE_OUT_EXPO }}
            >
              <span
                aria-hidden
                className="hidden h-px w-9 origin-right sm:block"
                style={{ background: "linear-gradient(to left, var(--card-border), transparent)" }}
              />
              <span
                className="font-mono text-[8px] uppercase tracking-[0.28em] sm:text-[10px]"
                style={{ color: "var(--foreground)", opacity: 0.62 }}
              >
                {INTRO_STRINGS.TAGLINE}
              </span>
              <span
                aria-hidden
                className="hidden h-px w-9 origin-left sm:block"
                style={{ background: "linear-gradient(to right, var(--card-border), transparent)" }}
              />
            </motion.div>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={finish}
          className="absolute bottom-6 right-6 z-30 px-1 py-1 font-mono text-[9px] uppercase tracking-[0.3em] transition-opacity sm:bottom-7 sm:right-7"
          style={{ color: "var(--text-muted)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.5 }}
        >
          {INTRO_STRINGS.SKIP_LABEL}
        </motion.button>
      </motion.div>

      {/* The eraser pass: a smudged graphite trail whose leading edge is the reveal. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 z-20 w-[18vw] max-w-[220px] -translate-x-full"
        initial={{ left: "0%", opacity: 1 }}
        animate={revealing ? { left: "112%", opacity: [1, 1, 0] } : { left: "0%" }}
        transition={{ duration: (REVEAL_MS + 120) / 1000, ease: EASE_IN_OUT_QUART }}
        style={{
          background:
            "linear-gradient(to right, transparent 0%, rgba(var(--brand-accent-rgb), 0.04) 55%, rgba(var(--brand-accent-rgb), 0.16) 100%)",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          maskImage: "linear-gradient(to right, transparent 0%, black 45%, black 100%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 45%, black 100%)",
        }}
      >
        <div
          className="grain absolute inset-0 opacity-40"
          style={{ maskImage: "linear-gradient(to right, transparent, black)", WebkitMaskImage: "linear-gradient(to right, transparent, black)" }}
        />
        <span
          className="absolute inset-y-0 right-0 w-px"
          style={{
            background: "linear-gradient(to bottom, transparent, var(--brand-accent), transparent)",
            opacity: 0.8,
          }}
        />
        <span
          className="absolute inset-y-0 right-0 w-6"
          style={{ background: "linear-gradient(to left, rgba(var(--brand-accent-rgb), 0.18), transparent)" }}
        />
      </motion.div>
    </div>
  );
}
