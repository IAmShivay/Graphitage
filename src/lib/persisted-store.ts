"use client";

import { useSyncExternalStore } from "react";

export function createPersistedStore<T extends string>(key: string, fallback: T, serverValue: T, isValid: (value: string) => value is T) {
  const listeners = new Set<() => void>();
  let memory: T | null = null;

  const read = (): T => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null && isValid(stored)) return stored;
    } catch {
      return memory ?? fallback;
    }
    return memory ?? fallback;
  };

  const write = (value: T) => {
    memory = value;
    try {
      localStorage.setItem(key, value);
    } catch {
      memory = value;
    }
    listeners.forEach((notify) => notify());
  };

  const subscribe = (onChange: () => void) => {
    listeners.add(onChange);
    window.addEventListener("storage", onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onChange);
    };
  };

  const useValue = () => useSyncExternalStore(subscribe, read, () => serverValue);

  return { useValue, read, write };
}
