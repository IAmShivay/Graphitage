"use client";

import { useSyncExternalStore } from "react";

let open = false;
let mounted = false;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

export function setTrackOverlayMounted(value: boolean) {
  mounted = value;
}

export function openTrackOverlay() {
  if (!mounted) return false;
  open = true;
  notify();
  return true;
}

export function closeTrackOverlay() {
  open = false;
  notify();
}

export function useTrackOverlayOpen() {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
