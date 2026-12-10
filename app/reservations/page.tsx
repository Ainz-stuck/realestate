"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";
import { FLOORS, getUnitsForFloor, type UnitItem } from "@/lib/portal-data";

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
    <div className="min-h-screen flex flex-col bg-[#f6f6f3]">
      <PortalHeader active="reservations" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2.5 text-[12px] text-[#576375] mb-5">
          <Link href="/properties" className="hover:text-[#172033]">
            Properties
          </Link>
          <span className="text-[#785921]">›</span>
          <Link
            href={`/properties/${selectedProperty.slug}`}
            className="hover:text-[#172033]"
          >
            {selectedProperty.name}
          </Link>
          <span className="text-[#785921]">›</span>
          <span className="text-[#172033] font-medium">Select Unit</span>
        </nav>

        {/* Progress Bar */}
        <div className="mb-7">
          <ReservationProgress currentStep={2} />
        </div>

        {/* Heading */}
        <div className="mb-7">
          <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
            {selectedProperty.name.toUpperCase()} · MCKINLEY WEST
          </p>
          <h1 className="font-display text-[32px] sm:text-[34px] leading-[1.12] text-[#172033] mb-2">
            Select your unit.
          </h1>
          <p className="text-[14px] text-[#576375]">
            Choose an available residence that matches your preferred floor, layout, and budget.
          </p>
        </div>

        {/* Main 2-column content */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-5 items-start mb-7">
          {/* Unit Selection Panel */}
          <section className="bg-white border border-[#e1e2de] p-6">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#e1e2de] mb-6">
              <div className="flex flex-wrap gap-2">
                <select
                  value={unitTypeFilter}
                  onChange={(e) => setUnitTypeFilter(e.target.value)}
                  className="h-[40px] px-3 bg-white border border-[#e1e2de] text-[12px] text-[#172033] focus:outline-none cursor-pointer"
                >
                  <option value="All Unit Types">All Unit Types</option>
                  <option value="Studio">Studio</option>
                  <option value="1 Bedroom">1 Bedroom</option>
                  <option value="2 Bedroom">2 Bedroom</option>
                </select>
                <select
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className="h-[40px] px-3 bg-white border border-[#e1e2de] text-[12px] text-[#172033] focus:outline-none cursor-pointer"
                >
                  <option value="Any Area">Any Area</option>
                  <option value="Under 50 sqm">Under 50 sqm</option>
                  <option value="50+ sqm">50+ sqm</option>
                </select>
              </div>
              <p className="text-[12px] font-bold text-[#607d68]">
                ● {selectedFloor === "08" && unitTypeFilter === "All Unit Types" && areaFilter === "Any Area" ? 18 : availableUnitsCount} UNITS AVAILABLE
              </p>
            </div>

            {/* Floor Picker */}
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[20px] text-[#172033]">
                Choose a floor
              </h2>
              <span className="text-[12px] text-[#576375]">
                Tower A · 25 Floors
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-7">
              {FLOORS.map((floor) => {
                const active = selectedFloor === floor;
                return (
                  <button
                    key={floor}
                    type="button"
                    onClick={() => setSelectedFloor(floor)}
                    className={`w-[57px] h-[59px] border flex flex-col items-center justify-center text-[12px] transition-colors cursor-pointer ${
                      active
                        ? "bg-[#172033] border-[#172033] text-white"
                        : "bg-white border-[#e1e2de] text-[#576375] hover:border-[#172033]"
                    }`}
                  >
                    <span className="uppercase text-[11px]">Floor</span>
                    <span className="font-bold">{floor}</span>
                  </button>
                );
              })}
            </div>

            {/* Available Units Header + Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-[20px] text-[#172033]">
                Available units · Floor {selectedFloor}
              </h2>
              <div className="flex items-center gap-4 text-[12px] text-[#576375]">
                <span className="flex items-center gap-1.5">
                  <span className="w-[9px] h-[9px] bg-white border border-[#e1e2de] inline-block" />
                  Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-[9px] h-[9px] bg-[#b89a5a] border border-[#b89a5a] inline-block" />
                  Selected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-[9px] h-[9px] bg-[#dfe0dc] border border-[#dfe0dc] inline-block" />
                  Sold
                </span>
              </div>
            </div>

            {/* Unit Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {filteredUnits.map((unit) => {
                const isSelected = selectedUnit.id === unit.id;
                const isSold = unit.status === "Sold";
                return (
                  <button
                    key={unit.id}
                    type="button"
                    disabled={isSold}
                    onClick={() => handleSelectUnit(unit)}
                    className={`relative h-[115px] p-3 text-left transition-colors ${
                      isSold
                        ? "bg-[#ededeb] border border-[#e0e1dd] cursor-not-allowed"
                        : isSelected
                        ? "bg-[#f3eee2] border-2 border-[#b89a5a] cursor-pointer"
                        : "bg-white border border-[#e1e2de] hover:border-[#b89a5a] cursor-pointer"
                    }`}
                  >
                    <p
                      className={`text-[12px] font-bold mb-1 ${
                        isSold ? "text-[#576375]" : "text-[#172033]"
                      }`}
                    >
                      {unit.id}
                    </p>
                    <p className="text-[12px] text-[#576375] mb-1">
                      {unit.type} · {unit.areaSqm} sqm
                    </p>
                    <p className="text-[12px] font-bold text-[#172033]">
                      {unit.priceDisplay}
                    </p>
                    <span
                      className={`absolute bottom-2.5 right-2.5 w-[7px] h-[7px] rounded-full ${
                        isSold
                          ? "bg-[#b7b9b6]"
                          : isSelected
                          ? "bg-[#b89a5a]"
                          : "bg-[#607d68]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Residence Summary Card */}
          <aside className="bg-[#172033] p-7 text-white">
            <p className="text-[12px] font-bold tracking-[2px] uppercase text-[#d7c08c] mb-2">
              Selected Residence
            </p>
            <h2 className="font-display text-[25px] leading-[1.12] text-white mb-1">
              Unit {selectedUnit.id}
            </h2>
            <p className="text-[12px] text-[#bfc6d0] mb-5">
              {selectedProperty.name} · Tower A
            </p>

            <div className="border-y border-[#ffffff21] py-4 space-y-3 text-[12px] mb-5">
              <div className="flex items-center justify-between">
                <span className="text-[#c2ccdb]">Unit Type</span>
                <span className="font-semibold text-white">
                  {selectedUnit.type}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c2ccdb]">Floor</span>
                <span className="font-semibold text-white">
                  {selectedUnit.floor}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c2ccdb]">Floor Area</span>
                <span className="font-semibold text-white">
                  {selectedUnit.areaSqm} sqm
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c2ccdb]">Orientation</span>
                <span className="font-semibold text-white">
                  {selectedUnit.orientation}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c2ccdb]">Availability</span>
                <span className="font-semibold text-[#d7c08c]">
                  {selectedUnit.status}
                </span>
              </div>
            </div>

            <p className="text-[12px] tracking-[0.8px] uppercase text-[#c2ccdb] mb-1">
              Indicative Price
            </p>
            <p className="font-display text-[27px] leading-[1.15] text-white mb-5">
              {selectedUnit.priceDisplay}
            </p>

            <button
              type="button"
              onClick={() => router.push("/reservations/details")}
              className="w-full h-[46px] bg-[#b89a5a] hover:bg-[#a6894b] transition-colors text-[12px] font-bold text-white cursor-pointer mb-3.5"
            >
              CONTINUE TO RESERVATION →
            </button>

            <p className="text-[12px] leading-[1.45] text-[#c2ccdb]">
              Final pricing and payment terms are subject to verification by a Megaworld property specialist.
            </p>
          </aside>
        </div>

        {/* Info Strip */}
        <section className="bg-white border border-[#e1e2de] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e1e2de]">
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
            <div key={item.title} className="p-5 flex items-start gap-3">
              <span className="text-[15px] text-[#785921] mt-0.5">
                {item.icon}
              </span>
              <div>
                <p className="text-[12px] font-bold text-[#172033] mb-1">
                  {item.title}
                </p>
                <p className="text-[12px] text-[#576375] max-w-[200px]">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
