"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/constants/index";
import { consumeQueuedSection, queueSection, scrollToSection } from "@/lib/section-scroll";

const QUEUED_SCROLL_DELAY_MS = 350;

interface SectionLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  section: string;
}

/** Link to a home-page section without a `#` in the URL. Works from any route. */
export function SectionLink({ section, onClick, children, ...rest }: SectionLinkProps) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <a
      {...rest}
      href={ROUTES.HOME}
      onClick={(e) => {
        onClick?.(e);
        // Let modified clicks (new tab/window) behave like a normal link to the home page.
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (pathname === ROUTES.HOME) {
          scrollToSection(section);
        } else {
          queueSection(section);
          router.push(ROUTES.HOME);
        }
      }}
    >
      {children}
    </a>
  );
}

/** Mounted on the home page: scrolls to a section queued by a SectionLink on another route. */
export function QueuedSectionScroller() {
  useEffect(() => {
    // Child effects run before SmoothScroll registers Lenis, and the router resets scroll after the
    // navigation commits — wait for both to settle, otherwise the jump is overridden. The target is
    // consumed inside the timer so a cancelled run (StrictMode, re-shown cached page) doesn't lose it.
    const timer = window.setTimeout(() => {
      const id = consumeQueuedSection();
      if (id) scrollToSection(id);
    }, QUEUED_SCROLL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
