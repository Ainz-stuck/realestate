"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { getUpcomingManilaDateIso } from "@/lib/portal-data";
import type { LiveUnitRow } from "@/lib/catalog-helpers";
import { FinancingCalculator } from "@/components/financing-calculator";
import {
  AmenityIcon,
  CalendarBlank,
  Check,
  Heart,
  Scales,
  X,
} from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const VISIT_TIMES = [
  "9:00 AM",
  "10:30 AM",
  "1:30 PM",
  "3:00 PM",
  "5:00 PM",
] as const;

const subscribeNoop = () => () => {};

function PropertyDetailsInner() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    properties,
    townships,
    savedSlugs,
    toggleSaved,
    compareSlugs,
    toggleCompare,
    setSelectedPropertySlug,
    addScheduledViewing,
    loadUnitsForProperty,
    authUser,
  } = usePortal();

  const property =
    properties.find((p) => p.slug === params.slug) ?? properties[0];
  const isSaved = savedSlugs.includes(property.slug);
  const isCompared = compareSlugs.includes(property.slug);

  const township = townships.find((t) => t.slug === property.townshipSlug);
  const gallerySlides = [
    { label: `01 / 04 · ${property.name}`, src: property.heroImage },
    {
      label: `02 / 04 · ${township?.name ?? "Township Estate"}`,
      src: township?.heroImage ?? "/assets/mw-mckinley-west.webp",
    },
    {
      label: "03 / 04 · Architectural Perspective",
      src: "/assets/mw-uptown-bonifacio.webp",
    },
    { label: "04 / 04 · Lifestyle & Greens", src: "/assets/mw-arden-estate.webp" },
  ];

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [liveUnits, setLiveUnits] = useState<LiveUnitRow[]>([]);

  const [viewingModalOpen, setViewingModalOpen] = useState(false);
  const defaultVisitDate = useSyncExternalStore(
    subscribeNoop,
    () => getUpcomingManilaDateIso(5),
    () => ""
  );
  const [customVisitDate, setCustomVisitDate] = useState<string | null>(null);
  const visitDate = customVisitDate ?? defaultVisitDate;
  const [visitTime, setVisitTime] = useState<string>("10:30 AM");
  const [visitMode, setVisitMode] = useState<"In-Person" | "Virtual Tour">(
    "In-Person"
  );
  const [visitNotes, setVisitNotes] = useState("");
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookedSummary, setBookedSummary] = useState("");

  useEffect(() => {
    let active = true;
    loadUnitsForProperty(property.slug)
      .then((rows) => {
        if (active) setLiveUnits(rows);
      })
      .catch(() => {
        /* fallback to static range */
      });
    return () => {
      active = false;
    };
  }, [property.slug, loadUnitsForProperty]);

  useEffect(() => {
    if (!galleryOpen && !viewingModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGalleryOpen(false);
        setViewingModalOpen(false);
      } else if (galleryOpen && e.key === "ArrowLeft") {
        setGalleryIndex((i) => (i - 1 + gallerySlides.length) % gallerySlides.length);
      } else if (galleryOpen && e.key === "ArrowRight") {
        setGalleryIndex((i) => (i + 1) % gallerySlides.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryOpen, viewingModalOpen, gallerySlides.length]);

  const handleReserve = () => {
    setSelectedPropertySlug(property.slug);
    router.push("/reservations");
  };

  const handleConfirmViewing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitDate) return;
    setBookingError("");
    setBookingBusy(true);
    setSelectedPropertySlug(property.slug);
    try {
      await addScheduledViewing({
        propertySlug: property.slug,
        visitDate,
        visitTime,
        visitMode,
        notes: visitNotes,
      });
      setViewingModalOpen(false);
      setVisitNotes("");
      setBookedSummary(
        `${visitMode} booked for ${visitDate} at ${visitTime}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setBookingError(
        msg === "AUTH_REQUIRED"
          ? "Please sign in with your buyer account to confirm this viewing."
          : msg || "Unable to schedule viewing right now."
      );
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="properties" />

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
              <div className="absolute top-6 right-6 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCompare(property.slug)}
                  aria-label={`Compare ${property.name}`}
                  className={`rounded-full px-3.5 h-10 flex items-center gap-1.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                    isCompared
                      ? "bg-[#151b26] text-white"
                      : "bg-white/90 text-[#151b26] hover:bg-white"
                  }`}
                >
                  <Scales size={15} weight="light" />
                  <span>{isCompared ? "Comparing" : "Compare"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(property.slug)}
                  aria-label={`Save ${property.name}`}
                  className={`rounded-full bg-white/90 w-10 h-10 flex items-center justify-center hover:bg-white cursor-pointer ${SPRING_EASE} ${
                    isSaved ? "text-[#b5945b]" : "text-[#151b26]"
                  }`}
                >
                  <Heart size={18} weight={isSaved ? "fill" : "light"} />
                </button>
              </div>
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
                  For portal estimation based on verified Megaworld project specs.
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
                      {liveUnits.length > 0
                        ? `${liveUnits.filter((u) => u.status === "Available").length} of ${liveUnits.length} Open`
                        : property.unitsRange}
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
                    onClick={() => setViewingModalOpen(true)}
                    variant="outline"
                    className="flex-1"
                  >
                    Schedule Viewing
                  </MagneticButton>
                </div>
                {bookedSummary && (
                  <p className="mt-3 flex items-center gap-2 text-[12px] text-[#5b6d5b] font-medium">
                    <Check size={14} weight="bold" />
                    <span>
                      {bookedSummary}{" "}
                      <Link href="/dashboard" className="underline text-[#785921]">
                        View on dashboard →
                      </Link>
                    </span>
                  </p>
                )}
              </div>
            </div>
          </BezelCard>
        </Reveal>

        {/* Details Bento */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 mb-12">
          <Reveal className="lg:col-span-7">
            <BezelCard
              variant="light"
              className="h-full"
              innerClassName="p-8 sm:p-10 h-full flex flex-col justify-between"
            >
              <div>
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
            <BezelCard
              variant="light"
              className="h-full"
              innerClassName="p-8 sm:p-10 h-full"
            >
              <h2 className="font-display text-[32px] leading-[1.1] text-[#151b26] mb-6">
                Amenities
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity.name}
                    className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#151b26]/[0.05] p-5 flex flex-col justify-between gap-3"
                  >
                    <span className="text-[#785921]">
                      <AmenityIcon name={amenity.icon} size={20} />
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

        {/* Interactive Financing Calculator */}
        <Reveal delay={120} className="mb-12">
          <BezelCard variant="light" innerClassName="p-2">
            <FinancingCalculator
              priceNumeric={property.startingPriceValue * 1_000_000}
            />
          </BezelCard>
        </Reveal>

        {/* Bottom Reserve Bar */}
        <Reveal delay={140}>
          <BezelCard
            variant="cream"
            innerClassName="px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
          >
            <div className="flex items-center gap-4">
              <div className="bg-[#151b26] text-[#d4bc8b] rounded-full w-11 h-11 flex items-center justify-center shrink-0">
                <Check size={18} weight="bold" />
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

      {/* Schedule Viewing Modal */}
      <AnimatePresence>
        {viewingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingModalOpen(false)}
              className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={`Schedule viewing for ${property.name}`}
              className="relative z-10 w-full max-w-[520px] rounded-[2rem] bg-[#fdfbf7] p-7 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1">
                    Private Consultation
                  </p>
                  <h2 className="font-display text-[30px] leading-tight text-[#151b26]">
                    Schedule a <span className="italic text-[#785921]">Viewing</span>
                  </h2>
                  <p className="text-[13px] text-[#5b6472] mt-1">
                    {property.name} · {property.location}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setViewingModalOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26]/[0.12] flex items-center justify-center text-[#151b26] cursor-pointer"
                >
                  <X size={16} weight="light" />
                </button>
              </div>

              {!authUser ? (
                <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 p-5 text-center space-y-3">
                  <p className="text-[14px] font-medium text-[#151b26]">
                    Sign in to schedule your private consultation
                  </p>
                  <p className="text-[13px] text-[#5b6472]">
                    A verified buyer profile lets your property specialist confirm your date and send pass details.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <MagneticLink
                      href={`/sign-in?next=${encodeURIComponent(`/properties/${property.slug}`)}`}
                      variant="primary"
                    >
                      Sign In
                    </MagneticLink>
                    <MagneticLink
                      href={`/register?next=${encodeURIComponent(`/properties/${property.slug}`)}`}
                      variant="outline"
                    >
                      Create Account
                    </MagneticLink>
                  </div>
                </div>
              ) : (
              <form onSubmit={handleConfirmViewing} className="space-y-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2">
                    Viewing Format
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["In-Person", "Virtual Tour"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setVisitMode(mode)}
                        className={`h-11 rounded-2xl text-[13px] font-medium cursor-pointer ${SPRING_EASE} ${
                          visitMode === mode
                            ? "bg-[#151b26] text-white"
                            : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#151b26]"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="viewing-date"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="viewing-date"
                      type="date"
                      required
                      value={visitDate}
                      onChange={(e) => setCustomVisitDate(e.target.value)}
                      className="w-full h-11 px-4 rounded-2xl bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="viewing-time"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                    >
                      Time Slot
                    </label>
                    <select
                      id="viewing-time"
                      value={visitTime}
                      onChange={(e) => setVisitTime(e.target.value)}
                      className="w-full h-11 px-4 rounded-2xl bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    >
                      {VISIT_TIMES.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="viewing-notes"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    Notes for Specialist (Optional)
                  </label>
                  <textarea
                    id="viewing-notes"
                    rows={3}
                    value={visitNotes}
                    onChange={(e) => setVisitNotes(e.target.value)}
                    placeholder="Unit type preferences, parking request, or questions..."
                    className="w-full p-3.5 rounded-2xl bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                  />
                </div>

                {bookingError && (
                  <p role="alert" className="text-[12px] font-medium text-[#9f2f2f]">
                    {bookingError}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setViewingModalOpen(false)}
                    className="px-4 py-2 text-[13px] text-[#5b6472] hover:text-[#151b26] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <MagneticButton
                    type="submit"
                    variant="primary"
                    disabled={bookingBusy}
                  >
                    <span className="inline-flex items-center gap-2">
                      <CalendarBlank size={15} weight="light" />
                      <span>
                        {bookingBusy ? "Booking..." : "Confirm Viewing"}
                      </span>
                    </span>
                  </MagneticButton>
                </div>
              </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Gallery Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 z-40 backdrop-blur-2xl bg-[#0e131b]/85 flex items-center justify-center p-6"
          onClick={() => setGalleryOpen(false)}
        >
          <div
            className="max-w-[820px] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <BezelCard variant="light" innerClassName="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#785921]">
                  {property.name} · {gallerySlides[galleryIndex].label}
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#151b26]/[0.05] px-4 py-1.5 text-[12px] font-medium text-[#151b26] cursor-pointer"
                >
                  <X size={13} weight="light" />
                  <span>Close</span>
                </button>
              </div>
              <div className="h-[340px] sm:h-[380px] rounded-2xl w-full overflow-hidden mb-4">
                <img
                  src={gallerySlides[galleryIndex].src}
                  alt={gallerySlides[galleryIndex].label}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-2.5 mb-4">
                {gallerySlides.map((slide, idx) => (
                  <button
                    key={slide.label}
                    type="button"
                    onClick={() => setGalleryIndex(idx)}
                    aria-label={`View ${slide.label}`}
                    className={`h-16 rounded-xl overflow-hidden cursor-pointer ring-2 transition-all ${
                      idx === galleryIndex
                        ? "ring-[#b5945b] opacity-100"
                        : "ring-transparent opacity-60 hover:opacity-90"
                    }`}
                  >
                    <img src={slide.src} alt={slide.label} className="w-full h-full object-cover" />
                  </button>
                ))}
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

      <PortalFooter />
    </div>
  );
}

export default function PropertyDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#fdfbf7] text-[14px] text-[#5b6472]">
          Loading residence details...
        </div>
      }
    >
      <PropertyDetailsInner />
    </Suspense>
  );
}
