"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate, motion, useInView } from "framer-motion";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { HERO_STRINGS, FUNNEL_STRINGS, SECTION_IDS } from "@/constants/index";
import { scrollToSection } from "@/lib/section-scroll";
import { FunnelCta } from "./funnel-cta";
import { Stretch } from "./stretch";
import { KineticMesh } from "./kinetic-mesh";
import { ProductBench } from "./product-bench";
import { ClipReveal, EASE_IN_OUT_QUART, EASE_OUT_EXPO, Magnetic, MaskLine } from "./reveal";
import { HeroVideoCanvas } from "./hero-media";
import { SectionLink } from "./section-link";
import { StudioStage } from "./studio-stage";
import { MarkerUnderline } from "./annotation";

const BRAND_PARTNERS = [
  { name: "Samsung", logo: "/brands/samsung.webp" },
  { name: "boAt", logo: "/brands/boat.webp" },
  { name: "Kreo", logo: "/brands/kreo.webp" },
  { name: "Arista Vault", logo: "/brands/arista-vault.webp" },
  { name: "Ant Esports", logo: "/brands/ant-sports.webp" },
  { name: "EvoFox", logo: "/brands/evofox.webp" },
  { name: "PowerA", logo: "/brands/powera.webp" },
  { name: "Epomaker", logo: "/brands/epomaker.webp" },
  { name: "Cosmic Byte", logo: "/brands/cosmic-byte.webp" },
  { name: "Zebronics", logo: "/brands/zebronics.webp" },
];

const METRICS = [
  { value: HERO_STRINGS.METRIC_1_VAL, label: HERO_STRINGS.METRIC_1_LABEL },
  { value: HERO_STRINGS.METRIC_2_VAL, label: HERO_STRINGS.METRIC_2_LABEL },
  { value: HERO_STRINGS.METRIC_3_VAL, label: HERO_STRINGS.METRIC_3_LABEL },
  { value: HERO_STRINGS.METRIC_4_VAL, label: HERO_STRINGS.METRIC_4_LABEL, accent: true },
];

const T = {
  STAGE: 0,
  HEADLINE: 0.2,
  LINE_STAGGER: 0.1,
  MESH: 0.45,
  WRITER: 0.6,
  CTA: 0.68,
  METRICS: 0.85,
  METRIC_STAGGER: 0.08,
  MARQUEE: 1.05,
};

function CountUp({ value, delay }: { value: string; delay: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true });
  const match = value.match(/^(\d+)(.*)$/);

  useEffect(() => {
    const parsed = value.match(/^(\d+)(.*)$/);
    if (!parsed || !isInView || !ref.current) return;
    const node = ref.current;
    const target = Number(parsed[1]);
    const suffix = parsed[2];
    const controls = animate(0, target, {
      duration: 1.4,
      delay,
      ease: EASE_OUT_EXPO,
      onUpdate: (v) => {
        node.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [isInView, delay, value]);

  return <span ref={ref}>{match ? `0${match[2]}` : value}</span>;
}

export function Hero() {
  return (
    <section
      style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
      className="relative min-h-[100svh] pt-[clamp(6.5rem,13vh,8.5rem)] pb-6 sm:pb-8 flex flex-col overflow-hidden transition-colors duration-300"
    >
      <div className="sd-hero-exit container-wide relative z-10 flex-1 flex flex-col">
        <div
          className="relative isolate flex-1 flex flex-col rounded-[clamp(1.5rem,3vw,2.75rem)] border px-5 pb-6 sm:px-10 sm:pb-8 lg:px-14"
          style={{ borderColor: "var(--card-border)" }}
        >
          <HeroVideoCanvas className="-z-10" />

        <div className="flex-1 grid gap-10 lg:gap-10 xl:gap-14 lg:grid-cols-12 items-center lg:items-end pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            <h1
              aria-label={HERO_STRINGS.FULL_HEADLINE}
              style={{ color: "var(--foreground)" }}
              className="display-hero relative w-full font-black uppercase select-none"
            >
              <MaskLine split delay={T.HEADLINE}>{HERO_STRINGS.TITLE_LINE_1}</MaskLine>{" "}
              <MaskLine
                delay={T.HEADLINE + T.LINE_STAGGER}
                innerClassName="flex items-center justify-center lg:justify-start"
              >
                <span aria-hidden>{HERO_STRINGS.TITLE_Y}</span>
                <motion.span
                  aria-hidden
                  className="inline-flex"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: T.MESH }}
                >
                  <KineticMesh />
                </motion.span>
                <span aria-hidden>{HERO_STRINGS.TITLE_UR_BRAND}</span>
                <span className="sr-only">{`${HERO_STRINGS.TITLE_Y}${HERO_STRINGS.TITLE_O}${HERO_STRINGS.TITLE_UR_BRAND}`}</span>
              </MaskLine>{" "}
              <span className="relative inline-block">
                <Stretch from={46} to={112} hoverTo={150} delay={T.HEADLINE + T.LINE_STAGGER * 3 + 0.35}>
                  <MaskLine
                    split
                    delay={T.HEADLINE + T.LINE_STAGGER * 2.5}
                    style={{ color: "var(--accent-ink)" }}
                  >
                    {HERO_STRINGS.TITLE_SHARP}
                  </MaskLine>
                </Stretch>
                <MarkerUnderline
                  delay={T.HEADLINE + T.LINE_STAGGER * 3 + 0.5}
                  className="absolute -bottom-[0.12em] left-0 h-[0.2em] w-full"
                />
              </span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: T.WRITER, ease: EASE_OUT_EXPO }}
              className="mt-6 sm:mt-8 w-full max-w-xl"
            >
              <p className="text-lg sm:text-xl leading-snug font-medium" style={{ color: "var(--text-muted)" }}>
                <span style={{ color: "var(--foreground)" }}>{HERO_STRINGS.TAGLINE_LEAD}</span> {HERO_STRINGS.TAGLINE_REST}
              </p>
            </motion.div>

            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Magnetic>
                <ClipReveal from="left" radius="999px" delay={T.CTA}>
                  <FunnelCta
                    style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
                    className="w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-xs font-black uppercase tracking-wider whitespace-nowrap hover:brightness-110 transition-all group"
                    trailing={<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                  />
                </ClipReveal>
              </Magnetic>

              <Magnetic>
                <ClipReveal from="left" radius="999px" delay={T.CTA + 0.12}>
                  <SectionLink
                    section={SECTION_IDS.WORK}
                    style={{
                      backgroundColor: "var(--card-bg)",
                      borderColor: "var(--card-border)",
                      color: "var(--foreground)",
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border hover:brightness-105 transition-all"
                  >
                    <LayoutGrid className="w-4 h-4" style={{ color: "var(--accent-ink)" }} />
                    <span>{FUNNEL_STRINGS.VIEW_WORK_CTA}</span>
                  </SectionLink>
                </ClipReveal>
              </Magnetic>
            </div>
          </div>

          <div className="lg:col-span-5">
            <StudioStage />
          </div>
        </div>

        <div className="relative pt-6 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6 sm:gap-x-8 text-center sm:text-left">
          <motion.div
            aria-hidden
            className="absolute top-0 left-0 right-0 h-px origin-left"
            style={{ backgroundColor: "var(--card-border)" }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: T.METRICS - 0.2, ease: EASE_IN_OUT_QUART }}
          />
          {METRICS.map((metric, i) => {
            const isLast = i === METRICS.length - 1;
            return (
              <ClipReveal
                key={metric.label}
                delay={T.METRICS + i * T.METRIC_STAGGER}
                className={isLast ? undefined : "lg:border-r lg:pr-6"}
                style={{ borderColor: "var(--card-border)" }}
              >
                <div
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-black tabular-nums tracking-tight"
                  style={{ color: metric.accent ? "var(--accent-ink)" : "var(--foreground)" }}
                >
                  <CountUp value={metric.value} delay={T.METRICS + i * T.METRIC_STAGGER + 0.2} />
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider mt-1 font-semibold" style={{ color: "var(--text-muted)" }}>
                  {metric.label}
                </div>
              </ClipReveal>
            );
          })}
        </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: T.MARQUEE, ease: EASE_OUT_EXPO }}
        className="relative z-10 w-full mt-8 sm:mt-10"
      >
        <p
          style={{ color: "var(--text-muted)" }}
          className="container-wide text-center text-[10px] font-bold uppercase tracking-[0.25em] mb-4 sm:mb-5"
        >
          {HERO_STRINGS.MARQUEE_TITLE}
        </p>

        <div className="container-wide">
          <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="animate-marquee flex items-center gap-12 sm:gap-16">
              {BRAND_PARTNERS.map((brand) => (
                <button
                  key={brand.name}
                  type="button"
                  aria-label={HERO_STRINGS.BRAND_CARD_LABEL(brand.name)}
                  onClick={() => {
                    scrollToSection(SECTION_IDS.WORK);
                    window.dispatchEvent(new CustomEvent("graphitage:spotlight", { detail: brand.name }));
                  }}
                  className="flex items-center justify-center rounded-lg px-2 py-1 opacity-70 hover:opacity-100 transition-opacity duration-300"
                >
                  <Image
                    src={brand.logo}
                    alt={brand.name}
                    width={120}
                    height={36}
                    style={{ filter: "var(--logo-filter)" }}
                    className="h-6 sm:h-8 w-auto object-contain max-w-[120px] transition-[filter] duration-300"
                  />
                </button>
              ))}
              {BRAND_PARTNERS.map((brand) => (
                <span
                  key={`${brand.name}-dup`}
                  aria-hidden
                  className="flex items-center justify-center px-2 py-1 opacity-70"
                >
                  <Image
                    src={brand.logo}
                    alt=""
                    width={120}
                    height={36}
                    style={{ filter: "var(--logo-filter)" }}
                    className="h-6 sm:h-8 w-auto object-contain max-w-[120px] transition-[filter] duration-300"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Workbench strip: the products we shoot, knolled — the hand-off from the hero into the services. */}
      <div className="container-wide relative z-10 mt-12 hidden md:block">
        <ProductBench className="w-full" />
      </div>
    </section>
  );
}
