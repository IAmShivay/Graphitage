/**
 * Hash-free section navigation. Links scroll to home-page sections without putting `#id` in the
 * URL; from other routes the target is queued, the home page is opened, and it scrolls on arrival.
 */

const PENDING_KEY = "graphitage_pending_section";
const SECTION_OFFSET = -24;
const SCROLL_SETTLE_MS = 1200;

/** Freeze page scrolling (e.g. while the mobile menu is open). */
export function setScrollLocked(locked: boolean) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function scrollToSection(id: string, immediate = false): boolean {
  const target = document.getElementById(id);
  if (!target) return false;

  // Deferred sections (content-visibility: auto) report estimated heights until rendered, which
  // would make the destination drift mid-scroll. Render them all for the trip, so the target
  // position is exact; their real sizes are then remembered when deferral resumes.
  const root = document.documentElement;
  root.classList.add("render-all");
  const top = target.getBoundingClientRect().top + window.scrollY + SECTION_OFFSET;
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
    // Storage blocked (private mode etc.) — the home page simply opens at the top.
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
