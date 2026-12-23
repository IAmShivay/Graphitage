import type { Metadata } from "next";
import { env } from "@/config/env";
import { CONTACT_STRINGS, ROUTES, SEO_STRINGS, SERVICES_STRINGS, type ServicePillar } from "@/constants/index";

export const indexable = env.isProd && Boolean(env.siteUrl);

export function absoluteUrl(path: string) {
  return env.siteUrl ? `${env.siteUrl}${path === ROUTES.HOME ? "" : path}` : path;
}

interface PageSeo {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}

export function buildMetadata({ title, description, path, absoluteTitle = false }: PageSeo): Metadata {
  const fullTitle = absoluteTitle ? title : SEO_STRINGS.TITLE_TEMPLATE.replace("%s", title);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: env.siteUrl ? { canonical: absoluteUrl(path) } : undefined,
    openGraph: {
      type: SEO_STRINGS.OG_TYPE,
      siteName: SEO_STRINGS.SITE_NAME,
      locale: SEO_STRINGS.LOCALE,
      title: fullTitle,
      description,
      url: env.siteUrl ? absoluteUrl(path) : undefined,
    },
    twitter: {
      card: SEO_STRINGS.TWITTER_CARD,
      title: fullTitle,
      description,
    },
  };
}

const ORGANIZATION_ID = "#organization";
const WEBSITE_ID = "#website";

const withSite = (fragment: string) => (env.siteUrl ? `${env.siteUrl}/${fragment}` : fragment);

export function organizationJsonLd() {
  return {
    "@context": SEO_STRINGS.SCHEMA_CONTEXT,
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": withSite(ORGANIZATION_ID),
        name: SEO_STRINGS.SITE_NAME,
        description: SEO_STRINGS.DESCRIPTION,
        url: env.siteUrl ?? undefined,
        logo: env.siteUrl ? `${env.siteUrl}${SEO_STRINGS.LOGO_PATH}` : undefined,
        image: env.siteUrl ? `${env.siteUrl}${SEO_STRINGS.LOGO_PATH}` : undefined,
        email: CONTACT_STRINGS.EMAIL,
        foundingDate: SEO_STRINGS.FOUNDING_YEAR,
        areaServed: SEO_STRINGS.AREA_SERVED,
        knowsAbout: SERVICES_STRINGS.PILLARS.map((pillar) => pillar.title),
        address: {
          "@type": "PostalAddress",
          streetAddress: SEO_STRINGS.ADDRESS.STREET,
          addressLocality: SEO_STRINGS.ADDRESS.LOCALITY,
          addressRegion: SEO_STRINGS.ADDRESS.REGION,
          postalCode: SEO_STRINGS.ADDRESS.POSTAL_CODE,
          addressCountry: SEO_STRINGS.ADDRESS.COUNTRY,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: SERVICES_STRINGS.TITLE_LINE_1,
          itemListElement: SERVICES_STRINGS.PILLARS.map((pillar) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: pillar.title, url: absoluteUrl(ROUTES.service(pillar.slug)) },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": withSite(WEBSITE_ID),
        name: SEO_STRINGS.SITE_NAME,
        url: env.siteUrl ?? undefined,
        inLanguage: SEO_STRINGS.LANGUAGE,
        publisher: { "@id": withSite(ORGANIZATION_ID) },
      },
    ],
  };
}

export function breadcrumbJsonLd(crumbs: { name: string; path: string }[]) {
  return {
    "@context": SEO_STRINGS.SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({ "@type": "ListItem", position: i + 1, name: crumb.name, item: absoluteUrl(crumb.path) })),
  };
}

export function serviceJsonLd(pillar: ServicePillar) {
  return {
    "@context": SEO_STRINGS.SCHEMA_CONTEXT,
    "@type": "Service",
    name: pillar.title,
    serviceType: pillar.seoTitle,
    description: pillar.seoDescription,
    url: absoluteUrl(ROUTES.service(pillar.slug)),
    provider: { "@id": withSite(ORGANIZATION_ID) },
    areaServed: SEO_STRINGS.AREA_SERVED,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: pillar.title,
      itemListElement: pillar.items.map((item) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: item.title, description: item.text } })),
    },
  };
}

export function servicesCollectionJsonLd() {
  return {
    "@context": SEO_STRINGS.SCHEMA_CONTEXT,
    "@type": "CollectionPage",
    name: SEO_STRINGS.TITLE_TEMPLATE.replace("%s", SERVICES_STRINGS.TITLE_LINE_1),
    url: absoluteUrl(ROUTES.SERVICES),
    isPartOf: { "@id": withSite(WEBSITE_ID) },
    hasPart: SERVICES_STRINGS.PILLARS.map((pillar) => ({ "@type": "Service", name: pillar.title, url: absoluteUrl(ROUTES.service(pillar.slug)) })),
  };
}
