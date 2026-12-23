import { UI_MESSAGES } from "@/constants/index";
import { Navbar } from "./navbar";
import { PageRuler } from "./page-ruler";
import { SmoothScroll } from "./smooth-scroll";

/** Common page frame: smooth scrolling, theme background, the floating navbar and the scroll ruler. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <div
        className="relative min-h-screen overflow-x-clip transition-colors duration-300 selection:bg-brand selection:text-[var(--brand-contrast)]"
        style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
      >
        <a
          href={`#${UI_MESSAGES.MAIN_CONTENT_ID}`}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:rounded-full focus:px-4 focus:py-2 focus:text-xs focus:font-black focus:uppercase focus:tracking-wider focus:shadow-lg"
          style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
        >
          {UI_MESSAGES.SKIP_TO_CONTENT}
        </a>
        <Navbar />
        <PageRuler />
        <main id={UI_MESSAGES.MAIN_CONTENT_ID} tabIndex={-1}>{children}</main>
      </div>
    </SmoothScroll>
  );
}
