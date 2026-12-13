"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getInventoryGroups,
  type UnitItem,
} from "@/lib/portal-data";
import {
  ChatCircle,
  Check,
  CurrencyCircleDollar,
} from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

export default function ReservationsPage() {
  const router = useRouter();
  const {
    selectedProperty,
    selectedUnit,
    setSelectedUnit,
    loadUnitsForProperty,
    getInventoryForProperty,
  } = usePortal();

  useEffect(() => {
    void Promise.resolve().then(() =>
      loadUnitsForProperty(selectedProperty.slug)
    );
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`property-units-${selectedProperty.slug}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "units",
          filter: `property_slug=eq.${selectedProperty.slug}`,
        },
        () => {
          void loadUnitsForProperty(selectedProperty.slug, true);
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [selectedProperty.slug, loadUnitsForProperty]);

  const inventoryGroups = useMemo(
    () => getInventoryGroups(selectedProperty),
    [selectedProperty]
  );

  const [selectedGroup, setSelectedGroup] = useState<string>(
    selectedUnit.floor || inventoryGroups[0]?.id || "08"
  );
  const [unitTypeFilter, setUnitTypeFilter] = useState("All Types");
  const [areaFilter, setAreaFilter] = useState("Any Area");

  const activeGroupId = inventoryGroups.some((g) => g.id === selectedGroup)
    ? selectedGroup
    : inventoryGroups[0]?.id ?? "08";

  const activeGroup =
    inventoryGroups.find((g) => g.id === activeGroupId) ?? inventoryGroups[0];

  const groupItems = useMemo(
    () => getInventoryForProperty(selectedProperty, activeGroupId),
    [getInventoryForProperty, activeGroupId, selectedProperty]
  );

  const typeOptions = useMemo(
    () => ["All Types", ...Array.from(new Set(groupItems.map((u) => u.type)))],
    [groupItems]
  );

  const areaThreshold =
    selectedProperty.type === "House & Lot"
      ? 360
      : selectedProperty.type === "Commercial"
      ? 220
      : 50;

  const filteredUnits = useMemo(() => {
    return groupItems.filter((u) => {
      if (
        unitTypeFilter !== "All Types" &&
        typeOptions.includes(unitTypeFilter) &&
        u.type !== unitTypeFilter
      ) {
        return false;
      }
      if (areaFilter === "compact" && u.areaSqm >= areaThreshold) return false;
      if (areaFilter === "spacious" && u.areaSqm < areaThreshold) return false;
      return true;
    });
  }, [groupItems, unitTypeFilter, typeOptions, areaFilter, areaThreshold]);

  const availableUnitsCount = useMemo(
    () => filteredUnits.filter((u) => u.status === "Available").length,
    [filteredUnits]
  );

  const itemNoun =
    selectedProperty.type === "House & Lot"
      ? "lot"
      : selectedProperty.type === "Commercial"
      ? "suite"
      : "unit";
  const itemNounPlural = `${itemNoun}s`;
  const groupNoun =
    selectedProperty.type === "House & Lot"
      ? "block"
      : selectedProperty.type === "Commercial"
      ? "zone"
      : "floor";
  const itemPrefix =
    selectedProperty.type === "House & Lot"
      ? "Lot"
      : selectedProperty.type === "Commercial"
      ? "Suite"
      : "Unit";

  const handleSelectUnit = (unit: UnitItem) => {
    if (unit.status !== "Available") return;
    setSelectedUnit(unit);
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
            href={`/properties/${selectedProperty.slug}`}
            className="hover:text-[#151b26]"
          >
            {selectedProperty.name}
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26] font-medium">
            Select {itemPrefix}
          </span>
        </nav>

        <div className="mb-10">
          <ReservationProgress currentStep={2} />
        </div>

        <Reveal>
          <div className="mb-10">
            <EyebrowPill className="mb-4">
              {selectedProperty.name} · {selectedProperty.cityTag}
            </EyebrowPill>
            <h1 className="font-display text-[40px] sm:text-[50px] leading-[1.06] text-[#151b26] mb-2">
              Select your{" "}
              <span className="italic text-[#785921]">{itemNoun}.</span>
            </h1>
            <p className="text-[14px] text-[#5b6472]">
              Choose an available {itemNoun} that matches your preferred {groupNoun}, configuration, and budget.
            </p>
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
                    aria-label="Filter by configuration"
                    value={
                      typeOptions.includes(unitTypeFilter)
                        ? unitTypeFilter
                        : "All Types"
                    }
                    onChange={(e) => setUnitTypeFilter(e.target.value)}
                    className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none cursor-pointer"
                  >
                    {typeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <select
                    id="res-area-filter"
                    name="areaFilter"
                    aria-label="Filter by floor area"
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none cursor-pointer"
                  >
                    <option value="Any Area">Any Area</option>
                    <option value="compact">Under {areaThreshold} sqm</option>
                    <option value="spacious">{areaThreshold}+ sqm</option>
                  </select>
                </div>
                <span className="rounded-full bg-[#eef4ee] px-3.5 py-1.5 inline-flex items-center gap-2 text-[11px] font-medium text-[#5b6d5b]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5b6d5b]" />
                  <span>
                    {availableUnitsCount}{" "}
                    {availableUnitsCount === 1 ? itemPrefix : `${itemPrefix}s`}{" "}
                    Available
                  </span>
                </span>
              </div>

              {/* Group Picker (Floors / Blocks / Zones) */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[24px] text-[#151b26]">
                  Choose a {groupNoun}
                </h2>
                <span className="text-[12px] text-[#5b6472]">
                  {selectedProperty.type} · {inventoryGroups.length}{" "}
                  {inventoryGroups.length === 1 ? groupNoun : `${groupNoun}s`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {inventoryGroups.map((group) => {
                  const active = activeGroupId === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => {
                        setSelectedGroup(group.id);
                        setUnitTypeFilter("All Types");
                      }}
                      className={`min-w-[66px] px-3 h-[60px] rounded-2xl flex flex-col items-center justify-center text-[11px] cursor-pointer ${SPRING_EASE} ${
                        active
                          ? "bg-[#151b26] text-white"
                          : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#151b26]"
                      }`}
                    >
                      <span className="uppercase text-[9px] tracking-[0.14em] opacity-75">
                        {group.prefix}
                      </span>
                      <span className="font-semibold text-[13px]">
                        {group.id}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Inventory Grid Header + Legend */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Available {itemNounPlural} · {activeGroup?.label}
                  </h2>
                  <p className="text-[11px] text-[#5b6472]">
                    Indicative guide pricing and sample inventory tailored to {selectedProperty.type.toLowerCase()} specs.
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
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e5d5b5] inline-block" />
                    Reserved
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d7d5cf] inline-block" />
                    Sold
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {filteredUnits.map((unit) => {
                  const isSelected = selectedUnit.id === unit.id;
                  const isUnavailable = unit.status !== "Available";
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      disabled={isUnavailable}
                      onClick={() => handleSelectUnit(unit)}
                      className={`relative min-h-[120px] rounded-2xl p-4 text-left ${SPRING_EASE} ${
                        isUnavailable
                          ? "bg-[#efeee9] ring-1 ring-[#151b26]/[0.05] cursor-not-allowed opacity-70"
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
                          <span className="text-[9px] uppercase tracking-[0.14em] text-[#785921] font-semibold">
                            Reserved
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#5b6472] mb-1">
                        {unit.type} · {unit.areaSqm} sqm
                      </p>
                      <p className="font-price text-[13px] text-[#151b26]">
                        {unit.priceDisplay}
                      </p>
                      <span
                        className={`absolute bottom-3 right-3 w-2 h-2 rounded-full ${
                          isUnavailable
                            ? "bg-[#b7b9b6]"
                            : isSelected
                            ? "bg-[#b5945b]"
                            : "bg-[#5b6d5b]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </BezelCard>
          </Reveal>

          {/* Selected Residence Summary */}
          <Reveal delay={100}>
            <BezelCard variant="dark" innerClassName="p-7 sm:p-8">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d4bc8b] mb-3">
                Selected {selectedProperty.type}
              </p>
              <h2 className="font-display text-[30px] leading-[1.1] text-white mb-1">
                {itemPrefix} {selectedUnit.id}
              </h2>
              <p className="text-[12px] text-white/65 mb-6">
                {selectedProperty.name} · {activeGroup?.label}
              </p>

              <div className="border-y border-white/10 py-4 space-y-3 text-[13px] mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Configuration</span>
                  <span className="font-medium text-white">
                    {selectedUnit.type}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60 capitalize">{groupNoun}</span>
                  <span className="font-medium text-white">
                    {selectedUnit.floor}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Area</span>
                  <span className="font-medium text-white">
                    {selectedUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Orientation</span>
                  <span className="font-medium text-white">
                    {selectedUnit.orientation}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Availability</span>
                  <span className="font-medium text-[#d4bc8b]">
                    {selectedUnit.status}
                  </span>
                </div>
              </div>

              <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                Indicative Price
              </p>
              <p className="font-price text-[30px] leading-none text-white mb-6">
                {selectedUnit.priceDisplay}
              </p>

              <MagneticButton
                type="button"
                disabled={selectedUnit.status !== "Available"}
                onClick={() => router.push("/reservations/details")}
                variant="gold"
                className="w-full mb-4"
              >
                {selectedUnit.status === "Available"
                  ? "Continue to Reservation"
                  : `Unit Currently ${selectedUnit.status}`}
              </MagneticButton>
              {selectedUnit.status !== "Available" && (
                <p className="text-[12px] text-[#d4bc8b] mb-3">
                  Please choose an available unit on the left to continue your reservation.
                </p>
              )}

              <p className="text-[12px] leading-[1.5] text-white/60">
                Final pricing and payment terms are subject to verification by a Megaworld property specialist.
              </p>
            </BezelCard>
          </Reveal>
        </div>

        {/* Info Strip */}
        <Reveal delay={140}>
          <BezelCard
            variant="light"
            innerClassName="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#151b26]/[0.07]"
          >
            <div className="p-6 flex items-start gap-3.5">
              <span className="text-[#785921] mt-0.5">
                <Check size={18} weight="light" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#151b26] mb-1">
                  Secure Selection
                </p>
                <p className="text-[12px] text-[#5b6472] max-w-[210px]">
                  Your selected {itemNoun} is shown clearly before reservation.
                </p>
              </div>
            </div>
            <div className="p-6 flex items-start gap-3.5">
              <span className="text-[#785921] mt-0.5">
                <CurrencyCircleDollar size={18} weight="light" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#151b26] mb-1">
                  Transparent Pricing
                </p>
                <p className="text-[12px] text-[#5b6472] max-w-[210px]">
                  Review the indicative price before continuing.
                </p>
              </div>
            </div>
            <div className="p-6 flex items-start gap-3.5">
              <span className="text-[#785921] mt-0.5">
                <ChatCircle size={18} weight="light" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#151b26] mb-1">
                  Property Specialist
                </p>
                <p className="text-[12px] text-[#5b6472] max-w-[210px]">
                  A specialist can assist with your reservation.
                </p>
              </div>
            </div>
          </BezelCard>
        </Reveal>
      </main>

      <PortalFooter />
    </div>
  );
}
