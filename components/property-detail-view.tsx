"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { createViewingRequestAction } from "@/lib/portal-actions";
import type { PropertyItem, TownshipItem } from "@/lib/portal-data";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

export function PropertyDetailView({
  property,
  township,
  availableUnitsCount,
}: {
  property: PropertyItem;
  township?: TownshipItem;
  availableUnitsCount: number;
}) {
  const router = useRouter();
  const { userId, savedSlugs, toggleSaved, setSelectedPropertySlug } = usePortal();
  const isSaved = savedSlugs.includes(property.slug);

  const gallerySlides = [
    { label: `01 / 04 · ${property.name}`, src: property.heroImage },
    {
      label: `02 / 04 · ${township?.name ?? "Township Estate"}`,
      src: township?.heroImage ?? "/assets/mw-mckinley-west.webp",
    },
    { label: "03 / 04 · Architectural Perspective", src: "/assets/mw-uptown-bonifacio.webp" },
    { label: "04 / 04 · Lifestyle & Greens", src: "/assets/mw-arden-estate.webp" },
  ];

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [viewingOpen, setViewingOpen] = useState(false);
  const [viewingDate, setViewingDate] = useState("");
  const [viewingTime, setViewingTime] = useState("10:00 AM");
  const [viewingNotes, setViewingNotes] = useState("");
  const [viewingStatus, setViewingStatus] = useState("");
  const [viewingError, setViewingError] = useState("");
  const [submittingViewing, setSubmittingViewing] = useState(false);

  const handleReserve = () => {
    setSelectedPropertySlug(property.slug);
    router.push(`/reservations?property=${encodeURIComponent(property.slug)}`);
  };

  const handleOpenViewing = () => {
    setSelectedPropertySlug(property.slug);
    if (!userId) {
      router.push(
        `/sign-in?next=${encodeURIComponent(`/properties/${property.slug}`)}`
      );
      return;
    }
    if (!viewingDate) {
      setViewingDate(
        new Date(Date.now() + 86_400_000 * 3).toISOString().slice(0, 10)
      );
    }
    setViewingError("");
    setViewingOpen(true);
  };

  const handleSubmitViewing = async (e: React.FormEvent) => {
    e.preventDefault();
    setViewingError("");
    setSubmittingViewing(true);
    const res = await createViewingRequestAction({
      propertySlug: property.slug,
      preferredDate: viewingDate,
      preferredTime: viewingTime,
      notes: viewingNotes,
    });
    setSubmittingViewing(false);
    if (!res.ok) {
      setViewingError(res.error);
      return;
    }
    setViewingOpen(false);
    setViewingNotes("");
    setViewingStatus(
      `Private viewing requested for ${viewingDate} at ${viewingTime}.`
    );
    setTimeout(() => setViewingStatus(""), 5000);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="properties" showHeart />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <nav className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#5b6472] mb-6">
          <Link href="/properties" className="hover:text-[#151b26]">
            Properties
          </Link>
          <span className="text-[#b5945b]">›</span>
          <Link
            href={`/townships/${property.townshipSlug}`}
            className="hover:text-[#151b26]"
          >
            {property.cityTag}
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26] font-medium">{property.name}</span>
        </nav>

        {/* Property Hero Split */}
        <Reveal className="mb-12">
          <BezelCard variant="light" innerClassName="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 relative h-[360px] sm:h-[520px] overflow-hidden">
              <img
                src={property.heroImage}
                alt={property.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-6 left-6 rounded-full bg-white/90 px-3.5 py-1 text-[10px] font-medium tracking-[0.2em] uppercase text-[#151b26]">
                {property.badge}
              </span>
              <button
                type="button"
                onClick={() => toggleSaved(property.slug)}
                aria-label={`Save ${property.name}`}
                className={`absolute top-6 right-6 rounded-full bg-white/90 w-10 h-10 flex items-center justify-center text-[17px] hover:bg-white cursor-pointer ${SPRING_EASE} ${
                  isSaved ? "text-[#b5945b]" : "text-[#151b26]"
                }`}
              >
                {isSaved ? "♥" : "♡"}
              </button>
              <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                className={`absolute bottom-6 left-6 rounded-full bg-[#151b26]/85 hover:bg-[#151b26] px-5 py-2.5 text-[11px] font-medium tracking-[0.14em] uppercase text-white cursor-pointer ${SPRING_EASE}`}
              >
                01 / 04 · View Gallery
              </button>
            </div>

            <div className="lg:col-span-5 p-8 sm:p-11 flex flex-col justify-between">
              <div>
                <EyebrowPill className="mb-4">{property.location}</EyebrowPill>
                <h1 className="font-display text-[40px] sm:text-[48px] leading-[1.04] text-[#151b26] mb-4">
                  {property.name}
                </h1>
                <p className="text-[14px] leading-[1.6] text-[#5b6472] mb-8">
                  {property.description}
                </p>

                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Indicative guide price
                </p>
                <p className="font-price text-[30px] leading-none text-[#151b26] mb-1.5">
                  {property.startingPrice}
                </p>
                <p className="text-[11px] text-[#5b6472] mb-8">
                  {availableUnitsCount} available options · {property.status}
                </p>

                <div className="grid grid-cols-3 border-y border-[#151b26]/[0.08] py-4 mb-8">
                  <div className="pr-3 border-r border-[#151b26]/[0.08]">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                      Type
                    </p>
                    <p className="text-[13px] font-semibold text-[#151b26]">
                      {property.type}
                    </p>
                  </div>
                  <div className="px-3 border-r border-[#151b26]/[0.08]">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                      Units
                    </p>
                    <p className="text-[13px] font-semibold text-[#151b26]">
                      {property.unitsRange}
                    </p>
                  </div>
                  <div className="pl-3">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                      Area
                    </p>
                    <p className="text-[13px] font-semibold text-[#151b26]">
                      {property.areaRange}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <MagneticButton
                    type="button"
                    onClick={handleReserve}
                    variant="primary"
                    className="flex-1"
                  >
                    Reserve a Unit
                  </MagneticButton>
                  <MagneticButton
                    type="button"
                    onClick={handleOpenViewing}
                    variant="outline"
                    className="flex-1"
                  >
                    Schedule Viewing
                  </MagneticButton>
                </div>

                {viewingStatus && (
                  <p
                    role="status"
                    className="mt-4 text-[12px] font-medium text-[#5b6d5b] bg-[#eef4ee] rounded-2xl px-4 py-3"
                  >
                    ✓ {viewingStatus}
                  </p>
                )}

                <p className="text-[12px] text-[#5b6472] mt-4">
                  Have questions?{" "}
                  <Link
                    href="/support"
                    className="font-medium text-[#785921] hover:underline"
                  >
                    Chat with a Property Specialist →
                  </Link>
                </p>
              </div>
            </div>
          </BezelCard>
        </Reveal>

        {/* Overview & Amenities Bento */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 mb-12">
          <Reveal className="lg:col-span-7">
            <BezelCard variant="light" className="h-full" innerClassName="p-8 sm:p-10 h-full flex flex-col justify-between">
              <div>
                <EyebrowPill className="mb-4">Property Overview</EyebrowPill>
                <h2 className="font-display text-[32px] leading-[1.1] text-[#151b26] mb-5">
                  Designed for modern{" "}
                  <span className="italic text-[#785921]">city living.</span>
                </h2>
                <div className="space-y-4 text-[14px] leading-[1.7] text-[#5b6472] mb-8">
                  {property.overviewParagraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-[#151b26] p-7 text-white">
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#d4bc8b] mb-2">
                  Location
                </p>
                <h3 className="font-display text-[26px] leading-[1.12] text-white mb-2">
                  {property.location.replace(" · ", ", ").replace(" City", "")}
                </h3>
                <p className="text-[13px] leading-[1.55] text-white/70 max-w-[440px]">
                  {property.locationSummary}
                </p>
              </div>
            </BezelCard>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-5">
            <BezelCard variant="light" className="h-full" innerClassName="p-8 sm:p-10 h-full">
              <EyebrowPill className="mb-4">Lifestyle</EyebrowPill>
              <h2 className="font-display text-[32px] leading-[1.1] text-[#151b26] mb-6">
                Amenities
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity.name}
                    className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#151b26]/[0.05] p-5 flex flex-col justify-between gap-2"
                  >
                    <span className="text-[16px] text-[#785921]">
                      {amenity.icon}
                    </span>
                    <span className="text-[13px] font-medium text-[#151b26]">
                      {amenity.name}
                    </span>
                  </div>
                ))}
              </div>
            </BezelCard>
          </Reveal>
        </section>

        {/* Bottom Reserve Bar */}
        <Reveal delay={140}>
          <BezelCard variant="cream" innerClassName="px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="bg-[#151b26] text-[#d4bc8b] rounded-full w-11 h-11 flex items-center justify-center text-[16px] shrink-0">
                ✓
              </div>
              <div>
                <p className="font-display text-[22px] text-[#151b26]">
                  Ready to make this your next home?
                </p>
                <p className="text-[13px] text-[#5b6472]">
                  Select an available unit and continue to reservation.
                </p>
              </div>
            </div>
            <MagneticButton type="button" onClick={handleReserve} variant="gold">
              Check Available Units
            </MagneticButton>
          </BezelCard>
        </Reveal>
      </main>

      {/* Gallery Modal */}
      {galleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 bg-[#151b26]/80 backdrop-blur-2xl flex items-center justify-center p-4"
        >
          <div className="max-w-[780px] w-full">
            <BezelCard variant="light" innerClassName="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#785921]">
                  {property.name} · {gallerySlides[galleryIndex].label}
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryOpen(false)}
                  className="rounded-full bg-[#151b26]/[0.05] px-4 py-1.5 text-[12px] font-medium text-[#151b26] cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>
              <div className="h-[380px] rounded-2xl w-full overflow-hidden mb-4">
                <img
                  src={gallerySlides[galleryIndex].src}
                  alt={gallerySlides[galleryIndex].label}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between">
                <MagneticButton
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setGalleryIndex(
                      (i) =>
                        (i - 1 + gallerySlides.length) % gallerySlides.length
                    )
                  }
                >
                  Previous
                </MagneticButton>
                <MagneticButton
                  type="button"
                  variant="primary"
                  onClick={() =>
                    setGalleryIndex((i) => (i + 1) % gallerySlides.length)
                  }
                >
                  Next
                </MagneticButton>
              </div>
            </BezelCard>
          </div>
        </div>
      )}

      {/* Schedule Viewing Modal */}
      {viewingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 bg-[#151b26]/80 backdrop-blur-2xl flex items-center justify-center p-4"
        >
          <div className="max-w-[480px] w-full">
            <BezelCard variant="light" innerClassName="p-7">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <EyebrowPill className="mb-2">Private Appointment</EyebrowPill>
                  <h2 className="font-display text-[26px] text-[#151b26]">
                    Schedule a Viewing
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingOpen(false)}
                  className="rounded-full bg-[#151b26]/[0.05] px-3.5 py-1.5 text-[12px] text-[#151b26] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmitViewing} className="space-y-4">
                <div>
                  <label
                    htmlFor="view-date"
                    className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#5b6472] mb-1.5"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="view-date"
                    name="viewingDate"
                    type="date"
                    required
                    value={viewingDate}
                    onChange={(e) => setViewingDate(e.target.value)}
                    className="w-full h-[46px] px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="view-time"
                    className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#5b6472] mb-1.5"
                  >
                    Preferred Time
                  </label>
                  <select
                    id="view-time"
                    name="viewingTime"
                    value={viewingTime}
                    onChange={(e) => setViewingTime(e.target.value)}
                    className="w-full h-[46px] px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                  >
                    <option value="9:00 AM">9:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="1:00 PM">1:00 PM</option>
                    <option value="3:00 PM">3:00 PM</option>
                    <option value="5:00 PM">5:00 PM</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="view-notes"
                    className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#5b6472] mb-1.5"
                  >
                    Notes for Specialist
                  </label>
                  <input
                    id="view-notes"
                    name="viewingNotes"
                    type="text"
                    value={viewingNotes}
                    onChange={(e) => setViewingNotes(e.target.value)}
                    placeholder="Preferred unit size or parking request"
                    className="w-full h-[46px] px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                  />
                </div>
                {viewingError && (
                  <p role="alert" className="text-[12px] font-medium text-[#9f2f2f]">
                    {viewingError}
                  </p>
                )}
                <MagneticButton
                  type="submit"
                  variant="primary"
                  disabled={submittingViewing}
                  className="w-full"
                >
                  {submittingViewing ? "Sending Request..." : "Confirm Viewing Request"}
                </MagneticButton>
              </form>
            </BezelCard>
          </div>
        </div>
      )}

      <PortalFooter />
    </div>
  );
}
