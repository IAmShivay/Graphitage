"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { NOTE_STRINGS, ROUTES, SECTION_IDS, SERVICES_STRINGS, WORK_STRINGS } from "@/constants/index";
import { trapDialogFocus } from "@/lib/focus-trap";
import { playClick } from "@/lib/interface-sound";
import { setBackgroundPaused, setScrollLocked } from "@/lib/section-scroll";
import { FunnelCta } from "./funnel-cta";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, SectionHeader } from "./reveal";

type WorkClient = (typeof WORK_STRINGS.CLIENTS)[number];
type FilterKey = (typeof WORK_STRINGS.FILTER_OPTIONS)[number]["key"];

const FEATURED_COUNT = 2;
const STAGE_RADIUS = "32px";

const stageVariants = {
  hidden: { clipPath: `inset(30% 28% 30% 28% round ${STAGE_RADIUS})` },
  shown: {
    clipPath: `inset(0% 0% 0% 0% round ${STAGE_RADIUS})`,
    transition: { duration: 1.2, ease: EASE_IN_OUT_QUART },
  },
};

const STAMP_TILTS = [-2.5, 1.8, -1.2, 2.4, -1.8, 1.1, -2.2, 1.5, -0.9, 2];

const cardVariants = {
  hidden: (i: number) => ({ opacity: 0, scale: 1.16, rotate: STAMP_TILTS[i % STAMP_TILTS.length] * 2 }),
  shown: (i: number) => ({
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: "spring" as const, stiffness: 520, damping: 22, mass: 0.7, delay: 0.3 + Math.min(i, 5) * 0.07 },
  }),
};

const logoVariants = {
  hidden: { opacity: 0, scale: 1.4 },
  shown: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 600, damping: 20, delay: 0.45 + Math.min(i, 5) * 0.07 },
  }),
};

function WorkSpotlightModal({ client, onClose }: { client: WorkClient | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLElement | null>(null);
  const service = client ? SERVICES_STRINGS.PILLARS.find((item) => item.slug === client.serviceSlug) : undefined;

  useEffect(() => {
    if (!client) return;
    setScrollLocked(true);
    const resume = setBackgroundPaused();
    const untrap = dialogRef.current ? trapDialogFocus(dialogRef.current, onClose) : undefined;
    return () => {
      setScrollLocked(false);
      resume();
      untrap?.();
    };
  }, [client, onClose]);

  return (
    <AnimatePresence>
      {client && (
        <motion.div
          key={client.name}
          className="fixed inset-0 z-[85] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={WORK_STRINGS.CLOSE_CASE_LABEL}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
          />
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={client.name}
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="relative flex max-h-[88svh] w-full flex-col overflow-hidden rounded-t-[26px] border md:w-[min(40rem,100%)] md:rounded-[26px]"
            style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
          >
            <header className="flex items-start justify-between gap-4 border-b px-6 py-5" style={{ borderColor: "var(--card-border)" }}>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--accent-ink)" }}>
                  {client.category}
                </p>
                <div className="mt-3">
                  <Image
                    src={client.logo}
                    alt={client.name}
                    width={200}
                    height={56}
                    style={{ filter: "var(--logo-filter)" }}
                    className="h-9 w-auto object-contain object-left sm:h-11"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={WORK_STRINGS.CLOSE_CASE_LABEL}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[var(--brand-accent)]"
                style={{ borderColor: "var(--card-border)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <div>
                <p className="text-lg font-medium leading-relaxed sm:text-xl">{client.work}</p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                  {client.tags.map((tag) => (
                    <span key={tag} className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-ink)" }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {service && (
                <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
                    {WORK_STRINGS.SERVICE_PILLAR_LABEL}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-black uppercase tracking-[-0.01em]">{service.title}</h3>
                    <Link
                      href={ROUTES.service(service.slug)}
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider hover:underline"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      <span>{WORK_STRINGS.VIEW_SERVICE_CTA}</span>
                      <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    {WORK_STRINGS.DELIVERED_LABEL}
                  </p>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {service.items.map((item) => (
                      <li key={item.title} className="flex items-center gap-2 text-xs sm:text-sm" style={{ color: "var(--foreground)" }}>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--brand-accent)" }} />
                        <span>{item.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]" style={{ borderColor: "var(--card-border)" }}>
              {service && (
                <Link
                  href={ROUTES.service(service.slug)}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors hover:border-[var(--brand-accent)]"
                  style={{ borderColor: "var(--card-border)" }}
                >
                  <span>{WORK_STRINGS.VIEW_SERVICE_CTA}</span>
                </Link>
              )}
              <FunnelCta
                className="ml-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-black uppercase tracking-wider transition-all hover:brightness-110"
                style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
              />
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function WorkSection() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [spotlight, setSpotlight] = useState<WorkClient | null>(null);

  useEffect(() => {
    const onSpotlight = (event: Event) => {
      const name = (event as CustomEvent<string>).detail;
      const found = WORK_STRINGS.CLIENTS.find((item) => item.name === name);
      if (found) {
        setFilter("all");
        setSpotlight(found);
      }
    };
    window.addEventListener("graphitage:spotlight", onSpotlight);
    return () => window.removeEventListener("graphitage:spotlight", onSpotlight);
  }, []);

  const visibleClients = useMemo(
    () => (filter === "all" ? WORK_STRINGS.CLIENTS : WORK_STRINGS.CLIENTS.filter((client) => client.filterKey === filter)),
    [filter],
  );

  const countFor = (key: FilterKey) =>
    key === "all" ? WORK_STRINGS.CLIENTS.length : WORK_STRINGS.CLIENTS.filter((client) => client.filterKey === key).length;

  return (
    <section
      id={SECTION_IDS.WORK}
      className="defer-render section-y relative border-t"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <SectionHeader
          split
          note={NOTE_STRINGS.WORK}
          eyebrow={WORK_STRINGS.EYEBROW}
          lines={[WORK_STRINGS.TITLE_LINE_1, WORK_STRINGS.TITLE_LINE_2]}
          intro={WORK_STRINGS.INTRO}
        />

        <div
          role="group"
          aria-label={WORK_STRINGS.FILTER_LABEL}
          className="stack-lg no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-7 sm:overflow-visible sm:px-0"
        >
          {WORK_STRINGS.FILTER_OPTIONS.map((option) => {
            const active = filter === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  playClick();
                  setFilter(option.key);
                }}
                className="group relative inline-flex shrink-0 items-center gap-1.5 px-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors"
                style={{ color: active ? "var(--foreground)" : "var(--text-muted)" }}
              >
                <span>{option.label}</span>
                <span className="font-mono text-[10px]" style={{ color: active ? "var(--accent-ink)" : "inherit" }}>{countFor(option.key)}</span>
                <span
                  aria-hidden
                  className={`absolute inset-x-1 -bottom-0.5 h-[2px] origin-left rounded-full transition-transform duration-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                  style={{ backgroundColor: "var(--brand-accent)" }}
                />
              </button>
            );
          })}
        </div>

        <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.05 }} className="mt-5">
          <motion.div
            variants={stageVariants}
            className="relative overflow-hidden rounded-[32px] border p-3 sm:p-4"
            style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}
          >
            <div aria-hidden className="grain absolute inset-0" />

            <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {visibleClients.map((client, i) => {
                const isFeatured = filter === "all" && i < FEATURED_COUNT;
                return (
                  <motion.article
                    key={client.name}
                    layout
                    custom={i}
                    initial={false}
                    animate="shown"
                    variants={cardVariants}
                    className={isFeatured ? "sm:col-span-2" : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setSpotlight(client);
                      }}
                      aria-label={WORK_STRINGS.OPEN_CASE_LABEL(client.name)}
                      style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)", transformOrigin: "50% 50%" }}
                      className={`group relative flex h-full w-full flex-col justify-between gap-8 overflow-hidden rounded-3xl border p-6 text-left transition-colors duration-500 hover:border-[var(--brand-accent)] sm:p-7 ${
                        isFeatured ? "min-h-[20rem] lg:min-h-[24rem]" : "min-h-[17rem]"
                      }`}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                        style={{ background: "linear-gradient(to top, rgba(var(--brand-accent-rgb), 0.14), transparent 70%)" }}
                      />

                      <div className="relative flex w-full items-start justify-between gap-4">
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] sm:text-[11px]" style={{ color: "var(--text-muted)" }}>
                          <span>{client.category}</span>
                        </div>
                        <span
                          style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 group-hover:rotate-45 group-hover:border-[var(--brand-accent)] group-hover:text-[var(--accent-ink)]"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>

                      <motion.div custom={i} variants={logoVariants} className="relative flex flex-1 items-center origin-left">
                        <Image
                          src={client.logo}
                          alt={client.name}
                          width={240}
                          height={80}
                          style={{ filter: "var(--logo-filter)" }}
                          className={`w-auto object-contain object-left transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 ${
                            isFeatured ? "h-12 sm:h-16 max-w-[16rem]" : "h-9 sm:h-10 max-w-[10rem]"
                          }`}
                        />
                      </motion.div>

                      <div className="relative w-full">
                        <p className={`leading-relaxed ${isFeatured ? "max-w-md text-base sm:text-lg" : "text-sm"}`} style={{ color: "var(--text-muted)" }}>
                          {client.work}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                          {client.tags.map((tag) => (
                            <span key={tag} className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-ink)" }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  </motion.article>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      </div>

      <WorkSpotlightModal client={spotlight} onClose={() => setSpotlight(null)} />
    </section>
  );
}
