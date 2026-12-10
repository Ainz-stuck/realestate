"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DarkFooter, PublicHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";

const FEATURED_HOME_CARDS = [
  {
    slug: "maple-grove",
    location: "General Trias, Cavite",
    name: "Maple Grove Park Village",
    description:
      "A modern residential community within Maple Grove, surrounded by parks and lifestyle destinations.",
    image: "/assets/001f05be9a132270.png",
  },
  {
    slug: "arcovia-city",
    location: "Pasig City",
    name: "ArcoVia City",
    description:
      "A vibrant integrated community combining residences, offices, retail, dining, and entertainment.",
    image: "/assets/9f0745c6286a1480.png",
  },
  {
    slug: "arden-botanical-village",
    location: "Trece Martires, Cavite",
    name: "Arden Botanical Village",
    description:
      "A nature-oriented residential destination within the Arden Botanical Estate township.",
    image: "/assets/fae884e2af3e7667.png",
  },
];

const HOME_TOWNSHIP_CARDS = [
  {
    slug: "eastwood-city",
    location: "Quezon City",
    name: "Eastwood City",
    description:
      "An integrated urban community bringing together residences, offices, dining, shopping and entertainment.",
    image: "/assets/cdca06db4d59ee39.png",
  },
  {
    slug: "arcovia-city",
    location: "Pasig City",
    name: "ArcoVia City",
    description: "A vibrant lifestyle destination along C-5.",
    image: "/assets/4e71311f6bbf0fe0.png",
  },
  {
    slug: "forbes-town",
    location: "Taguig City",
    name: "Forbes Town",
    description: "A premium destination for dining, leisure and urban living.",
    image: "/assets/ffa5b5aa13cc633a.png",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { savedSlugs, toggleSaved } = usePortal();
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
    <div className="min-h-screen flex flex-col bg-[#f7f7f5]">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative w-full h-[560px] lg:h-[610px] overflow-hidden bg-[#172033]">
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
        <div className="relative z-10 max-w-[1280px] mx-auto px-6 h-full flex items-center">
          <div className="max-w-[580px] pb-8">
            <div className="flex items-center gap-4 mb-6">
              <span className="w-[34px] h-px bg-[#d5bd88]" />
              <p className="text-[14px] font-bold tracking-[3px] uppercase text-[#d5bd88]">
                Megaworld Residences
              </p>
            </div>
            <h1 className="font-display text-[44px] sm:text-[58px] leading-[1.08] tracking-[-1.5px] text-white mb-6">
              Find a place
              <br />
              to call <span className="text-[#d5bd88]">home.</span>
            </h1>
            <p className="text-[16px] leading-[1.45] text-[#d7dce4] max-w-[486px] mb-9">
              Discover thoughtfully designed residences within vibrant communities built for the way you live, work, and play.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/properties"
                className="bg-[#b89a5a] hover:bg-[#a6894b] transition-colors h-[52px] px-7 flex items-center justify-center text-[14px] font-bold text-white"
              >
                Explore Residences
              </Link>
              <Link
                href="/townships"
                className="border border-[#ffffff8c] hover:bg-white/10 transition-colors h-[52px] px-7 flex items-center justify-center text-[14px] font-semibold text-white"
              >
                Browse Townships
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Search Bar */}
      <div className="relative z-20 max-w-[1080px] w-full mx-auto px-6 -mt-[55px]">
        <form
          onSubmit={handleSearch}
          className="bg-white shadow-[0px_15px_20px_rgba(23,32,51,0.13)] grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] items-center p-6 md:px-7 md:py-6 gap-5 md:gap-0"
        >
          <div className="md:pr-6 md:border-r md:border-[#e5e5e1]">
            <label
              htmlFor="home-location"
              className="block text-[10px] font-bold tracking-[1.3px] uppercase text-[#5c697a] mb-1.5"
            >
              Location
            </label>
            <select
              id="home-location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full bg-transparent text-[14px] font-semibold text-[#172033] focus:outline-none cursor-pointer"
            >
              <option value="Metro Manila">Metro Manila</option>
              <option value="Taguig">Taguig City</option>
              <option value="Pasig">Pasig City</option>
              <option value="Quezon City">Quezon City</option>
              <option value="Cavite">Cavite</option>
            </select>
          </div>

          <div className="md:px-6 md:border-r md:border-[#e5e5e1]">
            <label
              htmlFor="home-type"
              className="block text-[10px] font-bold tracking-[1.3px] uppercase text-[#5c697a] mb-1.5"
            >
              Property Type
            </label>
            <select
              id="home-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-transparent text-[14px] font-normal text-[#5c697a] focus:outline-none cursor-pointer"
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
              className="block text-[10px] font-bold tracking-[1.3px] uppercase text-[#5c697a] mb-1.5"
            >
              Availability
            </label>
            <select
              id="home-availability"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full bg-transparent text-[14px] font-normal text-[#5c697a] focus:outline-none cursor-pointer"
            >
              <option value="Pre-selling / Ready">Pre-selling / Ready</option>
              <option value="Pre-selling">Pre-selling</option>
              <option value="Ready for Occupancy">Ready for Occupancy</option>
              <option value="Newly Launched">Newly Launched</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-[#172033] hover:bg-[#24314c] transition-colors h-[52px] px-5 text-[14px] font-bold text-white cursor-pointer whitespace-nowrap"
          >
            Search Properties
          </button>
        </form>
      </div>

      {/* Featured Residences */}
      <section id="featured" className="w-full py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#785921] mb-3">
                Explore our collection
              </p>
              <h2 className="font-display text-[34px] sm:text-[38px] leading-[1.13] tracking-[-0.5px] text-[#172033]">
                Featured Residences
              </h2>
            </div>
            <Link
              href="/properties"
              className="inline-block border-b border-[#b89a5a] pb-2 text-[14px] font-bold text-[#172033] hover:text-[#785921] transition-colors self-start sm:self-auto"
            >
              VIEW ALL RESIDENCES →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[22px]">
            {FEATURED_HOME_CARDS.map((card) => {
              const isSaved = savedSlugs.includes(card.slug);
              return (
                <article
                  key={card.slug}
                  className="bg-white border border-[#ecece8] flex flex-col overflow-hidden group"
                >
                  <div className="relative h-[250px] w-full overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.name}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute top-4 left-4 bg-white px-2.5 py-1 text-[12px] font-bold tracking-[1px] uppercase text-[#172033]">
                      Featured
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSaved(card.slug)}
                      aria-label={`Save ${card.name}`}
                      className="absolute top-3.5 right-3.5 bg-[#ffffffeb] w-[34px] h-[37px] flex items-center justify-center text-[17px] text-[#172033] hover:bg-white cursor-pointer"
                    >
                      {isSaved ? "♥" : "♡"}
                    </button>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-[12px] font-bold tracking-[1.2px] uppercase text-[#785921] mb-1.5">
                      {card.location}
                    </p>
                    <h3 className="font-display text-[23px] leading-[1.13] text-[#172033] mb-2.5">
                      {card.name}
                    </h3>
                    <p className="text-[14px] leading-[1.45] text-[#5c697a] mb-6 flex-1">
                      {card.description}
                    </p>
                    <div className="pt-4 border-t border-[#e5e5e1] flex items-center justify-between text-[14px] font-bold">
                      <Link
                        href={`/properties/${card.slug}`}
                        className="text-[#172033] hover:text-[#785921] transition-colors"
                      >
                        Explore residences
                      </Link>
                      <Link
                        href={`/properties/${card.slug}`}
                        className="text-[#785921] hover:underline"
                      >
                        VIEW →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Our Townships */}
      <section className="w-full bg-[#172033] py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#d5bd88] mb-3">
                Live · Work · Play
              </p>
              <h2 className="font-display text-[34px] sm:text-[38px] leading-[1.13] tracking-[-0.5px] text-white">
                Explore Our Townships
              </h2>
            </div>
            <Link
              href="/townships"
              className="inline-block border-b border-[#b89a5a] pb-2 text-[14px] font-bold text-white hover:text-[#d5bd88] transition-colors self-start sm:self-auto"
            >
              EXPLORE ALL →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr_1fr] gap-[18px]">
            {HOME_TOWNSHIP_CARDS.map((township) => (
              <Link
                key={township.slug}
                href={`/townships/${township.slug}`}
                className="relative h-[338px] overflow-hidden group block"
              >
                <img
                  src={township.image}
                  alt={township.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101827]/75 via-[#101827]/20 to-transparent" />
                <div className="relative z-10 h-full p-6 flex flex-col justify-end">
                  <p className="text-[12px] font-bold tracking-[1.5px] uppercase text-[#d5bd88] mb-1.5">
                    {township.location}
                  </p>
                  <h3 className="font-display text-[27px] leading-[1.15] text-white mb-2">
                    {township.name}
                  </h3>
                  <p className="text-[14px] leading-[1.45] text-[#d3d8df]">
                    {township.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DarkFooter />
    </div>
  );
}
