"use client";

import { useEffect } from "react";
import { playClick } from "@/lib/interface-sound";

const CLICKABLE = 'button, a[href], [role="button"], [role="switch"], [role="tab"], summary';

export function ClickSounds() {
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = event.target as Element | null;
      const control = target?.closest(CLICKABLE);
      if (!control || control.hasAttribute("disabled") || control.getAttribute("aria-disabled") === "true") return;
      playClick();
    };
    document.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    return () => document.removeEventListener("pointerdown", onPointerDown, { capture: true });
  }, []);

  return null;
}
