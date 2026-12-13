"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { Heart, MagnifyingGlass, Scales, SlidersHorizontal, X } from "@/components/portal-icons";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const PROPERTY_TYPES = ["Condominium", "House & Lot", "Commercial"] as const;
const LOCATIONS = [
  "Taguig",
  "Pasig",
  "Quezon City",
  "Cavite",
  "Pampanga",
  "Iloilo",
  "Cebu",
  "Bacolod",
] as const;
const STATUSES = [
  "Pre-selling",
  "Ready for Occupancy",
  "Newly Launched",
] as const;
const PAGE_SIZE = 6;

function PropertiesCatalogInner() {
  const searchParams = useSearchParams();
  const {
    properties,
    savedSlugs,
    toggleSaved,
    compareSlugs,
    toggleCompare,
    setSelectedPropertySlug,
  } = usePortal();

  const initialQuery = searchParams.get("q") ?? "";
  const initialType = searchParams.get("type");
  const initialLocation = searchParams.get("location");
  const initialStatus = searchParams.get("status");

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    initialType ? [initialType] : []
  );
  const [selectedLocations, setSelectedLocations] = useState<string[]>(
    initialLocation ? [initialLocation] : []
  );
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(
    initialStatus ? [initialStatus] : []
  );
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("Recommended");
  const [activeTags, setActiveTags] = useState<string[]>(
    [initialType, initialLocation, initialStatus].filter(Boolean) as string[]
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileFiltersOpen]);

  const toggleItem = (
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const clearAll = () => {
    setSearchInput("");
    setAppliedQuery("");
    setSelectedTypes([]);
    setSelectedLocations([]);
    setSelectedStatuses([]);
    setMinPrice("");
    setMaxPrice("");
    setActiveTags([]);
    setCurrentPage(1);
  };

  const applyFilters = () => {
    setAppliedQuery(searchInput);
    setActiveTags([
      ...selectedTypes,
      ...selectedLocations,
      ...selectedStatuses,
    ]);
    setCurrentPage(1);
  };

  const removeTag = (tag: string) => {
    setActiveTags((prev) => prev.filter((t) => t !== tag));
    setSelectedTypes((prev) => prev.filter((t) => t !== tag));
    setSelectedLocations((prev) => prev.filter((t) => t !== tag));
    setSelectedStatuses((prev) => prev.filter((t) => t !== tag));
  };

  const catalogItems = useMemo(() => {
    const filtered = properties.filter((prop) => {
      if (appliedQuery.trim()) {
        const q = appliedQuery.toLowerCase();
        const matchesText =
          prop.name.toLowerCase().includes(q) ||
          prop.location.toLowerCase().includes(q) ||
          prop.cityTag.toLowerCase().includes(q) ||
          prop.type.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      if (selectedTypes.length > 0 && !selectedTypes.includes(prop.type)) {
        return false;
      }

      if (selectedLocations.length > 0) {
        const locMatch = selectedLocations.some((loc) => {
          if (loc === "Metro Manila") {
            return (
              prop.location.includes("Taguig") ||
              prop.location.includes("Pasig") ||
              prop.location.includes("Quezon") ||
              prop.location.includes("Pasay")
            );
          }
          return (
            prop.location.toLowerCase().includes(loc.toLowerCase()) ||
            prop.cityTag.toLowerCase().includes(loc.toLowerCase())
          );
        });
        if (!locMatch) return false;
      }

      if (
        selectedStatuses.length > 0 &&
        !selectedStatuses.includes(prop.status)
      ) {
        return false;
      }

      const minVal = parseFloat(minPrice);
      const maxVal = parseFloat(maxPrice);
      if (!Number.isNaN(minVal) && prop.startingPriceValue < minVal) {
        return false;
      }
      if (!Number.isNaN(maxVal) && prop.startingPriceValue > maxVal) {
        return false;
      }

      return true;
    });

    if (sortBy === "Price: Low to High") {
      return [...filtered].sort(
        (a, b) => a.startingPriceValue - b.startingPriceValue
      );
    }
    if (sortBy === "Price: High to Low") {
      return [...filtered].sort(
        (a, b) => b.startingPriceValue - a.startingPriceValue
      );
    }
    return filtered;
  }, [
    properties,
    appliedQuery,
    selectedTypes,
    selectedLocations,
    selectedStatuses,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(catalogItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedItems = catalogItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );
  const availableCount = catalogItems.length;

  const filterFormBody = (
    <>
      <div className="flex items-center justify-between pb-4 border-b border-[#151b26]/[0.07] mb-5">
        <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#151b26]">
          Filter Properties
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-[11px] font-medium tracking-[0.15em] uppercase text-[#785921] hover:underline cursor-pointer"
        >
          Clear
        </button>
      </div>

      <div className="pb-5 border-b border-[#151b26]/[0.07] mb-5">
        <p className="text-[12px] font-medium text-[#151b26] mb-3">
          Property Type
        </p>
        <div className="space-y-2.5">
          {PROPERTY_TYPES.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2.5 text-[13px] text-[#5b6472] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleItem(setSelectedTypes, type)}
                className="w-3.5 h-3.5 accent-[#151b26] rounded"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pb-5 border-b border-[#151b26]/[0.07] mb-5">
        <p className="text-[12px] font-medium text-[#151b26] mb-3">
          Location
        </p>
        <div className="space-y-2.5">
          {LOCATIONS.map((loc) => (
            <label
              key={loc}
              className="flex items-center gap-2.5 text-[13px] text-[#5b6472] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedLocations.includes(loc)}
                onChange={() => toggleItem(setSelectedLocations, loc)}
                className="w-3.5 h-3.5 accent-[#151b26] rounded"
              />
              <span>{loc}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pb-5 border-b border-[#151b26]/[0.07] mb-5">
        <p className="text-[12px] font-medium text-[#151b26] mb-3">
          Property Status
        </p>
        <div className="space-y-2.5">
          {STATUSES.map((status) => (
            <label
              key={status}
              className="flex items-center gap-2.5 text-[13px] text-[#5b6472] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedStatuses.includes(status)}
                onChange={() => toggleItem(setSelectedStatuses, status)}
                className="w-3.5 h-3.5 accent-[#151b26] rounded"
              />
              <span>{status}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <p className="text-[12px] font-medium text-[#151b26] mb-3">
          Price Range (₱M)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            id="properties-min-price"
            name="minPrice"
            aria-label="Minimum price in millions"
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="h-[42px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
          />
          <input
            id="properties-max-price"
            name="maxPrice"
            aria-label="Maximum price in millions"
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="h-[42px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
          />
        </div>
      </div>

      <MagneticButton
        type="button"
        onClick={() => {
          applyFilters();
          setMobileFiltersOpen(false);
        }}
        variant="primary"
        className="w-full"
      >
        Apply Filters
      </MagneticButton>
    </>
  );

  return (
    <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
      <div className="text-[12px] text-[#5b6472] mb-5 flex items-center gap-2">
        <Link href="/" className="hover:text-[#151b26]">
          Home
        </Link>
        <span className="text-[#b5945b]">›</span>
        <span className="text-[#151b26]">Properties</span>
      </div>

      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <EyebrowPill className="mb-4">Property Catalog</EyebrowPill>
            <h1 className="font-display text-[42px] sm:text-[54px] leading-[1.06] text-[#151b26]">
              Find your next{" "}
              <span className="italic text-[#785921]">residence.</span>
            </h1>
          </div>
          <div className="text-left md:text-right">
            <p className="text-[14px] text-[#5b6472]">
              {availableCount}{" "}
              {availableCount === 1 ? "property" : "properties"} available
            </p>
            <p className="text-[11px] text-[#5b6472]/80">
              Indicative guide prices from verified Megaworld project specs.
            </p>
          </div>
        </div>
      </Reveal>

      {/* Search Bar */}
      <Reveal delay={60} className="mb-10">
        <BezelCard variant="light" innerClassName="p-2.5 sm:p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAppliedQuery(searchInput);
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex items-center gap-3 flex-1 px-4">
              <MagnifyingGlass
                size={16}
                weight="light"
                className="text-[#785921] shrink-0"
                aria-hidden="true"
              />
              <input
                id="properties-search"
                name="q"
                aria-label="Search property name, location, or township"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search property name, location, township..."
                className="w-full h-[44px] text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none bg-transparent"
              />
            </div>
            <MagneticButton type="submit" variant="primary">
              Search
            </MagneticButton>
          </form>
        </BezelCard>
      </Reveal>

      {/* Catalog Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-8 items-start">
        {/* Double-Bezel Sidebar Filters (Desktop) */}
        <aside className="hidden lg:block">
          <BezelCard variant="light" innerClassName="p-6">
            {filterFormBody}
          </BezelCard>
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 rounded-full bg-[#151b26] text-white px-4 py-2 text-[12px] font-medium cursor-pointer"
              >
                <SlidersHorizontal size={14} weight="light" />
                <span>
                  Filters{activeTags.length > 0 ? ` (${activeTags.length})` : ""}
                </span>
              </button>
              {activeTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => removeTag(tag)}
                  className={`rounded-full bg-[#f3ece0] ring-1 ring-[#b5945b]/30 px-3.5 py-1.5 text-[12px] font-medium text-[#785921] hover:bg-[#ebe1cf] cursor-pointer ${SPRING_EASE}`}
                >
                  {tag} ×
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <label htmlFor="properties-sort" className="text-[12px] text-[#5b6472]">
                Sort by
              </label>
              <select
                id="properties-sort"
                name="sortBy"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-[38px] px-4 rounded-full bg-white ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none cursor-pointer"
              >
                <option value="Recommended">Recommended</option>
                <option value="Price: Low to High">Price: Low to High</option>
                <option value="Price: High to Low">Price: High to Low</option>
              </select>
            </div>
          </div>

          {catalogItems.length === 0 ? (
            <BezelCard variant="light" innerClassName="p-14 text-center">
              <p className="font-display text-[28px] text-[#151b26] mb-2">
                No residences match those filters.
              </p>
              <p className="text-[14px] text-[#5b6472] mb-6">
                Try adjusting your search criteria or clear active filters.
              </p>
              <MagneticButton type="button" onClick={clearAll} variant="primary">
                Reset Filters
              </MagneticButton>
            </BezelCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pagedItems.map((prop, idx) => {
                const isSaved = savedSlugs.includes(prop.slug);
                const isCompared = compareSlugs.includes(prop.slug);
                return (
                  <Reveal key={prop.slug} delay={(idx % 4) * 70}>
                    <BezelCard variant="light" className="h-full" innerClassName="h-full flex flex-col group">
                      <div className="relative h-[220px] w-full overflow-hidden">
                        <img
                          src={prop.catalogImage}
                          alt={prop.name}
                          className={`w-full h-full object-cover ${SPRING_EASE} group-hover:scale-[1.03]`}
                        />
                        <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-medium tracking-[0.18em] uppercase text-[#151b26]">
                          {prop.badge}
                        </span>
                        <div className="absolute top-4 right-4 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompare(prop.slug)}
                            aria-label={`Compare ${prop.name}`}
                            className={`rounded-full px-2.5 h-9 flex items-center gap-1 text-[11px] font-medium cursor-pointer active:scale-95 ${SPRING_EASE} ${
                              isCompared
                                ? "bg-[#151b26] text-white"
                                : "bg-white/90 text-[#151b26] hover:bg-white"
                            }`}
                          >
                            <Scales size={13} weight="light" />
                            <span>{isCompared ? "Comparing" : "Compare"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSaved(prop.slug)}
                            aria-label={`Save ${prop.name}`}
                            className={`rounded-full bg-white/90 w-9 h-9 flex items-center justify-center hover:bg-white cursor-pointer active:scale-95 ${SPRING_EASE} ${
                              isSaved ? "text-[#b5945b]" : "text-[#151b26]"
                            }`}
                          >
                            <Heart size={16} weight={isSaved ? "fill" : "light"} />
                          </button>
                        </div>
                      </div>

                      <div className="p-6 flex-1 flex flex-col">
                        <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#785921] mb-1">
                          {prop.cityTag}
                        </p>
                        <h3 className="font-display text-[25px] leading-[1.12] text-[#151b26] mb-1">
                          {prop.name}
                        </h3>
                        <p className="text-[12px] text-[#5b6472] mb-4">
                          {prop.developer}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#5b6472] pb-4 border-b border-[#151b26]/[0.07] mb-5">
                          <span className="rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-2.5 py-1">
                            {prop.unitsRange}
                          </span>
                          <span className="rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-2.5 py-1">
                            {prop.areaRange}
                          </span>
                          <span className="rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-2.5 py-1">
                            {prop.highlight}
                          </span>
                        </div>

                        <div className="flex items-end justify-between mt-auto">
                          <div>
                            <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472]">
                              Starting from
                            </p>
                            <p className="font-price text-[20px] leading-tight text-[#151b26]">
                              {prop.startingPrice}
                            </p>
                          </div>
                          <Link
                            href={`/properties/${prop.slug}`}
                            onClick={() => setSelectedPropertySlug(prop.slug)}
                            className={`group/btn inline-flex items-center gap-2 rounded-full bg-[#151b26]/[0.05] pl-4 pr-1.5 py-1.5 text-[12px] font-medium text-[#151b26] hover:bg-[#151b26] hover:text-white active:scale-[0.98] ${SPRING_EASE}`}
                          >
                            <span>View Details</span>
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
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className={`w-9 h-9 rounded-full bg-white ring-1 ring-[#151b26]/10 text-[12px] text-[#5b6472] hover:ring-[#151b26] cursor-pointer ${SPRING_EASE}`}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCurrentPage(num)}
                  className={`w-9 h-9 rounded-full text-[12px] cursor-pointer ${SPRING_EASE} ${
                    safePage === num
                      ? "bg-[#151b26] text-white font-semibold"
                      : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#151b26]"
                  }`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className={`w-9 h-9 rounded-full bg-white ring-1 ring-[#151b26]/10 text-[12px] text-[#5b6472] hover:ring-[#151b26] cursor-pointer ${SPRING_EASE}`}
              >
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Slide-Over Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex justify-start lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[#0e131b]/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Filter Properties"
              className="relative z-10 w-[86%] max-w-[360px] h-full bg-[#fdfbf7] shadow-2xl p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-end mb-4">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-8 h-8 rounded-full bg-[#151b26]/[0.06] flex items-center justify-center text-[#151b26] cursor-pointer"
                >
                  <X size={15} weight="light" />
                </button>
              </div>
              {filterFormBody}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function PropertiesPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="properties" />
      <Suspense
        fallback={
          <div className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-16 text-[14px] text-[#5b6472]">
            Loading property catalog...
          </div>
        }
      >
        <PropertiesCatalogInner />
      </Suspense>
      <PortalFooter />
    </div>
  );
}
