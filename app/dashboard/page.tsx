"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { getManilaGreeting } from "@/lib/portal-data";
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

const QUICK_FILTERS = [
  { label: "Condominiums", href: "/properties?type=Condominium" },
  { label: "House & Lot", href: "/properties?type=House+%26+Lot" },
  { label: "Pre-selling", href: "/properties?status=Pre-selling" },
  { label: "Ready for Occupancy", href: "/properties?status=Ready+for+Occupancy" },
  { label: "Metro Manila", href: "/properties?location=Metro+Manila" },
];

const RECOMMENDED_SLOTS = [
  { slug: "arcovia-palazzo", spanClass: "lg:col-span-6" },
  { slug: "maple-grove", spanClass: "lg:col-span-3" },
  { slug: "the-albany", spanClass: "lg:col-span-3" },
] as const;

const POPULAR_TOWNSHIP_SLUGS = [
  "eastwood-city",
  "uptown-bonifacio",
  "iloilo-business-park",
  "capital-town",
] as const;

const subscribeNoop = () => () => {};

export default function DashboardPage() {
  const router = useRouter();
  const {
    properties,
    townships,
    userName,
    savedSlugs,
    toggleSaved,
    compareSlugs,
    toggleCompare,
    setShortlistOpen,
    scheduledViewings,
    reservationsList,
    paymentsList,
  } = usePortal();
  const activeBookings = reservationsList.filter((r) => r.status !== "Cancelled");
  const greeting = useSyncExternalStore(
    subscribeNoop,
    () => getManilaGreeting(),
    () => "Welcome back"
  );

  const recommended = RECOMMENDED_SLOTS.flatMap(({ slug, spanClass }, idx) => {
    const prop = properties.find((p) => p.slug === slug) ?? properties[idx];
    if (!prop) return [];
    return [
      {
        slug: prop.slug,
        badge: prop.badge,
        location: prop.location,
        name: prop.name,
        meta: `${prop.type} · ${prop.unitsRange}`,
        priceLabel: `From ${prop.startingPrice}`,
        image: prop.catalogImage,
        spanClass,
      },
    ];
  });

  const popularTownships = POPULAR_TOWNSHIP_SLUGS.flatMap((slug, idx) => {
    const town = townships.find((t) => t.slug === slug) ?? townships[idx];
    if (!town) return [];
    return [
      {
        slug: town.slug,
        location: town.location,
        name: town.name,
        image: town.dashboardImage,
      },
    ];
  });
  const [query, setQuery] = useState("");
  const firstName = userName.split(/\s+/)[0] || "Juan";
  const nextViewing = scheduledViewings[0] ?? null;
  const nextViewingPropertyName = nextViewing
    ? properties.find((p) => p.slug === nextViewing.propertySlug)?.name ??
      nextViewing.propertyName
    : "";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/properties?q=${encodeURIComponent(trimmed)}` : "/properties"
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="discover" showHeart />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        {/* Welcome Row */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <EyebrowPill className="mb-5">Customer Dashboard</EyebrowPill>
              <h1 className="font-display text-[42px] sm:text-[54px] leading-[1.06] text-[#151b26] mb-3">
                {greeting}, <span className="italic text-[#785921]">{firstName}.</span>
              </h1>
              <p className="text-[15px] text-[#5b6472]">
                Discover a residence that fits the way you live.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <MagneticLink href="/account" variant="primary">
                My Reservations ({activeBookings.length})
              </MagneticLink>
              <MagneticLink href="/account?tab=profile" variant="outline">
                View My Profile
              </MagneticLink>
            </div>
          </div>
        </Reveal>

        {/* Double-Bezel Search Panel */}
        <Reveal delay={80} className="mb-20">
          <BezelCard variant="dark" innerClassName="relative p-7 sm:p-11 overflow-hidden">
            <div className="hidden md:block absolute right-[-50px] -top-[160px] w-[360px] h-[360px] rounded-[50px] ring-1 ring-[#d4bc8b]/20 pointer-events-none" />
            <div className="hidden md:block absolute right-[80px] -top-[90px] w-[240px] h-[240px] rounded-[50px] ring-1 ring-[#d4bc8b]/10 pointer-events-none" />

            <div className="relative z-10">
              <h2 className="font-display text-[28px] sm:text-[34px] leading-[1.12] text-white mb-6">
                What are you <span className="italic text-[#d4bc8b]">looking for?</span>
              </h2>

              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-3 mb-6"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by property, township, or location"
                  className="flex-1 h-[54px] px-5 rounded-full bg-white text-[14px] text-[#151b26] placeholder:text-[#5b6472] focus:outline-none"
                />
                <MagneticButton type="submit" variant="gold">
                  Search
                </MagneticButton>
              </form>

              <div className="flex flex-wrap gap-2">
                {QUICK_FILTERS.map((filter) => (
                  <Link
                    key={filter.label}
                    href={filter.href}
                    className={`rounded-full ring-1 ring-white/15 hover:ring-[#d4bc8b] hover:text-white px-4 py-2 text-[12px] text-white/75 ${SPRING_EASE}`}
                  >
                    {filter.label}
                  </Link>
                ))}
              </div>
            </div>
          </BezelCard>
        </Reveal>

        {/* Recommended Residences: Asymmetrical Bento */}
        <section className="mb-24">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26]">
                  Recommended <span className="italic text-[#785921]">Residences</span>
                </h2>
              </div>
              <MagneticLink href="/properties" variant="outline">
                View All Properties
              </MagneticLink>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {recommended.map((item, idx) => {
              const isSaved = savedSlugs.includes(item.slug);
              const isCompared = compareSlugs.includes(item.slug);
              return (
                <Reveal
                  key={item.slug}
                  delay={idx * 80}
                  className={`col-span-1 ${item.spanClass}`}
                >
                  <BezelCard variant="light" className="h-full" innerClassName="h-full flex flex-col group">
                    <div className="relative h-[240px] w-full overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                      />
                      <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-medium tracking-[0.18em] uppercase text-[#151b26]">
                        {item.badge}
                      </span>
                      <div className="absolute top-4 right-4 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.slug)}
                          aria-label={`Compare ${item.name}`}
                          className={`rounded-full px-2.5 h-9 flex items-center gap-1 text-[11px] font-medium cursor-pointer active:scale-95 ${SPRING_EASE} ${
                            isCompared
                              ? "bg-[#151b26] text-white"
                              : "bg-white/90 text-[#151b26] hover:bg-white"
                          }`}
                        >
                          <Scales size={13} weight="light" />
                          <span className="hidden sm:inline">
                            {isCompared ? "Comparing" : "Compare"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(item.slug)}
                          aria-label={`Save ${item.name}`}
                          className={`rounded-full bg-white/90 w-9 h-9 flex items-center justify-center hover:bg-white cursor-pointer active:scale-95 ${SPRING_EASE} ${
                            isSaved ? "text-[#b5945b]" : "text-[#151b26]"
                          }`}
                        >
                          <Heart size={16} weight={isSaved ? "fill" : "light"} />
                        </button>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#785921] mb-1.5">
                        {item.location}
                      </p>
                      <h3 className="font-display text-[25px] leading-[1.1] text-[#151b26] mb-1.5">
                        {item.name}
                      </h3>
                      <p className="text-[13px] text-[#5b6472] mb-6 flex-1">
                        {item.meta}
                      </p>
                      <div className="pt-4 border-t border-[#151b26]/[0.07] flex items-center justify-between">
                        <span className="font-price text-[15px] text-[#151b26]">
                          {item.priceLabel}
                        </span>
                        <Link
                          href={`/properties/${item.slug}`}
                          className={`group/btn inline-flex items-center gap-2 rounded-full bg-[#151b26]/[0.04] pl-3.5 pr-1.5 py-1 text-[12px] font-medium text-[#785921] hover:bg-[#151b26] hover:text-white active:scale-[0.98] ${SPRING_EASE}`}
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
                  </BezelCard>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Lower Bento Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <Reveal className="lg:col-span-7">
            <BezelCard variant="light" className="h-full" innerClassName="p-7 sm:p-9 h-full">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
                <div>
                  <h2 className="font-display text-[30px] leading-[1.12] text-[#151b26]">
                    Popular Townships
                  </h2>
                </div>
                <Link
                  href="/townships"
                  className="text-[12px] font-medium tracking-[0.14em] uppercase text-[#785921] hover:underline"
                >
                  View All →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {popularTownships.map((township) => (
                  <Link
                    key={township.slug}
                    href={`/townships/${township.slug}`}
                    className="relative h-[142px] rounded-2xl overflow-hidden group block"
                  >
                    <img
                      src={township.image}
                      alt={township.name}
                      className={`absolute inset-0 w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.04]`}
                    />
                    <div className="relative z-10 h-full p-5 flex flex-col justify-end bg-gradient-to-t from-[#0e131b]/80 via-[#0e131b]/20 to-transparent">
                      <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#d4bc8b]">
                        {township.location}
                      </p>
                      <p className="font-display text-[21px] text-white">
                        {township.name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </BezelCard>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-5">
            <BezelCard variant="dark" className="h-full" innerClassName="p-7 sm:p-9 h-full flex flex-col justify-between">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#d4bc8b] mb-3">
                  {nextViewing ? "Upcoming Viewing" : "Buyer Concierge"}
                </p>
                <h2 className="font-display text-[30px] leading-[1.12] text-white mb-3">
                  {nextViewing ? (
                    <>
                      {nextViewingPropertyName}{" "}
                      <span className="italic text-[#d4bc8b]">booked.</span>
                    </>
                  ) : (
                    <>
                      Your property journey{" "}
                      <span className="italic text-[#d4bc8b]">continues.</span>
                    </>
                  )}
                </h2>
                <p className="text-[14px] leading-[1.6] text-white/70 mb-8">
                  {nextViewing
                    ? `${nextViewing.visitMode} scheduled for ${nextViewing.visitDate} at ${nextViewing.visitTime}. Your specialist will confirm site pass details shortly.`
                    : "You have no upcoming viewing yet. Pick a residence to book an in-person or virtual viewing with a specialist."}
                </p>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-4 py-5 border-y border-white/10 mb-7">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                      Saved Shortlist
                    </p>
                    <button
                      type="button"
                      onClick={() => setShortlistOpen(true)}
                      className="text-[14px] font-medium text-white hover:text-[#d4bc8b] cursor-pointer text-left"
                    >
                      {savedSlugs.length}{" "}
                      {savedSlugs.length === 1 ? "property" : "properties"} saved
                    </button>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                      Account Activity
                    </p>
                    <Link
                      href="/account?tab=payments"
                      className="text-[14px] font-medium text-white hover:text-[#d4bc8b] block"
                    >
                      {activeBookings.length} booking · {paymentsList.length} payment
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <MagneticLink href="/properties" variant="gold" className="flex-1">
                    Explore Residences
                  </MagneticLink>
                  <MagneticLink href="/account?tab=viewings" variant="ghost-dark">
                    Viewings ({scheduledViewings.length})
                  </MagneticLink>
                </div>
              </div>
            </BezelCard>
          </Reveal>
        </section>
      </main>

      <PortalFooter rightText="© 2026 Megaworld Corporation" />
    </div>
  );
}
