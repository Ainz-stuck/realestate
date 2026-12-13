"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
import {
  cancelReservationAction,
} from "@/lib/portal-actions";
import {
  formatPeso,
  type PropertyItem,
  type TownshipItem,
} from "@/lib/portal-data";
import type {
  PaymentItem,
  ReservationItem,
  ViewingRequestItem,
} from "@/lib/portal-queries";

const QUICK_FILTERS = [
  { label: "Condominiums", href: "/properties?type=Condominium" },
  { label: "House & Lot", href: "/properties?type=House+%26+Lot" },
  { label: "Pre-selling", href: "/properties?status=Pre-selling" },
  {
    label: "Ready for Occupancy",
    href: "/properties?status=Ready+for+Occupancy",
  },
  { label: "Metro Manila", href: "/properties?location=Metro+Manila" },
];

const RECOMMENDED_SLUGS = ["arcovia-palazzo", "maple-grove", "the-albany"];
const POPULAR_TOWNSHIP_SLUGS = [
  "eastwood-city",
  "uptown-bonifacio",
  "iloilo-business-park",
  "capital-town",
];

interface DashboardViewProps {
  properties: PropertyItem[];
  townships: TownshipItem[];
  firstNameFallback: string;
  reservations: ReservationItem[];
  payments: PaymentItem[];
  viewings: ViewingRequestItem[];
}

export function DashboardView({
  properties,
  townships,
  firstNameFallback,
  reservations,
  payments,
  viewings,
}: DashboardViewProps) {
  const router = useRouter();
  const { userName, savedSlugs, toggleSaved } = usePortal();
  const [query, setQuery] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  const resolvedName = (userName || firstNameFallback || "Buyer").trim();
  const firstName = resolvedName.split(/\s+/)[0] || "Buyer";

  const recommended = RECOMMENDED_SLUGS.map((slug) =>
    properties.find((p) => p.slug === slug)
  ).filter((p): p is PropertyItem => Boolean(p));

  const displayRecommended =
    recommended.length > 0 ? recommended : properties.slice(0, 3);

  const popularTownships = POPULAR_TOWNSHIP_SLUGS.map((slug) =>
    townships.find((t) => t.slug === slug)
  ).filter((t): t is TownshipItem => Boolean(t));

  const displayTownships =
    popularTownships.length > 0 ? popularTownships : townships.slice(0, 4);

  const activeReservations = reservations.filter(
    (r) => r.status !== "Cancelled"
  );
  const latestReservation = activeReservations[0] ?? null;
  const latestPaymentForActive = latestReservation
    ? payments.find((p) => p.reservationId === latestReservation.id) ?? null
    : null;
  const activeViewings = viewings.filter((v) => v.status !== "Cancelled");
  const latestViewing = activeViewings[0] ?? null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/properties?q=${encodeURIComponent(trimmed)}` : "/properties"
    );
  };

  const handleCancelReservation = async (reservationId: string) => {
    setActionError("");
    setCancellingId(reservationId);
    const result = await cancelReservationAction(reservationId);
    setCancellingId(null);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    router.refresh();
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
                Good morning,{" "}
                <span className="italic text-[#785921]">{firstName}.</span>
              </h1>
              <p className="text-[15px] text-[#5b6472]">
                Discover a residence that fits the way you live.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <MagneticLink href="/reservations/confirmation" variant="outline">
                My Reservations
              </MagneticLink>
              <MagneticLink href="/payment/receipt" variant="outline">
                Payment Receipts
              </MagneticLink>
            </div>
          </div>
        </Reveal>

        {actionError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-[13px] text-red-700"
          >
            {actionError}
          </div>
        )}

        {/* Double-Bezel Search Panel */}
        <Reveal delay={80} className="mb-20">
          <BezelCard
            variant="dark"
            innerClassName="relative p-7 sm:p-11 overflow-hidden"
          >
            <div className="hidden md:block absolute right-[-50px] -top-[160px] w-[360px] h-[360px] rounded-[50px] ring-1 ring-[#d4bc8b]/20 pointer-events-none" />
            <div className="hidden md:block absolute right-[80px] -top-[90px] w-[240px] h-[240px] rounded-[50px] ring-1 ring-[#d4bc8b]/10 pointer-events-none" />

            <div className="relative z-10">
              <h2 className="font-display text-[28px] sm:text-[34px] leading-[1.12] text-white mb-6">
                What are you{" "}
                <span className="italic text-[#d4bc8b]">looking for?</span>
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
                  aria-label="Search by property, township, or location"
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

        {/* Recommended Residences — Asymmetrical Bento */}
        <section className="mb-24">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <EyebrowPill className="mb-4">Curated for you</EyebrowPill>
                <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.1] text-[#151b26]">
                  Recommended{" "}
                  <span className="italic text-[#785921]">Residences</span>
                </h2>
              </div>
              <MagneticLink href="/properties" variant="outline">
                View All Properties
              </MagneticLink>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {displayRecommended.map((item, idx) => {
              const isSaved = savedSlugs.includes(item.slug);
              const spanClass = idx === 0 ? "lg:col-span-6" : "lg:col-span-3";
              return (
                <Reveal
                  key={item.slug}
                  delay={idx * 80}
                  className={`col-span-1 ${spanClass}`}
                >
                  <BezelCard
                    variant="light"
                    className="h-full"
                    innerClassName="h-full flex flex-col group"
                  >
                    <div className="relative h-[240px] w-full overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                      />
                      <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-medium tracking-[0.18em] uppercase text-[#151b26]">
                        {item.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.slug)}
                        aria-label={`Save ${item.name}`}
                        className={`absolute top-4 right-4 rounded-full bg-white/90 w-9 h-9 flex items-center justify-center text-[15px] hover:bg-white cursor-pointer active:scale-95 ${SPRING_EASE} ${
                          isSaved ? "text-[#b5945b]" : "text-[#151b26]"
                        }`}
                      >
                        {isSaved ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#785921] mb-1.5">
                        {item.location}
                      </p>
                      <h3 className="font-display text-[25px] leading-[1.1] text-[#151b26] mb-1.5">
                        {item.name}
                      </h3>
                      <p className="text-[13px] text-[#5b6472] mb-6 flex-1">
                        {item.type} · {item.unitsRange}
                      </p>
                      <div className="pt-4 border-t border-[#151b26]/[0.07] flex items-center justify-between">
                        <span className="font-price text-[15px] text-[#151b26]">
                          {item.startingPrice}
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
            <BezelCard
              variant="light"
              className="h-full"
              innerClassName="p-7 sm:p-9 h-full"
            >
              <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
                <div>
                  <EyebrowPill className="mb-3">Explore communities</EyebrowPill>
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
                {displayTownships.map((township) => (
                  <Link
                    key={township.slug}
                    href={`/townships/${township.slug}`}
                    className="relative h-[142px] rounded-2xl overflow-hidden group block"
                  >
                    <img
                      src={township.dashboardImage || township.image}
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
            <BezelCard
              variant="dark"
              className="h-full"
              innerClassName="p-7 sm:p-9 h-full flex flex-col justify-between"
            >
              {latestReservation ? (
                <>
                  <div>
                    <EyebrowPill tone="dark" className="mb-5">
                      Active Reservation · {latestReservation.referenceNo}
                    </EyebrowPill>
                    <h2 className="font-display text-[30px] leading-[1.12] text-white mb-3">
                      {latestReservation.propertyName}{" "}
                      <span className="italic text-[#d4bc8b]">
                        {latestReservation.unitCode}
                      </span>
                    </h2>
                    <p className="text-[14px] leading-[1.6] text-white/70 mb-8">
                      {latestReservation.sectionLabel} ·{" "}
                      {latestReservation.unitType} ({latestReservation.areaSqm}{" "}
                      sqm).{" "}
                      {latestPaymentForActive
                        ? `Payment ${latestPaymentForActive.referenceNo} is ${latestPaymentForActive.status.toLowerCase()}.`
                        : "Submit your reservation fee payment proof to confirm your unit allocation."}
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-2 gap-4 py-5 border-y border-white/10 mb-7">
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                          Status
                        </p>
                        <p className="text-[14px] font-medium text-white">
                          {latestReservation.status}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                          Unit Price
                        </p>
                        <p className="font-price text-[15px] font-medium text-[#d4bc8b]">
                          {formatPeso(latestReservation.unitPrice)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <MagneticLink
                        href={
                          latestPaymentForActive
                            ? `/payment/receipt?payment=${encodeURIComponent(latestPaymentForActive.id)}`
                            : `/payment?reservation=${encodeURIComponent(latestReservation.id)}`
                        }
                        variant="gold"
                        className="flex-1"
                      >
                        {latestPaymentForActive
                          ? "View Receipt"
                          : "Pay Reservation Fee"}
                      </MagneticLink>
                      {latestReservation.status === "Pending Verification" && (
                        <button
                          type="button"
                          disabled={cancellingId === latestReservation.id}
                          onClick={() =>
                            handleCancelReservation(latestReservation.id)
                          }
                          className={`rounded-full px-5 py-3 text-[12px] font-medium ring-1 ring-white/25 text-white/85 hover:bg-white/10 cursor-pointer disabled:opacity-50 ${SPRING_EASE}`}
                        >
                          {cancellingId === latestReservation.id
                            ? "Cancelling..."
                            : "Cancel Hold"}
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : latestViewing ? (
                <>
                  <div>
                    <EyebrowPill tone="dark" className="mb-5">
                      Upcoming Viewing
                    </EyebrowPill>
                    <h2 className="font-display text-[30px] leading-[1.12] text-white mb-3">
                      {latestViewing.propertyName}{" "}
                      <span className="italic text-[#d4bc8b]">scheduled.</span>
                    </h2>
                    <p className="text-[14px] leading-[1.6] text-white/70 mb-8">
                      Private viewing requested for{" "}
                      {latestViewing.preferredDate} ({latestViewing.preferredTime}
                      ). Our property specialist will meet you on-site or
                      connect via live concierge chat.
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-2 gap-4 py-5 border-y border-white/10 mb-7">
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                          Status
                        </p>
                        <p className="text-[14px] font-medium text-white">
                          {latestViewing.status}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                          Schedule
                        </p>
                        <p className="text-[14px] font-medium text-white">
                          {latestViewing.preferredDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <MagneticLink
                        href={`/reservations?property=${encodeURIComponent(latestViewing.propertySlug)}`}
                        variant="gold"
                        className="flex-1"
                      >
                        Reserve a Unit
                      </MagneticLink>
                      <MagneticLink
                        href="/support"
                        variant="outline"
                        className="flex-1 border-white/25 text-white hover:bg-white/10"
                      >
                        Chat Specialist
                      </MagneticLink>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <EyebrowPill tone="dark" className="mb-5">
                      Upcoming Viewing
                    </EyebrowPill>
                    <h2 className="font-display text-[30px] leading-[1.12] text-white mb-3">
                      Your property journey{" "}
                      <span className="italic text-[#d4bc8b]">continues.</span>
                    </h2>
                    <p className="text-[14px] leading-[1.6] text-white/70 mb-8">
                      You have no upcoming viewing yet. Find a residence and
                      schedule a private viewing with one of our property
                      specialists.
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-2 gap-4 py-5 border-y border-white/10 mb-7">
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                          Status
                        </p>
                        <p className="text-[14px] font-medium text-white">
                          Ready to explore
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                          Next step
                        </p>
                        <p className="text-[14px] font-medium text-white">
                          Find a property
                        </p>
                      </div>
                    </div>

                    <MagneticLink
                      href="/properties"
                      variant="gold"
                      className="w-full"
                    >
                      Explore Residences
                    </MagneticLink>
                  </div>
                </>
              )}
            </BezelCard>
          </Reveal>
        </section>

        {(reservations.length > 0 || viewings.length > 0) && (
          <section className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-7">
            <BezelCard variant="light" innerClassName="p-7 sm:p-8">
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="font-display text-[24px] text-[#151b26]">
                  My Reservations ({reservations.length})
                </h2>
                <Link
                  href="/reservations"
                  className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#785921] hover:underline"
                >
                  New Hold →
                </Link>
              </div>
              {reservations.length === 0 ? (
                <p className="text-[13px] text-[#5b6472]">
                  No unit reservations yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {reservations.slice(0, 4).map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-[#151b26]/[0.08] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#785921]">
                          {r.referenceNo} · {r.status}
                        </p>
                        <p className="font-display text-[19px] text-[#151b26]">
                          {r.propertyName} — {r.unitCode}
                        </p>
                        <p className="font-price text-[13px] text-[#5b6472]">
                          {formatPeso(r.unitPrice)} · Fee:{" "}
                          {formatPeso(r.reservationFee)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.status !== "Cancelled" && (
                          <Link
                            href={`/payment?reservation=${encodeURIComponent(r.id)}`}
                            className="rounded-full bg-[#151b26] px-4 py-2 text-[11px] font-medium text-white hover:bg-[#785921]"
                          >
                            Payment
                          </Link>
                        )}
                        {r.status === "Pending Verification" && (
                          <button
                            type="button"
                            disabled={cancellingId === r.id}
                            onClick={() => handleCancelReservation(r.id)}
                            className="rounded-full ring-1 ring-[#151b26]/20 px-3.5 py-2 text-[11px] font-medium text-[#5b6472] hover:text-red-700 hover:ring-red-300 cursor-pointer disabled:opacity-50"
                          >
                            {cancellingId === r.id ? "..." : "Cancel"}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </BezelCard>

            <BezelCard variant="light" innerClassName="p-7 sm:p-8">
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="font-display text-[24px] text-[#151b26]">
                  Viewing Requests ({viewings.length})
                </h2>
                <Link
                  href="/support"
                  className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#785921] hover:underline"
                >
                  Live Support →
                </Link>
              </div>
              {viewings.length === 0 ? (
                <p className="text-[13px] text-[#5b6472]">
                  Schedule a private tour from any property detail page.
                </p>
              ) : (
                <div className="space-y-3">
                  {viewings.slice(0, 4).map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl border border-[#151b26]/[0.08] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#785921]">
                          {v.status}
                        </p>
                        <p className="font-display text-[19px] text-[#151b26]">
                          {v.propertyName}
                        </p>
                        <p className="text-[12.5px] text-[#5b6472]">
                          {v.preferredDate} · {v.preferredTime}
                        </p>
                      </div>
                      <Link
                        href={`/properties/${v.propertySlug}`}
                        className="rounded-full ring-1 ring-[#151b26]/20 px-4 py-2 text-[11px] font-medium text-[#151b26] hover:bg-[#151b26] hover:text-white"
                      >
                        View Residence
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </BezelCard>
          </section>
        )}
      </main>

      <PortalFooter rightText="© 2026 Megaworld Corporation" />
    </div>
  );
}
