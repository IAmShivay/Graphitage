"use client";

import Image from "next/image";
import { HERO_STRINGS, SECTION_IDS } from "@/constants/index";
import { scrollToSection } from "@/lib/section-scroll";

const BRAND_PARTNERS = [
  { name: "Samsung", logo: "/brands/samsung.webp" },
  { name: "boAt", logo: "/brands/boat.webp" },
  { name: "Kreo", logo: "/brands/kreo.webp" },
  { name: "Arista Vault", logo: "/brands/arista-vault.webp" },
  { name: "Ant Esports", logo: "/brands/ant-sports.webp" },
  { name: "EvoFox", logo: "/brands/evofox.webp" },
  { name: "PowerA", logo: "/brands/powera.webp" },
  { name: "Epomaker", logo: "/brands/epomaker.webp" },
  { name: "Cosmic Byte", logo: "/brands/cosmic-byte.webp" },
  { name: "Zebronics", logo: "/brands/zebronics.webp" },
];

export function BrandMarquee() {
  return (
    <section
      aria-label={HERO_STRINGS.MARQUEE_TITLE}
      className="relative border-t overflow-hidden"
      style={{ borderColor: "var(--card-border)", backgroundColor: "var(--background)" }}
    >
      <div className="container-wide pt-10 pb-12 sm:pt-12 sm:pb-14">
        <p
          style={{ color: "var(--text-muted)" }}
          className="text-center text-[10px] font-bold uppercase tracking-[0.25em] mb-6 sm:mb-7"
        >
          {HERO_STRINGS.MARQUEE_TITLE}
        </p>
        <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="animate-marquee flex items-center gap-12 sm:gap-16">
            {BRAND_PARTNERS.map((brand) => (
              <button
                key={brand.name}
                type="button"
                aria-label={HERO_STRINGS.BRAND_CARD_LABEL(brand.name)}
                onClick={() => {
                  scrollToSection(SECTION_IDS.WORK);
                  window.dispatchEvent(new CustomEvent("graphitage:spotlight", { detail: brand.name }));
                }}
                className="flex items-center justify-center rounded-lg px-2 py-1 opacity-70 hover:opacity-100 transition-opacity duration-300"
              >
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  width={120}
                  height={36}
                  style={{ filter: "var(--logo-filter)" }}
                  className="h-6 sm:h-8 w-auto object-contain max-w-[120px] transition-[filter] duration-300"
                />
              </button>
            ))}
            {BRAND_PARTNERS.map((brand) => (
              <span key={`${brand.name}-dup`} aria-hidden className="flex items-center justify-center px-2 py-1 opacity-70">
                <Image
                  src={brand.logo}
                  alt=""
                  width={120}
                  height={36}
                  style={{ filter: "var(--logo-filter)" }}
                  className="h-6 sm:h-8 w-auto object-contain max-w-[120px] transition-[filter] duration-300"
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
