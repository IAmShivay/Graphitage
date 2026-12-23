"use client";

import { useSyncExternalStore } from "react";
import { FUNNEL_STRINGS, VISITOR_REGIONS, type VisitorRegion } from "@/constants/index";

const nationalTimeZones: readonly string[] = FUNNEL_STRINGS.NATIONAL_TIME_ZONES;

function detectRegion(): VisitorRegion {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return nationalTimeZones.includes(timeZone) ? VISITOR_REGIONS.NATIONAL : VISITOR_REGIONS.INTERNATIONAL;
  } catch {
    return VISITOR_REGIONS.INTERNATIONAL;
  }
}

const subscribe = () => () => {};

export function useVisitorRegion(): VisitorRegion {
  return useSyncExternalStore(subscribe, detectRegion, () => VISITOR_REGIONS.INTERNATIONAL);
}
