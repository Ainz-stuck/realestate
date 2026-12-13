"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";
import { FLOORS, getUnitsForFloor, type UnitItem } from "@/lib/portal-data";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

export default function ReservationsPage() {
  const router = useRouter();
  const { selectedProperty, selectedUnit, setSelectedUnit } = usePortal();

  const [selectedFloor, setSelectedFloor] = useState<string>(
    selectedUnit.floor || "08"
  );
  const [unitTypeFilter, setUnitTypeFilter] = useState("All Unit Types");
  const [areaFilter, setAreaFilter] = useState("Any Area");

  const floorUnits = useMemo(
    () => getUnitsForFloor(selectedFloor),
    [selectedFloor]
  );

  const filteredUnits = useMemo(() => {
    return floorUnits.filter((u) => {
      if (unitTypeFilter !== "All Unit Types" && u.type !== unitTypeFilter) {
        return false;
      }
      if (areaFilter === "Under 50 sqm" && u.areaSqm >= 50) return false;
      if (areaFilter === "50+ sqm" && u.areaSqm < 50) return false;
      return true;
    });
  }, [floorUnits, unitTypeFilter, areaFilter]);

  const availableUnitsCount = useMemo(
    () => filteredUnits.filter((u) => u.status === "Available").length,
    [filteredUnits]
  );

  const handleSelectUnit = (unit: UnitItem) => {
    if (unit.status === "Sold") return;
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
          <span className="text-[#151b26] font-medium">Select Unit</span>
        </nav>

        <div className="mb-10">
          <ReservationProgress currentStep={2} />
        </div>

        <Reveal>
          <div className="mb-10">
            <EyebrowPill className="mb-4">
              {selectedProperty.name} · McKinley West
            </EyebrowPill>
            <h1 className="font-display text-[40px] sm:text-[50px] leading-[1.06] text-[#151b26] mb-2">
              Select your <span className="italic text-[#785921]">unit.</span>
            </h1>
            <p className="text-[14px] text-[#5b6472]">
              Choose an available residence that matches your preferred floor, layout, and budget.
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
                    aria-label="Filter by unit type"
                    value={unitTypeFilter}
                    onChange={(e) => setUnitTypeFilter(e.target.value)}
                    className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none cursor-pointer"
                  >
                    <option value="All Unit Types">All Unit Types</option>
                    <option value="Studio">Studio</option>
                    <option value="1 Bedroom">1 Bedroom</option>
                    <option value="2 Bedroom">2 Bedroom</option>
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
                    <option value="Under 50 sqm">Under 50 sqm</option>
                    <option value="50+ sqm">50+ sqm</option>
                  </select>
                </div>
                <span className="rounded-full bg-[#eef4ee] px-3.5 py-1.5 text-[11px] font-medium text-[#5b6d5b]">
                  ●{" "}
                  {selectedFloor === "08" &&
                  unitTypeFilter === "All Unit Types" &&
                  areaFilter === "Any Area"
                    ? 18
                    : availableUnitsCount}{" "}
                  Units Available
                </span>
              </div>

              {/* Floor Picker */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[24px] text-[#151b26]">
                  Choose a floor
                </h2>
                <span className="text-[12px] text-[#5b6472]">
                  Tower A · 25 Floors
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {FLOORS.map((floor) => {
                  const active = selectedFloor === floor;
                  return (
                    <button
                      key={floor}
                      type="button"
                      onClick={() => setSelectedFloor(floor)}
                      className={`w-[60px] h-[60px] rounded-2xl flex flex-col items-center justify-center text-[11px] cursor-pointer ${SPRING_EASE} ${
                        active
                          ? "bg-[#151b26] text-white"
                          : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#151b26]"
                      }`}
                    >
                      <span className="uppercase text-[9px] tracking-[0.14em] opacity-75">
                        Floor
                      </span>
                      <span className="font-semibold text-[13px]">{floor}</span>
                    </button>
                  );
                })}
              </div>

              {/* Units Header + Legend */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Available units · Floor {selectedFloor}
                  </h2>
                  <p className="text-[11px] text-[#5b6472]">
                    Indicative guide pricing and sample floor inventory for portal demonstration.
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
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d7d5cf] inline-block" />
                    Sold
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {filteredUnits.map((unit) => {
                  const isSelected = selectedUnit.id === unit.id;
                  const isSold = unit.status === "Sold";
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      disabled={isSold}
                      onClick={() => handleSelectUnit(unit)}
                      className={`relative h-[120px] rounded-2xl p-4 text-left ${SPRING_EASE} ${
                        isSold
                          ? "bg-[#efeee9] ring-1 ring-[#151b26]/[0.05] cursor-not-allowed opacity-70"
                          : isSelected
                          ? "bg-[#f8f4ec] ring-2 ring-[#b5945b] cursor-pointer"
                          : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 hover:ring-[#b5945b] cursor-pointer"
                      }`}
                    >
                      <p
                        className={`text-[13px] font-semibold mb-1 ${
                          isSold ? "text-[#5b6472]" : "text-[#151b26]"
                        }`}
                      >
                        {unit.id}
                      </p>
                      <p className="text-[12px] text-[#5b6472] mb-1">
                        {unit.type} · {unit.areaSqm} sqm
                      </p>
                      <p className="font-price text-[13px] text-[#151b26]">
                        {unit.priceDisplay}
                      </p>
                      <span
                        className={`absolute bottom-3 right-3 w-2 h-2 rounded-full ${
                          isSold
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
              <EyebrowPill tone="dark" className="mb-4">
                Selected Residence
              </EyebrowPill>
              <h2 className="font-display text-[30px] leading-[1.1] text-white mb-1">
                Unit {selectedUnit.id}
              </h2>
              <p className="text-[12px] text-white/65 mb-6">
                {selectedProperty.name} · Tower A
              </p>

              <div className="border-y border-white/10 py-4 space-y-3 text-[13px] mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Unit Type</span>
                  <span className="font-medium text-white">{selectedUnit.type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Floor</span>
                  <span className="font-medium text-white">{selectedUnit.floor}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Floor Area</span>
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
                onClick={() => router.push("/reservations/details")}
                variant="gold"
                className="w-full mb-4"
              >
                Continue to Reservation
              </MagneticButton>

              <p className="text-[12px] leading-[1.5] text-white/60">
                Final pricing and payment terms are subject to verification by a Megaworld property specialist.
              </p>
            </BezelCard>
          </Reveal>
        </div>

        {/* Info Strip */}
        <Reveal delay={140}>
          <BezelCard variant="light" innerClassName="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#151b26]/[0.07]">
            {[
              {
                icon: "✓",
                title: "Secure Selection",
                desc: "Your selected unit is shown clearly before reservation.",
              },
              {
                icon: "₱",
                title: "Transparent Pricing",
                desc: "Review the indicative price before continuing.",
              },
              {
                icon: "♧",
                title: "Property Specialist",
                desc: "A specialist can assist with your reservation.",
              },
            ].map((item) => (
              <div key={item.title} className="p-6 flex items-start gap-3.5">
                <span className="text-[16px] text-[#785921] mt-0.5">
                  {item.icon}
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-[#151b26] mb-1">
                    {item.title}
                  </p>
                  <p className="text-[12px] text-[#5b6472] max-w-[210px]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </BezelCard>
        </Reveal>
      </main>

      <PortalFooter />
    </div>
  );
}
