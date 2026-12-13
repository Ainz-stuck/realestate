"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";
import {
  RESERVATION_FEE,
  formatPeso,
  getSectionTitle,
  type PropertyItem,
  type UnitItem,
} from "@/lib/portal-data";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

interface ReservationsUnitPickerProps {
  property: PropertyItem;
  units: UnitItem[];
  allProperties: PropertyItem[];
  fromDatabase: boolean;
}

export function ReservationsUnitPicker({
  property,
  units,
  allProperties,
  fromDatabase,
}: ReservationsUnitPickerProps) {
  const router = useRouter();
  const {
    selectedPropertySlug,
    setSelectedPropertySlug,
    selectedUnit,
    setSelectedUnit,
  } = usePortal();

  const sections = useMemo(
    () => Array.from(new Set(units.map((u) => u.floor))),
    [units]
  );

  const unitTypes = useMemo(
    () => Array.from(new Set(units.map((u) => u.type))),
    [units]
  );

  const sectionTitle = getSectionTitle(property.type);

  const [selectedSection, setSelectedSection] = useState<string>(
    () => sections[0] ?? ""
  );
  const [unitTypeFilter, setUnitTypeFilter] = useState("All Unit Types");
  const [areaFilter, setAreaFilter] = useState("Any Area");

  // Keep PortalContext synchronized with the active server property & live unit record (including dbId).
  useEffect(() => {
    if (selectedPropertySlug !== property.slug) {
      setSelectedPropertySlug(property.slug);
    }
    const matching = units.find(
      (u) => u.id === selectedUnit.id && u.status === "Available"
    );
    const exactWithDbId = matching && matching.dbId === selectedUnit.dbId;
    if (!exactWithDbId) {
      const nextUnit =
        matching ??
        units.find((u) => u.status === "Available") ??
        units[0];
      if (nextUnit) {
        setSelectedUnit(nextUnit);
      }
    }
  }, [
    property.slug,
    units,
    selectedPropertySlug,
    selectedUnit.id,
    selectedUnit.dbId,
    setSelectedPropertySlug,
    setSelectedUnit,
  ]);

  const activeSection = sections.includes(selectedSection)
    ? selectedSection
    : sections[0] ?? "";

  const sectionUnits = useMemo(
    () => units.filter((u) => u.floor === activeSection),
    [units, activeSection]
  );

  const filteredUnits = useMemo(() => {
    return sectionUnits.filter((u) => {
      if (unitTypeFilter !== "All Unit Types" && u.type !== unitTypeFilter) {
        return false;
      }
      if (areaFilter === "Under 50 sqm" && u.areaSqm >= 50) return false;
      if (areaFilter === "50-150 sqm" && (u.areaSqm < 50 || u.areaSqm > 150)) {
        return false;
      }
      if (areaFilter === "Over 150 sqm" && u.areaSqm <= 150) return false;
      return true;
    });
  }, [sectionUnits, unitTypeFilter, areaFilter]);

  const availableUnitsCount = useMemo(
    () => filteredUnits.filter((u) => u.status === "Available").length,
    [filteredUnits]
  );

  const displayUnit = useMemo(() => {
    return (
      units.find((u) => u.id === selectedUnit.id) ??
      units.find((u) => u.status === "Available") ??
      units[0] ??
      selectedUnit
    );
  }, [units, selectedUnit]);

  const handleSelectUnit = (unit: UnitItem) => {
    if (unit.status !== "Available") return;
    setSelectedPropertySlug(property.slug);
    setSelectedUnit(unit);
  };

  const handleContinue = () => {
    if (!displayUnit || displayUnit.status !== "Available") return;
    setSelectedPropertySlug(property.slug);
    setSelectedUnit(displayUnit);
    router.push("/reservations/details");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="reservations" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <nav className="flex items-center gap-2 text-[12px] text-[#5b6472] mb-6">
          <Link href="/properties" className="hover:text-[#151b26]">
            Properties
          </Link>
          <span className="text-[#b5945b]">›</span>
          <Link
            href={`/properties/${property.slug}`}
            className="hover:text-[#151b26]"
          >
            {property.name}
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26] font-medium">Select Unit</span>
        </nav>

        <div className="mb-10">
          <ReservationProgress currentStep={2} />
        </div>

        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <EyebrowPill className="mb-4">
                {property.name} · {property.location}
              </EyebrowPill>
              <h1 className="font-display text-[40px] sm:text-[50px] leading-[1.06] text-[#151b26] mb-2">
                Select your <span className="italic text-[#785921]">unit.</span>
              </h1>
              <p className="text-[14px] text-[#5b6472]">
                Choose an available{" "}
                {property.type === "House & Lot"
                  ? "residential lot"
                  : property.type === "Commercial"
                  ? "commercial suite"
                  : "residence"}{" "}
                that matches your preferred {sectionTitle.toLowerCase()}, layout,
                and budget.
              </p>
            </div>

            <div className="min-w-[240px]">
              <label
                htmlFor="res-property-switch"
                className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-1.5"
              >
                Switch Property
              </label>
              <select
                id="res-property-switch"
                value={property.slug}
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  setUnitTypeFilter("All Unit Types");
                  setAreaFilter("Any Area");
                  router.push(
                    `/reservations?property=${encodeURIComponent(nextSlug)}`
                  );
                }}
                className="w-full h-[44px] px-4 rounded-full bg-white ring-1 ring-[#151b26]/12 text-[13px] text-[#151b26] focus:outline-none cursor-pointer"
              >
                {allProperties.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} ({p.type})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Reveal>

        {/* Main Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-7 items-start mb-10">
          <Reveal>
            <BezelCard variant="light" innerClassName="p-6 sm:p-8">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#151b26]/[0.07] mb-7">
                <div className="flex flex-wrap gap-2.5">
                  <select
                    id="res-unit-type"
                    name="unitType"
                    aria-label="Filter by unit type"
                    value={unitTypeFilter}
                    onChange={(e) => setUnitTypeFilter(e.target.value)}
                    className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none cursor-pointer"
                  >
                    <option value="All Unit Types">All Unit Types</option>
                    {unitTypes.map((typeName) => (
                      <option key={typeName} value={typeName}>
                        {typeName}
                      </option>
                    ))}
                  </select>
                  <select
                    id="res-area-filter"
                    name="areaFilter"
                    aria-label="Filter by area"
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none cursor-pointer"
                  >
                    <option value="Any Area">Any Area</option>
                    <option value="Under 50 sqm">Under 50 sqm</option>
                    <option value="50-150 sqm">50–150 sqm</option>
                    <option value="Over 150 sqm">Over 150 sqm</option>
                  </select>
                </div>
                <span className="rounded-full bg-[#eef4ee] px-3.5 py-1.5 text-[11px] font-medium text-[#5b6d5b]">
                  ● {availableUnitsCount}{" "}
                  {availableUnitsCount === 1 ? "Unit" : "Units"} Available
                </span>
              </div>

              {/* Section Picker */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[24px] text-[#151b26]">
                  Choose a {sectionTitle.toLowerCase()}
                </h2>
                <span className="text-[12px] text-[#5b6472]">
                  {property.type} · {sections.length}{" "}
                  {sectionTitle}
                  {sections.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {sections.map((section) => {
                  const active = activeSection === section;
                  return (
                    <button
                      key={section}
                      type="button"
                      onClick={() => setSelectedSection(section)}
                      className={`min-w-[68px] h-[60px] px-3.5 rounded-2xl flex flex-col items-center justify-center text-[11px] cursor-pointer ${SPRING_EASE} ${
                        active
                          ? "bg-[#151b26] text-white"
                          : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#151b26]"
                      }`}
                    >
                      <span className="uppercase text-[9px] tracking-[0.14em] opacity-75">
                        {sectionTitle}
                      </span>
                      <span className="font-semibold text-[13px] whitespace-nowrap">
                        {section.toLowerCase().startsWith(`${sectionTitle.toLowerCase()} `)
                          ? section.slice(sectionTitle.length + 1)
                          : section}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Units Header + Legend */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Available inventory ·{" "}
                    {activeSection.toLowerCase().startsWith(sectionTitle.toLowerCase())
                      ? activeSection
                      : `${sectionTitle} ${activeSection}`}
                  </h2>
                  <p className="text-[11px] text-[#5b6472]">
                    {fromDatabase
                      ? "Live Supabase unit inventory with atomic reservation holds."
                      : "Indicative property inventory (connect Supabase to enable live holds)."}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[12px] text-[#5b6472]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-white ring-1 ring-[#151b26]/20 inline-block" />
                    Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#b5945b] inline-block" />
                    Selected
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e3c79b] inline-block" />
                    Reserved
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d7d5cf] inline-block" />
                    Sold
                  </span>
                </div>
              </div>

              {filteredUnits.length === 0 ? (
                <div className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 p-8 text-center text-[13px] text-[#5b6472]">
                  No units match the selected filters on {sectionTitle}{" "}
                  {activeSection}. Reset a filter to view all units.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {filteredUnits.map((unit) => {
                    const isSelected = displayUnit?.id === unit.id;
                    const isUnavailable = unit.status !== "Available";
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => handleSelectUnit(unit)}
                        className={`relative min-h-[124px] rounded-2xl p-4 text-left ${SPRING_EASE} ${
                          isUnavailable
                            ? "bg-[#efeee9] ring-1 ring-[#151b26]/[0.05] cursor-not-allowed opacity-75"
                            : isSelected
                            ? "bg-[#f8f4ec] ring-2 ring-[#b5945b] cursor-pointer"
                            : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 hover:ring-[#b5945b] cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p
                            className={`text-[13px] font-semibold ${
                              isUnavailable ? "text-[#5b6472]" : "text-[#151b26]"
                            }`}
                          >
                            {unit.id}
                          </p>
                          {unit.status === "Reserved" && (
                            <span className="rounded-full bg-[#f3e6cf] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-[#785921]">
                              Reserved
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#5b6472] mb-1">
                          {unit.type} · {unit.areaSqm} sqm
                        </p>
                        <p className="font-price text-[13px] text-[#151b26]">
                          {unit.status === "Reserved"
                            ? "On Hold"
                            : unit.priceDisplay}
                        </p>
                        <span
                          className={`absolute bottom-3 right-3 w-2 h-2 rounded-full ${
                            unit.status === "Sold"
                              ? "bg-[#b7b9b6]"
                              : unit.status === "Reserved"
                              ? "bg-[#e3c79b]"
                              : isSelected
                              ? "bg-[#b5945b]"
                              : "bg-[#5b6d5b]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </BezelCard>
          </Reveal>

          {/* Selected Residence Summary */}
          <Reveal delay={100}>
            <BezelCard variant="dark" innerClassName="p-7 sm:p-8">
              <EyebrowPill tone="dark" className="mb-4">
                Selected Residence
              </EyebrowPill>
              <h2 className="font-display text-[30px] leading-[1.1] text-white mb-1">
                Unit {displayUnit.id}
              </h2>
              <p className="text-[12px] text-white/65 mb-6">
                {property.name} · {property.location}
              </p>

              <div className="border-y border-white/10 py-4 space-y-3 text-[13px] mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Unit Type</span>
                  <span className="font-medium text-white">
                    {displayUnit.type}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">{sectionTitle}</span>
                  <span className="font-medium text-white">
                    {displayUnit.floor}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Area</span>
                  <span className="font-medium text-white">
                    {displayUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Orientation</span>
                  <span className="font-medium text-white">
                    {displayUnit.orientation}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Availability</span>
                  <span className="font-medium text-[#d4bc8b]">
                    {displayUnit.status}
                  </span>
                </div>
              </div>

              <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                Indicative Price
              </p>
              <p className="font-price text-[30px] leading-none text-white mb-6">
                {displayUnit.priceDisplay}
              </p>

              <MagneticButton
                type="button"
                disabled={displayUnit.status !== "Available"}
                onClick={handleContinue}
                variant="gold"
                className="w-full mb-4"
              >
                {displayUnit.status === "Available"
                  ? "Continue to Reservation"
                  : "Select an Available Unit"}
              </MagneticButton>

              <p className="text-[12px] leading-[1.5] text-white/60">
                A refundable reservation fee of{" "}
                <strong className="font-price text-white font-semibold">
                  {formatPeso(RESERVATION_FEE)}
                </strong>{" "}
                locks your selected unit during payment verification.
              </p>
            </BezelCard>
          </Reveal>
        </div>
      </main>

      <PortalFooter rightText="© 2026 Megaworld Corporation · Reservation Portal" />
    </div>
  );
}
