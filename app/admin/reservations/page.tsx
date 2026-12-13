"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { formatPeso, getInventoryGroups } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchStaffOptions, writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, SPRING_EASE } from "@/components/luxury-primitives";

interface ReservationRow {
  id: string;
  reference_no: string;
  property_slug: string;
  unit_id: string;
  unit_label: string;
  area_sqm?: number;
  unit_price: number;
  reservation_fee: number;
  payment_option: string;
  preferred_date: string;
  preferred_time: string;
  status: string;
  assigned_agent_id: string | null;
  buyer_snapshot: {
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
  } | null;
  created_at: string;
}

const STATUS_OPTIONS = [
  "All",
  "Pending Verification",
  "Verified",
  "Confirmed",
  "Cancelled",
] as const;

export default function AdminReservationsPage() {
  const { authUser, userName, userRole, properties, refreshCatalog } = usePortal();
  const isAdmin = userRole === "admin";
  const [rows, setRows] = useState<ReservationRow[]>([]);
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("reservations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (Array.isArray(data)) setRows(data as ReservationRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadRows());
    if (isAdmin) {
      void fetchStaffOptions().then(setAgents);
    }
  }, [loadRows, isAdmin]);

  const updateReservation = async (
    row: ReservationRow,
    patch: { status?: string; assigned_agent_id?: string | null }
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("reservations")
      .update(patch)
      .eq("id", row.id);
    if (error) {
      setNotice(error.message);
      return;
    }

    // Upsert unit Reserved when Confirmed (works for any floor/block/zone), release on Cancelled
    if (isAdmin && patch.status === "Confirmed") {
      const prop = properties.find((p) => p.slug === row.property_slug);
      const groups = getInventoryGroups(prop);
      const parsedGroupId = row.unit_id.split("-")[0] || groups[0]?.id || "08";
      const matchedGroup =
        groups.find((g) => g.id === parsedGroupId) ?? groups[0];
      const unitType = row.unit_label.split("·")[0]?.trim() || "Standard";

      await supabase.from("inventory_units").upsert(
        {
          property_slug: row.property_slug,
          unit_code: row.unit_id,
          group_id: matchedGroup?.id ?? parsedGroupId,
          group_prefix: matchedGroup?.prefix ?? "Floor",
          group_label: matchedGroup?.label ?? `Floor ${parsedGroupId}`,
          unit_type: unitType,
          area_sqm: Number(row.area_sqm) || 50,
          price_numeric: Number(row.unit_price) || 0,
          orientation: "City View",
          status: "Reserved",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "property_slug,unit_code" }
      );
      await refreshCatalog();
    } else if (isAdmin && patch.status === "Cancelled") {
      await supabase
        .from("inventory_units")
        .update({ status: "Available", updated_at: new Date().toISOString() })
        .eq("property_slug", row.property_slug)
        .eq("unit_code", row.unit_id);
      await refreshCatalog();
    }

    setNotice(`Updated reservation ${row.reference_no}.`);
    await Promise.all([
      loadRows(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "reservation.updated",
        entityType: "reservation",
        entityId: row.reference_no,
        summary: `Updated reservation ${row.reference_no} (${patch.status ?? "reassigned"})`,
      }),
    ]);
  };

  const propName = (slug: string) =>
    properties.find((p) => p.slug === slug)?.name ?? slug;

  const filtered = rows.filter(
    (r) => statusFilter === "All" || r.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
          Customer <span className="italic text-[#785921]">Reservations</span>
        </h1>
        <p className="text-[13px] text-[#5b6472]">
          Verify buyer reservation requests, assign specialists, and lock reserved unit inventory.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <BezelCard variant="light" innerClassName="p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 mb-5">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                statusFilter === st
                  ? "bg-[#151b26] text-white"
                  : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#151b26]/[0.08] text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                <th className="py-3 pr-4">Reference</th>
                <th className="py-3 pr-4">Buyer</th>
                <th className="py-3 pr-4">Property &amp; Unit</th>
                <th className="py-3 pr-4">Unit Price</th>
                <th className="py-3 pr-4">Status</th>
                {isAdmin && <th className="py-3 pr-4">Specialist</th>}
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151b26]/[0.06]">
              {filtered.map((row) => {
                const buyerName =
                  `${row.buyer_snapshot?.firstName ?? ""} ${
                    row.buyer_snapshot?.lastName ?? ""
                  }`.trim() || "Buyer";
                return (
                  <tr key={row.id} className="hover:bg-[#fdfbf7]">
                    <td className="py-3.5 pr-4 font-semibold text-[#151b26] whitespace-nowrap">
                      {row.reference_no}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-[#151b26]">{buyerName}</p>
                      <p className="text-[11px] text-[#5b6472]">
                        {row.buyer_snapshot?.email ?? ""}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-[#151b26]">
                        {propName(row.property_slug)}
                      </p>
                      <p className="text-[11px] text-[#5b6472]">
                        {row.unit_id} · {row.payment_option}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 font-price text-[#151b26] whitespace-nowrap">
                      {formatPeso(Number(row.unit_price) || 0)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="rounded-full bg-[#f8f4ec] px-2.5 py-1 text-[11px] font-medium text-[#785921] whitespace-nowrap">
                        {row.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 pr-4">
                        <select
                          value={row.assigned_agent_id ?? ""}
                          onChange={(e) =>
                            void updateReservation(row, {
                              assigned_agent_id: e.target.value || null,
                            })
                          }
                          className="h-8 px-2.5 rounded-lg bg-white ring-1 ring-[#151b26]/12 text-[12px]"
                        >
                          <option value="">Unassigned</option>
                          {agents.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="py-3.5 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void updateReservation(row, { status: "Confirmed" })
                        }
                        className="rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white px-3 py-1 text-[11px] font-medium text-[#5b6d5b] cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void updateReservation(row, { status: "Cancelled" })
                        }
                        className="rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white px-3 py-1 text-[11px] font-medium text-[#9f2f2f] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-[13px] text-[#5b6472] py-10 text-center">
              No reservations match this filter.
            </p>
          )}
        </div>
      </BezelCard>
    </div>
  );
}
