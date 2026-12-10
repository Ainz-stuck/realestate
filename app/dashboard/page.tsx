"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";

const QUICK_FILTERS = [
  { label: "Condominiums", href: "/properties?type=Condominium" },
  { label: "House & Lot", href: "/properties?type=House+%26+Lot" },
  { label: "Pre-selling", href: "/properties?status=Pre-selling" },
  { label: "Ready for Occupancy", href: "/properties?status=Ready+for+Occupancy" },
  { label: "Metro Manila", href: "/properties?location=Metro+Manila" },
];

const RECOMMENDED = [
  {
    slug: "arcovia-city",
    badge: "Pre-selling",
    location: "Pasig City",
    name: "ArcoVia City",
    meta: "Condominium · 1–3 Bedrooms",
    priceLabel: "From ₱8.9M",
    image: "/assets/5ec84e29b15d8559.png",
  },
  {
    slug: "maple-grove",
    badge: "Featured",
    location: "Cavite",
    name: "Maple Grove",
    meta: "Residential Community · House & Lot",
    priceLabel: "Explore homes",
    image: "/assets/dd744bf015ef69b8.png",
  },
  {
    slug: "forbes-town-residences",
    badge: "New",
    location: "Taguig City",
    name: "Forbes Town",
    meta: "Luxury Residences · 1–3 Bedrooms",
    priceLabel: "Explore residences",
    image: "/assets/42a29ac796f1dec5.png",
  },
];

const POPULAR_TOWNSHIPS = [
  {
    slug: "eastwood-city",
    location: "Quezon City",
    name: "Eastwood City",
    image: "/assets/d383e4bf03f9e88e.png",
  },
  {
    slug: "arcovia-city",
    location: "Pasig City",
    name: "ArcoVia City",
    image: "/assets/c320b45a00f631db.png",
  },
  {
    slug: "forbes-town",
    location: "Taguig City",
    name: "Forbes Town",
    image: "/assets/86e405064a779d20.png",
  },
  {
    slug: "maple-grove",
    location: "Cavite",
    name: "Maple Grove",
    image: "/assets/f31326a9a1ee294f.png",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { userName, savedSlugs, toggleSaved } = usePortal();
  const [query, setQuery] = useState("");
  const firstName = userName.split(/\s+/)[0] || "Juan";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/properties?q=${encodeURIComponent(trimmed)}` : "/properties"
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f6f3]">
      <PortalHeader active="discover" showHeart />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-12">
        {/* Welcome Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
              Customer Dashboard
            </p>
            <h1 className="font-display text-[32px] sm:text-[35px] leading-[1.14] text-[#172033] mb-2">
              Good morning, {firstName}.
            </h1>
            <p className="text-[14px] text-[#576375]">
              Discover a residence that fits the way you live.
            </p>
          </div>
          <Link
            href="/reservations/confirmation"
            className="text-[14px] font-bold text-[#785921] hover:underline self-start sm:self-auto"
          >
            VIEW MY PROFILE →
          </Link>
        </div>

        {/* Search Panel */}
        <section className="relative bg-[#172033] p-7 sm:p-9 mb-12 overflow-hidden">
          <div className="hidden md:block absolute right-[-60px] -top-[170px] w-[390px] h-[390px] rounded-[50px] border border-[#d8c08c2e] pointer-events-none" />
          <div className="hidden md:block absolute right-[70px] -top-[100px] w-[260px] h-[260px] rounded-[50px] border border-[#d8c08c1f] pointer-events-none" />

          <div className="relative z-10">
            <h2 className="font-display text-[24px] leading-[1.13] text-white mb-5">
              What are you looking for?
            </h2>

            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2.5 mb-5"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by property, township, or location"
                className="flex-1 h-[56px] px-4 bg-white text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#b89a5a] hover:bg-[#a6894b] transition-colors h-[56px] sm:w-[145px] px-6 text-[14px] font-bold text-white cursor-pointer"
              >
                SEARCH
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {QUICK_FILTERS.map((filter) => (
                <Link
                  key={filter.label}
                  href={filter.href}
                  className="border border-[#ffffff33] hover:border-[#d8c08c] hover:text-white transition-colors px-3.5 py-2 text-[12px] text-[#c9ced7]"
                >
                  {filter.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Recommended Residences */}
        <section className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-1.5">
                Curated for you
              </p>
              <h2 className="font-display text-[27px] leading-[1.15] text-[#172033]">
                Recommended Residences
              </h2>
            </div>
            <Link
              href="/properties"
              className="border-b border-[#b89a5a] pb-1 text-[12px] font-bold text-[#172033] hover:text-[#785921] self-start sm:self-auto"
            >
              VIEW ALL PROPERTIES →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px]">
            {RECOMMENDED.map((item) => {
              const isSaved = savedSlugs.includes(item.slug);
              return (
                <article
                  key={item.slug}
                  className="bg-white border border-[#e5e5e1] flex flex-col overflow-hidden group"
                >
                  <div className="relative h-[215px] w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute top-3.5 left-3.5 bg-white px-2.5 py-1 text-[12px] font-bold tracking-[0.8px] uppercase text-[#172033]">
                      {item.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSaved(item.slug)}
                      aria-label={`Save ${item.name}`}
                      className="absolute top-3.5 right-3.5 bg-[#fffffff0] w-[36px] h-[33px] flex items-center justify-center text-[15px] text-[#172033] hover:bg-white cursor-pointer"
                    >
                      {isSaved ? "♥" : "♡"}
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-[12px] font-bold tracking-[1.3px] uppercase text-[#785921] mb-1">
                      {item.location}
                    </p>
                    <h3 className="font-display text-[20px] leading-[1.1] text-[#172033] mb-1.5">
                      {item.name}
                    </h3>
                    <p className="text-[12px] text-[#576375] mb-5 flex-1">
                      {item.meta}
                    </p>
                    <div className="pt-3.5 border-t border-[#e5e5e1] flex items-center justify-between">
                      <span className="text-[14px] font-bold text-[#172033]">
                        {item.priceLabel}
                      </span>
                      <Link
                        href={`/properties/${item.slug}`}
                        className="text-[12px] font-bold text-[#785921] hover:underline"
                      >
                        VIEW →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Lower Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5 items-start">
          {/* Popular Townships */}
          <div className="bg-white border border-[#e5e5e1] p-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-1.5">
                  Explore communities
                </p>
                <h2 className="font-display text-[27px] leading-[1.15] text-[#172033]">
                  Popular Townships
                </h2>
              </div>
              <Link
                href="/townships"
                className="border-b border-[#b89a5a] pb-1 text-[12px] font-bold text-[#172033] hover:text-[#785921]"
              >
                VIEW ALL →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {POPULAR_TOWNSHIPS.map((township) => (
                <Link
                  key={township.slug}
                  href={`/townships/${township.slug}`}
                  className="relative h-[127px] overflow-hidden group block"
                >
                  <img
                    src={township.image}
                    alt={township.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="relative z-10 h-full p-4 flex flex-col justify-end bg-gradient-to-t from-[#101827]/70 via-transparent to-transparent">
                    <p className="text-[12px] font-bold tracking-[1.2px] uppercase text-[#d8c08c]">
                      {township.location}
                    </p>
                    <p className="font-display text-[17px] text-white">
                      {township.name}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming Viewing Panel */}
          <div className="bg-[#172033] p-6 sm:p-7 text-white">
            <p className="text-[12px] font-bold tracking-[2px] uppercase text-[#d8c08c] mb-3">
              Upcoming Viewing
            </p>
            <h2 className="font-display text-[24px] leading-[1.13] text-white mb-2.5">
              Your property journey continues.
            </h2>
            <p className="text-[14px] leading-[1.45] text-[#bfc6d0] mb-6">
              You have no upcoming viewing yet. Find a residence and schedule a private viewing with one of our property specialists.
            </p>

            <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#ffffff1f] mb-5">
              <div>
                <p className="text-[12px] tracking-[1px] uppercase text-[#c2ccdb] mb-1">
                  Status
                </p>
                <p className="text-[14px] font-semibold text-white">
                  Ready to explore
                </p>
              </div>
              <div>
                <p className="text-[12px] tracking-[1px] uppercase text-[#c2ccdb] mb-1">
                  Next step
                </p>
                <p className="text-[14px] font-semibold text-white">
                  Find a property
                </p>
              </div>
            </div>

            <Link
              href="/properties"
              className="border border-[#b89a5a] hover:bg-[#b89a5a] hover:text-white transition-colors h-[43px] w-full flex items-center justify-center text-[12px] font-bold text-[#d8c08c]"
            >
              EXPLORE RESIDENCES
            </Link>
          </div>
        </section>
      </main>

      <PortalFooter rightText="© 2026 Megaworld Corporation" />
    </div>
  );
}
