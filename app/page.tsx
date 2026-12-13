"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DarkFooter, PublicHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { Heart, Scales } from "@/components/portal-icons";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const FEATURED_HOME_LAYOUT = [
  { spanClass: "lg:col-span-7", imageHeight: "h-[320px] lg:h-[400px]" },
  { spanClass: "lg:col-span-5", imageHeight: "h-[280px] lg:h-[300px]" },
  { spanClass: "lg:col-span-12", imageHeight: "h-[280px] lg:h-[340px]" },
] as const;

const HOME_TOWNSHIP_LAYOUT = [
  { spanClass: "lg:col-span-7 lg:row-span-2", minHeightClass: "min-h-[340px] lg:min-h-[524px]" },
  { spanClass: "lg:col-span-5", minHeightClass: "min-h-[250px]" },
  { spanClass: "lg:col-span-5", minHeightClass: "min-h-[250px]" },
] as const;

export default function HomePage() {
  const router = useRouter();
  const {
    properties,
    townships,
    portalSettings,
    savedSlugs,
    toggleSaved,
    compareSlugs,
    toggleCompare,
  } = usePortal();

  const featuredCards = portalSettings.featuredPropertySlugs
    .slice(0, 3)
    .flatMap((slug, idx) => {
      const prop = properties.find((p) => p.slug === slug) ?? properties[idx];
      if (!prop) return [];
      const slot = FEATURED_HOME_LAYOUT[idx] ?? FEATURED_HOME_LAYOUT[2];
      return [
        {
          slug: prop.slug,
          location: prop.location,
          name: prop.name,
          startingPrice: prop.startingPrice,
          description: prop.description,
          image: prop.catalogImage,
          spanClass: slot.spanClass,
          imageHeight: slot.imageHeight,
        },
      ];
    });

  const townshipCards = portalSettings.featuredTownshipSlugs
    .slice(0, 3)
    .flatMap((slug, idx) => {
      const town = townships.find((t) => t.slug === slug) ?? townships[idx];
      if (!town) return [];
      const slot = HOME_TOWNSHIP_LAYOUT[idx] ?? HOME_TOWNSHIP_LAYOUT[2];
      return [
        {
          slug: town.slug,
          location: town.location,
          name: town.name,
          description: town.description,
          image: town.bentoImage,
          spanClass: slot.spanClass,
          minHeightClass: slot.minHeightClass,
        },
      ];
    });
  const [locationFilter, setLocationFilter] = useState("Metro Manila");
  const [typeFilter, setTypeFilter] = useState("All property types");
  const [availabilityFilter, setAvailabilityFilter] = useState("Pre-selling / Ready");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (locationFilter !== "All locations") params.set("location", locationFilter);
    if (typeFilter !== "All property types") params.set("type", typeFilter);
    if (availabilityFilter !== "Pre-selling / Ready") {
      params.set("status", availabilityFilter);
    }
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PublicHeader />

      {/* Editorial Split + Architectural Hero */}
      <section className="relative pt-10 pb-24 lg:pt-14 lg:pb-32 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto">
          <BezelCard variant="dark" innerClassName="relative min-h-[72dvh] flex items-end p-8 pb-20 sm:p-14 sm:pb-24 lg:p-20 lg:pb-24">
            <img
              src="/assets/d4e21bf87d5bc14f.png"
              alt="Megaworld Residences skyline"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <img
              src="/assets/9f49c4b4f8a733ba.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e131b]/85 via-[#151b26]/35 to-transparent pointer-events-none" />

            <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <div className="lg:col-span-8">
                <EyebrowPill tone="dark" className="mb-7 bg-[#0e131b]/80">
                  Megaworld · Est. 1989
                </EyebrowPill>
                <h1 className="font-display text-[48px] sm:text-[68px] lg:text-[84px] leading-[1.06] pb-1 tracking-[-0.02em] text-white mb-6">
                  Live, work,
                  <br />
                  play, and <span className="italic text-[#d4bc8b]">learn.</span>
                </h1>
                <p className="text-[15px] sm:text-[17px] leading-[1.6] text-white/75 max-w-[490px] mb-10">
                  Master-planned residences across the Philippines&apos; pioneer integrated townships, crafted for connected urban living.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <MagneticLink href="/properties" variant="gold">
                    Explore Residences
                  </MagneticLink>
                  <MagneticLink href="/townships" variant="ghost-dark">
                    Browse Townships
                  </MagneticLink>
                </div>
              </div>

              <div className="lg:col-span-4 lg:text-right text-white/70 text-[12px] space-y-1.5">
                <p className="uppercase tracking-[0.22em] text-[#d4bc8b] text-[10px]">
                  National Portfolio
                </p>
                <p className="font-display text-[28px] text-white leading-tight">
                  35 Townships · 5,500+ ha
                </p>
                <p>700+ Residentials across Metro Manila, Luzon, Visayas &amp; Mindanao</p>
              </div>
            </div>
          </BezelCard>

          {/* Double-Bezel Search Bar */}
          <Reveal delay={120} className="relative z-20 max-w-[1060px] mx-auto -mt-10 sm:-mt-12 px-2 sm:px-6">
            <BezelCard variant="light" innerClassName="p-5 sm:p-6">
              <form
                onSubmit={handleSearch}
                className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] items-center gap-6 md:gap-0"
              >
                <div className="md:px-5 md:border-r md:border-[#151b26]/10">
                  <label
                    htmlFor="home-location"
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5"
                  >
                    Location
                  </label>
                  <select
                    id="home-location"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full bg-transparent text-[14px] font-medium text-[#151b26] focus:outline-none cursor-pointer"
                  >
                    <option value="Metro Manila">Metro Manila</option>
                    <option value="Taguig">Taguig City</option>
                    <option value="Pasig">Pasig City</option>
                    <option value="Quezon City">Quezon City</option>
                    <option value="Cavite">Cavite</option>
                    <option value="Pampanga">Pampanga</option>
                    <option value="Iloilo">Iloilo City</option>
                    <option value="Cebu">Mactan · Cebu</option>
                    <option value="Bacolod">Bacolod City</option>
                  </select>
                </div>

                <div className="md:px-6 md:border-r md:border-[#151b26]/10">
                  <label
                    htmlFor="home-type"
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5"
                  >
                    Property Type
                  </label>
                  <select
                    id="home-type"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full bg-transparent text-[14px] text-[#5b6472] focus:outline-none cursor-pointer"
                  >
                    <option value="All property types">All property types</option>
                    <option value="Condominium">Condominium</option>
                    <option value="House & Lot">House &amp; Lot</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>

                <div className="md:px-6">
                  <label
                    htmlFor="home-availability"
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5"
                  >
                    Availability
                  </label>
                  <select
                    id="home-availability"
                    value={availabilityFilter}
                    onChange={(e) => setAvailabilityFilter(e.target.value)}
                    className="w-full bg-transparent text-[14px] text-[#5b6472] focus:outline-none cursor-pointer"
                  >
                    <option value="Pre-selling / Ready">Pre-selling / Ready</option>
                    <option value="Pre-selling">Pre-selling</option>
                    <option value="Ready for Occupancy">Ready for Occupancy</option>
                    <option value="Newly Launched">Newly Launched</option>
                  </select>
                </div>

                <MagneticButton type="submit" variant="primary" className="w-full md:w-auto">
                  Search Properties
                </MagneticButton>
              </form>
            </BezelCard>
          </Reveal>
        </div>
      </section>

      {/* Featured Residences: Asymmetrical Bento */}
      <section id="featured" className="py-24 lg:py-36 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <h2 className="font-display text-[40px] sm:text-[54px] leading-[1.04] tracking-[-0.02em] text-[#151b26]">
                  Featured <span className="italic text-[#785921]">Residences</span>
                </h2>
              </div>
              <MagneticLink href="/properties" variant="outline">
                View All Residences
              </MagneticLink>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {featuredCards.map((card, idx) => {
              const isSaved = savedSlugs.includes(card.slug);
              const isCompared = compareSlugs.includes(card.slug);
              return (
                <Reveal
                  key={card.slug}
                  delay={idx * 90}
                  className={`col-span-1 ${card.spanClass}`}
                >
                  <BezelCard
                    variant="light"
                    className="h-full"
                    innerClassName={`h-full flex flex-col group ${
                      idx === 2 ? "lg:grid lg:grid-cols-12" : ""
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden ${
                        idx === 2
                          ? "lg:col-span-7 h-[280px] lg:h-[340px]"
                          : card.imageHeight
                      }`}
                    >
                      <img
                        src={card.image}
                        alt={card.name}
                        className={`w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                      />
                      <span className="absolute top-5 left-5 rounded-full bg-white/90 px-3.5 py-1 text-[10px] font-medium tracking-[0.2em] uppercase text-[#151b26]">
                        Featured
                      </span>
                      <div className="absolute top-5 right-5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCompare(card.slug)}
                          aria-label={`Compare ${card.name}`}
                          className={`rounded-full px-3 h-9 flex items-center gap-1.5 text-[11px] font-medium cursor-pointer active:scale-95 ${SPRING_EASE} ${
                            isCompared
                              ? "bg-[#151b26] text-white"
                              : "bg-white/90 text-[#151b26] hover:bg-white"
                          }`}
                        >
                          <Scales size={14} weight="light" />
                          <span>{isCompared ? "Comparing" : "Compare"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(card.slug)}
                          aria-label={`Save ${card.name}`}
                          className={`rounded-full bg-white/90 w-9 h-9 flex items-center justify-center hover:bg-white cursor-pointer ${SPRING_EASE} active:scale-95 ${
                            isSaved ? "text-[#b5945b]" : "text-[#151b26]"
                          }`}
                        >
                          <Heart size={16} weight={isSaved ? "fill" : "light"} />
                        </button>
                      </div>
                    </div>

                    <div
                      className={`p-7 sm:p-9 flex flex-col justify-between ${
                        idx === 2 ? "lg:col-span-5" : "flex-1"
                      }`}
                    >
                      <div>
                        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-2.5">
                          {card.location}
                        </p>
                        <h3 className="font-display text-[28px] sm:text-[32px] leading-[1.1] text-[#151b26] mb-3">
                          {card.name}
                        </h3>
                        <p className="text-[14px] leading-[1.6] text-[#5b6472] mb-5">
                          {card.description}
                        </p>
                      </div>

                      <div>
                        <div className="mb-4 flex items-baseline justify-between gap-2">
                          <span className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#5b6472]">
                            Guide Price
                          </span>
                          <span className="font-price text-[20px] leading-none text-[#151b26]">
                            {card.startingPrice}
                          </span>
                        </div>
                        <div className="pt-4 border-t border-[#151b26]/[0.07] flex items-center justify-between">
                        <Link
                          href={`/properties/${card.slug}`}
                          className={`text-[13px] font-medium text-[#151b26] hover:text-[#785921] ${SPRING_EASE}`}
                        >
                          Explore residences
                        </Link>
                        <Link
                          href={`/properties/${card.slug}`}
                          className={`group/btn inline-flex items-center gap-2.5 rounded-full bg-[#151b26]/[0.04] pl-4 pr-1.5 py-1.5 text-[12px] font-medium text-[#785921] hover:bg-[#151b26] hover:text-white active:scale-[0.98] ${SPRING_EASE}`}
                        >
                          <span>View</span>
                          <span
                            className={`w-6 h-6 rounded-full bg-white flex items-center justify-center text-[#151b26] ${SPRING_EASE} group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 group-hover/btn:scale-105`}
                          >
                            <ArrowGlyph />
                          </span>
                        </Link>
                        </div>
                      </div>
                    </div>
                  </BezelCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Our Townships: Warm Stone Editorial Bento (Page Theme Lock) */}
      <section className="w-full bg-[#f2ede3] border-t border-[#151b26]/[0.07] py-24 lg:py-36 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <h2 className="font-display text-[40px] sm:text-[54px] leading-[1.04] tracking-[-0.02em] text-[#151b26]">
                  Explore Our <span className="italic text-[#785921]">Townships</span>
                </h2>
              </div>
              <MagneticLink href="/townships" variant="outline">
                Explore All Townships
              </MagneticLink>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {townshipCards.map((township, idx) => (
              <Reveal
                key={township.slug}
                delay={idx * 90}
                className={`col-span-1 ${township.spanClass}`}
              >
                <BezelCard
                  variant="dark"
                  className="h-full"
                  innerClassName={`relative h-full ${township.minHeightClass} group`}
                >
                  <Link
                    href={`/townships/${township.slug}`}
                    className={`block relative h-full ${township.minHeightClass}`}
                  >
                    <img
                      src={township.image}
                      alt={township.name}
                      className={`absolute inset-0 w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e131b]/85 via-[#0e131b]/25 to-transparent" />
                    <div className="relative z-10 h-full p-7 sm:p-9 flex flex-col justify-end">
                      <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#d4bc8b] mb-2">
                        {township.location}
                      </p>
                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <h3 className="font-display text-[28px] sm:text-[34px] leading-[1.08] text-white mb-2">
                            {township.name}
                          </h3>
                          <p className="text-[14px] leading-[1.55] text-white/75 max-w-[440px]">
                            {township.description}
                          </p>
                        </div>
                        <span
                          className={`w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:bg-[#b5945b]`}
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
        </div>
      </section>

      <DarkFooter />
    </div>
  );
}
