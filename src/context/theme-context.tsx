"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from "react";

export type ThemeMode = "dark" | "light";

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const MODE_STORAGE_KEY = "graphitage_theme_mode";
const LEGACY_ACCENT_KEY = "graphitage_accent_color";
const LEGACY_INLINE_VARS = [
  "--brand-accent",
  "--brand-accent-rgb",
  "--brand-accent-glow",
  "--brand-contrast",
  "--background",
  "--foreground",
  "--text-muted",
  "--card-bg",
  "--card-border",
  "--nav-bg",
  "--nav-pill-bg",
  "--nav-pill-border",
  "--logo-filter",
  "--wireframe-stroke",
];

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function applyMode(mode: ThemeMode) {
  const root = document.documentElement;
  const isLight = mode === "light";
  root.classList.toggle("light", isLight);
  root.classList.toggle("dark", !isLight);
  root.setAttribute("data-theme", mode);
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

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, storedMode, () => "dark" as const);

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  useEffect(() => {
    LEGACY_INLINE_VARS.forEach((name) => document.documentElement.style.removeProperty(name));
    try {
      localStorage.removeItem(LEGACY_ACCENT_KEY);
    } catch {
      delete memory[LEGACY_ACCENT_KEY];
    }
  }, []);

  const setMode = (next: ThemeMode) => writeStored(MODE_STORAGE_KEY, next);
  const toggleMode = () => setMode(mode === "dark" ? "light" : "dark");

  return <ThemeContext.Provider value={{ mode, setMode, toggleMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
