"use client";

import { useId } from "react";
import { FileSignature, KeyRound, MessagesSquare, ShieldCheck } from "lucide-react";
import { ASSURANCE_STRINGS } from "@/constants/index";
import { FadeUp } from "./reveal";

const ASSURANCE_ICONS = [KeyRound, FileSignature, MessagesSquare];

export function AssuranceBand() {
  const titleId = useId();
  return (
    <FadeUp className="mt-4 sm:mt-5">
      <aside
        aria-labelledby={titleId}
        className="relative overflow-hidden rounded-[32px] border px-6 py-8 sm:px-10 sm:py-10"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
      >
        <div aria-hidden className="grain absolute inset-0" />
        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <span
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
            >
              <ShieldCheck aria-hidden className="h-5 w-5" />
            </span>
            <h2 id={titleId} className="mt-5 font-display text-2xl sm:text-3xl font-black uppercase leading-[1.02] tracking-[-0.02em]">
              <span>{ASSURANCE_STRINGS.TITLE_LEAD}</span>{" "}
              <span style={{ color: "var(--accent-ink)" }}>{ASSURANCE_STRINGS.TITLE_ACCENT}</span>
            </h2>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3 lg:col-span-8">
            {ASSURANCE_STRINGS.ITEMS.map((item, i) => {
              const Icon = ASSURANCE_ICONS[i];
              return (
                <li
                  key={item.title}
                  className="flex flex-col gap-4 rounded-[22px] border p-5"
                  style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}
                >
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
                  >
                    <Icon aria-hidden className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-bold leading-snug">{item.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {item.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </FadeUp>
  );
}
