"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/constants/index";
import { consumeQueuedSection, queueSection, scrollToSection } from "@/lib/section-scroll";

const QUEUED_SCROLL_DELAY_MS = 350;

interface SectionLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  section: string;
}

export function SectionLink({ section, onClick, children, ...rest }: SectionLinkProps) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <a
      {...rest}
      href={ROUTES.HOME}
      onClick={(e) => {
        onClick?.(e);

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

export function QueuedSectionScroller() {
  useEffect(() => {

    const timer = window.setTimeout(() => {
      const id = consumeQueuedSection();
      if (id) scrollToSection(id);
    }, QUEUED_SCROLL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
