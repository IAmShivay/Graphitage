import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { PageHeader } from "@/components/page-header";
import { ServiceDeliverables, ServiceNavigator } from "@/components/service-detail";
import { ProcessSection } from "@/components/process-section";
import { ContactSection } from "@/components/contact-section";
import { ROUTES, SERVICES_PAGE_STRINGS, SERVICES_STRINGS } from "@/constants/index";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, buildMetadata, serviceJsonLd } from "@/lib/seo";

type ServiceParams = PageProps<"/services/[slug]">["params"];

function findPillar(slug: string) {
  return SERVICES_STRINGS.PILLARS.find((p) => p.slug === slug);
}

// Every service page is prerendered at build time; unknown slugs 404 via notFound().
export async function generateStaticParams() {
  return SERVICES_STRINGS.PILLARS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pillar = findPillar(slug);
  if (!pillar) return {};
  return buildMetadata({ title: pillar.seoTitle, description: pillar.seoDescription, path: ROUTES.service(pillar.slug) });
}

// The shell (navbar, smooth scroll) is URL-independent; only the content reads `params`, inside
// Suspense, so the App Shell stays shared and navigations stay instant.
export default function ServicePage({ params }: PageProps<"/services/[slug]">) {
  return (
    <SiteShell>
      <Suspense fallback={<div className="min-h-screen" />}>
        <ServiceContent params={params} />
      </Suspense>
    </SiteShell>
  );
}

async function ServiceContent({ params }: { params: ServiceParams }) {
  const { slug } = await params;
  const pillar = findPillar(slug);
  if (!pillar) notFound();

  // Split the title over two lines at the "&" (or before the last word) for the display headline.
  const words = pillar.title.split(" ");
  const cut = pillar.title.includes("&") ? words.indexOf("&") : words.length - 1;
  const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];

  return (
    <>
      <JsonLd data={serviceJsonLd(pillar)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: SERVICES_PAGE_STRINGS.BREADCRUMB_HOME, path: ROUTES.HOME },
          { name: SERVICES_PAGE_STRINGS.EYEBROW, path: ROUTES.SERVICES },
          { name: pillar.title, path: ROUTES.service(pillar.slug) },
        ])}
      />
      <PageHeader
        crumbs={[
          { label: SERVICES_PAGE_STRINGS.BREADCRUMB_HOME, href: ROUTES.HOME },
          { label: SERVICES_PAGE_STRINGS.EYEBROW, href: ROUTES.SERVICES },
          { label: pillar.title },
        ]}
        eyebrow={SERVICES_PAGE_STRINGS.DETAIL_LABEL}
        lines={lines}
        intro={pillar.intro}
      />
      <ServiceDeliverables pillar={pillar} />
      <ProcessSection />
      <ServiceNavigator current={pillar} />
      <ContactSection />
    </>
  );
}
