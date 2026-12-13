"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { TOWNSHIPS } from "@/lib/portal-data";
import { PillarIcon } from "@/components/portal-icons";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const EXPERIENCE_CARDS: {
  icon: "live" | "work" | "play" | "learn";
  title: string;
  desc: string;
}[] = [
  {
    icon: "live",
    title: "Residences",
    desc: "Thoughtfully planned condominiums and residential villages integrated into the estate.",
  },
  {
    icon: "work",
    title: "Premier Offices",
    desc: "PEZA and LEED-certified office towers placing global employers within walking distance.",
  },
  {
    icon: "play",
    title: "Lifestyle Malls",
    desc: "Curated retail promenades, cinema complexes, museums, and dining plazas nearby.",
  },
  {
    icon: "learn",
    title: "Hospitality & Learning",
    desc: "Homegrown hotels, convention centers, schools, and landscaped open parks.",
  },
];

function TownshipDetailsInner() {
  const params = useParams<{ slug: string }>();
  const { setSelectedPropertySlug } = usePortal();

  const township =
    TOWNSHIPS.find((t) => t.slug === params.slug) ?? TOWNSHIPS[0];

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
                  View Residences
                </MagneticLink>
                <MagneticLink href="#masterplan" variant="ghost-dark">
                  Explore Masterplan
                </MagneticLink>
              </div>
            </div>
          </BezelCard>
        </Reveal>

        {/* Quick Info Strip */}
        <Reveal delay={80} className="mb-20">
          <BezelCard variant="light" innerClassName="grid grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Location", value: township.location.split("·")[0].trim() },
              { label: "Community", value: township.communityType },
              { label: "Lifestyle", value: township.lifestyleTag },
              { label: "Residences", value: township.residencesCount },
            ].map((item, idx) => (
              <div
                key={item.label}
                className={`p-6 ${
                  idx < 3
                    ? "border-b lg:border-b-0 lg:border-r border-[#151b26]/[0.07]"
                    : ""
                }`}
              >
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                  {item.label}
                </p>
                <p className="font-display text-[22px] text-[#151b26]">
                  {item.value}
                </p>
              </div>
            ))}
          </BezelCard>
        </Reveal>

        {/* The Community */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-24 px-2 sm:px-6">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[36px] sm:text-[42px] leading-[1.08] text-[#151b26]">
              Designed around{" "}
              <span className="italic text-[#785921]">the way you live.</span>
            </h2>
          </div>
          <p className="lg:col-span-7 text-[16px] leading-[1.7] text-[#5b6472]">
            {township.aboutText}
          </p>
        </Reveal>

        {/* Masterplan */}
        <section id="masterplan" className="mb-24">
          <Reveal>
            <BezelCard variant="light" innerClassName="p-7 sm:p-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-[32px] sm:text-[38px] leading-[1.1] text-[#151b26]">
                    Explore the neighborhood.
                  </h2>
                </div>
                <MagneticLink href="/properties" variant="outline">
                  View Full Masterplan
                </MagneticLink>
              </div>

              <div className="relative rounded-2xl bg-[#e8e8e1] ring-1 ring-[#151b26]/[0.08] h-[310px] overflow-hidden">
                <div className="absolute bg-[#b7c0a9] h-[89px] left-[7%] top-[14%] w-[25%] rounded-lg" />
                <div className="absolute bg-[#b7c0a9] h-[83px] left-[44%] top-[9%] w-[19%] rounded-lg" />
                <div className="absolute bg-[#b7c0a9] h-[72px] left-[65%] top-[62%] w-[28%] rounded-lg" />

                <div className="absolute -left-10 -top-6 w-[120%] h-[29px] bg-[#fdfbf7] -rotate-[9deg]" />
                <div className="absolute left-[10%] -bottom-8 w-[90%] h-[23px] bg-[#fdfbf7] rotate-[18deg]" />
                <div className="absolute left-[52%] -top-3 w-[20px] h-[330px] bg-[#fdfbf7] rotate-[9deg]" />

                <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] rounded-lg h-[65px] w-[85px] left-[24%] top-[26%]" />
                <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] rounded-lg h-[72px] w-[100px] left-[63%] top-[25%]" />
                <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] rounded-lg h-[60px] w-[70px] left-[34%] top-[67%]" />
                <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] rounded-lg h-[60px] w-[75px] left-[79%] top-[69%]" />

                <span className="absolute left-[21%] top-[19%] rounded-full bg-[#151b26] px-3 py-1 text-[10px] tracking-[0.14em] text-white">
                  RESIDENCES
                </span>
                <span className="absolute left-[61%] top-[17%] rounded-full bg-[#151b26] px-3 py-1 text-[10px] tracking-[0.14em] text-white">
                  RETAIL
                </span>
                <span className="absolute left-[82%] top-[66%] rounded-full bg-[#151b26] px-3 py-1 text-[10px] tracking-[0.14em] text-white">
                  LIFESTYLE
                </span>
              </div>
            </BezelCard>
          </Reveal>
        </section>

        {/* Township Experience */}
        <section className="mb-24">
          <Reveal>
            <div className="mb-10">
              <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26]">
                Everything within{" "}
                <span className="italic text-[#785921]">reach.</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPERIENCE_CARDS.map((card, idx) => (
              <Reveal key={card.title} delay={idx * 70}>
                <BezelCard variant="light" className="h-full" innerClassName="p-7 h-full">
                  <div className="w-10 h-10 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/20 flex items-center justify-center text-[#785921] mb-6">
                    <PillarIcon name={card.icon} size={20} />
                  </div>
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
                <EyebrowPill className="mb-4">Residential Collection</EyebrowPill>
                <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26]">
                  Find your{" "}
                  <span className="italic text-[#785921]">residence.</span>
                </h2>
              </div>
              <MagneticLink href="/properties" variant="outline">
                View All Properties
              </MagneticLink>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {township.collection.map((item, idx) => (
              <Reveal key={item.name} delay={idx * 80}>
                <BezelCard variant="light" className="h-full" innerClassName="h-full flex flex-col group">
                  <div className="h-[175px] w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5">
                      {item.tier}
                    </p>
                    <h3 className="font-display text-[24px] leading-[1.1] text-[#151b26] mb-2">
                      {item.name}
                    </h3>
                    <p className="text-[13px] text-[#5b6472] mb-6 flex-1">
                      {item.description}
                    </p>
                    <Link
                      href="/reservations"
                      onClick={() => setSelectedPropertySlug(item.propertySlug)}
                      className={`inline-flex items-center gap-2 rounded-full bg-[#151b26]/[0.05] pl-4 pr-1.5 py-1.5 text-[12px] font-medium text-[#151b26] hover:bg-[#151b26] hover:text-white self-start ${SPRING_EASE}`}
                    >
                      <span>Explore Property</span>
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

export default function TownshipDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#fdfbf7] text-[14px] text-[#5b6472]">
          Loading township details...
        </div>
      }
    >
      <TownshipDetailsInner />
    </Suspense>
  );
}
