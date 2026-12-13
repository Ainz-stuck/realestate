"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { resolvePropertyName } from "@/lib/catalog-helpers";
import { formatPeso } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchStaffOptions, writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, Reveal, SPRING_EASE } from "@/components/luxury-primitives";
import { ClipboardText } from "@/components/portal-icons";
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminFilterToolbar,
  AdminNoticeBanner,
  AdminPageHeader,
  AdminSummaryStrip,
} from "@/components/admin/admin-ui";

interface ReservationRow {
  id: string;
  reference_no: string;
  property_slug: string;
  unit_id: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  unit_price: number;
  reservation_fee: number;
  payment_option: string;
  preferred_date: string;
  preferred_time: string;
  status: string;
  assigned_agent_id: string | null;
  units?: { unit_code?: string; unit_type?: string } | { unit_code?: string; unit_type?: string }[] | null;
  created_at: string;
}

const STATUS_OPTIONS = [
  "All",
  "Pending Verification",
  "Confirmed",
  "Cancelled",
] as const;

export default function AdminReservationsPage() {
  const { authUser, userName, userRole, properties, loadUnitsForProperty } =
    usePortal();
  const isAdmin = userRole === "admin";
  const [rows, setRows] = useState<ReservationRow[]>([]);
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{ msg: string; tone: "info" | "error" | "success" }>({
    msg: "",
    tone: "info",
  });
  const [cancelTarget, setCancelTarget] = useState<ReservationRow | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("reservations")
      .select("*, units(unit_code, unit_type)")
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

    if (patch.status === "Cancelled") {
      setCancelling(true);
      const { error } = await supabase.rpc("cancel_reservation_atomic", {
        p_reservation_id: row.id,
      });
      setCancelling(false);
      setCancelTarget(null);
      if (error) {
        setNotice({ msg: error.message, tone: "error" });
        return;
      }
      await loadUnitsForProperty(row.property_slug, true);
    } else {
      const { error } = await supabase
        .from("reservations")
        .update(patch)
        .eq("id", row.id);
      if (error) {
        setNotice({ msg: error.message, tone: "error" });
        return;
      }

      if (isAdmin && patch.status === "Confirmed" && row.unit_id) {
        await supabase
          .from("units")
          .update({ status: "Reserved", updated_at: new Date().toISOString() })
          .eq("id", row.unit_id)
          .in("status", ["Available", "Reserved"]);
        await loadUnitsForProperty(row.property_slug, true);
      }
    }

    setNotice({
      msg: `Updated reservation ${row.reference_no}.`,
      tone: "success",
    });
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

  const propName = useCallback(
    (slug: string) => resolvePropertyName(properties, slug),
    [properties]
  );

  const metrics = useMemo(() => {
    const pending = rows.filter((r) => r.status === "Pending Verification").length;
    const confirmed = rows.filter((r) => r.status === "Confirmed").length;
    const pipeline = rows
      .filter((r) => r.status !== "Cancelled")
      .reduce((sum, r) => sum + (Number(r.unit_price) || 0), 0);
    return { total: rows.length, pending, confirmed, pipeline };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      const unitInfo = Array.isArray(r.units) ? r.units[0] : r.units;
      return (
        r.reference_no.toLowerCase().includes(q) ||
        `${r.first_name} ${r.last_name}`.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        propName(r.property_slug).toLowerCase().includes(q) ||
        (unitInfo?.unit_code ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, search, propName]);

  const statusPill = (status: string) =>
    status === "Confirmed"
      ? "bg-[#eef4ee] text-[#3f573f]"
      : status === "Cancelled"
      ? "bg-[#f8e6e4] text-[#9f2f2f]"
      : "bg-[#f8f4ec] text-[#785921]";

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Bookings & Escrow"
        title="Customer"
        accent="Reservations."
        subtitle="Verify buyer reservation requests, assign property specialists, and manage unit release workflows."
      />

      <AdminSummaryStrip
        items={[
          {
            label: "Active Pipeline",
            value: formatPeso(metrics.pipeline),
            hint: `${metrics.total} total requests`,
            tone: "dark",
          },
          {
            label: "Pending Verification",
            value: metrics.pending,
            hint: "Awaiting confirmation",
            tone: "cream",
          },
          {
            label: "Confirmed",
            value: metrics.confirmed,
            hint: "Locked unit inventory",
          },
          {
            label: "Displayed Rows",
            value: filtered.length,
            hint: `Filter: ${statusFilter}`,
          },
        ]}
      />

      <AdminNoticeBanner
        message={notice.msg}
        tone={notice.tone}
        onDismiss={() => setNotice({ msg: "", tone: "info" })}
      />

      <Reveal delay={80}>
        <BezelCard variant="light" innerClassName="p-5 sm:p-7">
          <AdminFilterToolbar
            filters={STATUS_OPTIONS}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search ref, buyer, or unit..."
            countLabel={`${filtered.length} of ${rows.length}`}
          />

          {filtered.length === 0 ? (
            <AdminEmptyState
              icon={<ClipboardText size={22} weight="light" />}
              title="No matching reservations"
              description="Adjust your status filter or search query to view customer reservation records."
              actionLabel={statusFilter !== "All" || search ? "Reset Filters" : undefined}
              onAction={() => {
                setStatusFilter("All");
                setSearch("");
              }}
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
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
                        `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim() || "Buyer";
                      const unitInfo = Array.isArray(row.units) ? row.units[0] : row.units;
                      return (
                        <tr key={row.id} className="hover:bg-[#fdfbf7]">
                          <td className="py-4 pr-4 font-semibold text-[#151b26] whitespace-nowrap">
                            {row.reference_no}
                          </td>
                          <td className="py-4 pr-4">
                            <p className="font-medium text-[#151b26]">{buyerName}</p>
                            <p className="text-[11px] text-[#5b6472]">{row.email ?? ""}</p>
                          </td>
                          <td className="py-4 pr-4">
                            <p className="font-medium text-[#151b26]">
                              {propName(row.property_slug)}
                            </p>
                            <p className="text-[11px] text-[#5b6472]">
                              Unit {unitInfo?.unit_code ?? row.unit_id} · {row.payment_option}
                            </p>
                          </td>
                          <td className="py-4 pr-4 font-price text-[#151b26] whitespace-nowrap">
                            {formatPeso(Number(row.unit_price) || 0)}
                          </td>
                          <td className="py-4 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${statusPill(
                                row.status
                              )}`}
                            >
                              {row.status}
                            </span>
                          </td>
                          {isAdmin && (
                            <td className="py-4 pr-4">
                              <select
                                aria-label={`Assign specialist for ${row.reference_no}`}
                                value={row.assigned_agent_id ?? ""}
                                onChange={(e) =>
                                  void updateReservation(row, {
                                    assigned_agent_id: e.target.value || null,
                                  })
                                }
                                className="h-9 px-2.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[12px]"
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
                          <td className="py-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              disabled={row.status === "Confirmed" || row.status === "Cancelled"}
                              onClick={() =>
                                void updateReservation(row, { status: "Confirmed" })
                              }
                              className={`rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white disabled:opacity-40 px-3.5 py-1.5 text-[11px] font-medium text-[#3f573f] cursor-pointer ${SPRING_EASE}`}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              disabled={row.status === "Cancelled"}
                              onClick={() => setCancelTarget(row)}
                              className={`rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white disabled:opacity-40 px-3.5 py-1.5 text-[11px] font-medium text-[#9f2f2f] cursor-pointer ${SPRING_EASE}`}
                            >
                              Cancel
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="md:hidden space-y-3.5">
                {filtered.map((row) => {
                  const buyerName =
                    `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim() || "Buyer";
                  const unitInfo = Array.isArray(row.units) ? row.units[0] : row.units;
                  return (
                    <div
                      key={`mob-${row.id}`}
                      className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-semibold text-[#151b26]">
                            {row.reference_no}
                          </p>
                          <p className="text-[12px] text-[#5b6472]">{buyerName}</p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap ${statusPill(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px] pt-2 border-t border-[#151b26]/[0.06]">
                        <span className="text-[#5b6472]">
                          {propName(row.property_slug)} · Unit{" "}
                          {unitInfo?.unit_code ?? row.unit_id}
                        </span>
                        <span className="font-price text-[#151b26]">
                          {formatPeso(Number(row.unit_price) || 0)}
                        </span>
                      </div>
                      {isAdmin && (
                        <select
                          aria-label={`Assign specialist for ${row.reference_no}`}
                          value={row.assigned_agent_id ?? ""}
                          onChange={(e) =>
                            void updateReservation(row, {
                              assigned_agent_id: e.target.value || null,
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[12px]"
                        >
                          <option value="">Unassigned Specialist</option>
                          {agents.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      )}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          disabled={row.status === "Confirmed" || row.status === "Cancelled"}
                          onClick={() =>
                            void updateReservation(row, { status: "Confirmed" })
                          }
                          className="h-10 rounded-xl bg-[#eef4ee] text-[#3f573f] text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={row.status === "Cancelled"}
                          onClick={() => setCancelTarget(row)}
                          className="h-10 rounded-xl bg-[#f8e6e4] text-[#9f2f2f] text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </BezelCard>
      </Reveal>

      <AdminConfirmDialog
        open={Boolean(cancelTarget)}
        title={`Cancel ${cancelTarget?.reference_no ?? "Reservation"}?`}
        description="This marks the reservation Cancelled and releases the reserved unit back to Available inventory immediately."
        confirmLabel="Confirm Cancellation"
        busy={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            void updateReservation(cancelTarget, { status: "Cancelled" });
          }
        }}
      />
    </div>
  );
}
