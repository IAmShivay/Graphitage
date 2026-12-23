import { Suspense } from "react";
import type { Metadata } from "next";
import { ROUTES, SEO_STRINGS } from "@/constants/index";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/hero";
import { SiteShell } from "@/components/site-shell";
import { GraphiteIntro } from "@/components/graphite-intro";
import { QueuedSectionScroller } from "@/components/section-link";
import { ClientsSection } from "@/components/clients-section";
import { ServicesSection } from "@/components/services-section";
import { WorkSection } from "@/components/work-section";
import { BentoSection } from "@/components/bento-section";
import { ProcessSection } from "@/components/process-section";
import { AboutSection } from "@/components/about-section";
import { CultureSection } from "@/components/culture-section";
import { ContactSection } from "@/components/contact-section";

export const metadata: Metadata = buildMetadata({
  title: SEO_STRINGS.TITLE_DEFAULT,
  description: SEO_STRINGS.DESCRIPTION,
  path: ROUTES.HOME,
  absoluteTitle: true,
});

export default function Home() {
  return (
    <SiteShell>
      <GraphiteIntro />
      <QueuedSectionScroller />
      <Hero />
      <Suspense>
        <ClientsSection />
      </Suspense>
      <Suspense>
        <ServicesSection />
      </Suspense>
      <Suspense>
        <WorkSection />
      </Suspense>
      <Suspense>
        <BentoSection />
      </Suspense>
      <Suspense>
        <ProcessSection />
      </Suspense>
      <Suspense>
        <AboutSection />
      </Suspense>
      <Suspense>
        <CultureSection />
      </Suspense>
      <Suspense>
        <ContactSection />
      </Suspense>
    </SiteShell>
  );
}
