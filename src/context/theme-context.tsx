"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from "react";
import { PALETTE, THEME_PALETTES, type ThemePaletteId } from "@/constants/index";

export type ThemeMode = "dark" | "light";
export type PaletteSelection = ThemePaletteId | "custom";

export interface CustomTheme {
  background: string;
  foreground: string;
  accent: string;
  accent2: string;
  ink: string;
  signal: string;
  angle: number;
}

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  palette: PaletteSelection;
  setPalette: (palette: PaletteSelection) => void;
  custom: CustomTheme;
  updateCustom: (patch: Partial<CustomTheme>) => void;
  resetCustom: () => void;
}

const MODE_STORAGE_KEY = "graphitage_theme_mode";
const PALETTE_STORAGE_KEY = "graphitage_palette";
const CUSTOM_STORAGE_KEY = "graphitage_custom_theme";
const PRESET_IDS = THEME_PALETTES.map((item) => item.id) as readonly string[];
const LEGACY_ACCENT_KEY = "graphitage_accent_color";

export const DEFAULT_CUSTOM: CustomTheme = {
  background: "#081416",
  foreground: "#EAF5F3",
  accent: "#4FD1D9",
  accent2: "#9DBBFF",
  ink: "#7BE3E9",
  signal: "#FF8A4C",
  angle: 115,
};

const CUSTOM_VARS = [
  "--background",
  "--foreground",
  "--text-muted",
  "--card-bg",
  "--card-border",
  "--nav-bg",
  "--nav-pill-bg",
  "--nav-pill-border",
  "--brand-accent",
  "--brand-accent-2",
  "--brand-contrast",
  "--brand-accent-glow",
  "--brand-accent-rgb",
  "--accent-ink",
  "--signal",
  "--logo-filter",
  "--wireframe-stroke",
  "--brand-gradient",
];

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0").slice(0, 6);
  return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function mix(a: string, b: string, weight: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const out = ca.map((v, i) => Math.round(v * weight + cb[i] * (1 - weight)));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

function applyMode(mode: ThemeMode) {
  const root = document.documentElement;
  const isLight = mode === "light";
  root.classList.toggle("light", isLight);
  root.classList.toggle("dark", !isLight);
  root.setAttribute("data-theme", mode);
}

function applyPalette(palette: PaletteSelection, custom: CustomTheme, mode: ThemeMode) {
  const root = document.documentElement;
  if (palette !== "custom") {
    CUSTOM_VARS.forEach((name) => root.style.removeProperty(name));
    root.setAttribute(PALETTE.ATTRIBUTE, palette);
    return;
  }
  root.setAttribute(PALETTE.ATTRIBUTE, "custom");
  const accentRgb = hexToRgb(custom.accent).join(", ");
  const fgRgb = hexToRgb(custom.foreground).join(", ");
  const bgRgb = hexToRgb(custom.background).join(", ");
  const contrast = luminance(custom.accent) > 0.36 ? "#0B0B0B" : "#FFFFFF";
  const dark = mode === "dark";
  const vars: Record<string, string> = {
    "--background": custom.background,
    "--foreground": custom.foreground,
    "--text-muted": mix(custom.foreground, custom.background, 0.62),
    "--card-bg": `rgba(${fgRgb}, ${dark ? 0.05 : 0.045})`,
    "--card-border": `rgba(${fgRgb}, 0.14)`,
    "--nav-bg": `rgba(${bgRgb}, ${dark ? 0.86 : 0.9})`,
    "--nav-pill-bg": `rgba(${fgRgb}, ${dark ? 0.08 : 0.06})`,
    "--nav-pill-border": `rgba(${fgRgb}, ${dark ? 0.18 : 0.16})`,
    "--brand-accent": custom.accent,
    "--brand-accent-2": custom.accent2,
    "--brand-contrast": contrast,
    "--brand-accent-glow": `rgba(${accentRgb}, 0.32)`,
    "--brand-accent-rgb": accentRgb,
    "--accent-ink": custom.ink,
    "--signal": custom.signal,
    "--logo-filter": dark ? "brightness(0) invert(0.93)" : "brightness(0) opacity(0.85)",
    "--wireframe-stroke": `rgba(${fgRgb}, ${dark ? 0.05 : 0.06})`,
    "--brand-gradient": `linear-gradient(${custom.angle}deg, ${custom.accent}, ${custom.accent2})`,
  };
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
  return readStored(MODE_STORAGE_KEY) === "light" ? "light" : "dark";
}

function storedPalette(): PaletteSelection {
  const value = readStored(PALETTE_STORAGE_KEY);
  if (value === "custom") return "custom";
  return value && PRESET_IDS.includes(value) ? (value as ThemePaletteId) : (PALETTE.DEFAULT as ThemePaletteId);
}

let cachedCustomRaw: string | null = null;
let cachedCustom: CustomTheme = DEFAULT_CUSTOM;

function parseCustom(raw: string | null): CustomTheme {
  if (raw === cachedCustomRaw) return cachedCustom;
  cachedCustomRaw = raw;
  if (!raw) {
    cachedCustom = DEFAULT_CUSTOM;
    return cachedCustom;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<CustomTheme>;
    cachedCustom = {
      background: parsed.background ?? DEFAULT_CUSTOM.background,
      foreground: parsed.foreground ?? DEFAULT_CUSTOM.foreground,
      accent: parsed.accent ?? DEFAULT_CUSTOM.accent,
      accent2: parsed.accent2 ?? DEFAULT_CUSTOM.accent2,
      ink: parsed.ink ?? DEFAULT_CUSTOM.ink,
      signal: parsed.signal ?? DEFAULT_CUSTOM.signal,
      angle: typeof parsed.angle === "number" ? parsed.angle : DEFAULT_CUSTOM.angle,
    };
  } catch {
    cachedCustom = DEFAULT_CUSTOM;
  }
  return cachedCustom;
}

function storedCustom(): CustomTheme {
  return parseCustom(readStored(CUSTOM_STORAGE_KEY));
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, storedMode, () => "dark" as const);
  const palette = useSyncExternalStore(subscribe, storedPalette, () => PALETTE.DEFAULT as ThemePaletteId);
  const custom = useSyncExternalStore(subscribe, storedCustom, () => DEFAULT_CUSTOM);

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  useEffect(() => {
    applyPalette(palette, custom, mode);
  }, [palette, custom, mode]);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_ACCENT_KEY);
    } catch {
      delete memory[LEGACY_ACCENT_KEY];
    }
  }, []);

  const setMode = (next: ThemeMode) => writeStored(MODE_STORAGE_KEY, next);
  const toggleMode = () => setMode(mode === "dark" ? "light" : "dark");
  const setPalette = (next: PaletteSelection) => writeStored(PALETTE_STORAGE_KEY, next);
  const updateCustom = (patch: Partial<CustomTheme>) => {
    writeStored(CUSTOM_STORAGE_KEY, JSON.stringify({ ...custom, ...patch }));
    writeStored(PALETTE_STORAGE_KEY, "custom");
  };
  const resetCustom = () => updateCustom(DEFAULT_CUSTOM);

  return (
    <ThemeContext.Provider value={{ mode, setMode, toggleMode, palette, setPalette, custom, updateCustom, resetCustom }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
