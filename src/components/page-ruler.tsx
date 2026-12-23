"use client";

import { useEffect, useRef } from "react";
import { RULER_STRINGS } from "@/constants/index";

export function PageRuler() {
  const thumbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const sync = () => {
      raf = 0;
      const node = thumbRef.current;
      if (!node) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      node.style.transform = `translateY(${(ratio * 100).toFixed(2)}%)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-4 top-1/2 z-40 hidden h-[38vh] -translate-y-1/2 lg:flex flex-col items-end gap-3 xl:right-6"
    >
      <div className="relative h-full w-3">
        <div
          className="absolute inset-y-0 right-0 w-3"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, var(--text-muted) 0 1px, transparent 1px 6px)," +
              "repeating-linear-gradient(to bottom, var(--text-muted) 0 1px, transparent 1px 30px)," +
              "repeating-linear-gradient(to bottom, var(--foreground) 0 1px, transparent 1px 60px)",
            backgroundSize: "4px 100%, 7px 100%, 12px 100%",
            backgroundPosition: "right top, right top, right top",
            backgroundRepeat: "no-repeat",
            opacity: 0.55,
          }}
        />
        <div className="absolute inset-y-0 right-0 w-px" style={{ backgroundColor: "var(--card-border)" }} />

        <div ref={thumbRef} className="sd-ruler absolute inset-0">
          <span className="absolute right-0 top-0 h-[2px] w-5 -translate-y-1/2" style={{ backgroundColor: "var(--brand-accent)" }} />
        </div>
      </div>

      <span
        className="font-mono text-[10px] uppercase tracking-[0.3em] [writing-mode:vertical-rl] rotate-180"
        style={{ color: "var(--text-muted)" }}
      >
        {RULER_STRINGS.LABEL}
      </span>
    </div>
  );
}
