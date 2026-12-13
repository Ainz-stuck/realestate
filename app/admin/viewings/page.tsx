"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { resolvePropertyName } from "@/lib/catalog-helpers";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchStaffOptions, writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, Reveal, SPRING_EASE } from "@/components/luxury-primitives";
import { CalendarBlank } from "@/components/portal-icons";
import {
  AdminEmptyState,
  AdminFilterToolbar,
  AdminNoticeBanner,
  AdminPageHeader,
  AdminSummaryStrip,
} from "@/components/admin/admin-ui";

interface ViewingRow {
  id: string;
  property_slug: string;
  preferred_date: string;
  preferred_time: string;
  visit_mode: "In-Person" | "Virtual Tour";
  notes: string;
  status: string;
  assigned_agent_id: string | null;
  created_at: string;
}

const VIEWING_STATUSES = [
  "All",
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;

export default function AdminViewingsPage() {
  const { authUser, userName, userRole, properties } = usePortal();
  const isAdmin = userRole === "admin";
  const [rows, setRows] = useState<ViewingRow[]>([]);
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{ msg: string; tone: "info" | "error" | "success" }>({
    msg: "",
    tone: "info",
  });

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("viewing_requests")
      .select("*")
      .order("preferred_date", { ascending: true })
      .limit(100);
    if (Array.isArray(data)) setRows(data as ViewingRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadRows());
    if (isAdmin) {
      void fetchStaffOptions().then(setAgents);
    }
  }, [loadRows, isAdmin]);

  const updateViewing = async (
    id: string,
    patch: Partial<Pick<ViewingRow, "status" | "assigned_agent_id">>
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("viewing_requests")
      .update(patch)
      .eq("id", id);
    if (error) {
      setNotice({ msg: error.message, tone: "error" });
      return;
    }
    setNotice({ msg: "Viewing schedule updated.", tone: "success" });
    await Promise.all([
      loadRows(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "viewing.updated",
        entityType: "viewing_request",
        entityId: id,
        summary: `Updated viewing ${id} (${patch.status ?? "reassigned"})`,
      }),
    ]);
  };

  const propName = useCallback(
    (slug: string) => resolvePropertyName(properties, slug),
    [properties]
  );

  const metrics = useMemo(() => {
    const pending = rows.filter((r) => r.status === "Pending").length;
    const confirmed = rows.filter((r) => r.status === "Confirmed").length;
    const completed = rows.filter((r) => r.status === "Completed").length;
    return { total: rows.length, pending, confirmed, completed };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== "All" && r.status !== filter) return false;
      if (!q) return true;
      return (
        propName(r.property_slug).toLowerCase().includes(q) ||
        r.visit_mode.toLowerCase().includes(q) ||
        (r.notes || "").toLowerCase().includes(q)
      );
    });
  }, [rows, filter, search, propName]);

  const statusTone = (status: string) =>
    status === "Completed" || status === "Confirmed"
      ? "bg-[#eef4ee] text-[#3f573f]"
      : status === "Cancelled"
      ? "bg-[#f8e6e4] text-[#9f2f2f]"
      : "bg-[#f8f4ec] text-[#785921]";

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Showroom & Virtual Tours"
        title="Scheduled"
        accent="Viewings."
        subtitle="Confirm in-person showroom appointments and virtual tours booked across property pages."
      />

      <AdminSummaryStrip
        items={[
          {
            label: "Total Viewings",
            value: metrics.total,
            hint: "All active requests",
            tone: "dark",
          },
          {
            label: "Pending Review",
            value: metrics.pending,
            hint: "Needs confirmation",
            tone: "cream",
          },
          {
            label: "Confirmed",
            value: metrics.confirmed,
            hint: "Ready for tour",
          },
          {
            label: "Completed",
            value: metrics.completed,
            hint: "Attended showroom/virtual",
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
            filters={VIEWING_STATUSES}
            activeFilter={filter}
            onFilterChange={setFilter}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search property, tour format, or notes..."
            countLabel={`${filtered.length} of ${rows.length}`}
          />

          {filtered.length === 0 ? (
            <AdminEmptyState
              icon={<CalendarBlank size={22} weight="light" />}
              title="No viewings scheduled"
              description="Buyer viewing requests booked from property detail pages will appear here."
              actionLabel={filter !== "All" || search ? "Reset Filters" : undefined}
              onAction={() => {
                setFilter("All");
                setSearch("");
              }}
            />
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#151b26]/[0.08] text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                      <th className="py-3 pr-4">Property</th>
                      <th className="py-3 pr-4">Schedule</th>
                      <th className="py-3 pr-4">Format</th>
                      <th className="py-3 pr-4">Notes</th>
                      <th className="py-3 pr-4">Status</th>
                      {isAdmin && <th className="py-3 pr-4">Specialist</th>}
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#151b26]/[0.06]">
                    {filtered.map((row) => (
                      <tr key={row.id} className="hover:bg-[#fdfbf7]">
                        <td className="py-4 pr-4 font-semibold text-[#151b26]">
                          {propName(row.property_slug)}
                        </td>
                        <td className="py-4 pr-4 whitespace-nowrap text-[#151b26]">
                          {row.preferred_date} · {row.preferred_time}
                        </td>
                        <td className="py-4 pr-4 text-[#5b6472]">{row.visit_mode}</td>
                        <td className="py-4 pr-4 text-[#5b6472] max-w-[220px] truncate">
                          {row.notes || "No notes"}
                        </td>
                        <td className="py-4 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusTone(
                              row.status
                            )}`}
                          >
                            {row.status}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="py-4 pr-4">
                            <select
                              aria-label={`Assign specialist for viewing ${row.id}`}
                              value={row.assigned_agent_id ?? ""}
                              onChange={(e) =>
                                void updateViewing(row.id, {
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
                            disabled={
                              row.status === "Confirmed" ||
                              row.status === "Completed" ||
                              row.status === "Cancelled"
                            }
                            onClick={() => void updateViewing(row.id, { status: "Confirmed" })}
                            className={`rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white disabled:opacity-40 px-3.5 py-1.5 text-[11px] font-medium text-[#3f573f] cursor-pointer ${SPRING_EASE}`}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={row.status === "Completed" || row.status === "Cancelled"}
                            onClick={() => void updateViewing(row.id, { status: "Completed" })}
                            className={`rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26] hover:text-white disabled:opacity-40 px-3.5 py-1.5 text-[11px] font-medium text-[#151b26] cursor-pointer ${SPRING_EASE}`}
                          >
                            Complete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden space-y-3.5">
                {filtered.map((row) => (
                  <div
                    key={`mob-${row.id}`}
                    className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-semibold text-[#151b26]">
                          {propName(row.property_slug)}
                        </p>
                        <p className="text-[12px] text-[#5b6472]">
                          {row.preferred_date} · {row.preferred_time} ({row.visit_mode})
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap ${statusTone(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </div>
                    {row.notes && (
                      <p className="text-[12px] text-[#5b6472] pt-2 border-t border-[#151b26]/[0.06]">
                        {row.notes}
                      </p>
                    )}
                    {isAdmin && (
                      <select
                        aria-label={`Assign specialist for viewing ${row.id}`}
                        value={row.assigned_agent_id ?? ""}
                        onChange={(e) =>
                          void updateViewing(row.id, {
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
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={
                          row.status === "Confirmed" ||
                          row.status === "Completed" ||
                          row.status === "Cancelled"
                        }
                        onClick={() => void updateViewing(row.id, { status: "Confirmed" })}
                        className="h-10 rounded-xl bg-[#eef4ee] text-[#3f573f] text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        disabled={row.status === "Completed" || row.status === "Cancelled"}
                        onClick={() => void updateViewing(row.id, { status: "Completed" })}
                        className="h-10 rounded-xl bg-[#151b26]/[0.07] text-[#151b26] text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                      >
                        Complete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </BezelCard>
      </Reveal>
    </div>
  );
}
