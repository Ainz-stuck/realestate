"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { formatPeso } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, SPRING_EASE } from "@/components/luxury-primitives";

interface PaymentRow {
  id: string;
  reservation_ref: string;
  reference_no: string;
  property_slug: string;
  unit_id: string;
  method: string;
  amount: number;
  status: string;
  submitted_date: string;
  created_at: string;
}

const FILTERS = ["All", "Pending Verification", "Verified & Posted", "Flagged"] as const;

export default function AdminPaymentsPage() {
  const { authUser, userName, userRole, properties } = usePortal();
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (Array.isArray(data)) setRows(data as PaymentRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadRows());
  }, [loadRows]);

  const setStatus = async (row: PaymentRow, status: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("payments")
      .update({
        status,
        verified_by: authUser?.id ?? null,
        verified_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    if (error) {
      setNotice(error.message);
      return;
    }
    setNotice(`Marked ${row.reference_no} as ${status}.`);
    await Promise.all([
      loadRows(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "payment.status_updated",
        entityType: "payment",
        entityId: row.reference_no,
        summary: `Marked payment ${row.reference_no} as ${status}`,
      }),
    ]);
  };

  const propName = (slug: string) =>
    properties.find((p) => p.slug === slug)?.name ?? slug;

  const filtered = rows.filter((r) => filter === "All" || r.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
          Payment <span className="italic text-[#785921]">Verification</span>
        </h1>
        <p className="text-[13px] text-[#5b6472]">
          Review and post submitted Bank Transfer, Cheque, and Cash payments. Updates reflect on buyer receipts.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <BezelCard variant="light" innerClassName="p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 mb-5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                filter === f
                  ? "bg-[#151b26] text-white"
                  : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#151b26]/[0.08] text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                <th className="py-3 pr-4">Payment Ref</th>
                <th className="py-3 pr-4">Property &amp; Unit</th>
                <th className="py-3 pr-4">Method</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Submitted</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151b26]/[0.06]">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-[#fdfbf7]">
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold text-[#151b26]">{row.reference_no}</p>
                    <p className="text-[11px] text-[#5b6472]">
                      Res: {row.reservation_ref}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="font-medium text-[#151b26]">
                      {propName(row.property_slug)}
                    </p>
                    <p className="text-[11px] text-[#5b6472]">Unit {row.unit_id}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-[#5b6472]">{row.method}</td>
                  <td className="py-3.5 pr-4 font-price text-[#151b26] whitespace-nowrap">
                    {formatPeso(Number(row.amount) || 0)}
                  </td>
                  <td className="py-3.5 pr-4 text-[#5b6472] whitespace-nowrap">
                    {row.submitted_date}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                        row.status === "Verified & Posted"
                          ? "bg-[#eef4ee] text-[#5b6d5b]"
                          : row.status === "Flagged"
                          ? "bg-[#f8e6e4] text-[#9f2f2f]"
                          : "bg-[#f8f4ec] text-[#785921]"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => void setStatus(row, "Verified & Posted")}
                      className="rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white px-3 py-1 text-[11px] font-medium text-[#5b6d5b] cursor-pointer"
                    >
                      Verify &amp; Post
                    </button>
                    <button
                      type="button"
                      onClick={() => void setStatus(row, "Flagged")}
                      className="rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white px-3 py-1 text-[11px] font-medium text-[#9f2f2f] cursor-pointer"
                    >
                      Flag
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-[13px] text-[#5b6472] py-10 text-center">
              No payment submissions yet.
            </p>
          )}
        </div>
      </BezelCard>
    </div>
  );
}
