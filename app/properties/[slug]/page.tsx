"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { PROPERTIES } from "@/lib/portal-data";

const GALLERY_SLIDES = [
  { label: "01 / 08 · Exterior Facade", src: "/assets/844241f3d7828b37.png" },
  { label: "02 / 08 · Lobby & Arrival", src: "/assets/001f05be9a132270.png" },
  { label: "03 / 08 · Amenity Deck", src: "/assets/9f0745c6286a1480.png" },
  { label: "04 / 08 · Garden Courtyard", src: "/assets/fae884e2af3e7667.png" },
];

function PropertyDetailsInner() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { savedSlugs, toggleSaved, setSelectedPropertySlug } = usePortal();

  const property =
    PROPERTIES.find((p) => p.slug === params.slug) ?? PROPERTIES[0];
  const isSaved = savedSlugs.includes(property.slug);

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [viewingToast, setViewingToast] = useState(false);

  const handleReserve = () => {
    setSelectedPropertySlug(property.slug);
    router.push("/reservations");
  };

  const handleScheduleViewing = () => {
    setSelectedPropertySlug(property.slug);
    setViewingToast(true);
    setTimeout(() => setViewingToast(false), 3500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f6f3]">
      <PortalHeader active="properties" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#576375] mb-5">
          <Link href="/properties" className="hover:text-[#172033]">
            Properties
          </Link>
          <span className="text-[#785921]">›</span>
          <Link
            href={`/townships/${property.townshipSlug}`}
            className="hover:text-[#172033]"
          >
            {property.cityTag}
          </Link>
          <span className="text-[#785921]">›</span>
          <span className="text-[#172033] font-medium">{property.name}</span>
        </nav>

        {/* Property Hero Split Card */}
        <section className="bg-white border border-[#e3e4e0] grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] mb-8">
          <div className="relative h-[360px] sm:h-[480px] overflow-hidden">
            <img
              src={property.heroImage}
              alt={property.name}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-5 left-5 bg-white px-3 py-1 text-[12px] font-bold tracking-[1px] uppercase text-[#172033]">
              Featured Residence
            </span>
            <button
              type="button"
              onClick={() => toggleSaved(property.slug)}
              aria-label={`Save ${property.name}`}
              className="absolute top-5 right-5 bg-[#fffffff2] w-[39px] h-[39px] flex items-center justify-center text-[17px] text-[#172033] hover:bg-white cursor-pointer"
            >
              {isSaved ? "♥" : "♡"}
            </button>
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="absolute bottom-5 left-5 bg-[#172033d9] hover:bg-[#172033] transition-colors h-[35px] px-4 text-[12px] text-white cursor-pointer"
            >
              01 / 08 · VIEW GALLERY
            </button>
          </div>

          <div className="p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-bold tracking-[1.7px] uppercase text-[#785921] mb-2">
                {property.location}
              </p>
              <h1 className="font-display text-[34px] sm:text-[38px] leading-[1.1] text-[#172033] mb-3.5">
                {property.name}
              </h1>
              <p className="text-[14px] leading-[1.45] text-[#576375] mb-6">
                {property.description}
              </p>

              <p className="text-[12px] tracking-[1px] uppercase text-[#576375] mb-1">
                Starting price
              </p>
              <p className="font-display text-[27px] leading-[1.15] text-[#172033] mb-6">
                {property.startingPrice}
              </p>

              <div className="grid grid-cols-3 border-y border-[#e3e4e0] py-4 mb-8">
                <div className="pr-3 border-r border-[#e3e4e0]">
                  <p className="text-[12px] tracking-[0.8px] uppercase text-[#576375] mb-1">
                    Type
                  </p>
                  <p className="text-[12px] font-bold text-[#172033]">
                    {property.type}
                  </p>
                </div>
                <div className="px-3 border-r border-[#e3e4e0]">
                  <p className="text-[12px] tracking-[0.8px] uppercase text-[#576375] mb-1">
                    Units
                  </p>
                  <p className="text-[12px] font-bold text-[#172033]">
                    {property.unitsRange}
                  </p>
                </div>
                <div className="pl-3">
                  <p className="text-[12px] tracking-[0.8px] uppercase text-[#576375] mb-1">
                    Area
                  </p>
                  <p className="text-[12px] font-bold text-[#172033]">
                    {property.areaRange}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleReserve}
                  className="bg-[#172033] hover:bg-[#24314c] transition-colors h-[48px] text-[12px] font-bold tracking-[0.4px] text-white cursor-pointer"
                >
                  RESERVE A UNIT
                </button>
                <button
                  type="button"
                  onClick={handleScheduleViewing}
                  className="bg-white border border-[#172033] hover:bg-[#f6f6f3] transition-colors h-[48px] text-[12px] font-bold text-[#172033] cursor-pointer"
                >
                  SCHEDULE A VIEWING
                </button>
              </div>
              {viewingToast && (
                <p className="mt-3 text-[12px] text-[#607d68] font-semibold">
                  ✓ Viewing request noted for {property.name}.{" "}
                  <Link href="/reservations/details" className="underline text-[#785921]">
                    Complete booking details →
                  </Link>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Details Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 mb-8">
          {/* Property Overview */}
          <div className="bg-white border border-[#e3e4e0] p-7 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
                Property Overview
              </p>
              <h2 className="font-display text-[25px] leading-[1.12] text-[#172033] mb-4">
                Designed for modern city living.
              </h2>
              <div className="space-y-3 text-[12px] leading-[1.65] text-[#737b87] mb-7">
                {property.overviewParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="bg-[#172033] p-7">
              <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#d7c08c] mb-2">
                Location
              </p>
              <h3 className="font-display text-[24px] leading-[1.13] text-white mb-2.5">
                {property.location.replace(" · ", ", ").replace(" City", "")}
              </h3>
              <p className="text-[12px] leading-[1.45] text-[#bdc4ce] max-w-[438px]">
                {property.locationSummary}
              </p>
            </div>
          </div>

          {/* Amenities */}
          <div className="bg-white border border-[#e3e4e0] p-7">
            <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
              Lifestyle
            </p>
            <h2 className="font-display text-[25px] leading-[1.12] text-[#172033] mb-6">
              Amenities
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity.name}
                  className="bg-[#efeee9] h-[77px] px-4 flex flex-col justify-center gap-1"
                >
                  <span className="text-[14px] text-[#785921]">
                    {amenity.icon}
                  </span>
                  <span className="text-[12px] font-bold text-[#172033]">
                    {amenity.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Reserve Bar */}
        <section className="bg-white border border-[#e3e4e0] px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-[#eee9dc] w-[42px] h-[45px] flex items-center justify-center text-[16px] text-[#785921] shrink-0">
              ✓
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#172033]">
                Ready to make this your next home?
              </p>
              <p className="text-[12px] text-[#576375]">
                Select a unit and continue to reservation.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReserve}
            className="bg-[#b89a5a] hover:bg-[#a6894b] transition-colors h-[43px] px-6 text-[12px] font-bold text-white cursor-pointer shrink-0"
          >
            CHECK AVAILABLE UNITS →
          </button>
        </section>
      </main>

      {/* Gallery Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#101827]/85 flex items-center justify-center p-6"
          onClick={() => setGalleryOpen(false)}
        >
          <div
            className="bg-white max-w-[780px] w-full p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-[12px] font-bold tracking-[1.2px] uppercase text-[#785921]">
                {property.name} · {GALLERY_SLIDES[galleryIndex].label}
              </p>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className="text-[14px] font-bold text-[#172033] px-2 py-1 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
            <div className="h-[380px] w-full overflow-hidden mb-3">
              <img
                src={GALLERY_SLIDES[galleryIndex].src}
                alt={GALLERY_SLIDES[galleryIndex].label}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setGalleryIndex(
                    (i) => (i - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length
                  )
                }
                className="border border-[#e3e4e0] px-4 h-[36px] text-[12px] font-bold text-[#172033] cursor-pointer"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setGalleryIndex((i) => (i + 1) % GALLERY_SLIDES.length)
                }
                className="bg-[#172033] px-4 h-[36px] text-[12px] font-bold text-white cursor-pointer"
              >
                Next →
              </button>
            </div>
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
        <div className="min-h-screen flex items-center justify-center bg-[#f6f6f3] text-[14px] text-[#576375]">
          Loading residence details...
        </div>
      }
    >
      <PropertyDetailsInner />
    </Suspense>
  );
}
