"use client";

import { Fragment, useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { SectionLabel } from "./section-label";
import { Stretch } from "./stretch";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;


const VIEWPORT = { once: true, margin: "0px 0px -8% 0px" } as const;

const CLIP_FROM = {
  bottom: "inset(100% 0% 0% 0%",
  top: "inset(0% 0% 100% 0%",
  left: "inset(0% 100% 0% 0%",
  center: "inset(0% 50% 0% 50%",
} as const;

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

const CHAR_STAGGER = 0.028;


function SplitChars({ text, delay, onDone }: { text: string; delay: number; onDone: () => void }) {
  const words = text.split(" ");
  const total = text.replace(/ /g, "").length;
  let index = 0;

  return words.map((word, w) => (
    <Fragment key={`${word}-${w}`}>
      {w > 0 && " "}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((char) => {
          const i = index++;
          return (
            <motion.span
              key={i}
              className="inline-block"
              style={{ transformOrigin: "0% 100%" }}
              onAnimationComplete={i === total - 1 ? onDone : undefined}
              variants={{
                hidden: { y: "115%", rotate: 10 },
                shown: { y: "0%", rotate: 0, transition: { duration: 0.95, delay: delay + i * CHAR_STAGGER, ease: EASE_OUT_EXPO } },
              }}
            >
              {char}
            </motion.span>
          );
        })}
      </span>
    </Fragment>
  ));
}


export function MaskLine({
  children,
  delay = 0,
  split = false,
  className = "",
  innerClassName = "",
  style,
}: RevealProps & { innerClassName?: string; split?: boolean }) {
  const [revealed, setRevealed] = useState(false);
  const splitText = split && typeof children === "string" ? children : null;

  return (
    
    <motion.span
      initial="hidden"
      whileInView="shown"
      viewport={VIEWPORT}
      className={`block pb-[0.08em] -mb-[0.08em] ${revealed ? "" : "overflow-hidden"} ${className}`}
      style={style}
    >
      {splitText ? (
        <>
          <span aria-hidden className={`block ${innerClassName}`}>
            <SplitChars text={splitText} delay={delay} onDone={() => setRevealed(true)} />
          </span>
          <span className="sr-only">{splitText}</span>
        </>
      ) : (
        <motion.span
          onAnimationComplete={() => setRevealed(true)}
          className={`block ${innerClassName}`}
          style={{ transformOrigin: "0% 100%" }}
          variants={{
            hidden: { y: "115%", rotate: 4 },
            shown: { y: "0%", rotate: 0, transition: { duration: 1.1, delay, ease: EASE_OUT_EXPO } },
          }}
        >
          {children}
        </motion.span>
      )}
    </motion.span>
  );
}

const MAGNETIC_MAX_X = 6;
const MAGNETIC_MAX_Y = 2;

function clamp(value: number, max: number) {
  return Math.max(-max, Math.min(max, value));
}


export function Magnetic({ children, strength = 0.2, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const spring = { stiffness: 220, damping: 16, mass: 0.4 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x, y }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set(clamp((e.clientX - (rect.left + rect.width / 2)) * strength, MAGNETIC_MAX_X));
        y.set(clamp((e.clientY - (rect.top + rect.height / 2)) * strength, MAGNETIC_MAX_Y));
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}


export function ClipReveal({
  children,
  delay = 0,
  duration = 0.9,
  from = "bottom",
  radius = "0px",
  className,
  style,
}: RevealProps & { duration?: number; from?: keyof typeof CLIP_FROM; radius?: string }) {
  return (
    <motion.div className={className} style={style} initial="hidden" whileInView="shown" viewport={VIEWPORT}>
      <motion.div
        className="h-full"
        variants={{
          hidden: { clipPath: `${CLIP_FROM[from]} round ${radius})` },
          shown: {
            clipPath: `inset(0% 0% 0% 0% round ${radius})`,
            transitionEnd: { clipPath: "none" },
            transition: { duration, delay, ease: EASE_IN_OUT_QUART },
          },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}


export function Pop({ children, delay = 0, className, style }: RevealProps) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, scale: 0.4 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={VIEWPORT}
      transition={{ type: "spring", stiffness: 380, damping: 22, delay }}
    >
      {children}
    </motion.div>
  );
}


export function FadeUp({ children, delay = 0, className, style }: RevealProps) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}


export function TiltIn({ children, className = "", style }: Omit<RevealProps, "delay">) {
  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 1400, transformOrigin: "50% 100%", ...style }}
      initial={{ opacity: 0, rotateX: 18, scale: 0.94, y: 60 }}
      whileInView={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

const WORDS_RANGE_START = 15;
const WORDS_RANGE_SPAN = 40;


export function ScrollWords({ text, className = "", style }: { text: string; className?: string; style?: CSSProperties }) {
  const words = text.split(" ");
  const step = WORDS_RANGE_SPAN / words.length;

  return (
    <p className={`sd-words ${className}`} style={style}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 && " "}
          <span
            className="sd-word inline-block"
            style={{ animationRange: `cover ${(WORDS_RANGE_START + i * step).toFixed(2)}% cover ${(WORDS_RANGE_START + (i + 1) * step).toFixed(2)}%` }}
          >
            {word}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
export type HeadingVariant = "rise" | "letters" | "stretch" | "slide" | "focus";
export type HeadingLayout = "split" | "stacked" | "center";

const LAYOUT_CLASSES: Record<HeadingLayout, { root: string; heading: string; intro: string }> = {
  split: { root: "lg:grid-cols-12 lg:items-end", heading: "lg:col-span-8", intro: "lg:col-span-4" },
  stacked: { root: "", heading: "", intro: "max-w-2xl" },
  center: { root: "justify-items-center text-center", heading: "flex flex-col items-center", intro: "max-w-2xl" },
};

interface SectionHeaderProps {
  eyebrow: string;
  lines: readonly string[];
  intro?: string;
  note?: string;
  split?: boolean;
  variant?: HeadingVariant;
  layout?: HeadingLayout;
  className?: string;
}

function HeadingLine({ line, index, variant }: { line: string; index: number; variant: HeadingVariant }) {
  if (variant === "stretch") {
    return (
      <span className="block">
        <Stretch from={36} to={100} delay={index * 0.18}>
          {line}
        </Stretch>
      </span>
    );
  }

  if (variant === "slide") {
    return (
      <motion.span
        className="block origin-left"
        initial={{ opacity: 0, x: "-14%", skewX: -14 }}
        whileInView={{ opacity: 1, x: "0%", skewX: 0 }}
        viewport={VIEWPORT}
        transition={{ type: "spring", stiffness: 110, damping: 17, delay: index * 0.14 }}
      >
        {line}
      </motion.span>
    );
  }

  if (variant === "focus") {
    return (
      <span className="block">
        {line.split(" ").map((word, w) => (
          <Fragment key={`${word}-${w}`}>
          {w > 0 && " "}
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, filter: "blur(12px)", y: "0.2em" }}
            whileInView={{ opacity: 1, filter: "blur(0px)", y: "0em" }}
            viewport={VIEWPORT}
            transition={{ duration: 0.8, delay: index * 0.2 + w * 0.08, ease: EASE_OUT_EXPO }}
          >
            {word}
          </motion.span>
          </Fragment>
        ))}
      </span>
    );
  }

  const letters = variant === "letters";
  return (
    <MaskLine split={letters} delay={index * (letters ? 0.25 : 0.1)}>
      {line}
    </MaskLine>
  );
}


export function SectionHeader({ eyebrow, lines, intro, split = false, variant, layout = "split", className = "" }: SectionHeaderProps) {
  const resolved: HeadingVariant = variant ?? (split ? "letters" : "rise");
  const classes = LAYOUT_CLASSES[layout];
  return (
    <div className={`relative grid gap-8 ${classes.root} ${className}`}>
      <div className={classes.heading}>
        <SectionLabel text={eyebrow} className="mb-6" />
        <h2 className="display-section font-black uppercase">
          {lines.map((line, i) => (
            <span
              key={line}
              className="block"
              style={{ color: i === lines.length - 1 && lines.length > 1 ? "var(--text-muted)" : "var(--foreground)" }}
            >
              {i > 0 && <span className="sr-only"> </span>}
              <HeadingLine line={line} index={i} variant={resolved} />
            </span>
          ))}
        </h2>
      </div>
      {intro && (
        <FadeUp delay={0.25} className={`${classes.intro} text-base sm:text-lg leading-relaxed`} style={{ color: "var(--text-muted)" }}>
          <p>{intro}</p>
        </FadeUp>
      )}
    </div>
  );
}