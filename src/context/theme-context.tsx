"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from "react";
import {
  PALETTE,
  THEME_CONTRAST_COLORS,
  THEME_CUSTOM_CSS_VARS,
  THEME_CUSTOM_DEFAULTS,
  THEME_ERRORS,
  THEME_FINISHES,
  THEME_MODES,
  THEME_PALETTE_CUSTOM_ID,
  THEME_PALETTES,
  THEME_PRESET_TOKENS,
  THEME_STORAGE_KEYS,
  type CustomThemePair,
  type CustomThemeTokens,
  type ThemeFinish,
  type ThemePaletteId,
} from "@/constants/index";

export type ThemeMode = (typeof THEME_MODES)[keyof typeof THEME_MODES];
export type PaletteSelection = ThemePaletteId | typeof THEME_PALETTE_CUSTOM_ID;
export type CustomTheme = CustomThemeTokens;
export type { CustomThemePair };

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  palette: PaletteSelection;
  setPalette: (palette: PaletteSelection) => void;
  finish: ThemeFinish;
  setFinish: (finish: ThemeFinish) => void;
  customThemes: CustomThemePair;
  activeCustom: CustomThemeTokens;
  updateCustom: (patch: Partial<CustomThemeTokens>, targetMode?: ThemeMode) => void;
  loadPresetIntoCustom: (presetId: ThemePaletteId, targetMode?: ThemeMode) => void;
  resetCustom: (targetMode?: ThemeMode) => void;
}

const PRESET_IDS = THEME_PALETTES.map((item) => item.id) as readonly string[];
const HEX_PATTERN = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function normalizeHex(input: string): string | null {
  const trimmed = input.trim();
  const match = HEX_PATTERN.exec(trimmed);
  if (!match) return null;
  const raw = match[1];
  const full = raw.length === 3 ? raw.split("").map((char) => char + char).join("") : raw;
  return `#${full.toUpperCase()}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex) ?? THEME_CONTRAST_COLORS.DARK_FALLBACK_TEXT;
  const clean = normalized.slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function pickReadableContrast(accentHex: string): string {
  const darkRatio = getContrastRatio(THEME_CONTRAST_COLORS.DARK_TEXT, accentHex);
  const lightRatio = getContrastRatio(THEME_CONTRAST_COLORS.LIGHT_TEXT, accentHex);
  return darkRatio >= lightRatio ? THEME_CONTRAST_COLORS.DARK_TEXT : THEME_CONTRAST_COLORS.LIGHT_TEXT;
}

export function buildCustomCssVars(tokens: CustomThemeTokens): Record<string, string> {
  const accentRgb = hexToRgb(tokens.accent).join(", ");
  const accent2Rgb = hexToRgb(tokens.accent2).join(", ");
  const signalRgb = hexToRgb(tokens.signal).join(", ");
  const fgRgb = hexToRgb(tokens.foreground).join(", ");
  const bgRgb = hexToRgb(tokens.background).join(", ");
  const isLightSurface = getRelativeLuminance(tokens.background) > THEME_CONTRAST_COLORS.LIGHT_BG_LUMINANCE_THRESHOLD;
  const contrast = pickReadableContrast(tokens.accent);
  const meshAlpha1 = isLightSurface ? 0.045 : 0.07;
  const meshAlpha2 = isLightSurface ? 0.03 : 0.05;
  return {
    "color-scheme": isLightSurface ? THEME_CONTRAST_COLORS.COLOR_SCHEME_LIGHT : THEME_CONTRAST_COLORS.COLOR_SCHEME_DARK,
    "--background": tokens.background,
    "--foreground": tokens.foreground,
    "--text-muted": tokens.muted,
    "--card-bg": `rgba(${fgRgb}, ${isLightSurface ? 0.045 : 0.05})`,
    "--card-border": `rgba(${fgRgb}, 0.14)`,
    "--nav-bg": `rgba(${bgRgb}, ${isLightSurface ? 0.9 : 0.86})`,
    "--nav-pill-bg": `rgba(${fgRgb}, ${isLightSurface ? 0.06 : 0.08})`,
    "--nav-pill-border": `rgba(${fgRgb}, ${isLightSurface ? 0.16 : 0.18})`,
    "--brand-accent": tokens.accent,
    "--brand-accent-2": tokens.accent2,
    "--brand-contrast": contrast,
    "--brand-accent-glow": `rgba(${accentRgb}, ${isLightSurface ? 0.25 : 0.34})`,
    "--brand-accent-2-glow": `rgba(${accent2Rgb}, ${isLightSurface ? 0.2 : 0.28})`,
    "--brand-accent-rgb": accentRgb,
    "--brand-accent-2-rgb": accent2Rgb,
    "--signal-rgb": signalRgb,
    "--accent-ink": tokens.ink,
    "--signal": tokens.signal,
    "--ambient-mesh": `radial-gradient(72rem 38rem at 12% -10%, rgba(${accentRgb}, ${meshAlpha1}), transparent 70%), radial-gradient(48rem 28rem at 96% 0%, rgba(${accent2Rgb}, ${meshAlpha2}), transparent 72%)`,
    "--logo-filter": isLightSurface ? THEME_CONTRAST_COLORS.LIGHT_LOGO_FILTER : THEME_CONTRAST_COLORS.DARK_LOGO_FILTER,
    "--wireframe-stroke": `rgba(${fgRgb}, ${isLightSurface ? 0.06 : 0.05})`,
    "--brand-gradient": `linear-gradient(${tokens.angle}deg, ${tokens.accent}, ${tokens.accent2})`,
    "--brand-fill": `linear-gradient(${tokens.angle}deg, ${tokens.accent}, ${tokens.accent2})`,
  };
}

export function formatThemeCssExport(pair: CustomThemePair): string {
  const formatBlock = (selector: string, tokens: CustomThemeTokens) => {
    const vars = buildCustomCssVars(tokens);
    const lines = Object.entries(vars).map(([key, value]) => `  ${key}: ${value};`);
    return `${selector} {\n${lines.join("\n")}\n}`;
  };
  return [
    formatBlock(":root,\nhtml[data-palette]:not(.light)", pair.dark),
    formatBlock("html[data-palette].light,\nhtml.light", pair.light),
  ].join("\n\n");
}

function sanitizeTokens(candidate: Partial<CustomThemeTokens> | undefined, fallback: CustomThemeTokens): CustomThemeTokens {
  return {
    background: normalizeHex(candidate?.background ?? "") ?? fallback.background,
    foreground: normalizeHex(candidate?.foreground ?? "") ?? fallback.foreground,
    muted: normalizeHex(candidate?.muted ?? "") ?? fallback.muted,
    accent: normalizeHex(candidate?.accent ?? "") ?? fallback.accent,
    accent2: normalizeHex(candidate?.accent2 ?? "") ?? fallback.accent2,
    ink: normalizeHex(candidate?.ink ?? "") ?? fallback.ink,
    signal: normalizeHex(candidate?.signal ?? "") ?? fallback.signal,
    angle: typeof candidate?.angle === "number" && Number.isFinite(candidate.angle)
      ? Math.max(0, Math.min(360, Math.round(candidate.angle)))
      : fallback.angle,
  };
}

function applyMode(mode: ThemeMode) {
  const root = document.documentElement;
  const isLight = mode === THEME_MODES.LIGHT;
  root.classList.toggle(THEME_CONTRAST_COLORS.DEFAULT_MODE_CLASS_LIGHT, isLight);
  root.classList.toggle(THEME_CONTRAST_COLORS.DEFAULT_MODE_CLASS_DARK, !isLight);
  root.setAttribute(THEME_CONTRAST_COLORS.DATA_THEME_ATTRIBUTE, mode);
}

function applyPalette(palette: PaletteSelection, customThemes: CustomThemePair, mode: ThemeMode) {
  const root = document.documentElement;
  if (palette !== THEME_PALETTE_CUSTOM_ID) {
    THEME_CUSTOM_CSS_VARS.forEach((name) => root.style.removeProperty(name));
    root.setAttribute(PALETTE.ATTRIBUTE, palette);
    return;
  }
  root.setAttribute(PALETTE.ATTRIBUTE, THEME_PALETTE_CUSTOM_ID);
  const vars = buildCustomCssVars(customThemes[mode]);
  Object.entries(vars).forEach(([name, value]) => root.style.setProperty(name, value));
}

const memory: Record<string, string> = {};
const listeners = new Set<() => void>();

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? memory[key] ?? null;
  } catch {
    return memory[key] ?? null;
  }
}

function writeStored(key: string, value: string) {
  memory[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    memory[key] = value;
  }
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function storedMode(): ThemeMode {
  return readStored(THEME_STORAGE_KEYS.MODE) === THEME_MODES.LIGHT ? THEME_MODES.LIGHT : THEME_MODES.DARK;
}

function storedFinish(): ThemeFinish {
  return readStored(THEME_STORAGE_KEYS.FINISH) === THEME_FINISHES.SOLID ? THEME_FINISHES.SOLID : THEME_FINISHES.GRADIENT;
}

function storedPalette(): PaletteSelection {
  const value = readStored(THEME_STORAGE_KEYS.PALETTE);
  if (value === THEME_PALETTE_CUSTOM_ID) return THEME_PALETTE_CUSTOM_ID;
  return value && PRESET_IDS.includes(value) ? (value as ThemePaletteId) : (PALETTE.DEFAULT as ThemePaletteId);
}

let cachedCustomRaw: string | null = null;
let cachedCustom: CustomThemePair = THEME_CUSTOM_DEFAULTS;

function parseCustomThemes(raw: string | null): CustomThemePair {
  if (raw === cachedCustomRaw) return cachedCustom;
  cachedCustomRaw = raw;
  if (!raw) {
    cachedCustom = THEME_CUSTOM_DEFAULTS;
    return cachedCustom;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<CustomThemePair> & Partial<CustomThemeTokens>;
    if (parsed.dark || parsed.light) {
      cachedCustom = {
        dark: sanitizeTokens(parsed.dark, THEME_CUSTOM_DEFAULTS.dark),
        light: sanitizeTokens(parsed.light, THEME_CUSTOM_DEFAULTS.light),
      };
      return cachedCustom;
    }
    if (typeof parsed.background === "string") {
      cachedCustom = {
        dark: sanitizeTokens(parsed, THEME_CUSTOM_DEFAULTS.dark),
        light: THEME_CUSTOM_DEFAULTS.light,
      };
      return cachedCustom;
    }
    cachedCustom = THEME_CUSTOM_DEFAULTS;
  } catch {
    cachedCustom = THEME_CUSTOM_DEFAULTS;
  }
  return cachedCustom;
}

function storedCustomThemes(): CustomThemePair {
  return parseCustomThemes(readStored(THEME_STORAGE_KEYS.CUSTOM));
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, storedMode, () => THEME_MODES.DARK);
  const palette = useSyncExternalStore(subscribe, storedPalette, () => PALETTE.DEFAULT as ThemePaletteId);
  const customThemes = useSyncExternalStore(subscribe, storedCustomThemes, () => THEME_CUSTOM_DEFAULTS);
  const finish = useSyncExternalStore(subscribe, storedFinish, () => THEME_FINISHES.GRADIENT);

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  useEffect(() => {
    applyPalette(palette, customThemes, mode);
  }, [palette, customThemes, mode]);

  useEffect(() => {
    document.documentElement.setAttribute(THEME_FINISHES.ATTRIBUTE, finish);
  }, [finish]);

  useEffect(() => {
    try {
      localStorage.removeItem(THEME_STORAGE_KEYS.LEGACY_ACCENT);
    } catch {
      delete memory[THEME_STORAGE_KEYS.LEGACY_ACCENT];
    }
  }, []);

  const setMode = (next: ThemeMode) => writeStored(THEME_STORAGE_KEYS.MODE, next);
  const toggleMode = () => setMode(mode === THEME_MODES.DARK ? THEME_MODES.LIGHT : THEME_MODES.DARK);
  const setPalette = (next: PaletteSelection) => writeStored(THEME_STORAGE_KEYS.PALETTE, next);
  const setFinish = (next: ThemeFinish) => writeStored(THEME_STORAGE_KEYS.FINISH, next);

  const updateCustom = (patch: Partial<CustomThemeTokens>, targetMode: ThemeMode = mode) => {
    const nextPair: CustomThemePair = {
      ...customThemes,
      [targetMode]: sanitizeTokens({ ...customThemes[targetMode], ...patch }, THEME_CUSTOM_DEFAULTS[targetMode]),
    };
    writeStored(THEME_STORAGE_KEYS.CUSTOM, JSON.stringify(nextPair));
    writeStored(THEME_STORAGE_KEYS.PALETTE, THEME_PALETTE_CUSTOM_ID);
  };

  const loadPresetIntoCustom = (presetId: ThemePaletteId, targetMode: ThemeMode = mode) => {
    const presetTokens = THEME_PRESET_TOKENS[presetId][targetMode];
    updateCustom(presetTokens, targetMode);
  };

  const resetCustom = (targetMode: ThemeMode = mode) => {
    updateCustom(THEME_CUSTOM_DEFAULTS[targetMode], targetMode);
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        toggleMode,
        palette,
        setPalette,
        finish,
        setFinish,
        customThemes,
        activeCustom: customThemes[mode],
        updateCustom,
        loadPresetIntoCustom,
        resetCustom,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error(THEME_ERRORS.OUTSIDE_PROVIDER);
  }
  return context;
}
