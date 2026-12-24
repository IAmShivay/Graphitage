"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const NAV = [
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "Studio", href: "#studio" },
  { label: "Insights", href: "#insights" },
];

export function HomeHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`g26-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="g26-wrap g26-header__bar">
        <a href="#top" className="g26-logo" aria-label="Graphitage — back to top" onClick={() => setOpen(false)}>
          <Image src="/brands/logo.png" alt="Graphitage" width={94} height={26} priority />
          <span aria-hidden className="g26-logo__dot" />
        </a>

        <nav className="g26-nav" aria-label="Primary">
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a href="#contact" className="g26-header__cta">
          Start a project
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>

        <button
          type="button"
          className="g26-burger"
          aria-expanded={open}
          aria-controls="g26-drawer"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden />
          <span aria-hidden />
        </button>
      </div>

      <div id="g26-drawer" className="g26-drawer" hidden={!open ? false : undefined}>
        <nav aria-label="Mobile">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="g26-btn g26-btn--primary" onClick={() => setOpen(false)}>
          Start a project
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </header>
  );
}
