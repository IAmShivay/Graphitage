

const PENDING_KEY = "graphitage_pending_section";
const FALLBACK_HEADER_OFFSET = 24;
const HEADER_CLEARANCE = 14;
const SCROLL_SETTLE_MS = 1200;


export function setScrollLocked(locked: boolean) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function scrollToSection(id: string, immediate = false): boolean {
  const target = document.getElementById(id);
  if (!target) return false;

  
  
  
  const root = document.documentElement;
  root.classList.add("render-all");
  const header = document.querySelector<HTMLElement>("header");
  const offset = header ? header.getBoundingClientRect().height + HEADER_CLEARANCE : FALLBACK_HEADER_OFFSET;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
  window.setTimeout(() => root.classList.remove("render-all"), SCROLL_SETTLE_MS);
  return true;
}
const BACKGROUND_PAUSED_CLASS = "background-paused";

export function setBackgroundPaused() {
  const root = document.documentElement;
  const playing = [...document.querySelectorAll<HTMLVideoElement>("main video")].filter((video) => !video.paused);
  playing.forEach((video) => video.pause());
  root.classList.add(BACKGROUND_PAUSED_CLASS);
  return () => {
    root.classList.remove(BACKGROUND_PAUSED_CLASS);
    playing.forEach((video) => void video.play().catch(() => undefined));
  };
}

export function measureDeferredSections() {
  const root = document.documentElement;
  root.classList.add("render-all");
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("render-all")));
}

export function queueSection(id: string) {
  try {
    sessionStorage.setItem(PENDING_KEY, id);
  } catch {
    
  }
}

export function consumeQueuedSection(): string | null {
  try {
    const id = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    return id;
  } catch {
    return null;
  }
}
