"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ADMIN_ROUTES } from "@/constants/index";
import dynamic from "next/dynamic";
import { useBookingOpen } from "@/lib/booking-store";
import { useChatOpen } from "@/lib/chat-store";
import { setTrackOverlayMounted, useTrackOverlayOpen } from "@/lib/track-store";
import { measureDeferredSections } from "@/lib/section-scroll";
import { ClickSounds } from "./click-sounds";

const ChatWidget = dynamic(() => import("./chat-widget").then((mod) => mod.ChatWidget), { ssr: false });
const CookieConsent = dynamic(() => import("./cookie-consent").then((mod) => mod.CookieConsent), { ssr: false });
const StickyCta = dynamic(() => import("./sticky-cta").then((mod) => mod.StickyCta), { ssr: false });
const BookingModal = dynamic(() => import("./booking-modal").then((mod) => mod.BookingModal), { ssr: false });
const TrackModal = dynamic(() => import("./track-modal").then((mod) => mod.TrackModal), { ssr: false });

const IDLE_TIMEOUT_MS = 2500;
const RESIZE_SETTLE_MS = 400;

export function DeferredWidgets() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const bookingOpen = useBookingOpen();
  const chatOpen = useChatOpen();
  const trackOpen = useTrackOverlayOpen();
  const hiddenRoute = pathname.startsWith(ADMIN_ROUTES.ROOT) || pathname.startsWith(ADMIN_ROUTES.TRACK_ROOT);

  useEffect(() => {
    setTrackOverlayMounted(!hiddenRoute);
    return () => setTrackOverlayMounted(false);
  }, [hiddenRoute]);

  useEffect(() => {
    const start = () => {
      setReady(true);
      measureDeferredSections();
    };
    const wake = () => {
      start();
    };
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureDeferredSections, RESIZE_SETTLE_MS);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointerdown", wake, { once: true, passive: true });
    window.addEventListener("keydown", wake, { once: true, passive: true });
    const cleanupListeners = () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      clearTimeout(resizeTimer);
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: IDLE_TIMEOUT_MS });
      return () => {
        window.cancelIdleCallback(id);
        cleanupListeners();
      };
    }
    const timer = setTimeout(start, IDLE_TIMEOUT_MS);
    return () => {
      clearTimeout(timer);
      cleanupListeners();
    };
  }, []);

  const active = ready || bookingOpen || chatOpen || trackOpen;
  if (!active || hiddenRoute) return null;
  return (
    <>
      <ClickSounds />
      <StickyCta />
      <ChatWidget />
      <CookieConsent />
      <BookingModal />
      <TrackModal />
    </>
  );
}
