import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { PageHeader } from "@/components/page-header";
import { ServicesSection } from "@/components/services-section";
import { ProcessSection } from "@/components/process-section";
import { ContactSection } from "@/components/contact-section";
import { ROUTES, SERVICES_PAGE_STRINGS, SERVICES_STRINGS } from "@/constants/index";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, buildMetadata, servicesCollectionJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: SERVICES_PAGE_STRINGS.META_TITLE,
  description: SERVICES_PAGE_STRINGS.META_DESCRIPTION,
  path: ROUTES.SERVICES,
});

export default function ServicesPage() {
  return (
    <SiteShell>
      <JsonLd data={servicesCollectionJsonLd()} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: SERVICES_PAGE_STRINGS.BREADCRUMB_HOME, path: ROUTES.HOME },
          { name: SERVICES_PAGE_STRINGS.EYEBROW, path: ROUTES.SERVICES },
        ])}
      />
      <PageHeader
        crumbs={[{ label: SERVICES_PAGE_STRINGS.BREADCRUMB_HOME, href: ROUTES.HOME }, { label: SERVICES_PAGE_STRINGS.EYEBROW }]}
        eyebrow={SERVICES_STRINGS.EYEBROW}
        lines={[SERVICES_PAGE_STRINGS.TITLE_LINE_1, SERVICES_PAGE_STRINGS.TITLE_LINE_2]}
        intro={SERVICES_STRINGS.INTRO}
      />
      <ServicesSection headless />
      <ProcessSection />
      <ContactSection />
    </SiteShell>
  );
}
