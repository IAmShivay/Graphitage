"use client";

import { motion } from "framer-motion";
import { EASE_OUT_EXPO } from "./reveal";

export function SectionLabel({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  return (
    <motion.p
      className={`text-[15px] font-medium ${className}`}
      style={{ color: "var(--text-muted)" }}
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT_EXPO }}
    >
      {text}
    </motion.p>
  );
}
