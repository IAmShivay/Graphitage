"use client";

import { useSyncExternalStore } from "react";

export interface BookingPrefill {
  name?: string;
  email?: string;
}

let open = false;
let prefill: BookingPrefill = {};
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

export function rememberVisitor(details: BookingPrefill) {
  prefill = { ...prefill, ...details };
}

export function openBooking(details?: BookingPrefill) {
  if (details) rememberVisitor(details);
  open = true;
  notify();
}

export function closeBooking() {
  open = false;
  notify();
}

export function getBookingPrefill(): BookingPrefill {
  return prefill;
}

export function useBookingOpen() {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
