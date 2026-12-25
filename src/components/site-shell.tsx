import { UI_MESSAGES } from "@/constants/index";
import { Navbar } from "./navbar";
import { SmoothScroll } from "./smooth-scroll";


export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <div
        className="relative min-h-screen overflow-x-clip transition-colors duration-300 selection:bg-brand selection:text-[var(--brand-contrast)]"
        style={{ color: "var(--foreground)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
          style={{ background: "var(--ambient-mesh)" }}
        />
        <a
          href={`#${UI_MESSAGES.MAIN_CONTENT_ID}`}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:rounded-full focus:px-4 focus:py-2 focus:text-xs focus:font-black focus:uppercase focus:tracking-wider focus:shadow-lg"
          style={{ background: "var(--brand-fill)", color: "var(--brand-contrast)" }}
        >
          {UI_MESSAGES.SKIP_TO_CONTENT}
        </a>
        <Navbar />
        <main id={UI_MESSAGES.MAIN_CONTENT_ID} tabIndex={-1} className="relative z-10">{children}</main>
      </div>
    </SmoothScroll>
  );
}
