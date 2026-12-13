"use client";

import { useEffect, useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { formatPeso, getInventoryGroups } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { writeClientAuditLog } from "@/lib/admin-client";
import {
  BezelCard,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
import { GridFour, Plus } from "@/components/portal-icons";
import {
  AdminEmptyState,
  AdminFilterToolbar,
  AdminNoticeBanner,
  AdminPageHeader,
  AdminSummaryStrip,
} from "@/components/admin/admin-ui";

const UNIT_FILTERS = ["All", "Available", "Reserved", "Sold"] as const;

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

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState("2 Bedroom");
  const [newArea, setNewArea] = useState("74");
  const [newPrice, setNewPrice] = useState("15600000");
  const [notice, setNotice] = useState<{ msg: string; tone: "info" | "error" | "success" }>({
    msg: "",
    tone: "info",
  });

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
      setNotice({ msg: error.message, tone: "error" });
      return;
    }
    setNotice({
      msg: `Updated ${unit.unit_code} (${unit.status}). Live on customer /reservations.`,
      tone: "success",
    });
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

  const metrics = useMemo(() => {
    const available = items.filter((u) => u.status === "Available").length;
    const reserved = items.filter((u) => u.status === "Reserved").length;
    const sold = items.filter((u) => u.status === "Sold").length;
    return { total: items.length, available, reserved, sold };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((u) => {
      if (statusFilter !== "All" && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.id.toLowerCase().includes(q) ||
        u.type.toLowerCase().includes(q) ||
        u.orientation.toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, search]);

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Live Stock Matrix"
        title="Unit &amp; Lot"
        accent="Inventory."
        subtitle="Mark units, residential lots, or commercial suites Available, Reserved, or Sold with instant customer picker sync."
      />

      <AdminSummaryStrip
        items={[
          {
            label: `${property?.name ?? "Section"} (${activeGroup?.label ?? "-"})`,
            value: metrics.total,
            hint: "Units in selected section",
            tone: "dark",
          },
          {
            label: "Available",
            value: metrics.available,
            hint: "Open for buyer booking",
            tone: "cream",
          },
          {
            label: "Reserved",
            value: metrics.reserved,
            hint: "Held pending payment",
          },
          {
            label: "Sold",
            value: metrics.sold,
            hint: "Completed & verified",
          },
        ]}
      />

      <AdminNoticeBanner
        message={notice.msg}
        tone={notice.tone}
        onDismiss={() => setNotice({ msg: "", tone: "info" })}
      />

      <Reveal delay={80}>
        <BezelCard variant="light" innerClassName="p-5 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="inv-property-select"
                className="text-[11px] uppercase tracking-[0.18em] text-[#5b6472]"
              >
                Property
              </label>
              <select
                id="inv-property-select"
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
                  className={`px-3.5 py-2 rounded-full text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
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

          <AdminFilterToolbar
            filters={UNIT_FILTERS}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search unit code or layout..."
            countLabel={`${filteredItems.length} of ${items.length}`}
          />

          {filteredItems.length === 0 ? (
            <AdminEmptyState
              icon={<GridFour size={22} weight="light" />}
              title="No matching units"
              description="Try another floor, block, zone, or status filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setStatusFilter("All");
                setSearch("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredItems.map((unit) => (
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
                            ? "bg-[#eef4ee] text-[#3f573f]"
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

                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#151b26]/[0.06]">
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
                        className={`py-1.5 rounded-lg text-[10px] font-medium cursor-pointer ${SPRING_EASE} ${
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
          )}

          {/* Add Custom Unit / Lot / Suite */}
          <form
            onSubmit={handleAddUnit}
            className="pt-5 border-t border-[#151b26]/[0.08] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label
                htmlFor="inv-new-code"
                className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1"
              >
                Code ({activeGroup?.id}-XX)
              </label>
              <input
                id="inv-new-code"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder={`${activeGroup?.id ?? "08"}-13`}
                className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-new-type"
                className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1"
              >
                Configuration
              </label>
              <input
                id="inv-new-type"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-new-area"
                className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1"
              >
                Area (sqm)
              </label>
              <input
                id="inv-new-area"
                type="number"
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px]"
              />
            </div>
            <div>
              <label
                htmlFor="inv-new-price"
                className="block text-[10px] uppercase tracking-[0.16em] text-[#5b6472] mb-1"
              >
                Price (₱)
              </label>
              <input
                id="inv-new-price"
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[13px] font-price"
              />
            </div>
            <MagneticButton type="submit" variant="primary" className="w-full">
              <span className="inline-flex items-center gap-1.5">
                <Plus size={14} weight="light" />
                <span>Add Unit</span>
              </span>
            </MagneticButton>
          </form>
        </BezelCard>
      </Reveal>
    </div>
  );
}
