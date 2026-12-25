"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Moon, Palette, RotateCcw, Sun, Volume2, VolumeX, X } from "lucide-react";
import {
  formatThemeCssExport,
  getContrastRatio,
  normalizeHex,
  pickReadableContrast,
  useTheme,
  type ThemeMode,
} from "@/context/theme-context";
import {
  THEME_CONTRAST_COLORS,
  THEME_CUSTOM_FIELDS,
  THEME_FINISHES,
  THEME_MODES,
  THEME_PALETTE_CUSTOM_ID,
  THEME_PALETTES,
  THEME_STRINGS,
  type CustomThemeTokens,
  type ThemePaletteId,
} from "@/constants/index";
import { setSoundEnabled, useSoundEnabled } from "@/lib/interface-sound";

const LABEL_CLASS = "block text-[10px] font-bold uppercase tracking-[0.18em]";
const COPY_RESET_MS = 1800;

interface ColorFieldRowProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

function ColorFieldRow({ label, value, onChange }: ColorFieldRowProps) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);

  const displayedValue = focused ? draft : value;

  return (
    <div
      className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5"
      style={{ borderColor: "var(--card-border)" }}
    >
      <span className="min-w-0 truncate text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      <div className="flex shrink-0 items-center gap-1.5">
        <input
          type="text"
          value={displayedValue}
          spellCheck={false}
          maxLength={7}
          aria-label={`${label} ${THEME_STRINGS.CUSTOM_HEX_SUFFIX}`}
          onFocus={() => {
            setFocused(true);
            setDraft(value);
          }}
          onBlur={() => {
            setFocused(false);
            setDraft(value);
          }}
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const normalized = normalizeHex(next);
            if (normalized) onChange(normalized);
          }}
          className="w-[4.65rem] rounded border bg-transparent px-1.5 py-0.5 font-mono text-[10px] uppercase tabular-nums focus:border-[var(--brand-accent)]"
          style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
        />
        <input
          type="color"
          value={value}
          onChange={(event) => {
            const normalized = normalizeHex(event.target.value);
            if (normalized) {
              setDraft(normalized);
              onChange(normalized);
            }
          }}
          aria-label={label}
          className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
        />
      </div>
    </div>
  );
}

function getContrastGrade(ratio: number) {
  if (ratio >= THEME_CONTRAST_COLORS.AAA_RATIO) {
    return { label: THEME_STRINGS.CUSTOM_GRADE_AAA, color: "var(--admin-success)" };
  }
  if (ratio >= THEME_CONTRAST_COLORS.AA_RATIO) {
    return { label: THEME_STRINGS.CUSTOM_GRADE_AA, color: "var(--accent-ink)" };
  }
  return { label: THEME_STRINGS.CUSTOM_GRADE_LOW, color: "var(--admin-danger)" };
}

function ContrastReadout({ tokens }: { tokens: CustomThemeTokens }) {
  const buttonContrastColor = pickReadableContrast(tokens.accent);
  const checks = [
    { label: THEME_STRINGS.CUSTOM_PAIR_TEXT, ratio: getContrastRatio(tokens.foreground, tokens.background) },
    { label: THEME_STRINGS.CUSTOM_PAIR_MUTED, ratio: getContrastRatio(tokens.muted, tokens.background) },
    { label: THEME_STRINGS.CUSTOM_PAIR_INK, ratio: getContrastRatio(tokens.ink, tokens.background) },
    { label: THEME_STRINGS.CUSTOM_PAIR_BUTTON, ratio: getContrastRatio(buttonContrastColor, tokens.accent) },
    { label: THEME_STRINGS.CUSTOM_PAIR_SIGNAL, ratio: getContrastRatio(tokens.signal, tokens.background) },
    { label: THEME_STRINGS.CUSTOM_PAIR_ACCENT, ratio: getContrastRatio(tokens.accent, tokens.background) },
  ];

  return (
    <div className="mt-3">
      <span className={`${LABEL_CLASS} mb-1.5`} style={{ color: "var(--text-muted)" }}>
        {THEME_STRINGS.CUSTOM_CONTRAST_LABEL}
      </span>
      <div className="grid grid-cols-2 gap-1.5">
        {checks.map((check) => {
          const grade = getContrastGrade(check.ratio);
          return (
            <div
              key={check.label}
              className="flex items-center justify-between gap-1 rounded-lg border px-2 py-1"
              style={{ borderColor: "var(--card-border)" }}
            >
              <span className="truncate text-[10px]" style={{ color: "var(--text-muted)" }}>
                {check.label}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold tabular-nums">
                <span style={{ color: "var(--foreground)" }}>{check.ratio.toFixed(1)}</span>
                <span style={{ color: grade.color }}>{grade.label}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CustomPreviewCard({ tokens }: { tokens: CustomThemeTokens }) {
  const buttonText = pickReadableContrast(tokens.accent);
  const gradient = `linear-gradient(${tokens.angle}deg, ${tokens.accent}, ${tokens.accent2})`;

  return (
    <div className="mt-3">
      <span className={`${LABEL_CLASS} mb-1.5`} style={{ color: "var(--text-muted)" }}>
        {THEME_STRINGS.CUSTOM_PREVIEW_LABEL}
      </span>
      <div
        className="relative overflow-hidden rounded-xl border p-3"
        style={{ backgroundColor: tokens.background, borderColor: "var(--card-border)", color: tokens.foreground }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background: `radial-gradient(circle at 12% 10%, ${tokens.accent}38, transparent 55%), radial-gradient(circle at 92% 88%, ${tokens.accent2}36, transparent 58%)`,
          }}
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: tokens.ink }}>
            {THEME_STRINGS.CUSTOM_PREVIEW_EYEBROW}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em]" style={{ color: tokens.signal }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tokens.signal }} />
            {THEME_STRINGS.CUSTOM_PREVIEW_SIGNAL}
          </span>
        </div>
        <p className="relative mt-1.5 font-display text-sm font-black leading-tight tracking-tight" style={{ color: tokens.foreground }}>
          {THEME_STRINGS.CUSTOM_PREVIEW_HEADING}
        </p>
        <p className="relative mt-1 text-[11px] leading-snug" style={{ color: tokens.muted }}>
          {THEME_STRINGS.CUSTOM_PREVIEW_BODY}
        </p>
        <div className="relative mt-2.5 flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold"
            style={{ backgroundColor: tokens.accent, color: buttonText }}
          >
            {THEME_STRINGS.CUSTOM_PREVIEW_BUTTON}
          </span>
          <span className="h-2 flex-1 rounded-full" style={{ background: gradient }} />
        </div>
      </div>
    </div>
  );
}

export function ThemeSwitcher() {
  const { mode, setMode, palette, setPalette, finish, setFinish, customThemes, activeCustom, updateCustom, loadPresetIntoCustom, resetCustom } = useTheme();
  const soundOn = useSoundEnabled();
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const isLight = mode === THEME_MODES.LIGHT;
  const isCustom = palette === THEME_PALETTE_CUSTOM_ID;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(formatThemeCssExport(customThemes));
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    window.setTimeout(() => setCopyState("idle"), COPY_RESET_MS);
  };

  const renderModeDots = (targetMode: ThemeMode) => {
    const tokens = customThemes[targetMode];
    return [tokens.accent, tokens.accent2, tokens.signal];
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={THEME_STRINGS.MENU_LABEL}
        className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-full border transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--foreground)]"
        style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}
        title={THEME_STRINGS.MENU_LABEL}
      >
        {isLight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        <span className="sr-only">{THEME_STRINGS.MENU_LABEL}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={THEME_STRINGS.MENU_LABEL}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            style={{ transformOrigin: "100% 0%", backgroundColor: "var(--background)", borderColor: "var(--nav-pill-border)", color: "var(--foreground)" }}
            className={`absolute right-0 top-full z-[60] mt-3 max-h-[min(46rem,calc(100svh-5rem))] overflow-y-auto rounded-2xl border p-4 shadow-2xl ${isCustom ? "w-[min(24.5rem,calc(100vw-1.5rem))]" : "w-[min(21rem,calc(100vw-1.5rem))]"}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold">{THEME_STRINGS.MENU_LABEL}</p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label={THEME_STRINGS.CLOSE_LABEL}
                className="flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:border-[var(--brand-accent)]"
                style={{ borderColor: "var(--card-border)" }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <span className={`${LABEL_CLASS} mb-2`} style={{ color: "var(--text-muted)" }}>
              {THEME_STRINGS.MODE_LABEL}
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ borderColor: "var(--card-border)" }}>
              {([THEME_MODES.DARK, THEME_MODES.LIGHT] as const).map((option) => {
                const active = mode === option;
                const Icon = option === THEME_MODES.DARK ? Moon : Sun;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMode(option)}
                    aria-pressed={active}
                    className="flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors"
                    style={active ? { background: "var(--brand-fill)", color: "var(--brand-contrast)" } : { color: "var(--text-muted)" }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {option === THEME_MODES.DARK ? THEME_STRINGS.MODE_DARK : THEME_STRINGS.MODE_LIGHT}
                  </button>
                );
              })}
            </div>

            <div className="mb-2 mt-4 flex items-baseline justify-between gap-2">
              <span className={LABEL_CLASS} style={{ color: "var(--text-muted)" }}>
                {THEME_STRINGS.FINISH_LABEL}
              </span>
              <span className="font-hand text-sm" style={{ color: "var(--text-muted)" }}>
                {THEME_STRINGS.FINISH_HINT}
              </span>
            </div>
            <div role="radiogroup" aria-label={THEME_STRINGS.FINISH_LABEL} className="grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ borderColor: "var(--card-border)" }}>
              {([THEME_FINISHES.GRADIENT, THEME_FINISHES.SOLID] as const).map((option) => {
                const active = finish === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setFinish(option)}
                    className="flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors"
                    style={
                      active
                        ? { background: option === THEME_FINISHES.GRADIENT ? "var(--brand-gradient)" : "var(--brand-accent)", color: "var(--brand-contrast)" }
                        : { color: "var(--text-muted)" }
                    }
                  >
                    <span
                      aria-hidden
                      className="h-3 w-3 rounded-full"
                      style={{ background: option === THEME_FINISHES.GRADIENT ? "var(--brand-gradient)" : "var(--brand-accent)", border: "1px solid var(--card-border)" }}
                    />
                    {option === THEME_FINISHES.GRADIENT ? THEME_STRINGS.FINISH_GRADIENT : THEME_STRINGS.FINISH_SOLID}
                  </button>
                );
              })}
            </div>

            <div className="mb-2 mt-4 flex items-baseline justify-between gap-2">
              <span className={LABEL_CLASS} style={{ color: "var(--text-muted)" }}>
                {THEME_STRINGS.PALETTE_LABEL}
              </span>
              <span className="font-hand text-sm" style={{ color: "var(--text-muted)" }}>
                {THEME_STRINGS.PALETTE_HINT}
              </span>
            </div>
            <div role="radiogroup" aria-label={THEME_STRINGS.PALETTE_LABEL} className="grid grid-cols-1 gap-1.5">
              {THEME_PALETTES.map((option) => {
                const active = palette === option.id;
                const dots = option.swatches[mode];
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPalette(option.id)}
                    className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors"
                    style={
                      active
                        ? { borderColor: "var(--brand-accent)", backgroundColor: "var(--card-bg)", color: "var(--foreground)" }
                        : { borderColor: "var(--card-border)", color: "var(--text-muted)" }
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="flex -space-x-1" aria-hidden="true">
                        {dots.map((color, index) => (
                          <span
                            key={index}
                            className="h-3.5 w-3.5 rounded-full ring-1"
                            style={{ backgroundColor: color, ["--tw-ring-color" as string]: "var(--card-border)" }}
                          />
                        ))}
                      </span>
                      {option.label}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--brand-accent)" }} />}
                  </button>
                );
              })}
              <button
                type="button"
                role="radio"
                aria-checked={isCustom}
                onClick={() => setPalette(THEME_PALETTE_CUSTOM_ID)}
                className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors"
                style={
                  isCustom
                    ? { borderColor: "var(--brand-accent)", backgroundColor: "var(--card-bg)", color: "var(--foreground)" }
                    : { borderColor: "var(--card-border)", color: "var(--text-muted)" }
                }
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full" style={{ background: "var(--brand-gradient)" }}>
                    <Palette className="h-2.5 w-2.5" style={{ color: "var(--brand-contrast)" }} />
                  </span>
                  {THEME_STRINGS.CUSTOM_LABEL}
                </span>
                {isCustom && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--brand-accent)" }} />}
              </button>
            </div>

            {isCustom && (
              <div className="mt-3 rounded-xl border p-3" style={{ borderColor: "var(--card-border)" }}>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className={LABEL_CLASS} style={{ color: "var(--text-muted)" }}>
                    {THEME_STRINGS.CUSTOM_STUDIO_LABEL}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCss}
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors hover:border-[var(--brand-accent)]"
                      style={{ borderColor: "var(--card-border)", color: copyState === "copied" ? "var(--accent-ink)" : "var(--text-muted)" }}
                    >
                      {copyState === "copied" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copyState === "copied"
                        ? THEME_STRINGS.CUSTOM_COPIED_CSS
                        : copyState === "error"
                          ? THEME_STRINGS.CUSTOM_COPY_FAILED
                          : THEME_STRINGS.CUSTOM_COPY_CSS}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetCustom(mode)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors hover:text-[var(--foreground)]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <RotateCcw className="h-3 w-3" /> {THEME_STRINGS.CUSTOM_RESET}
                    </button>
                  </div>
                </div>

                <div className="mb-2.5 grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ borderColor: "var(--card-border)" }}>
                  {([THEME_MODES.DARK, THEME_MODES.LIGHT] as const).map((slotMode) => {
                    const active = mode === slotMode;
                    const dots = renderModeDots(slotMode);
                    return (
                      <button
                        key={slotMode}
                        type="button"
                        onClick={() => setMode(slotMode)}
                        aria-pressed={active}
                        className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors"
                        style={
                          active
                            ? { backgroundColor: "var(--card-bg)", color: "var(--foreground)", boxShadow: "inset 0 0 0 1px var(--brand-accent)" }
                            : { color: "var(--text-muted)" }
                        }
                      >
                        <span className="truncate">
                          {slotMode === THEME_MODES.DARK ? THEME_STRINGS.CUSTOM_EDITING_DARK : THEME_STRINGS.CUSTOM_EDITING_LIGHT}
                        </span>
                        <span className="flex shrink-0 -space-x-1" aria-hidden="true">
                          {dots.map((dot, index) => (
                            <span
                              key={index}
                              className="h-2.5 w-2.5 rounded-full ring-1"
                              style={{ backgroundColor: dot, ["--tw-ring-color" as string]: "var(--card-border)" }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>
                  <span>{THEME_STRINGS.CUSTOM_LOAD_PRESET}</span>
                  <select
                    defaultValue=""
                    onChange={(event) => {
                      const nextId = event.target.value as ThemePaletteId | "";
                      if (nextId) loadPresetIntoCustom(nextId, mode);
                      event.target.value = "";
                    }}
                    aria-label={THEME_STRINGS.CUSTOM_LOAD_PRESET}
                    className="rounded border bg-transparent px-1.5 py-0.5 text-[11px] font-semibold focus:border-[var(--brand-accent)]"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    <option value="">{THEME_STRINGS.CUSTOM_LOAD_PLACEHOLDER}</option>
                    {THEME_PALETTES.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-1 gap-1.5">
                  {THEME_CUSTOM_FIELDS.map((field) => (
                    <ColorFieldRow
                      key={`${mode}-${field.key}`}
                      label={field.label}
                      value={activeCustom[field.key]}
                      onChange={(hex) => updateCustom({ [field.key]: hex }, mode)}
                    />
                  ))}
                </div>

                <label className="mt-2.5 flex items-center justify-between gap-3 text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
                  <span>{THEME_STRINGS.CUSTOM_ANGLE_LABEL}</span>
                  <span className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={activeCustom.angle}
                      onChange={(event) => updateCustom({ angle: Number(event.target.value) }, mode)}
                      aria-label={THEME_STRINGS.CUSTOM_ANGLE_LABEL}
                      className="w-28 accent-[var(--brand-accent)]"
                    />
                    <span className="w-9 text-right font-mono tabular-nums" style={{ color: "var(--foreground)" }}>
                      {activeCustom.angle}°
                    </span>
                  </span>
                </label>

                <CustomPreviewCard tokens={activeCustom} />
                <ContrastReadout tokens={activeCustom} />
              </div>
            )}

            <button
              type="button"
              role="switch"
              aria-checked={soundOn}
              onClick={() => setSoundEnabled(!soundOn)}
              className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left"
              style={{ borderColor: "var(--card-border)" }}
            >
              <span className="flex items-center gap-2.5">
                {soundOn ? <Volume2 className="h-4 w-4" style={{ color: "var(--accent-ink)" }} /> : <VolumeX className="h-4 w-4 opacity-60" />}
                <span>
                  <span className="block text-xs font-semibold">{THEME_STRINGS.SOUND_LABEL}</span>
                  <span className="block font-hand text-sm" style={{ color: "var(--text-muted)" }}>
                    {THEME_STRINGS.SOUND_HINT}
                  </span>
                </span>
              </span>
              <span className="relative h-5 w-9 rounded-full transition-colors" style={{ backgroundColor: soundOn ? "var(--brand-accent)" : "var(--card-border)" }}>
                <span
                  className="absolute top-0.5 h-4 w-4 rounded-full transition-[left] duration-200"
                  style={{ left: soundOn ? "1.125rem" : "0.125rem", backgroundColor: soundOn ? "var(--brand-contrast)" : "var(--foreground)" }}
                />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
