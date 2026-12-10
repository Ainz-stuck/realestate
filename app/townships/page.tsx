"use client";

import { useState } from "react";
import Link from "next/link";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { TOWNSHIPS } from "@/lib/portal-data";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticLink,
  Reveal,
} from "@/components/luxury-primitives";

const SPRING_EASE = "transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]";
const REGIONS = ["All", "Metro Manila", "Luzon", "Visayas", "Mindanao"] as const;

const BENTO_TOWNSHIPS = [
  {
    slug: "mckinley-west",
    eyebrow: "Taguig City · Metro Manila",
    name: "McKinley West",
    description:
      "A distinguished mixed-use community inspired by European architecture, with residences, offices and lifestyle destinations.",
    image: "/assets/1e2efb9bebe024b6.png",
    region: "Metro Manila",
  },
  {
    slug: "uptown-bonifacio",
    eyebrow: "Bonifacio Global City",
    name: "Uptown Bonifacio",
    description: "Elevated urban living in the heart of BGC.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Metro Manila",
  },
  {
    slug: "newport-city",
    eyebrow: "Pasay City",
    name: "Newport City",
    description: "A vibrant resort and entertainment destination.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Metro Manila",
  },
  {
    slug: "eastwood-city",
    eyebrow: "Quezon City",
    name: "Eastwood City",
    description: "A pioneering live-work-play community.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Metro Manila",
  },
  {
    slug: "southwoods-city",
    eyebrow: "Laguna · Cavite",
    name: "Southwoods City",
    description: "Green spaces and modern city living beyond Metro Manila.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Luzon",
  },
];

const LIFESTYLE_PILLARS = [
  {
    icon: "⌂",
    title: "Residences",
    desc: "Condominiums and residential communities designed for different stages of life.",
  },
  {
    icon: "▦",
    title: "Business",
    desc: "Integrated offices and business districts close to home.",
  },
  {
    icon: "◇",
    title: "Retail & Dining",
    desc: "Shopping, restaurants and everyday conveniences at your doorstep.",
  },
  {
    icon: "○",
    title: "Leisure",
    desc: "Parks, entertainment and spaces for recreation and relaxation.",
  },
];

const MAP_PINS = [
  { name: "Eastwood City", slug: "eastwood-city", left: "31%", top: "34%" },
  { name: "Uptown Bonifacio", slug: "uptown-bonifacio", left: "66%", top: "26%" },
  { name: "McKinley West", slug: "mckinley-west", left: "54%", top: "58%" },
  { name: "Newport City", slug: "newport-city", left: "25%", top: "69%" },
  { name: "Southwoods City", slug: "southwoods-city", left: "75%", top: "73%" },
];

export default function TownshipsPage() {
  const [activeRegion, setActiveRegion] = useState<string>("All");
  const [selectedPin, setSelectedPin] = useState<string>("McKinley West");

  const visibleBento =
    activeRegion === "All"
      ? BENTO_TOWNSHIPS
      : BENTO_TOWNSHIPS.filter((t) => t.region === activeRegion);

  const fallbackTownships =
    visibleBento.length > 0
      ? visibleBento
      : TOWNSHIPS.slice(0, 3).map((t) => ({
          slug: t.slug,
          eyebrow: t.subtitle,
          name: t.name,
          description: t.description,
          image: t.bentoImage,
          region: t.region,
        }));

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
              src="/assets/20dfb0e08ce0f394.png"
              alt="Megaworld Townships"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="relative z-10 max-w-[580px]">
              <EyebrowPill tone="dark" className="mb-5">
                Live · Work · Play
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
                <EyebrowPill className="mb-4">Find Your Place</EyebrowPill>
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
              {BENTO_TOWNSHIPS.map((t, idx) => {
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
              {fallbackTownships.map((t, idx) => (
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

        {/* Map & Explore by Location */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 mb-24 items-stretch">
          <Reveal className="lg:col-span-6">
            <BezelCard variant="light" className="h-full" innerClassName="relative bg-[#eceae2] h-full min-h-[390px] overflow-hidden">
              <div className="absolute -left-10 -top-12 w-[130%] h-[34px] bg-[#fdfbf7] -rotate-[17deg]" />
              <div className="absolute -left-6 bottom-[18%] w-[125%] h-[26px] bg-[#fdfbf7] rotate-[22deg]" />
              <div className="absolute -left-8 -bottom-6 w-[125%] h-[30px] bg-[#fdfbf7] rotate-[13deg]" />

              <div className="relative z-10 m-6 inline-flex rounded-full bg-white/95 ring-1 ring-[#151b26]/10 px-4 py-2">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#151b26]">
                  Megaworld Townships · Philippines
                </span>
              </div>

              {MAP_PINS.map((pin) => {
                const isSelected = selectedPin === pin.name;
                return (
                  <Link
                    key={pin.name}
                    href={`/townships/${pin.slug}`}
                    onMouseEnter={() => setSelectedPin(pin.name)}
                    style={{ left: pin.left, top: pin.top }}
                    title={pin.name}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group hover:z-20"
                  >
                    <span
                      className={`block rounded-full border-[3px] border-white ${SPRING_EASE} ${
                        isSelected
                          ? "w-[18px] h-[18px] bg-[#151b26] scale-110"
                          : "w-[14px] h-[14px] bg-[#b5945b] group-hover:scale-125"
                      }`}
                    />
                    <span
                      className={`mt-1 px-2.5 py-0.5 rounded-full bg-[#151b26] text-white text-[10px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 block ${SPRING_EASE}`}
                    >
                      {pin.name}
                    </span>
                  </Link>
                );
              })}
            </BezelCard>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-6">
            <BezelCard variant="dark" className="h-full" innerClassName="p-8 sm:p-10 h-full flex flex-col justify-between">
              <div>
                <EyebrowPill tone="dark" className="mb-4">
                  Explore by Location
                </EyebrowPill>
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
                  { num: "01", title: "Metro Manila", sub: "4 featured townships", filter: "Metro Manila" },
                  { num: "02", title: "Luzon", sub: "Growing communities", filter: "Luzon" },
                  { num: "03", title: "Visayas & Mindanao", sub: "Regional destinations", filter: "Visayas" },
                ].map((row) => (
                  <button
                    key={row.num}
                    type="button"
                    onClick={() => setActiveRegion(row.filter)}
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
              <EyebrowPill className="mb-4">Township Lifestyle</EyebrowPill>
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
                  <p className="text-[18px] text-[#785921] mb-6">{pillar.icon}</p>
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
