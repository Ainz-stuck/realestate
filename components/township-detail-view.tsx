"use client";

import Link from "next/link";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import type { TownshipItem } from "@/lib/portal-data";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const EXPERIENCE_CARDS = [
  {
    icon: "⌂",
    title: "Residences",
    desc: "Thoughtfully planned condominiums and residential villages integrated into the estate.",
  },
  {
    icon: "▦",
    title: "Premier Offices",
    desc: "PEZA and LEED-certified office towers placing global employers within walking distance.",
  },
  {
    icon: "◇",
    title: "Lifestyle Malls",
    desc: "Curated retail promenades, cinema complexes, museums, and dining plazas nearby.",
  },
  {
    icon: "○",
    title: "Hospitality & Learning",
    desc: "Homegrown hotels, convention centers, schools, and landscaped open parks.",
  },
];

export function TownshipDetailView({ township }: { township: TownshipItem }) {
  const { setSelectedPropertySlug } = usePortal();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="townships" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <nav className="flex items-center gap-2 text-[12px] text-[#5b6472] mb-6">
          <Link href="/townships" className="hover:text-[#151b26]">
            Townships
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26]">{township.name}</span>
        </nav>

        {/* Hero */}
        <Reveal className="mb-8">
          <BezelCard variant="dark" innerClassName="relative min-h-[450px] p-8 sm:p-16 flex items-center">
            <img
              src={township.heroImage}
              alt={township.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0e131b]/90 via-[#0e131b]/55 to-[#0e131b]/20 pointer-events-none" />
            <div className="relative z-10 max-w-[580px]">
              <EyebrowPill tone="dark" className="mb-5">
                {township.name} · {township.location}
              </EyebrowPill>
              <h1 className="font-display text-[44px] sm:text-[60px] leading-[1.02] text-white mb-4">
                A world of{" "}
                <span className="italic text-[#d4bc8b]">possibilities.</span>
              </h1>
              <p className="text-[12px] tracking-[0.12em] uppercase text-[#d4bc8b] mb-3">
                {township.address}
              </p>
              <p className="text-[14px] leading-[1.6] text-white/75 max-w-[470px] mb-8">
                {township.description}
              </p>
              <div className="flex flex-wrap gap-3">
                <MagneticLink href="/properties" variant="gold">
                  Explore Residences
                </MagneticLink>
                <MagneticLink href="/support" variant="ghost-dark">
                  Contact Specialist
                </MagneticLink>
              </div>
            </div>
          </BezelCard>
        </Reveal>

        {/* Stat Strip */}
        <Reveal delay={80} className="mb-20">
          <BezelCard variant="light" innerClassName="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#151b26]/[0.07]">
            {[
              { label: "Community", value: township.communityType },
              { label: "Lifestyle", value: township.lifestyleTag },
              { label: "Residences", value: township.residencesCount },
            ].map((stat) => (
              <div key={stat.label} className="p-6 sm:px-9">
                <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5">
                  {stat.label}
                </p>
                <p className="font-display text-[22px] text-[#151b26]">
                  {stat.value}
                </p>
              </div>
            ))}
          </BezelCard>
        </Reveal>

        {/* About the Township */}
        <section className="mb-20">
          <Reveal>
            <div className="max-w-[660px] mb-10">
              <EyebrowPill className="mb-4">About the Township</EyebrowPill>
              <h2 className="font-display text-[36px] sm:text-[42px] leading-[1.08] text-[#151b26]">
                A place built for every{" "}
                <span className="italic text-[#785921]">part of life.</span>
              </h2>
            </div>

            <BezelCard variant="light" innerClassName="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-[32px] sm:text-[38px] leading-[1.1] text-[#151b26] mb-5">
                    Connected city living.
                  </h2>
                  <p className="text-[14px] leading-[1.7] text-[#5b6472] mb-8">
                    {township.aboutText}
                  </p>
                </div>
                <MagneticLink
                  href="/properties"
                  variant="outline"
                  className="self-start"
                >
                  View Available Residences
                </MagneticLink>
              </div>

              <div className="lg:col-span-5 bg-[#f8f4ec] p-8 sm:p-11 border-t lg:border-t-0 lg:border-l border-[#151b26]/[0.07]">
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921] mb-5">
                  Key Highlights
                </p>
                <div className="divide-y divide-[#151b26]/[0.07]">
                  {[
                    "Residential communities within a planned environment",
                    "Integrated office towers and business hubs",
                    "Dining, retail and entertainment options",
                    "Walkable layout with open parks and greenery",
                  ].map((item) => (
                    <div key={item} className="py-4 flex items-center gap-3 text-[13px] text-[#151b26]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </BezelCard>
          </Reveal>
        </section>

        {/* Township Experience */}
        <section className="mb-20">
          <Reveal>
            <div className="mb-10">
              <EyebrowPill className="mb-4">Township Experience</EyebrowPill>
              <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26]">
                Everything <span className="italic text-[#785921]">close to home.</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPERIENCE_CARDS.map((card, idx) => (
              <Reveal key={card.title} delay={idx * 70}>
                <BezelCard variant="light" className="h-full" innerClassName="p-7 h-full">
                  <p className="text-[18px] text-[#785921] mb-6">{card.icon}</p>
                  <h3 className="font-display text-[22px] text-[#151b26] mb-2">
                    {card.title}
                  </h3>
                  <p className="text-[13px] leading-[1.55] text-[#5b6472]">
                    {card.desc}
                  </p>
                </BezelCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Residential Collection */}
        <section>
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <EyebrowPill className="mb-4">Available Developments</EyebrowPill>
                <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26]">
                  Residences inside{" "}
                  <span className="italic text-[#785921]">{township.name}</span>
                </h2>
              </div>
              <MagneticLink href="/properties" variant="outline">
                See Full Catalog
              </MagneticLink>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {township.collection.map((item, idx) => (
              <Reveal key={item.name} delay={idx * 80}>
                <BezelCard variant="light" className="h-full" innerClassName="h-full flex flex-col group">
                  <div className="relative h-[220px] w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5">
                        {item.tier}
                      </p>
                      <h3 className="font-display text-[24px] leading-[1.1] text-[#151b26] mb-2">
                        {item.name}
                      </h3>
                      <p className="text-[13px] leading-[1.5] text-[#5b6472] mb-6">
                        {item.description}
                      </p>
                    </div>
                    <Link
                      href={`/properties/${item.propertySlug}`}
                      onClick={() => setSelectedPropertySlug(item.propertySlug)}
                      className={`group/btn inline-flex items-center justify-between gap-2 rounded-full bg-[#151b26]/[0.05] pl-4 pr-1.5 py-1.5 text-[12px] font-medium text-[#151b26] hover:bg-[#151b26] hover:text-white ${SPRING_EASE}`}
                    >
                      <span>View Residence</span>
                      <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[#151b26]">
                        <ArrowGlyph />
                      </span>
                    </Link>
                  </div>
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
