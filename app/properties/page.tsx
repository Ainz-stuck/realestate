"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { PROPERTIES } from "@/lib/portal-data";

const PROPERTY_TYPES = ["Condominium", "House & Lot", "Commercial"] as const;
const LOCATIONS = ["Taguig", "Pasig", "Quezon City", "Cavite"] as const;
const STATUSES = [
  "Pre-selling",
  "Ready for Occupancy",
  "Newly Launched",
] as const;

function PropertiesCatalogInner() {
  const searchParams = useSearchParams();
  const { savedSlugs, toggleSaved, setSelectedPropertySlug } = usePortal();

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
    initialType || initialLocation || initialStatus
      ? [initialType, initialLocation, initialStatus].filter(Boolean) as string[]
      : ["Condominium", "Metro Manila"]
  );
  const [currentPage, setCurrentPage] = useState(1);

  const toggleItem = (
    list: string[],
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
    const nextTags = [
      ...selectedTypes,
      ...selectedLocations,
      ...selectedStatuses,
    ];
    setActiveTags(nextTags);
    setCurrentPage(1);
  };

  const removeTag = (tag: string) => {
    setActiveTags((prev) => prev.filter((t) => t !== tag));
    setSelectedTypes((prev) => prev.filter((t) => t !== tag));
    setSelectedLocations((prev) => prev.filter((t) => t !== tag));
    setSelectedStatuses((prev) => prev.filter((t) => t !== tag));
  };

  const catalogItems = useMemo(() => {
    // Showcase the 6 primary catalog cards by default, and filter when user applies criteria
    const base = PROPERTIES.slice(0, 6);
    const hasFilter =
      appliedQuery.trim() !== "" ||
      selectedTypes.length > 0 ||
      selectedLocations.length > 0 ||
      selectedStatuses.length > 0 ||
      minPrice !== "" ||
      maxPrice !== "";

    const pool = hasFilter ? PROPERTIES : base;

    const filtered = pool.filter((prop) => {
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
              prop.location.includes("Quezon")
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
    appliedQuery,
    selectedTypes,
    selectedLocations,
    selectedStatuses,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const availableCount =
    appliedQuery ||
    selectedTypes.length ||
    selectedLocations.length ||
    selectedStatuses.length ||
    minPrice ||
    maxPrice
      ? catalogItems.length
      : 24;

  return (
    <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-10">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#989da5] mb-4 flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#172033]">
          Home
        </Link>
        <span className="text-[#b89a5a]">›</span>
        <span>Properties</span>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
            Property Catalog
          </p>
          <h1 className="font-display text-[32px] sm:text-[35px] leading-[1.14] text-[#172033]">
            Find your next residence.
          </h1>
        </div>
        <p className="text-[14px] text-[#576375]">
          {availableCount} {availableCount === 1 ? "property" : "properties"} available
        </p>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedQuery(searchInput);
        }}
        className="bg-white border border-[#e3e4e0] h-[57px] px-4 flex items-center gap-3 mb-7"
      >
        <span className="text-[16px] text-[#785921]">⌕</span>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search property name, location, township..."
          className="flex-1 min-w-0 text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none"
        />
        <button
          type="submit"
          className="bg-[#172033] hover:bg-[#24314c] transition-colors h-[38px] px-6 text-[12px] font-bold text-white cursor-pointer"
        >
          SEARCH
        </button>
      </form>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[235px_1fr] gap-7 items-start">
        {/* Sidebar Filters */}
        <aside className="bg-white border border-[#e3e4e0] p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#e3e4e0] mb-5">
            <h2 className="text-[14px] font-bold text-[#172033]">
              FILTER PROPERTIES
            </h2>
            <button
              type="button"
              onClick={clearAll}
              className="text-[12px] font-bold text-[#785921] hover:underline cursor-pointer"
            >
              CLEAR
            </button>
          </div>

          <div className="pb-5 border-b border-[#e3e4e0] mb-5">
            <p className="text-[12px] font-bold text-[#172033] mb-3">
              Property Type
            </p>
            <div className="space-y-2.5">
              {PROPERTY_TYPES.map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2.5 text-[12px] text-[#576375] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type)}
                    onChange={() =>
                      toggleItem(selectedTypes, setSelectedTypes, type)
                    }
                    className="w-3.5 h-3.5 accent-[#172033] rounded-[3px] border-[#758296]"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pb-5 border-b border-[#e3e4e0] mb-5">
            <p className="text-[12px] font-bold text-[#172033] mb-3">
              Location
            </p>
            <div className="space-y-2.5">
              {LOCATIONS.map((loc) => (
                <label
                  key={loc}
                  className="flex items-center gap-2.5 text-[12px] text-[#576375] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedLocations.includes(loc)}
                    onChange={() =>
                      toggleItem(selectedLocations, setSelectedLocations, loc)
                    }
                    className="w-3.5 h-3.5 accent-[#172033] rounded-[3px] border-[#758296]"
                  />
                  <span>{loc}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pb-5 border-b border-[#e3e4e0] mb-5">
            <p className="text-[12px] font-bold text-[#172033] mb-3">
              Property Status
            </p>
            <div className="space-y-2.5">
              {STATUSES.map((status) => (
                <label
                  key={status}
                  className="flex items-center gap-2.5 text-[12px] text-[#576375] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes(status)}
                    onChange={() =>
                      toggleItem(selectedStatuses, setSelectedStatuses, status)
                    }
                    className="w-3.5 h-3.5 accent-[#172033] rounded-[3px] border-[#758296]"
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[12px] font-bold text-[#172033] mb-3">
              Price Range (₱M)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min"
                className="h-[41px] px-2.5 bg-white border border-[#e3e4e0] text-[12px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
              />
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max"
                className="h-[41px] px-2.5 bg-white border border-[#e3e4e0] text-[12px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={applyFilters}
            className="w-full h-[40px] bg-[#172033] hover:bg-[#24314c] transition-colors text-[12px] font-bold text-white cursor-pointer"
          >
            APPLY FILTERS
          </button>
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              {activeTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="bg-[#ece9df] h-[32px] px-3 text-[12px] font-bold text-[#75623a] hover:bg-[#e2ddd0] cursor-pointer"
                >
                  {tag} ×
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <span className="text-[12px] text-[#576375]">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-[38px] px-3 bg-white border border-[#e3e4e0] text-[12px] text-[#172033] focus:outline-none cursor-pointer"
              >
                <option value="Recommended">Recommended</option>
                <option value="Price: Low to High">Price: Low to High</option>
                <option value="Price: High to Low">Price: High to Low</option>
              </select>
            </div>
          </div>

          {catalogItems.length === 0 ? (
            <div className="bg-white border border-[#e3e4e0] p-12 text-center">
              <p className="font-display text-[22px] text-[#172033] mb-2">
                No residences match those filters.
              </p>
              <p className="text-[14px] text-[#576375] mb-5">
                Try adjusting your search criteria or clear active filters.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="bg-[#172033] text-white text-[12px] font-bold px-5 h-[40px] cursor-pointer"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
              {catalogItems.map((prop) => {
                const isSaved = savedSlugs.includes(prop.slug);
                return (
                  <article
                    key={prop.slug}
                    className="bg-white border border-[#e3e4e0] flex flex-col overflow-hidden group"
                  >
                    <div className="relative h-[205px] w-full overflow-hidden">
                      <img
                        src={prop.catalogImage}
                        alt={prop.name}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <span className="absolute top-3.5 left-3.5 bg-white px-2.5 py-1 text-[12px] font-bold tracking-[0.8px] uppercase text-[#172033]">
                        {prop.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(prop.slug)}
                        aria-label={`Save ${prop.name}`}
                        className="absolute top-3.5 right-3.5 bg-[#fffffff2] w-[36px] h-[33px] flex items-center justify-center text-[15px] text-[#172033] hover:bg-white cursor-pointer"
                      >
                        {isSaved ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-[12px] font-bold tracking-[1.2px] uppercase text-[#785921] mb-1">
                        {prop.cityTag}
                      </p>
                      <h3 className="font-display text-[19px] text-[#172033] mb-1">
                        {prop.name}
                      </h3>
                      <p className="text-[12px] text-[#576375] mb-3.5">
                        {prop.developer}
                      </p>

                      <div className="flex items-center gap-4 text-[12px] text-[#606977] pb-3.5 border-b border-[#e3e4e0] mb-4">
                        <span>{prop.unitsRange}</span>
                        <span>{prop.areaRange}</span>
                        <span>{prop.highlight}</span>
                      </div>

                      <div className="flex items-end justify-between mt-auto">
                        <div>
                          <p className="text-[12px] tracking-[0.7px] uppercase text-[#576375]">
                            Starting from
                          </p>
                          <p className="text-[14px] font-bold text-[#172033]">
                            {prop.startingPrice}
                          </p>
                        </div>
                        <Link
                          href={`/properties/${prop.slug}`}
                          onClick={() => setSelectedPropertySlug(prop.slug)}
                          className="border-b border-[#b89a5a] pb-0.5 text-[12px] font-bold text-[#785921] hover:text-[#172033]"
                        >
                          VIEW DETAILS →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-[33px] h-[36px] bg-white border border-[#e3e4e0] text-[12px] text-[#576375] hover:border-[#172033] cursor-pointer"
            >
              ‹
            </button>
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setCurrentPage(num)}
                className={`w-[34px] h-[36px] border text-[12px] cursor-pointer ${
                  currentPage === num
                    ? "bg-[#172033] border-[#172033] text-white font-semibold"
                    : "bg-white border-[#e3e4e0] text-[#576375] hover:border-[#172033]"
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(4, p + 1))}
              className="w-[33px] h-[36px] bg-white border border-[#e3e4e0] text-[12px] text-[#576375] hover:border-[#172033] cursor-pointer"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PropertiesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6f6f3]">
      <PortalHeader active="properties" />
      <Suspense
        fallback={
          <div className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-12 text-[14px] text-[#576375]">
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
