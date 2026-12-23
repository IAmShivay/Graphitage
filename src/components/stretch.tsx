"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, useSpring, type MotionStyle } from "framer-motion";

const SPRING = { stiffness: 110, damping: 11, mass: 0.9 };

interface StretchProps {
  children: ReactNode;
  from?: number;
  to?: number;
  hoverTo?: number;
  delay?: number;
  className?: string;
}

export function Stretch({ children, from = 50, to = 100, hoverTo, delay = 0, className = "" }: StretchProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduceMotion = useReducedMotion();
  const width = useSpring(reduceMotion ? to : from, SPRING);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      width.jump(to);
      return;
    }
    const timer = window.setTimeout(() => width.set(to), delay * 1000);
    return () => window.clearTimeout(timer);
  }, [inView, reduceMotion, delay, to, width]);

  return (
    <motion.span
      ref={ref}
      className={`wdth-var inline-block ${className}`}
      style={{ "--wdth": width } as MotionStyle}
      onHoverStart={() => hoverTo && !reduceMotion && width.set(hoverTo)}
      onHoverEnd={() => hoverTo && width.set(to)}
    >
      {children}
    </motion.span>
  );
}
