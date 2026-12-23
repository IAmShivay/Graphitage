"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { BENCH_STRINGS } from "@/constants/index";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "./reveal";

// Each product is drawn in its own space: origin at bottom-centre, resting on the bench line (y = 0).
const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  r
    ? `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
    : `M${x} ${y} h${w} v${h} h${-w} Z`;
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** Top-down mechanical keyboard: case, three rows of keys, and a bottom row with the spacebar. */
function keyboardPaths() {
  const keys: string[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 13; col++) keys.push(rect(-86 + col * 13.2 + (row === 1 ? 3 : row === 2 ? 6 : 0), -62 + row * 13, 10, 10, 1.5));
  }
  const bottom = [rect(-86, -23, 13, 10, 1.5), rect(-70, -23, 13, 10, 1.5), rect(-54, -23, 13, 10, 1.5), rect(-38, -23, 76, 10, 1.5), rect(41, -23, 13, 10, 1.5), rect(57, -23, 13, 10, 1.5), rect(73, -23, 13, 10, 1.5)];
  return [rect(-95, -72, 190, 72, 8), keys.join(" "), bottom.join(" ")];
}

interface Product {
  key: keyof typeof BENCH_STRINGS.LABELS;
  x: number;
  paths: string[];
  /** Index into `paths` drawn in the accent colour. */
  accent?: number;
}

const PRODUCTS: Product[] = [
  { key: "KEYBOARD", x: 130, paths: keyboardPaths() },
  {
    key: "MOUSE",
    x: 335,
    paths: [
      "M0 -100 C 26 -100, 30 -70, 30 -40 C 30 -12, 18 0, 0 0 C -18 0, -30 -12, -30 -40 C -30 -70, -26 -100, 0 -100 Z",
      "M0 -100 V-60 M-29 -60 C -18 -56, 18 -56, 29 -60",
      rect(-3.5, -90, 7, 16, 3.5),
      "M-30 -70 l-3 1 v10 l3 1 M0 -100 C 0 -114, 14 -116, 18 -128",
    ],
  },
  {
    key: "CONTROLLER",
    x: 530,
    paths: [
      "M-48 -90 C -70 -90, -78 -70, -74 -40 C -70 -8, -60 2, -48 -2 C -38 -6, -32 -22, -22 -26 L22 -26 C 32 -22, 38 -6, 48 -2 C 60 2, 70 -8, 74 -40 C 78 -70, 70 -90, 48 -90 Z",
      "M-56 -64 h6 v-6 h4 v6 h6 v4 h-6 v6 h-4 v-6 h-6 Z",
      `${circle(-20, -46, 9)} ${circle(20, -46, 9)} ${circle(-20, -46, 4)} ${circle(20, -46, 4)}`,
      `${circle(46, -72, 3.6)} ${circle(55, -63, 3.6)} ${circle(46, -54, 3.6)} ${circle(37, -63, 3.6)}`,
      "M-11 -70 h7 M4 -70 h7 M-54 -90 C -48 -97, -32 -97, -26 -90 M54 -90 C 48 -97, 32 -97, 26 -90",
    ],
    accent: 3,
  },
  {
    key: "AUDIO",
    x: 735,
    paths: [
      "M-38 -46 C -40 -114, 40 -114, 38 -46",
      "M-31 -50 C -32 -104, 32 -104, 31 -50",
      `${rect(-52, -54, 22, 50, 10)} ${rect(30, -54, 22, 50, 10)}`,
      "M-34 -46 v34 M34 -46 v34",
    ],
  },
  {
    key: "PHONE",
    x: 905,
    paths: [rect(-29, -112, 58, 112, 10), rect(-21, -104, 17, 34, 7), `${circle(-12.5, -96, 3.5)} ${circle(-12.5, -87, 3.5)} ${circle(-12.5, -78, 3.5)}`, "M10 -98 h4"],
  },
  {
    key: "LUGGAGE",
    x: 1075,
    paths: [
      rect(-34, -100, 68, 96, 9),
      "M-14 -96 V-8 M14 -96 V-8",
      "M-12 -100 V-114 H12 V-100",
      `${circle(-24, 0, 4)} ${circle(24, 0, 4)}`,
    ],
  },
];

const BASE_Y = 172;
const CLUSTER_X = 600;
const VIEWPORT = { once: true, margin: "0px 0px -15% 0px" } as const;

/**
 * Workbench strip: the kinds of products Graphitage shoots — keyboard, mouse, controller, audio,
 * phone, smart luggage — laid out ("knolled") on a ruled bench line, each captioned with its category
 * (the brands themselves appear in the logo marquee just above). On scroll-in they slide apart from a cluster and sketch themselves stroke by stroke.
 */
export const ProductBench = memo(function ProductBench({ className = "" }: { className?: string }) {
  const ink = { stroke: "var(--foreground)", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  return (
    <svg viewBox="0 0 1200 250" fill="none" role="img" aria-label={BENCH_STRINGS.ARIA_LABEL} className={`select-none ${className}`}>
      {/* Bench line with ruler ticks */}
      <motion.path
        d={`M20 ${BASE_Y + 14} H1180`}
        {...ink}
        strokeOpacity={0.16}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.4, ease: EASE_IN_OUT_QUART }}
      />
      <motion.path
        d={Array.from({ length: 30 }, (_, i) => `M${40 + i * 38} ${BASE_Y + 14} v${i % 5 === 0 ? 8 : 4}`).join(" ")}
        {...ink}
        strokeOpacity={0.12}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.8, delay: 0.8 }}
      />

      {PRODUCTS.map((product, i) => {
        const start = 0.25 + Math.abs(i - 2.5) * 0.08;
        return (
          <motion.g
            key={product.key}
            initial={{ x: CLUSTER_X + (product.x - CLUSTER_X) * 0.15 }}
            whileInView={{ x: product.x }}
            viewport={VIEWPORT}
            transition={{ duration: 1.4, delay: start, ease: EASE_OUT_EXPO }}
          >
            <g transform={`translate(0 ${BASE_Y})`}>
              {product.paths.map((d, j) => {
                const isAccent = product.accent === j;
                return (
                  <motion.path
                    key={j}
                    d={d}
                    {...ink}
                    stroke={isAccent ? "var(--brand-accent)" : "var(--foreground)"}
                    strokeOpacity={isAccent ? 0.85 : j === 0 ? 0.32 : 0.22}
                    strokeWidth={isAccent ? 1.6 : 1}
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 1.1, delay: start + 0.5 + j * 0.18, ease: EASE_IN_OUT_QUART }}
                  />
                );
              })}
            </g>
            <motion.text
              x={0}
              y={BASE_Y + 46}
              textAnchor="middle"
              fill="var(--foreground)"
              fillOpacity={0.45}
              className="font-mono"
              style={{ fontSize: 13, letterSpacing: "0.04em" }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, delay: start + 1.4 }}
            >
              {BENCH_STRINGS.LABELS[product.key]}
            </motion.text>
          </motion.g>
        );
      })}
    </svg>
  );
});
