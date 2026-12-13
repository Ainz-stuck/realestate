"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { BezelCard, SPRING_EASE } from "@/components/luxury-primitives";

interface ViewingRow {
  id: string;
  property_slug: string;
  visit_date: string;
  visit_time: string;
  visit_mode: "In-Person" | "Virtual Tour";
  notes: string;
  status: string;
  assigned_agent_id: string | null;
  created_at: string;
}

const VIEWING_STATUSES = ["All", "Scheduled", "Confirmed", "Completed", "Cancelled"] as const;

export default function AdminViewingsPage() {
  const { userRole, properties } = usePortal();
  const isAdmin = userRole === "admin";
  const [rows, setRows] = useState<ViewingRow[]>([]);
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("scheduled_viewings")
      .select("*")
      .order("visit_date", { ascending: true })
      .limit(100);
    if (Array.isArray(data)) setRows(data as ViewingRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadRows());
    if (isAdmin) {
      fetch("/api/admin/agents")
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (Array.isArray(json?.agents)) {
            setAgents(
              json.agents.map((a: Record<string, unknown>) => ({
                id: String(a.id),
                name:
                  `${String(a.first_name ?? "")} ${String(a.last_name ?? "")}`.trim() ||
                  String(a.email ?? "Agent"),
              }))
            );
          }
        })
        .catch(() => undefined);
    }
  }, [loadRows, isAdmin]);

  const updateViewing = async (
    id: string,
    patch: Partial<Pick<ViewingRow, "status" | "assigned_agent_id">>
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("scheduled_viewings")
      .update(patch)
      .eq("id", id);
    if (error) {
      setNotice(error.message);
      return;
    }
    setNotice("Viewing schedule updated.");
    await loadRows();
  };

  const propName = (slug: string) =>
    properties.find((p) => p.slug === slug)?.name ?? slug;

  const filtered = rows.filter((r) => filter === "All" || r.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
          Scheduled <span className="italic text-[#785921]">Viewings</span>
        </h1>
        <p className="text-[13px] text-[#5b6472]">
          Confirm in-person showroom appointments and virtual tours booked from property pages.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <BezelCard variant="light" innerClassName="p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 mb-5">
          {VIEWING_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                filter === st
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
                  <td className="py-3.5 pr-4 font-semibold text-[#151b26]">
                    {propName(row.property_slug)}
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap text-[#151b26]">
                    {row.visit_date} · {row.visit_time}
                  </td>
                  <td className="py-3.5 pr-4 text-[#5b6472]">{row.visit_mode}</td>
                  <td className="py-3.5 pr-4 text-[#5b6472] max-w-[220px] truncate">
                    {row.notes || "No notes"}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="rounded-full bg-[#f8f4ec] px-2.5 py-1 text-[11px] font-medium text-[#785921]">
                      {row.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="py-3.5 pr-4">
                      <select
                        value={row.assigned_agent_id ?? ""}
                        onChange={(e) =>
                          void updateViewing(row.id, {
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
                      onClick={() => void updateViewing(row.id, { status: "Confirmed" })}
                      className="rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white px-3 py-1 text-[11px] font-medium text-[#5b6d5b] cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateViewing(row.id, { status: "Completed" })}
                      className="rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26] hover:text-white px-3 py-1 text-[11px] font-medium text-[#151b26] cursor-pointer"
                    >
                      Complete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-[13px] text-[#5b6472] py-10 text-center">
              No scheduled viewings found.
            </p>
          )}
        </div>
      </BezelCard>
    </div>
  );
}
