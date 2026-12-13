"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { formatPeso } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, Reveal, SPRING_EASE } from "@/components/luxury-primitives";
import { CreditCard, FileText } from "@/components/portal-icons";
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminFilterToolbar,
  AdminNoticeBanner,
  AdminPageHeader,
  AdminSummaryStrip,
} from "@/components/admin/admin-ui";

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
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{ msg: string; tone: "info" | "error" | "success" }>({
    msg: "",
    tone: "info",
  });
  const [rejectTarget, setRejectTarget] = useState<PaymentRow | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejecting, setRejecting] = useState(false);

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
    decision: "Verified" | "Rejected",
    notes?: string
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    if (decision === "Rejected") setRejecting(true);
    const { error } = await supabase.rpc("review_payment_atomic", {
      p_payment_id: row.id,
      p_decision: decision,
      p_notes: notes?.trim() || null,
    });
    if (decision === "Rejected") {
      setRejecting(false);
      setRejectTarget(null);
      setRejectNote("");
    }
    if (error) {
      setNotice({ msg: error.message, tone: "error" });
      return;
    }
    setNotice({
      msg:
        decision === "Verified"
          ? `Verified ${row.reference_no}. Reservation confirmed and unit marked Sold.`
          : `Rejected ${row.reference_no}.`,
      tone: "success",
    });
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
      setNotice({
        msg: json?.error ?? "Unable to open payment proof.",
        tone: "error",
      });
    }
  };

  const propName = useCallback(
    (slug: string) => properties.find((p) => p.slug === slug)?.name ?? slug,
    [properties]
  );

  const metrics = useMemo(() => {
    const pending = rows.filter((r) => r.status === "Pending Verification").length;
    const verifiedTotal = rows
      .filter((r) => r.status === "Verified")
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const withProof = rows.filter((r) => Boolean(r.proof_path)).length;
    return { total: rows.length, pending, verifiedTotal, withProof };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== "All" && r.status !== filter) return false;
      if (!q) return true;
      const resJoin = Array.isArray(r.reservations) ? r.reservations[0] : r.reservations;
      return (
        r.reference_no.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q) ||
        (resJoin?.reference_no ?? "").toLowerCase().includes(q) ||
        propName(resJoin?.property_slug ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, filter, search, propName]);

  const badgeTone = (status: string) =>
    status === "Verified"
      ? "bg-[#eef4ee] text-[#3f573f]"
      : status === "Rejected"
      ? "bg-[#f8e6e4] text-[#9f2f2f]"
      : "bg-[#f8f4ec] text-[#785921]";

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Escrow & Receipts"
        title="Payment"
        accent="Verification."
        subtitle="Inspect uploaded deposit proofs and post verified Bank Transfer, Cheque, and Cash payments atomically."
      />

      <AdminSummaryStrip
        items={[
          {
            label: "Verified Collections",
            value: formatPeso(metrics.verifiedTotal),
            hint: `${metrics.total} submitted receipts`,
            tone: "dark",
          },
          {
            label: "Pending Review",
            value: metrics.pending,
            hint: "Awaiting admin sign-off",
            tone: "cream",
          },
          {
            label: "Proofs Attached",
            value: metrics.withProof,
            hint: "Stored in private bucket",
          },
          {
            label: "Displayed Rows",
            value: filtered.length,
            hint: `Filter: ${filter}`,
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
            filters={FILTERS}
            activeFilter={filter}
            onFilterChange={setFilter}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search payment ref, res ref, or method..."
            countLabel={`${filtered.length} of ${rows.length}`}
          />

          {filtered.length === 0 ? (
            <AdminEmptyState
              icon={<CreditCard size={22} weight="light" />}
              title="No payment records match"
              description="Submitted buyer payments and uploaded deposit slips will appear here for atomic verification."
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
                      const locked = row.status !== "Pending Verification";
                      return (
                        <tr key={row.id} className="hover:bg-[#fdfbf7]">
                          <td className="py-4 pr-4">
                            <p className="font-semibold text-[#151b26]">{row.reference_no}</p>
                            <p className="text-[11px] text-[#5b6472]">
                              Res: {resJoin?.reference_no ?? "-"}
                            </p>
                          </td>
                          <td className="py-4 pr-4">
                            <p className="font-medium text-[#151b26]">
                              {propName(resJoin?.property_slug ?? "")}
                            </p>
                            <p className="text-[11px] text-[#5b6472]">
                              Unit {unitJoin?.unit_code ?? "-"}
                            </p>
                          </td>
                          <td className="py-4 pr-4 text-[#5b6472]">{row.method}</td>
                          <td className="py-4 pr-4 font-price text-[#151b26] whitespace-nowrap">
                            {formatPeso(Number(row.amount) || 0)}
                          </td>
                          <td className="py-4 pr-4">
                            {row.proof_path ? (
                              <button
                                type="button"
                                onClick={() => void handleViewProof(row.proof_path!)}
                                className={`inline-flex items-center gap-1.5 rounded-full bg-[#f8f4ec] hover:bg-[#151b26] hover:text-white px-3 py-1.5 text-[11px] font-medium text-[#785921] cursor-pointer ${SPRING_EASE}`}
                              >
                                <FileText size={13} weight="light" />
                                <span>View Proof</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-[#5b6472]">None</span>
                            )}
                          </td>
                          <td className="py-4 pr-4 text-[#5b6472] whitespace-nowrap">
                            {submittedLabel}
                          </td>
                          <td className="py-4 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${badgeTone(
                                row.status
                              )}`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="py-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => void handleReview(row, "Verified")}
                              className={`rounded-full bg-[#eef4ee] hover:bg-[#5b6d5b] hover:text-white disabled:opacity-40 px-3.5 py-1.5 text-[11px] font-medium text-[#3f573f] cursor-pointer ${SPRING_EASE}`}
                            >
                              Verify &amp; Post
                            </button>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                setRejectNote("");
                                setRejectTarget(row);
                              }}
                              className={`rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white disabled:opacity-40 px-3.5 py-1.5 text-[11px] font-medium text-[#9f2f2f] cursor-pointer ${SPRING_EASE}`}
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden space-y-3.5">
                {filtered.map((row) => {
                  const resJoin = Array.isArray(row.reservations)
                    ? row.reservations[0]
                    : row.reservations;
                  const unitJoin = Array.isArray(resJoin?.units)
                    ? resJoin?.units[0]
                    : resJoin?.units;
                  const locked = row.status !== "Pending Verification";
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
                          <p className="text-[11px] text-[#5b6472]">
                            {propName(resJoin?.property_slug ?? "")} · Unit{" "}
                            {unitJoin?.unit_code ?? "-"}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap ${badgeTone(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[13px] pt-2 border-t border-[#151b26]/[0.06]">
                        <span className="text-[#5b6472]">{row.method}</span>
                        <span className="font-price text-[#151b26]">
                          {formatPeso(Number(row.amount) || 0)}
                        </span>
                      </div>
                      {row.proof_path && (
                        <button
                          type="button"
                          onClick={() => void handleViewProof(row.proof_path!)}
                          className="w-full h-10 rounded-xl bg-[#f8f4ec] text-[#785921] text-[12px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FileText size={14} weight="light" />
                          <span>Inspect Deposit Proof</span>
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => void handleReview(row, "Verified")}
                          className="h-10 rounded-xl bg-[#eef4ee] text-[#3f573f] text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                        >
                          Verify &amp; Post
                        </button>
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            setRejectNote("");
                            setRejectTarget(row);
                          }}
                          className="h-10 rounded-xl bg-[#f8e6e4] text-[#9f2f2f] text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                        >
                          Reject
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
        open={Boolean(rejectTarget)}
        title={`Reject ${rejectTarget?.reference_no ?? "Payment"}?`}
        description="The buyer receipt will be marked Rejected and the reservation stays unconfirmed."
        confirmLabel="Confirm Rejection"
        noteLabel="Rejection Reason (Optional)"
        notePlaceholder="e.g. Deposit slip unclear or amount mismatch..."
        noteValue={rejectNote}
        onNoteChange={setRejectNote}
        busy={rejecting}
        onCancel={() => {
          setRejectTarget(null);
          setRejectNote("");
        }}
        onConfirm={() => {
          if (rejectTarget) {
            void handleReview(rejectTarget, "Rejected", rejectNote);
          }
        }}
      />
    </div>
  );
}
