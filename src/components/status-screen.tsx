import type { ReactNode } from "react";

interface StatusScreenProps {
  code: string;
  title: string;
  subtitle: string;
  note?: string;
  footnote?: ReactNode;
  actions: ReactNode;
}

export function StatusScreen({ code, title, subtitle, note, footnote, actions }: StatusScreenProps) {
  return (
    <section className="relative flex min-h-[calc(100svh-6rem)] flex-col items-center justify-center overflow-hidden px-5 py-24 text-center">
      <div aria-hidden className="grain absolute inset-0" />
      <p
        aria-hidden
        className="font-display relative select-none font-black uppercase leading-[0.8] tracking-[-0.05em] text-[clamp(6rem,24vw,17rem)]"
        style={{ color: "var(--accent-ink)" }}
      >
        {code}
      </p>
      {note && (
        <p className="relative mt-3 font-hand text-lg -rotate-2" style={{ color: "var(--text-muted)" }}>
          {note}
        </p>
      )}
      <h1 className="font-display relative mt-8 max-w-2xl text-3xl font-black uppercase leading-[1] tracking-[-0.02em] sm:text-5xl" style={{ color: "var(--foreground)" }}>
        {title}
      </h1>
      <p className="relative mt-4 max-w-md text-base leading-relaxed sm:text-lg" style={{ color: "var(--text-muted)" }}>
        {subtitle}
      </p>
      <div className="relative mt-9 flex flex-col items-center gap-3 sm:flex-row">{actions}</div>
      {footnote && (
        <p className="relative mt-6 font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
          {footnote}
        </p>
      )}
    </section>
  );
}

export const PRIMARY_ACTION =
  "inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-black uppercase tracking-wider transition-all hover:brightness-110";
export const SECONDARY_ACTION =
  "inline-flex items-center justify-center gap-2 rounded-full border px-7 py-3.5 text-xs font-bold uppercase tracking-wider transition-colors hover:border-[var(--brand-accent)]";
export const PRIMARY_STYLE = { backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" };
export const SECONDARY_STYLE = { backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" };
