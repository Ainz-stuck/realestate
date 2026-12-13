"use client";

import { useEffect, useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { formatPeso, getInventoryGroups } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, MagneticButton, SPRING_EASE } from "@/components/luxury-primitives";
import { Plus } from "@/components/portal-icons";

export default function AdminInventoryPage() {
  const {
    authUser,
    userName,
    userRole,
    properties,
    loadUnitsForProperty,
    getInventoryForProperty,
  } = usePortal();
  const [selectedSlug, setSelectedSlug] = useState(properties[0]?.slug ?? "the-florence");
  const property =
    properties.find((p) => p.slug === selectedSlug) ?? properties[0];

  useEffect(() => {
    if (!property?.slug) return;
    void Promise.resolve().then(() => loadUnitsForProperty(property.slug));
  }, [property?.slug, loadUnitsForProperty]);

  const groups = useMemo(() => getInventoryGroups(property), [property]);
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id ?? "08");
  const activeGroupId = groups.some((g) => g.id === selectedGroupId)
    ? selectedGroupId
    : groups[0]?.id ?? "08";
  const activeGroup = groups.find((g) => g.id === activeGroupId) ?? groups[0];

  const items = useMemo(
    () => getInventoryForProperty(property, activeGroupId),
    [getInventoryForProperty, property, activeGroupId]
  );

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState("2 Bedroom");
  const [newArea, setNewArea] = useState("74");
  const [newPrice, setNewPrice] = useState("15600000");
  const [notice, setNotice] = useState("");

  const upsertUnit = async (unit: {
    unit_code: string;
    unit_type: string;
    area_sqm: number;
    price_numeric: number;
    orientation: string;
    status: "Available" | "Reserved" | "Sold";
  }) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !activeGroup) return;
    const { error } = await supabase.from("units").upsert(
      {
        property_slug: property.slug,
        unit_code: unit.unit_code,
        section_label: activeGroup.label,
        unit_type: unit.unit_type,
        area_sqm: unit.area_sqm,
        price_numeric: unit.price_numeric,
        orientation: unit.orientation,
        status: unit.status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "property_slug,unit_code" }
    );
    if (error) {
      setNotice(error.message);
      return;
    }
    setNotice(
      `Updated ${unit.unit_code} (${unit.status}). Live on customer /reservations.`
    );
    await Promise.all([
      loadUnitsForProperty(property.slug, true),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "inventory.updated",
        entityType: "inventory_unit",
        entityId: `${property.slug}:${unit.unit_code}`,
        summary: `Set ${property.name} ${unit.unit_code} to ${unit.status}`,
      }),
    ]);
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    await upsertUnit({
      unit_code: newCode.trim().toUpperCase(),
      unit_type: newType.trim() || "Standard",
      area_sqm: Number(newArea) || 50,
      price_numeric: Number(newPrice) || 10_000_000,
      orientation: "City View",
      status: "Available",
    });
    setNewCode("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
          Unit &amp; Lot <span className="italic text-[#785921]">Inventory</span>
        </h1>
        <p className="text-[13px] text-[#5b6472]">
          Mark units, residential lots, or office suites Available, Reserved, or Sold with live sync to the customer picker.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <BezelCard variant="light" innerClassName="p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-[11px] uppercase tracking-[0.18em] text-[#5b6472]">
              Property
            </label>
            <select
              value={property.slug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="h-10 px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px] font-medium text-[#151b26]"
            >
              {properties.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} ({p.type})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {groups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGroupId(g.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                  activeGroupId === g.id
                    ? "bg-[#151b26] text-white"
                    : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {items.map((unit) => (
            <div
              key={unit.id}
              className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-[14px] font-semibold text-[#151b26]">
                    {unit.id}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      unit.status === "Available"
                        ? "bg-[#eef4ee] text-[#5b6d5b]"
                        : unit.status === "Reserved"
                        ? "bg-[#f8efdc] text-[#785921]"
                        : "bg-[#efeee9] text-[#5b6472]"
                    }`}
                  >
                    {unit.status}
                  </span>
                </div>
                <p className="text-[12px] text-[#5b6472]">
                  {unit.type} · {unit.areaSqm} sqm
                </p>
                <p className="font-price text-[15px] text-[#151b26] mt-1">
                  {formatPeso(unit.priceNumeric)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-[#151b26]/[0.06]">
                {(["Available", "Reserved", "Sold"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      void upsertUnit({
                        unit_code: unit.id,
                        unit_type: unit.type,
                        area_sqm: unit.areaSqm,
                        price_numeric: unit.priceNumeric,
                        orientation: unit.orientation,
                        status: st,
                      })
                    }
                    className={`py-1 rounded-lg text-[10px] font-medium cursor-pointer ${SPRING_EASE} ${
                      unit.status === st
                        ? "bg-[#151b26] text-white"
                        : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472] hover:ring-[#b5945b]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Add Custom Unit / Lot / Suite */}
        <form
          onSubmit={handleAddUnit}
          className="pt-5 border-t border-[#151b26]/[0.08] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1">
              Code ({activeGroup?.id}-XX)
            </label>
            <input
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder={`${activeGroup?.id ?? "08"}-13`}
              className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1">
              Configuration
            </label>
            <input
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1">
              Area (sqm)
            </label>
            <input
              type="number"
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1">
              Price (₱)
            </label>
            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px] font-price"
            />
          </div>
          <MagneticButton type="submit" variant="primary" className="w-full">
            <span className="inline-flex items-center gap-1.5">
              <Plus size={14} weight="light" />
              <span>Add</span>
            </span>
          </MagneticButton>
        </form>
      </BezelCard>
    </div>
  );
}
