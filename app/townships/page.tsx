"use client";

import { useState } from "react";
import Link from "next/link";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { TOWNSHIPS } from "@/lib/portal-data";

const REGIONS = ["All", "Metro Manila", "Luzon", "Visayas", "Mindanao"] as const;

const BENTO_TOWNSHIPS = [
  {
    slug: "mckinley-west",
    eyebrow: "TAGUIG CITY · METRO MANILA",
    name: "McKinley West",
    description:
      "A distinguished mixed-use community inspired by European architecture, with residences, offices and lifestyle destinations.",
    image: "/assets/1e2efb9bebe024b6.png",
    region: "Metro Manila",
    featured: true,
  },
  {
    slug: "uptown-bonifacio",
    eyebrow: "BONIFACIO GLOBAL CITY",
    name: "Uptown Bonifacio",
    description: "Elevated urban living in the heart of BGC.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Metro Manila",
    featured: false,
  },
  {
    slug: "newport-city",
    eyebrow: "PASAY CITY",
    name: "Newport City",
    description: "A vibrant resort and entertainment destination.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Metro Manila",
    featured: false,
  },
  {
    slug: "eastwood-city",
    eyebrow: "QUEZON CITY",
    name: "Eastwood City",
    description: "A pioneering live-work-play community.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Metro Manila",
    featured: false,
  },
  {
    slug: "southwoods-city",
    eyebrow: "LAGUNA · CAVITE",
    name: "Southwoods City",
    description: "Green spaces and modern city living beyond Metro Manila.",
    image: "/assets/0a21c4ca4299c2b7.png",
    region: "Luzon",
    featured: false,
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
          featured: false,
        }));

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f1]">
      <PortalHeader active="townships" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <div className="text-[12px] text-[#979da5] mb-4 flex items-center gap-1.5">
          <Link href="/dashboard" className="hover:text-[#172033]">
            Discover
          </Link>
          <span className="text-[#b89a5a]">›</span>
          <span>Townships</span>
        </div>

        {/* Hero */}
        <section className="relative h-[340px] sm:h-[355px] overflow-hidden mb-11 bg-[#172033]">
          <img
            src="/assets/20dfb0e08ce0f394.png"
            alt="Megaworld Townships"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="relative z-10 h-full p-8 sm:p-14 flex flex-col justify-center max-w-[590px]">
            <p className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#d8c28f] mb-3">
              LIVE · WORK · PLAY
            </p>
            <h1 className="font-display text-[36px] sm:text-[43px] leading-[1.05] text-white mb-4">
              More than a home.
              <br />A place to belong.
            </h1>
            <p className="text-[14px] leading-[1.45] text-[#c4cbd2] max-w-[458px] mb-7">
              Explore Megaworld townships designed around connected communities, residences, offices, retail destinations, entertainment and everyday experiences.
            </p>
            <a
              href="#townships-grid"
              className="bg-[#b89a5a] hover:bg-[#a6894b] transition-colors h-[48px] w-[210px] px-5 flex items-center justify-between text-[12px] font-bold tracking-[0.5px] text-white"
            >
              <span>EXPLORE TOWNSHIPS</span>
              <span>→</span>
            </a>
          </div>
        </section>

        {/* Discover Section Heading */}
        <section id="townships-grid" className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
                FIND YOUR PLACE
              </p>
              <h2 className="font-display text-[29px] leading-[1.14] text-[#172033] mb-1.5">
                Discover our townships.
              </h2>
              <p className="text-[12px] text-[#576375]">
                Each destination has its own character, lifestyle and collection of residential communities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRegion("All")}
              className="border-b border-[#b89a5a] pb-1 text-[12px] font-bold text-[#172033] hover:text-[#785921] cursor-pointer self-start sm:self-auto"
            >
              VIEW ALL TOWNSHIPS →
            </button>
          </div>

          {/* Region Filters */}
          <div className="flex flex-wrap gap-2.5 mb-5">
            {REGIONS.map((region) => {
              const isActive = activeRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setActiveRegion(region)}
                  className={`h-[40px] px-4 border text-[12px] transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#172033] border-[#172033] text-white font-semibold"
                      : "bg-white border-[#dedfdc] text-[#576375] hover:border-[#172033]"
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          {/* Asymmetric Bento Grid */}
          {activeRegion === "All" ? (
            <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr_1fr] gap-3">
              {BENTO_TOWNSHIPS.map((t, idx) => (
                <Link
                  key={t.slug}
                  href={`/townships/${t.slug}`}
                  className={`relative overflow-hidden bg-[#354651] group block ${
                    idx === 0
                      ? "lg:row-span-2 min-h-[320px] lg:h-[507px]"
                      : "min-h-[245px] lg:h-[248px]"
                  }`}
                >
                  <img
                    src={t.image}
                    alt={t.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="relative z-10 h-full p-6 flex flex-col justify-end bg-gradient-to-t from-[#101827]/75 via-[#101827]/20 to-transparent">
                    <p className="text-[12px] font-bold tracking-[1.5px] uppercase text-[#d8c28f] mb-1">
                      {t.eyebrow}
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3
                          className={`font-display text-white leading-[1.13] mb-1.5 ${
                            idx === 0 ? "text-[31px]" : "text-[25px]"
                          }`}
                        >
                          {t.name}
                        </h3>
                        <p className="text-[12px] leading-[1.45] text-[#d1d5d8] max-w-[308px]">
                          {t.description}
                        </p>
                      </div>
                      <span className="border border-[#ffffff73] w-[31px] h-[36px] flex items-center justify-center text-[14px] text-white shrink-0 group-hover:bg-white group-hover:text-[#172033] transition-colors">
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {fallbackTownships.map((t) => (
                <Link
                  key={t.slug}
                  href={`/townships/${t.slug}`}
                  className="relative h-[260px] overflow-hidden bg-[#354651] group block"
                >
                  <img
                    src={t.image}
                    alt={t.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="relative z-10 h-full p-6 flex flex-col justify-end bg-gradient-to-t from-[#101827]/75 via-[#101827]/20 to-transparent">
                    <p className="text-[12px] font-bold tracking-[1.5px] uppercase text-[#d8c28f] mb-1">
                      {t.eyebrow}
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="font-display text-[25px] text-white leading-[1.13] mb-1">
                          {t.name}
                        </h3>
                        <p className="text-[12px] text-[#d1d5d8]">
                          {t.description}
                        </p>
                      </div>
                      <span className="border border-[#ffffff73] w-[31px] h-[36px] flex items-center justify-center text-[14px] text-white shrink-0">
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Map & Explore by Location */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-12 items-start">
          {/* Stylized Map */}
          <div className="relative bg-[#e9e9e3] border border-[#dedfdc] h-[364px] overflow-hidden">
            <div className="absolute -left-10 -top-12 w-[130%] h-[35px] bg-white border border-[#ddddda] -rotate-[17deg]" />
            <div className="absolute -left-6 bottom-[18%] w-[125%] h-[26px] bg-white border border-[#ddddda] rotate-[22deg]" />
            <div className="absolute -left-8 -bottom-6 w-[125%] h-[30px] bg-white border border-[#ddddda] rotate-[13deg]" />

            <div className="relative z-10 m-5 inline-flex bg-white border border-[#dedfdc] px-3.5 py-2">
              <span className="text-[12px] font-bold text-[#172033]">
                MEGAWORLD TOWNSHIPS · PHILIPPINES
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
                  className="absolute -translate-x-1/2 -translate-y-1/2 group"
                >
                  <span
                    className={`block rounded-full border-[3px] border-white shadow-md transition-transform ${
                      isSelected
                        ? "w-[18px] h-[18px] bg-[#172033] scale-110"
                        : "w-[14px] h-[14px] bg-[#b89a5a] group-hover:scale-125"
                    }`}
                  />
                  <span className="mt-1 px-2 py-0.5 bg-[#172033] text-white text-[10px] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity block">
                    {pin.name}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Location List */}
          <div className="bg-[#172033] p-8 sm:p-9 text-white">
            <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#d8c28f] mb-2">
              EXPLORE BY LOCATION
            </p>
            <h2 className="font-display text-[28px] leading-[1.15] text-white mb-3">
              Find a township
              <br />
              that fits your life.
            </h2>
            <p className="text-[12px] leading-[1.45] text-[#aeb7c1] mb-6">
              From central business districts to emerging growth areas, explore communities built around the way you live, work and spend your time.
            </p>

            <div className="border-t border-[#ffffff21] divide-y divide-[#ffffff21]">
              {[
                { num: "01", title: "Metro Manila", sub: "4 featured townships", filter: "Metro Manila" },
                { num: "02", title: "Luzon", sub: "Growing communities", filter: "Luzon" },
                { num: "03", title: "Visayas & Mindanao", sub: "Regional destinations", filter: "Visayas" },
              ].map((row) => (
                <button
                  key={row.num}
                  type="button"
                  onClick={() => setActiveRegion(row.filter)}
                  className="w-full py-3.5 flex items-center gap-3.5 text-left hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <span className="border border-[#b89a5a] w-[31px] h-[33px] flex items-center justify-center text-[12px] text-[#d8c28f] shrink-0">
                    {row.num}
                  </span>
                  <div>
                    <p className="text-[14px] text-white">{row.title}</p>
                    <p className="text-[12px] text-[#c2ccdb]">{row.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Township Lifestyle */}
        <section>
          <div className="mb-6">
            <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
              TOWNSHIP LIFESTYLE
            </p>
            <h2 className="font-display text-[27px] leading-[1.15] text-[#172033] mb-1.5">
              Everything within reach.
            </h2>
            <p className="text-[12px] text-[#576375]">
              Designed to bring the essentials of modern urban living closer together.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LIFESTYLE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="bg-white border border-[#dedfdc] p-6"
              >
                <p className="text-[18px] text-[#785921] mb-5">{pillar.icon}</p>
                <h3 className="font-display text-[17px] text-[#172033] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-[12px] leading-[1.45] text-[#576375]">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
