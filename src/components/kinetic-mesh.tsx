"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";

export function KineticMesh() {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 220 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [16, -16]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);

  const inView = useInView(containerRef);

  useEffect(() => {
    if (!inView) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const x = (e.clientX - centerX) / window.innerWidth;
      const y = (e.clientY - centerY) / window.innerHeight;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [inView, mouseX, mouseY]);

  return (
    <motion.span
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className="relative inline-flex items-center justify-center w-[0.76em] h-[0.76em] align-middle -translate-y-[0.05em] mx-1 sm:mx-1.5 group select-none shrink-0"
    >
      <div
        className="absolute inset-0 rounded-full blur-md opacity-25 group-hover:opacity-45 transition-opacity duration-300 pointer-events-none"
        style={{ backgroundColor: "var(--brand-accent)" }}
      />

      <motion.div
        animate={{
          scale: isHovered ? 1.08 : 1,
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut",
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        <div
          style={{ animation: "loop-spin 24s linear infinite" }}
          className="loop-anim absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="var(--brand-accent)"
              strokeWidth="1.5"
              strokeOpacity="0.45"
              strokeDasharray="4 6"
            />
            <line x1="50" y1="2" x2="50" y2="8" stroke="var(--brand-accent)" strokeWidth="1.75" strokeLinecap="round" />
            <line x1="50" y1="92" x2="50" y2="98" stroke="var(--brand-accent)" strokeWidth="1.75" strokeLinecap="round" />
            <line x1="2" y1="50" x2="8" y2="50" stroke="var(--brand-accent)" strokeWidth="1.75" strokeLinecap="round" />
            <line x1="92" y1="50" x2="98" y2="50" stroke="var(--brand-accent)" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </div>

        <div
          style={{ animation: "loop-spin 32s linear infinite reverse" }}
          className="loop-anim absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
            <circle
              cx="50"
              cy="50"
              r="34"
              stroke="var(--foreground)"
              strokeWidth="1"
              strokeOpacity="0.2"
              strokeDasharray="2 4"
            />
          </svg>
        </div>

        <div
          style={{ animation: "loop-spin 16s linear infinite" }}
          className="loop-anim absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
            <polygon
              points="50,28 69,39 50,50 31,39"
              stroke="var(--brand-accent)"
              strokeWidth="1.25"
              strokeOpacity="0.9"
              fill="rgba(var(--brand-accent-rgb), 0.22)"
              strokeLinejoin="round"
            />
            <polygon
              points="31,39 50,50 50,72 31,61"
              stroke="var(--brand-accent)"
              strokeWidth="1.25"
              strokeOpacity="0.9"
              fill="rgba(var(--brand-accent-rgb), 0.08)"
              strokeLinejoin="round"
            />
            <polygon
              points="69,39 50,50 50,72 69,61"
              stroke="var(--brand-accent)"
              strokeWidth="1.25"
              strokeOpacity="0.9"
              fill="rgba(var(--brand-accent-rgb), 0.14)"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none" fill="none">
          <circle cx="50" cy="50" r="3" fill="var(--brand-accent)" />
          <circle cx="50" cy="50" r="1.2" fill="var(--background)" />
        </svg>
      </motion.div>
    </motion.span>
  );
}
