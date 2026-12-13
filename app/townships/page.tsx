"use client";

import { useState } from "react";
import Link from "next/link";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { PillarIcon } from "@/components/portal-icons";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
const REGIONS = ["All", "Metro Manila", "Luzon", "Visayas", "Mindanao"] as const;

const BENTO_PREFERRED_SLUGS = [
  "mckinley-west",
  "uptown-bonifacio",
  "eastwood-city",
  "iloilo-business-park",
  "maple-grove",
] as const;

const LIFESTYLE_PILLARS: {
  icon: "live" | "work" | "play" | "learn";
  title: string;
  desc: string;
}[] = [
  {
    icon: "live",
    title: "Live · 700+ Residentials",
    desc: "High-rise condominiums, smart suites, and botanical village communities built inside self-sustaining estates.",
  },
  {
    icon: "work",
    title: "Work · 80+ Office Towers",
    desc: "Over 1.5M sqm of PEZA and LEED-certified workspaces serving 400+ global enterprises close to home.",
  },
  {
    icon: "play",
    title: "Play · 24 Lifestyle Malls",
    desc: "Open-air promenades, museums, 20 hotel properties with 8,500 rooms, and premier dining destinations.",
  },
  {
    icon: "learn",
    title: "Learn · MEGreen & Schools",
    desc: "Direct proximity to leading international schools, civic institutions, and sustainable iTownship infrastructure.",
  },
];

const MAP_PINS = [
  { name: "Eastwood City", slug: "eastwood-city", left: "34%", top: "24%" },
  { name: "Capital Town (Luzon)", slug: "capital-town", left: "21%", top: "38%" },
  { name: "Uptown Bonifacio", slug: "uptown-bonifacio", left: "58%", top: "30%" },
  { name: "Maple Grove (Cavite)", slug: "maple-grove", left: "40%", top: "55%" },
  { name: "Iloilo Business Park", slug: "iloilo-business-park", left: "52%", top: "71%" },
  { name: "Davao Park District", slug: "davao-park-district", left: "78%", top: "82%" },
];

export default function TownshipsPage() {
  const { townships } = usePortal();
  const [activeRegion, setActiveRegion] = useState<string>("All");
  const [selectedPin, setSelectedPin] = useState<string>("Uptown Bonifacio");

  const bentoTownships = (() => {
    const preferred = BENTO_PREFERRED_SLUGS.map((slug) =>
      townships.find((t) => t.slug === slug)
    ).filter((t): t is NonNullable<typeof t> => Boolean(t));
    const extras = townships.filter(
      (t) => !preferred.some((p) => p.slug === t.slug)
    );
    return [...preferred, ...extras].slice(0, 5).map((t) => ({
      slug: t.slug,
      eyebrow: t.subtitle || t.location,
      name: t.name,
      description: t.description,
      image: t.bentoImage,
      region: t.region,
    }));
  })();

  const filteredTownships =
    activeRegion === "All"
      ? bentoTownships
      : townships.filter((t) => t.region === activeRegion).map((t) => ({
          slug: t.slug,
          eyebrow: t.subtitle,
          name: t.name,
          description: t.description,
          image: t.bentoImage,
          region: t.region,
        }));

  const activeAtlasTownship =
    townships.find((t) =>
      t.name.toLowerCase().includes(selectedPin.split(" (")[0].toLowerCase())
    ) ??
    townships.find((t) => activeRegion === "All" || t.region === activeRegion) ??
    townships[0];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="townships" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <div className="text-[12px] text-[#5b6472] mb-6 flex items-center gap-2">
          <Link href="/dashboard" className="hover:text-[#151b26]">
            Discover
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26]">Townships</span>
        </div>

        {/* Hero */}
        <Reveal className="mb-20">
          <BezelCard variant="dark" innerClassName="relative min-h-[380px] p-8 sm:p-16 flex items-center">
            <img
              src="/assets/mw-mckinley-west.webp"
              alt="Megaworld Townships across the Philippines"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0e131b]/90 via-[#151b26]/65 to-transparent" />
            <div className="relative z-10 max-w-[580px]">
              <EyebrowPill tone="dark" className="mb-5">
                Live · Work · Play · Learn
              </EyebrowPill>
              <h1 className="font-display text-[42px] sm:text-[56px] leading-[1.03] text-white mb-4">
                More than a home.
                <br />
                A place to <span className="italic text-[#d4bc8b]">belong.</span>
              </h1>
              <p className="text-[14px] leading-[1.6] text-white/75 max-w-[460px] mb-8">
                Explore Megaworld townships designed around connected communities, residences, offices, retail destinations, entertainment and everyday experiences.
              </p>
              <MagneticLink href="#townships-grid" variant="gold">
                Explore Townships
              </MagneticLink>
            </div>
          </BezelCard>
        </Reveal>

        {/* Discover Grid */}
        <section id="townships-grid" className="mb-24">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-[36px] sm:text-[44px] leading-[1.08] text-[#151b26] mb-2">
                  Discover our{" "}
                  <span className="italic text-[#785921]">townships.</span>
                </h2>
                <p className="text-[14px] text-[#5b6472]">
                  Each destination has its own character, lifestyle and collection of residential communities.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRegion("All")}
                className="text-[12px] font-medium tracking-[0.14em] uppercase text-[#785921] hover:underline cursor-pointer self-start md:self-auto"
              >
                View All Townships →
              </button>
            </div>
          </Reveal>

          {/* Region Pills */}
          <div className="flex flex-wrap gap-2.5 mb-8">
            {REGIONS.map((region) => {
              const isActive = activeRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setActiveRegion(region)}
                  className={`h-[40px] px-5 rounded-full text-[12px] cursor-pointer ${SPRING_EASE} ${
                    isActive
                      ? "bg-[#151b26] text-white font-medium"
                      : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#151b26]"
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          {activeRegion === "All" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {bentoTownships.map((t, idx) => {
                const spanClass =
                  idx === 0
                    ? "lg:col-span-5 lg:row-span-2"
                    : idx === 1 || idx === 3
                    ? "lg:col-span-4"
                    : "lg:col-span-3";
                const heightClass =
                  idx === 0 ? "min-h-[340px] lg:min-h-[524px]" : "min-h-[250px]";
                return (
                <Reveal
                  key={t.slug}
                  delay={idx * 70}
                  className={`col-span-1 ${spanClass}`}
                >
                  <BezelCard
                    variant="dark"
                    className="h-full"
                    innerClassName={`relative h-full ${heightClass} group`}
                  >
                    <Link
                      href={`/townships/${t.slug}`}
                      className={`block relative h-full ${heightClass}`}
                    >
                      <img
                        src={t.image}
                        alt={t.name}
                        className={`absolute inset-0 w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                      />
                      <div className="relative z-10 h-full p-6 flex flex-col justify-end bg-gradient-to-t from-[#0e131b]/85 via-[#0e131b]/20 to-transparent">
                        <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#d4bc8b] mb-1">
                          {t.eyebrow}
                        </p>
                        <div className="flex items-end justify-between gap-3">
                          <div>
                            <h3
                              className={`font-display text-white leading-[1.1] mb-1 ${
                                idx === 0 ? "text-[32px]" : "text-[24px]"
                              }`}
                            >
                              {t.name}
                            </h3>
                            <p className="text-[12px] leading-[1.45] text-white/75 max-w-[290px]">
                              {t.description}
                            </p>
                          </div>
                          <span
                            className={`w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:bg-[#b5945b]`}
                          >
                            <ArrowGlyph />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </BezelCard>
                </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTownships.map((t, idx) => (
                <Reveal key={t.slug} delay={idx * 70}>
                  <BezelCard variant="dark" innerClassName="relative h-[265px] group">
                    <Link href={`/townships/${t.slug}`} className="block relative h-full">
                      <img
                        src={t.image}
                        alt={t.name}
                        className={`absolute inset-0 w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                      />
                      <div className="relative z-10 h-full p-6 flex flex-col justify-end bg-gradient-to-t from-[#0e131b]/85 via-[#0e131b]/20 to-transparent">
                        <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#d4bc8b] mb-1">
                          {t.eyebrow}
                        </p>
                        <div className="flex items-end justify-between gap-3">
                          <div>
                            <h3 className="font-display text-[25px] text-white leading-[1.12] mb-1">
                              {t.name}
                            </h3>
                            <p className="text-[12px] text-white/75">{t.description}</p>
                          </div>
                          <span
                            className={`w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:bg-[#b5945b]`}
                          >
                            <ArrowGlyph />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </BezelCard>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* Interactive Township Archipelago Atlas & Explore by Location */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 mb-24 items-stretch">
          <Reveal className="lg:col-span-6">
            <BezelCard variant="light" className="h-full" innerClassName="p-6 sm:p-8 h-full flex flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <EyebrowPill>Archipelago Portfolio Atlas</EyebrowPill>
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#785921]">
                    {activeAtlasTownship?.region ?? "Philippines"}
                  </span>
                </div>
                {activeAtlasTownship && (
                  <div className="relative h-[220px] rounded-2xl overflow-hidden mb-5">
                    <img
                      src={activeAtlasTownship.heroImage}
                      alt={activeAtlasTownship.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e131b]/85 via-[#0e131b]/25 to-transparent flex flex-col justify-end p-5">
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#d4bc8b]">
                        {activeAtlasTownship.location}
                      </p>
                      <h3 className="font-display text-[26px] leading-[1.1] text-white">
                        {activeAtlasTownship.name}
                      </h3>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {MAP_PINS.map((pin) => {
                    const isSelected = selectedPin === pin.name;
                    return (
                      <button
                        key={pin.name}
                        type="button"
                        onClick={() => setSelectedPin(pin.name)}
                        className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                          isSelected
                            ? "bg-[#151b26] text-white"
                            : "bg-[#f8f4ec] text-[#5b6472] ring-1 ring-[#151b26]/10 hover:text-[#151b26]"
                        }`}
                      >
                        {pin.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeAtlasTownship && (
                <div className="pt-4 border-t border-[#151b26]/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#5b6472]">
                      {activeAtlasTownship.residencesCount} · {activeAtlasTownship.communityType}
                    </p>
                    <p className="text-[13px] text-[#151b26] line-clamp-1">
                      {activeAtlasTownship.address}
                    </p>
                  </div>
                  <MagneticLink href={`/townships/${activeAtlasTownship.slug}`} variant="primary">
                    Explore Township
                  </MagneticLink>
                </div>
              )}
            </BezelCard>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-6">
            <BezelCard variant="dark" className="h-full" innerClassName="p-8 sm:p-10 h-full flex flex-col justify-between">
              <div>
                <h2 className="font-display text-[32px] leading-[1.12] text-white mb-3">
                  Find a township that{" "}
                  <span className="italic text-[#d4bc8b]">fits your life.</span>
                </h2>
                <p className="text-[13px] leading-[1.55] text-white/70 mb-6">
                  From central business districts to emerging growth areas, explore communities built around the way you live, work and spend your time.
                </p>
              </div>

              <div className="border-t border-white/10 divide-y divide-white/10">
                {[
                  { num: "01", title: "Metro Manila", sub: "5 integrated CBDs & enclaves", filter: "Metro Manila" },
                  { num: "02", title: "Luzon", sub: "Cavite & Pampanga estates", filter: "Luzon" },
                  { num: "03", title: "Visayas", sub: "Iloilo, Cebu & Bacolod", filter: "Visayas" },
                  { num: "04", title: "Mindanao", sub: "Davao & Cagayan de Oro", filter: "Mindanao" },
                ].map((row) => (
                  <button
                    key={row.num}
                    type="button"
                    onClick={() => {
                      setActiveRegion(row.filter);
                      const firstInRegion = townships.find((t) => t.region === row.filter);
                      if (firstInRegion) setSelectedPin(firstInRegion.name);
                    }}
                    className={`w-full py-3.5 flex items-center gap-4 text-left hover:bg-white/5 px-2 rounded-xl cursor-pointer ${SPRING_EASE}`}
                  >
                    <span className="rounded-full ring-1 ring-[#d4bc8b]/50 w-8 h-8 flex items-center justify-center text-[11px] text-[#d4bc8b] shrink-0">
                      {row.num}
                    </span>
                    <div>
                      <p className="text-[14px] font-medium text-white">{row.title}</p>
                      <p className="text-[12px] text-white/60">{row.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </BezelCard>
          </Reveal>
        </section>

        {/* Township Lifestyle */}
        <section>
          <Reveal>
            <div className="mb-10">
              <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26] mb-2">
                Everything within{" "}
                <span className="italic text-[#785921]">reach.</span>
              </h2>
              <p className="text-[14px] text-[#5b6472]">
                Designed to bring the essentials of modern urban living closer together.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LIFESTYLE_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} delay={idx * 70}>
                <BezelCard variant="light" className="h-full" innerClassName="p-7 h-full">
                  <div className="w-10 h-10 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/20 flex items-center justify-center text-[#785921] mb-6">
                    <PillarIcon name={pillar.icon} size={20} />
                  </div>
                  <h3 className="font-display text-[22px] text-[#151b26] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-[13px] leading-[1.55] text-[#5b6472]">
                    {pillar.desc}
                  </p>
                </BezelCard>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
