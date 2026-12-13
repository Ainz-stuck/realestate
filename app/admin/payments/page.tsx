"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { formatPeso } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, SPRING_EASE } from "@/components/luxury-primitives";
import { FileText } from "@/components/portal-icons";

interface PaymentReservationJoin {
  reference_no?: string;
  property_slug?: string;
  units?: { unit_code?: string } | { unit_code?: string }[] | null;
}

interface PaymentRow {
  id: string;
  reservation_id: string;
  reference_no: string;
  method: string;
  amount: number;
  proof_path: string | null;
  status: string;
  submitted_at: string;
  reservations?: PaymentReservationJoin | PaymentReservationJoin[] | null;
}

const FILTERS = ["All", "Pending Verification", "Verified", "Rejected"] as const;

export default function AdminPaymentsPage() {
  const { authUser, userName, userRole, properties, loadUnitsForProperty } =
    usePortal();
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("payments")
      .select("*, reservations(reference_no, property_slug, units(unit_code))")
      .order("submitted_at", { ascending: false })
      .limit(100);
    if (Array.isArray(data)) setRows(data as PaymentRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadRows());
  }, [loadRows]);

  const handleReview = async (
    row: PaymentRow,
    decision: "Verified" | "Rejected"
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.rpc("review_payment_atomic", {
      p_payment_id: row.id,
      p_decision: decision,
      p_notes: null,
    });
    if (error) {
      setNotice(error.message);
      return;
    }
    setNotice(
      decision === "Verified"
        ? `Verified ${row.reference_no}. Reservation confirmed and unit marked Sold.`
        : `Rejected ${row.reference_no}.`
    );
    const resJoin = Array.isArray(row.reservations)
      ? row.reservations[0]
      : row.reservations;
    await Promise.all([
      loadRows(),
      resJoin?.property_slug
        ? loadUnitsForProperty(resJoin.property_slug, true)
        : Promise.resolve(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "payment.reviewed",
        entityType: "payment",
        entityId: row.reference_no,
        summary: `Marked payment ${row.reference_no} as ${decision}`,
      }),
    ]);
  };

  const handleViewProof = async (path: string) => {
    const res = await fetch("/api/storage/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucket: "payment-proofs", path }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.url) {
      window.open(json.url, "_blank", "noopener,noreferrer");
    } else {
      setNotice(json?.error ?? "Unable to open payment proof.");
    }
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
                <th className="py-3 pr-4">Proof</th>
                <th className="py-3 pr-4">Submitted</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151b26]/[0.06]">
              {filtered.map((row) => {
                const resJoin = Array.isArray(row.reservations)
                  ? row.reservations[0]
                  : row.reservations;
                const unitJoin = Array.isArray(resJoin?.units)
                  ? resJoin?.units[0]
                  : resJoin?.units;
                const submittedLabel = row.submitted_at
                  ? new Date(row.submitted_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "-";
                return (
                  <tr key={row.id} className="hover:bg-[#fdfbf7]">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#151b26]">{row.reference_no}</p>
                      <p className="text-[11px] text-[#5b6472]">
                        Res: {resJoin?.reference_no ?? "-"}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-[#151b26]">
                        {propName(resJoin?.property_slug ?? "")}
                      </p>
                      <p className="text-[11px] text-[#5b6472]">
                        Unit {unitJoin?.unit_code ?? "-"}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-[#5b6472]">{row.method}</td>
                    <td className="py-3.5 pr-4 font-price text-[#151b26] whitespace-nowrap">
                      {formatPeso(Number(row.amount) || 0)}
                    </td>
                    <td className="py-3.5 pr-4">
                      {row.proof_path ? (
                        <button
                          type="button"
                          onClick={() => void handleViewProof(row.proof_path!)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f4ec] hover:bg-[#151b26] hover:text-white px-2.5 py-1 text-[11px] font-medium text-[#785921] cursor-pointer"
                        >
                          <FileText size={12} weight="light" />
                          <span>View Proof</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#5b6472]">None</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-[#5b6472] whitespace-nowrap">
                      {submittedLabel}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                          row.status === "Verified"
                            ? "bg-[#eef4ee] text-[#5b6d5b]"
                            : row.status === "Rejected"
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
                        onClick={() => void handleReview(row, "Verified")}
                        className="rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white px-3 py-1 text-[11px] font-medium text-[#5b6d5b] cursor-pointer"
                      >
                        Verify &amp; Post
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReview(row, "Rejected")}
                        className="rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white px-3 py-1 text-[11px] font-medium text-[#9f2f2f] cursor-pointer"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                );
              })}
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
