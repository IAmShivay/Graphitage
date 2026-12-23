"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { EASE_IN_OUT_QUART } from "./reveal";

// Hand-drawn arrows (deliberately uneven curves), drawn toward the bottom-right. "down" points straight down.
const ARROWS = {
  "down-right": {
    viewBox: "0 0 120 80",
    shaft: "M6 12 C 28 6, 58 16, 74 44 C 82 58, 92 66, 106 70",
    head: "M93 61 L107 70.5 L92 76",
  },
  down: {
    viewBox: "0 0 60 90",
    shaft: "M34 6 C 22 26, 44 40, 32 58 C 28 66, 30 74, 31 82",
    head: "M22 72 L31 83 L40 71",
  },
} as const;

type ArrowKind = keyof typeof ARROWS | "down-left" | "up-left";

interface AnnotationProps {
  text: string;
  arrow: ArrowKind;
  className?: string;
  delay?: number;
  /** Slight hand-placed tilt, in degrees. */
  tilt?: number;
  /** "inView" (default) plays when scrolled into view; "mount" plays immediately (e.g. inside overlays). */
  play?: "inView" | "mount";
}

/**
 * A margin note in "graphite pencil": handwritten text plus an uneven, hand-drawn arrow that sketches
 * itself in when scrolled into view — like a designer annotating a proof.
 */
export function Annotation({ text, arrow, className = "", delay = 0, tilt = -3, play = "inView" }: AnnotationProps) {
  const mirrored = arrow === "down-left";
  const pointsUp = arrow === "up-left";
  const shape = ARROWS[mirrored || pointsUp ? "down-right" : arrow];
  const vertical = arrow === "down";
  const flip = pointsUp ? "scale(-1, -1)" : mirrored ? "scaleX(-1)" : undefined;

  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none select-none ${vertical ? "flex flex-col items-center" : `flex items-start gap-1 ${mirrored || pointsUp ? "flex-row-reverse" : ""}`} ${className}`}
      style={{ color: "var(--text-muted)", rotate: tilt }}
      initial="hidden"
      {...(play === "mount" ? { animate: "shown" } : { whileInView: "shown", viewport: { once: true, margin: "0px 0px -10% 0px" } })}
    >
      <motion.span
        className="font-hand text-lg leading-tight whitespace-nowrap"
        variants={{ hidden: { opacity: 0, y: 4 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, delay } } }}
      >
        {text}
      </motion.span>
      <svg
        viewBox={shape.viewBox}
        fill="none"
        className={vertical ? "h-14 w-9" : pointsUp ? "-mt-6 h-12 w-[4.5rem]" : "mt-3 h-12 w-[4.5rem]"}
        style={flip ? { transform: flip } : undefined}
      >
        {[shape.shaft, shape.head].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={{
              hidden: { pathLength: 0, opacity: 0 },
              shown: {
                pathLength: 1,
                opacity: 1,
                transition: { duration: i === 0 ? 0.8 : 0.3, delay: delay + 0.3 + i * 0.75, ease: EASE_IN_OUT_QUART },
              },
            }}
          />
        ))}
      </svg>
    </motion.div>
  );
}

/** Uneven marker underline that sweeps in under a word. Size it with width/height classes in em. */
export function MarkerUnderline({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  const gradientId = `marker-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" fill="none" className={`pointer-events-none ${className}`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: "var(--brand-accent)" }} />
          <stop offset="100%" style={{ stopColor: "var(--brand-accent-2)" }} />
        </linearGradient>
      </defs>
      <motion.path
        d="M4 15 C 46 9, 92 18, 140 12 S 236 7, 296 13"
        stroke={`url(#${gradientId})`}
        strokeWidth={7}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay, ease: EASE_IN_OUT_QUART }}
      />
      <motion.path
        d="M30 20 C 90 16, 170 21, 262 17"
        stroke={`url(#${gradientId})`}
        strokeOpacity={0.55}
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, delay: delay + 0.45, ease: EASE_IN_OUT_QUART }}
      />
    </svg>
  );
}

const KRAFT_PAPER = "#ece5d6";
const KRAFT_INK = "#2d2a24";

/**
 * A paper hang-tag pinned to the top edge of a section: pin, string, hand-tied knot, and a kraft tag
 * with a punched hole carrying a handwritten note. It drops in and settles like a pendulum around
 * the pin, then sways gently. Position the wrapper so its top sits on the section's top edge.
 */
export function HangTag({ text, className = "", stringLength = "var(--section-y)" }: { text: string; className?: string; stringLength?: string }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-auto select-none flex flex-col items-center ${className}`}
      style={{ transformOrigin: "50% 0%" }}
      initial={{ rotate: 14, y: -24, opacity: 0 }}
      whileInView={{ rotate: 0, y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ type: "spring", stiffness: 60, damping: 6, mass: 1.2 }}
      whileHover={{ rotate: [0, -6, 4, -2, 0], transition: { duration: 1.4, ease: "easeOut" } }}
    >
      {/* Idle sway, around the same pin. */}
      <div className="loop-sway flex flex-col items-center">
        {/* Pin */}
        <span className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: "var(--text-muted)", backgroundColor: "var(--background)" }} />
        {/* String */}
        <span className="w-px" style={{ height: stringLength, backgroundColor: "var(--text-muted)", opacity: 0.7 }} />
        {/* Hand-tied knot with loose tails */}
        <svg viewBox="0 0 40 26" fill="none" className="-mt-px h-[26px] w-10" style={{ color: "var(--text-muted)" }}>
          <path d="M20 0 V9" stroke="currentColor" strokeWidth="1" />
          <path d="M20 9 C 11 3, 7 12, 15 13 C 19 13.5, 20 11, 20 9 C 20 11, 22 13.5, 26 13 C 33 12, 29 3, 20 9 Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M18 12 C 15 17, 13 20, 9 24" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          <path d="M22 12 C 24 16, 27 19, 30 21" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          <path d="M20 13 V26" stroke="currentColor" strokeWidth="1" />
        </svg>
        {/* Tag — drop-shadow on a wrapper follows the clipped tag shape (box-shadow would be clipped away). */}
        <div className="-mt-1" style={{ filter: "drop-shadow(0 10px 12px rgba(0, 0, 0, 0.28))" }}>
        <div
          className="relative px-5 pb-4 pt-7"
          style={{
            backgroundColor: KRAFT_PAPER,
            color: KRAFT_INK,
            clipPath: "polygon(18% 0, 82% 0, 100% 22%, 100% 100%, 0 100%, 0 22%)",
            rotate: "-2deg",
          }}
        >
          {/* Punched hole with reinforcement ring */}
          <span
            className="absolute left-1/2 top-2.5 h-3 w-3 -translate-x-1/2 rounded-full border-[3px]"
            style={{ borderColor: "#d8cfbb", backgroundColor: "var(--background)" }}
          />
          <span className="font-hand block max-w-[11rem] text-center text-[17px] leading-snug">{text}</span>
        </div>
        </div>
      </div>
    </motion.div>
  );
}
