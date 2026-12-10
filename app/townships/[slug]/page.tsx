"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { TOWNSHIPS } from "@/lib/portal-data";

const EXPERIENCE_CARDS = [
  {
    icon: "⌂",
    title: "Distinctive Residences",
    desc: "Premium residential communities designed for modern city living.",
  },
  {
    icon: "▦",
    title: "Business District",
    desc: "Offices and commercial spaces integrated within the community.",
  },
  {
    icon: "◇",
    title: "Retail & Dining",
    desc: "Restaurants, shopping and everyday conveniences nearby.",
  },
  {
    icon: "○",
    title: "Parks & Leisure",
    desc: "Open spaces and lifestyle destinations for relaxation.",
  },
];

function TownshipDetailsInner() {
  const params = useParams<{ slug: string }>();
  const { setSelectedPropertySlug } = usePortal();

  const township =
    TOWNSHIPS.find((t) => t.slug === params.slug) ?? TOWNSHIPS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f1]">
      <PortalHeader active="townships" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-9">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[12px] text-[#979da5] mb-5">
          <Link href="/townships" className="hover:text-[#172033]">
            Townships
          </Link>
          <span className="text-[#b89a5a]">›</span>
          <span className="text-[#172033]">{township.name}</span>
        </nav>

        {/* Hero Banner */}
        <section className="relative h-[420px] sm:h-[455px] overflow-hidden bg-[#172033]">
          <img
            src={township.heroImage}
            alt={township.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <img
            src={township.heroOverlayImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="relative z-10 h-full p-8 sm:p-16 flex flex-col justify-center max-w-[560px]">
            <p className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#d8c28f] mb-3">
              {township.name.toUpperCase()} · {township.location.toUpperCase()}
            </p>
            <h1 className="font-display text-[40px] sm:text-[50px] leading-[1.02] text-white mb-4">
              A world of
              <br />
              possibilities.
            </h1>
            <p className="text-[12px] text-[#d2d6d9] mb-3">{township.address}</p>
            <p className="text-[12px] leading-[1.45] text-[#b9c2c9] max-w-[468px] mb-7">
              {township.description}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/properties"
                className="bg-[#b89a5a] hover:bg-[#a6894b] transition-colors h-[51px] px-5 flex items-center justify-center text-[12px] font-bold tracking-[0.5px] text-white"
              >
                VIEW RESIDENCES →
              </Link>
              <a
                href="#masterplan"
                className="border border-[#ffffff66] hover:bg-white/10 transition-colors h-[51px] px-5 flex items-center justify-center text-[12px] font-bold text-white"
              >
                EXPLORE MASTERPLAN
              </a>
            </div>
          </div>
        </section>

        {/* Quick Info Bar */}
        <section className="bg-white border border-[#dedfdc] border-t-0 grid grid-cols-2 lg:grid-cols-4 mb-12">
          {[
            { label: "Location", value: township.location.split("·")[0].trim() },
            { label: "Community", value: township.communityType },
            { label: "Lifestyle", value: township.lifestyleTag },
            { label: "Residences", value: township.residencesCount },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`p-6 ${
                idx < 3 ? "border-b lg:border-b-0 lg:border-r border-[#dedfdc]" : ""
              }`}
            >
              <p className="text-[12px] tracking-[1px] uppercase text-[#576375] mb-1">
                {item.label}
              </p>
              <p className="font-display text-[17px] text-[#172033]">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* The Community */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center py-6 mb-12 px-2 sm:px-7">
          <div>
            <p className="text-[12px] font-bold tracking-[2px] uppercase text-[#785921] mb-3">
              THE COMMUNITY
            </p>
            <h2 className="font-display text-[31px] leading-[1.15] text-[#172033]">
              Designed around
              <br />
              the way you live.
            </h2>
          </div>
          <p className="text-[16px] leading-[1.55] text-[#576375]">
            {township.aboutText}
          </p>
        </section>

        {/* Masterplan */}
        <section
          id="masterplan"
          className="bg-white border-y border-[#dedfdc] py-12 px-6 sm:px-8 mb-12"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
                MASTERPLAN
              </p>
              <h2 className="font-display text-[29px] leading-[1.14] text-[#172033]">
                Explore the neighborhood.
              </h2>
            </div>
            <Link
              href="/properties"
              className="border-b border-[#b89a5a] pb-1 text-[12px] font-bold text-[#172033] hover:text-[#785921] self-start sm:self-auto"
            >
              VIEW FULL MASTERPLAN →
            </Link>
          </div>

          <div className="relative bg-[#e8e8e1] border border-[#dedfdc] h-[300px] overflow-hidden">
            {/* Green Blocks */}
            <div className="absolute bg-[#b7c0a9] h-[89px] left-[7%] top-[14%] w-[25%]" />
            <div className="absolute bg-[#b7c0a9] h-[83px] left-[44%] top-[9%] w-[19%]" />
            <div className="absolute bg-[#b7c0a9] h-[72px] left-[65%] top-[62%] w-[28%]" />

            {/* Roads */}
            <div className="absolute -left-10 -top-6 w-[120%] h-[29px] bg-white border border-[#d8d8d2] -rotate-[9deg]" />
            <div className="absolute left-[10%] -bottom-8 w-[90%] h-[23px] bg-white border border-[#d8d8d2] rotate-[18deg]" />
            <div className="absolute left-[52%] -top-3 w-[20px] h-[330px] bg-white border border-[#d8d8d2] rotate-[9deg]" />

            {/* Buildings */}
            <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] h-[65px] w-[85px] left-[24%] top-[26%]" />
            <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] h-[72px] w-[100px] left-[63%] top-[25%]" />
            <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] h-[60px] w-[70px] left-[34%] top-[67%]" />
            <div className="absolute bg-[#60747b] border-2 border-[#f0f0eb] h-[60px] w-[75px] left-[79%] top-[69%]" />

            {/* Labels */}
            <span className="absolute left-[21%] top-[19%] bg-[#172033] px-2.5 py-1 text-[10px] tracking-[0.5px] text-white">
              RESIDENCES
            </span>
            <span className="absolute left-[61%] top-[17%] bg-[#172033] px-2.5 py-1 text-[12px] tracking-[0.5px] text-white">
              RETAIL
            </span>
            <span className="absolute left-[84%] top-[66%] bg-[#172033] px-2.5 py-1 text-[12px] tracking-[0.5px] text-white">
              LIFESTYLE
            </span>
          </div>
        </section>

        {/* Township Experience */}
        <section className="mb-14">
          <div className="mb-6">
            <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
              TOWNSHIP EXPERIENCE
            </p>
            <h2 className="font-display text-[29px] leading-[1.14] text-[#172033]">
              Everything within reach.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {EXPERIENCE_CARDS.map((card) => (
              <div
                key={card.title}
                className="bg-white border border-[#dedfdc] p-6"
              >
                <p className="text-[19px] text-[#785921] mb-6">{card.icon}</p>
                <h3 className="font-display text-[17px] text-[#172033] mb-2">
                  {card.title}
                </h3>
                <p className="text-[12px] leading-[1.45] text-[#576375]">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Residential Collection */}
        <section className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
                RESIDENTIAL COLLECTION
              </p>
              <h2 className="font-display text-[29px] leading-[1.14] text-[#172033]">
                Find your residence.
              </h2>
            </div>
            <Link
              href="/properties"
              className="border-b border-[#b89a5a] pb-1 text-[12px] font-bold text-[#172033] hover:text-[#785921] self-start sm:self-auto"
            >
              VIEW ALL PROPERTIES →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {township.collection.map((item) => (
              <article
                key={item.name}
                className="bg-white border border-[#dedfdc] flex flex-col overflow-hidden group"
              >
                <div className="h-[155px] w-full overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-[12px] font-bold tracking-[1.2px] uppercase text-[#785921] mb-1">
                    {item.tier}
                  </p>
                  <h3 className="font-display text-[20px] leading-[1.1] text-[#172033] mb-1.5">
                    {item.name}
                  </h3>
                  <p className="text-[12px] text-[#576375] mb-5 flex-1">
                    {item.description}
                  </p>
                  <Link
                    href="/reservations"
                    onClick={() => setSelectedPropertySlug(item.propertySlug)}
                    className="text-[12px] font-bold text-[#172033] hover:text-[#785921]"
                  >
                    EXPLORE PROPERTY →
                  </Link>
                </div>
              </article>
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
        <div className="min-h-screen flex items-center justify-center bg-[#f5f5f1] text-[14px] text-[#576375]">
          Loading township details...
        </div>
      }
    >
      <TownshipDetailsInner />
    </Suspense>
  );
}
