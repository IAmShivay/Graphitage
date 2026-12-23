"use client";

import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function ExplodedView() {
  const plate = (y: number) => `200,${y} 300,${y + 50} 200,${y + 100} 100,${y + 50}`;
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <g opacity="0.25" {...STROKE} strokeDasharray="3 6">
        <line x1="100" y1="40" x2="100" y2="260" />
        <line x1="300" y1="40" x2="300" y2="260" />
        <line x1="200" y1="10" x2="200" y2="290" />
      </g>
      <g className="sv-anim sv-lift-up">
        <polygon points={plate(30)} {...STROKE} />
      </g>
      <g>
        <polygon points={plate(100)} {...STROKE} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={150 + i * 25} y={140 + (i % 2) * 8} width="14" height="14" rx="2" {...STROKE} opacity="0.7" />
        ))}
      </g>
      <g className="sv-anim sv-lift-down">
        <polygon points={plate(170)} {...STROKE} opacity="0.8" />
        <path d="M130 220 L170 240 L210 220 L250 240" {...STROKE} opacity="0.6" />
      </g>
    </svg>
  );
}

function FilmStrip() {
  const frames = Array.from({ length: 8 });
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <g className="sv-anim sv-strip">
        {frames.map((_, i) => (
          <g key={i} transform={`translate(${i * 110 - 40} 90)`}>
            <rect width="96" height="120" rx="8" {...STROKE} />
            <path d={`M14 ${84 - (i % 3) * 14} L40 ${56 + (i % 2) * 10} L62 74 L82 50`} {...STROKE} opacity="0.55" />
            {[0, 1, 2, 3].map((h) => (
              <rect key={h} x={8 + h * 22} y="-14" width="10" height="6" rx="1.5" fill="currentColor" opacity="0.35" />
            ))}
          </g>
        ))}
      </g>
      <line x1="200" y1="60" x2="200" y2="240" stroke="currentColor" strokeWidth="2" />
      <circle cx="200" cy="60" r="5" fill="currentColor" />
      <text x="214" y="258" fontSize="13" fill="currentColor" opacity="0.6" fontFamily="var(--font-martian-mono), monospace">
        00:12:08
      </text>
    </svg>
  );
}

function ConstructionGrid() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <g opacity="0.2" {...STROKE}>
        {[80, 140, 200, 260, 320].map((x) => (
          <line key={`v${x}`} x1={x} y1="20" x2={x} y2="280" />
        ))}
        {[50, 110, 150, 190, 250].map((y) => (
          <line key={`h${y}`} x1="40" y1={y} x2="360" y2={y} />
        ))}
      </g>
      <circle cx="200" cy="150" r="100" {...STROKE} className="sv-anim sv-draw" pathLength={1} />
      <circle cx="200" cy="150" r="60" {...STROKE} className="sv-anim sv-draw sv-delay" pathLength={1} opacity="0.6" />
      <path d="M262 108 A74 74 0 1 0 274 168 H210" {...STROKE} strokeWidth={9} className="sv-anim sv-draw sv-delay-2" pathLength={1} />
    </svg>
  );
}

function BrowserWindow() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <rect x="40" y="30" width="320" height="240" rx="14" {...STROKE} />
      <line x1="40" y1="62" x2="360" y2="62" {...STROKE} opacity="0.5" />
      {[60, 76, 92].map((x) => (
        <circle key={x} cx={x} cy="46" r="4" fill="currentColor" opacity="0.45" />
      ))}
      <rect x="64" y="84" width="150" height="16" rx="4" fill="currentColor" className="sv-anim sv-pulse" />
      <rect x="64" y="110" width="220" height="8" rx="4" fill="currentColor" opacity="0.3" className="sv-anim sv-pulse sv-delay" />
      <rect x="64" y="126" width="180" height="8" rx="4" fill="currentColor" opacity="0.3" className="sv-anim sv-pulse sv-delay-2" />
      <rect x="64" y="150" width="128" height="96" rx="8" {...STROKE} opacity="0.7" />
      <rect x="208" y="150" width="128" height="96" rx="8" {...STROKE} opacity="0.7" />
      <g className="sv-anim sv-cursor">
        <path d="M0 0 L0 22 L6 16 L11 27 L15 25 L10 14 L18 14 Z" fill="currentColor" />
      </g>
    </svg>
  );
}

function GrowthChart() {
  const bars = [60, 85, 70, 120, 150, 190];
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <line x1="50" y1="250" x2="360" y2="250" {...STROKE} opacity="0.5" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={64 + i * 48}
          y={250 - h}
          width="28"
          height={h}
          rx="4"
          fill="currentColor"
          opacity={0.25 + i * 0.12}
          className="sv-anim sv-grow"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
      <polyline points="78,180 126,160 174,170 222,120 270,95 318,52" {...STROKE} strokeWidth={2.5} className="sv-anim sv-draw" pathLength={1} />
      <circle cx="318" cy="52" r="6" fill="currentColor" />
    </svg>
  );
}

const SCENES: Record<string, () => React.JSX.Element> = {
  "3d-visualization-cgi": ExplodedView,
  "video-production": FilmStrip,
  "brand-identity-design": ConstructionGrid,
  "digital-experiences": BrowserWindow,
  "growth-distribution": GrowthChart,
};

export function ServiceVisual({ slug, media }: { slug: string; media?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const live = useInView(ref, { margin: "100px 0px" });
  const Scene = SCENES[slug];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (live) void video.play().catch(() => undefined);
    else video.pause();
  }, [live]);

  return (
    <div
      ref={ref}
      className={`sv-scene relative h-full min-h-[14rem] overflow-hidden rounded-[20px] border border-current/15 ${live ? "sv-live" : ""}`}
      style={{ backgroundColor: "color-mix(in srgb, currentColor 5%, transparent)" }}
    >
      {media ? (
        <video ref={videoRef} src={media} muted loop playsInline preload="none" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        Scene && (
          <div aria-hidden className="absolute inset-0 p-6 sm:p-8">
            <Scene />
          </div>
        )
      )}
    </div>
  );
}
