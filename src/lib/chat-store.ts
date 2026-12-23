"use client";

import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

export function setChatOpen(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((notify) => notify());
}

export function useChatOpen() {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
