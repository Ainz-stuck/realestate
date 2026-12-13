"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import {
  adminAddUnitAction,
  adminReviewPaymentAction,
  adminUpdatePropertyAction,
  adminUpdateReservationStatusAction,
  adminUpdateUnitStatusAction,
  adminUpdateViewingStatusAction,
  sendSupportMessageAction,
} from "@/lib/portal-actions";
import { formatPeso, type PropertyItem, type UnitItem } from "@/lib/portal-data";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import type {
  PaymentItem,
  ReservationItem,
  SupportMessageItem,
  SupportThreadItem,
  ViewingRequestItem,
} from "@/lib/portal-queries";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

type AdminTab = "payments" | "reservations" | "inventory" | "viewings" | "support";

interface AdminOverviewData {
  properties: PropertyItem[];
  units: (UnitItem & { propertySlug: string })[];
  reservations: ReservationItem[];
  payments: PaymentItem[];
  viewings: ViewingRequestItem[];
  threads: SupportThreadItem[];
}

interface AdminConsoleProps {
  staffName: string;
  staffRole: string;
  data: AdminOverviewData;
}

export function AdminConsole({ staffName, staffRole, data }: AdminConsoleProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("payments");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Payment notes state keyed by paymentId
  const [payNotes, setPayNotes] = useState<Record<string, string>>({});

  // Inventory tab state
  const [selectedSlug, setSelectedSlug] = useState<string>(
    data.properties[0]?.slug ?? "the-albany"
  );
  const currentProp =
    data.properties.find((p) => p.slug === selectedSlug) ?? data.properties[0];

  const [propPriceLabel, setPropPriceLabel] = useState(
    currentProp?.startingPrice ?? ""
  );
  const [propPriceVal, setPropPriceVal] = useState(
    String(currentProp?.startingPriceValue ?? "")
  );
  const [propStatus, setPropStatus] = useState<PropertyItem["status"]>(
    currentProp?.status ?? "Pre-selling"
  );
  const [propBadge, setPropBadge] = useState(currentProp?.badge ?? "");

  // New unit form
  const [newUnitCode, setNewUnitCode] = useState("");
  const [newSection, setNewSection] = useState("10");
  const [newUnitType, setNewUnitType] = useState("2 Bedroom");
  const [newArea, setNewArea] = useState("68");
  const [newPrice, setNewPrice] = useState("15000000");

  // Support inbox state
  const [activeThreadId, setActiveThreadId] = useState<string>(
    data.threads[0]?.id ?? ""
  );
  const [realtimeExtras, setRealtimeExtras] = useState<
    Record<string, SupportMessageItem[]>
  >({});
  const [replyDraft, setReplyDraft] = useState("");

  const liveThreads = useMemo(
    () =>
      data.threads.map((t) => {
        const extras = realtimeExtras[t.id] ?? [];
        if (extras.length === 0) return t;
        const existingIds = new Set(t.messages.map((m) => m.id));
        const merged = [
          ...t.messages,
          ...extras.filter((m) => !existingIds.has(m.id)),
        ];
        return { ...t, messages: merged };
      }),
    [data.threads, realtimeExtras]
  );

  const activeThread =
    liveThreads.find((t) => t.id === activeThreadId) ?? liveThreads[0] ?? null;

  useEffect(() => {
    const supabase = getBrowserSupabaseClient();
    if (!supabase || !activeThread?.id) return;

    const channel = supabase
      .channel(`admin-support-${activeThread.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages",
          filter: `thread_id=eq.${activeThread.id}`,
        },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          const msg: SupportMessageItem = {
            id: String(row.id),
            threadId: String(row.thread_id),
            senderId: String(row.sender_id),
            senderRole: row.sender_role === "agent" ? "agent" : "buyer",
            senderName: String(row.sender_name),
            body: String(row.body),
            attachmentPath: row.attachment_path
              ? String(row.attachment_path)
              : null,
            attachmentName: row.attachment_name
              ? String(row.attachment_name)
              : null,
            attachmentSize: row.attachment_size
              ? String(row.attachment_size)
              : null,
            attachmentSignedUrl: null,
            createdAt: String(row.created_at),
          };
          setRealtimeExtras((prev) => {
            const list = prev[msg.threadId] ?? [];
            if (list.some((m) => m.id === msg.id)) return prev;
            return { ...prev, [msg.threadId]: [...list, msg] };
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeThread?.id]);

  const handlePropertySelect = (slug: string) => {
    setSelectedSlug(slug);
    const matched = data.properties.find((p) => p.slug === slug);
    if (matched) {
      setPropPriceLabel(matched.startingPrice);
      setPropPriceVal(String(matched.startingPriceValue));
      setPropStatus(matched.status);
      setPropBadge(matched.badge);
    }
  };

  const runAction = async (
    key: string,
    fn: () => Promise<{ ok: boolean; error?: string }>,
    okMsg: string
  ) => {
    setBanner(null);
    setBusyKey(key);
    const res = await fn();
    setBusyKey(null);
    if (!res.ok) {
      setBanner({ type: "err", text: res.error ?? "Action failed." });
      return false;
    }
    setBanner({ type: "ok", text: okMsg });
    router.refresh();
    return true;
  };

  const pendingPaymentsCount = data.payments.filter(
    (p) => p.status === "Pending Verification"
  ).length;
  const activeReservationsCount = data.reservations.filter(
    (r) => r.status !== "Cancelled"
  ).length;
  const pendingViewingsCount = data.viewings.filter(
    (v) => v.status === "Pending"
  ).length;
  const availableUnitsCount = data.units.filter(
    (u) => u.status === "Available"
  ).length;

  const propertyUnits = data.units.filter((u) => u.propertySlug === selectedSlug);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="admin" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <EyebrowPill className="mb-4">
                Back-Office Console · {staffRole.toUpperCase()}
              </EyebrowPill>
              <h1 className="font-display text-[40px] sm:text-[52px] leading-[1.06] text-[#151b26] mb-2">
                Portfolio{" "}
                <span className="italic text-[#785921]">Operations</span>
              </h1>
              <p className="text-[14px] text-[#5b6472]">
                Signed in as {staffName}. Verify payments, manage unit inventory,
                confirm reservations, and respond to buyers in real time.
              </p>
            </div>
          </div>
        </Reveal>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Pending Payments", value: pendingPaymentsCount },
            { label: "Active Reservations", value: activeReservationsCount },
            { label: "Available Units", value: availableUnitsCount },
            { label: "Pending Viewings", value: pendingViewingsCount },
          ].map((stat) => (
            <BezelCard
              key={stat.label}
              variant="light"
              innerClassName="p-5 sm:p-6"
            >
              <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1.5">
                {stat.label}
              </p>
              <p className="font-display text-[32px] leading-none text-[#151b26]">
                {stat.value}
              </p>
            </BezelCard>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            {
              id: "payments" as const,
              label: `Payments Queue (${data.payments.length})`,
            },
            {
              id: "reservations" as const,
              label: `Reservations (${data.reservations.length})`,
            },
            {
              id: "inventory" as const,
              label: `Inventory & Listings (${data.units.length})`,
            },
            {
              id: "viewings" as const,
              label: `Viewing Requests (${data.viewings.length})`,
            },
            {
              id: "support" as const,
              label: `Support Inbox (${liveThreads.length})`,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setBanner(null);
                }}
                className={`rounded-full px-5 py-2.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                  isActive
                    ? "bg-[#151b26] text-white"
                    : "bg-white ring-1 ring-[#151b26]/12 text-[#5b6472] hover:text-[#151b26]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {banner && (
          <div
            role="status"
            className={`mb-6 rounded-2xl px-5 py-3.5 text-[13px] ${
              banner.type === "ok"
                ? "bg-[#eef4ee] text-[#3c573c] ring-1 ring-[#5b6d5b]/30"
                : "bg-red-50 text-red-700 ring-1 ring-red-200"
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Tab 1: Payments Queue */}
        {activeTab === "payments" && (
          <BezelCard variant="light" innerClassName="p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-[28px] text-[#151b26]">
              Treasury Verification Queue
            </h2>
            {data.payments.length === 0 ? (
              <p className="text-[13px] text-[#5b6472]">
                No payments submitted yet.
              </p>
            ) : (
              <div className="space-y-4">
                {data.payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="rounded-2xl border border-[#151b26]/[0.08] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#785921]">
                        {pay.referenceNo} · {pay.status}
                      </p>
                      <p className="font-display text-[22px] text-[#151b26]">
                        {pay.buyerName} — {pay.propertyName} ({pay.unitCode})
                      </p>
                      <p className="text-[13px] text-[#5b6472]">
                        <span className="font-price font-semibold text-[#151b26]">
                          {formatPeso(pay.amount)}
                        </span>{" "}
                        via {pay.method} · Reservation {pay.reservationRef}
                      </p>
                      {pay.proofSignedUrl && (
                        <a
                          href={pay.proofSignedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#785921] hover:underline pt-1"
                        >
                          Inspect Uploaded Proof ↗
                        </a>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:min-w-[420px]">
                      <input
                        type="text"
                        aria-label={`Notes for ${pay.referenceNo}`}
                        value={payNotes[pay.id] ?? pay.adminNotes ?? ""}
                        onChange={(e) =>
                          setPayNotes((prev) => ({
                            ...prev,
                            [pay.id]: e.target.value,
                          }))
                        }
                        placeholder="Reviewer notes..."
                        className="flex-1 h-[40px] px-3.5 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px] text-[#151b26]"
                      />
                      <button
                        type="button"
                        disabled={busyKey === `verify-${pay.id}`}
                        onClick={() =>
                          runAction(
                            `verify-${pay.id}`,
                            () =>
                              adminReviewPaymentAction({
                                paymentId: pay.id,
                                decision: "Verified",
                                notes:
                                  payNotes[pay.id] ?? pay.adminNotes ?? "",
                              }),
                            `Payment ${pay.referenceNo} verified & reservation confirmed.`
                          )
                        }
                        className="rounded-full bg-[#151b26] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#3c573c] cursor-pointer disabled:opacity-50"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        disabled={busyKey === `reject-${pay.id}`}
                        onClick={() =>
                          runAction(
                            `reject-${pay.id}`,
                            () =>
                              adminReviewPaymentAction({
                                paymentId: pay.id,
                                decision: "Rejected",
                                notes:
                                  payNotes[pay.id] ?? pay.adminNotes ?? "",
                              }),
                            `Payment ${pay.referenceNo} marked as Rejected.`
                          )
                        }
                        className="rounded-full ring-1 ring-red-300 px-4 py-2 text-[12px] font-medium text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>
        )}

        {/* Tab 2: Reservations */}
        {activeTab === "reservations" && (
          <BezelCard variant="light" innerClassName="p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-[28px] text-[#151b26]">
              Unit Reservations
            </h2>
            {data.reservations.length === 0 ? (
              <p className="text-[13px] text-[#5b6472]">
                No reservations recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {data.reservations.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-[#151b26]/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#785921]">
                        {res.referenceNo} · {res.status}
                      </p>
                      <p className="font-display text-[22px] text-[#151b26]">
                        {res.propertyName} — Unit {res.unitCode}
                      </p>
                      <p className="text-[13px] text-[#5b6472]">
                        {res.firstName} {res.lastName} ({res.email} ·{" "}
                        {res.mobile}) ·{" "}
                        <span className="font-price text-[#151b26]">
                          {formatPeso(res.unitPrice)}
                        </span>
                      </p>
                    </div>
                    <select
                      aria-label={`Reservation status for ${res.referenceNo}`}
                      value={res.status}
                      disabled={busyKey === `res-${res.id}`}
                      onChange={(e) =>
                        runAction(
                          `res-${res.id}`,
                          () =>
                            adminUpdateReservationStatusAction({
                              reservationId: res.id,
                              status: e.target
                                .value as ReservationItem["status"],
                            }),
                          `Reservation ${res.referenceNo} updated to ${e.target.value}.`
                        )
                      }
                      className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px] text-[#151b26] cursor-pointer"
                    >
                      <option value="Pending Verification">
                        Pending Verification
                      </option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>
        )}

        {/* Tab 3: Inventory & Listings */}
        {activeTab === "inventory" && (
          <div className="space-y-6">
            <BezelCard variant="light" innerClassName="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-[28px] text-[#151b26]">
                  Property &amp; Unit Inventory
                </h2>
                <select
                  aria-label="Manage property inventory"
                  value={selectedSlug}
                  onChange={(e) => handlePropertySelect(e.target.value)}
                  className="h-[42px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px] text-[#151b26]"
                >
                  {data.properties.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name} ({p.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
                <div>
                  <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                    Starting Price Label
                  </label>
                  <input
                    type="text"
                    value={propPriceLabel}
                    onChange={(e) => setPropPriceLabel(e.target.value)}
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                    Price Value (Millions)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={propPriceVal}
                    onChange={(e) => setPropPriceVal(e.target.value)}
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                    Status
                  </label>
                  <select
                    value={propStatus}
                    onChange={(e) =>
                      setPropStatus(e.target.value as PropertyItem["status"])
                    }
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px]"
                  >
                    <option value="Pre-selling">Pre-selling</option>
                    <option value="Ready for Occupancy">
                      Ready for Occupancy
                    </option>
                    <option value="Newly Launched">Newly Launched</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <MagneticButton
                    type="button"
                    disabled={busyKey === "save-prop"}
                    onClick={() =>
                      runAction(
                        "save-prop",
                        () =>
                          adminUpdatePropertyAction({
                            slug: selectedSlug,
                            startingPrice: propPriceLabel,
                            startingPriceValue: Number(propPriceVal) || 0,
                            status: propStatus,
                            badge: propBadge,
                          }),
                        `Updated listing details for ${currentProp?.name}.`
                      )
                    }
                    variant="gold"
                    className="w-full"
                  >
                    Save Property
                  </MagneticButton>
                </div>
              </div>

              <div className="border-t border-[#151b26]/[0.07] pt-5">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#785921] mb-3">
                  Add New Unit to {currentProp?.name}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
                  <input
                    placeholder="Unit Code (e.g. 14-01)"
                    value={newUnitCode}
                    onChange={(e) => setNewUnitCode(e.target.value)}
                    className="h-[40px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px]"
                  />
                  <input
                    placeholder="Section (e.g. 14)"
                    value={newSection}
                    onChange={(e) => setNewSection(e.target.value)}
                    className="h-[40px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px]"
                  />
                  <input
                    placeholder="Type (e.g. 2 Bedroom)"
                    value={newUnitType}
                    onChange={(e) => setNewUnitType(e.target.value)}
                    className="h-[40px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px]"
                  />
                  <input
                    type="number"
                    placeholder="Area sqm"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    className="h-[40px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px]"
                  />
                  <input
                    type="number"
                    placeholder="Price PHP"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="h-[40px] px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px]"
                  />
                  <button
                    type="button"
                    disabled={busyKey === "add-unit"}
                    onClick={async () => {
                      const ok = await runAction(
                        "add-unit",
                        () =>
                          adminAddUnitAction({
                            propertySlug: selectedSlug,
                            unitCode: newUnitCode,
                            sectionLabel: newSection,
                            unitType: newUnitType,
                            areaSqm: Number(newArea),
                            priceNumeric: Number(newPrice),
                            orientation: "Skyline View",
                          }),
                        `Added unit ${newUnitCode} to ${currentProp?.name}.`
                      );
                      if (ok) setNewUnitCode("");
                    }}
                    className="h-[40px] rounded-xl bg-[#151b26] text-[12px] font-medium text-white hover:bg-[#785921] cursor-pointer"
                  >
                    + Add Unit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                {propertyUnits.map((unit) => (
                  <div
                    key={unit.dbId ?? unit.id}
                    className="rounded-2xl border border-[#151b26]/[0.08] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#151b26]">
                        {unit.id} · {unit.floor}
                      </p>
                      <p className="text-[12px] text-[#5b6472]">
                        {unit.type} · {unit.areaSqm} sqm
                      </p>
                      <p className="font-price text-[12px] text-[#785921]">
                        {formatPeso(unit.priceNumeric)}
                      </p>
                    </div>
                    {unit.dbId && (
                      <select
                        aria-label={`Status for unit ${unit.id}`}
                        value={unit.status}
                        disabled={busyKey === `unit-${unit.dbId}`}
                        onChange={(e) =>
                          runAction(
                            `unit-${unit.dbId}`,
                            () =>
                              adminUpdateUnitStatusAction({
                                unitId: unit.dbId!,
                                status: e.target.value as UnitItem["status"],
                              }),
                            `Unit ${unit.id} status set to ${e.target.value}.`
                          )
                        }
                        className="h-[34px] px-3 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[11px] text-[#151b26] cursor-pointer"
                      >
                        <option value="Available">Available</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Sold">Sold</option>
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </BezelCard>
          </div>
        )}

        {/* Tab 4: Viewing Requests */}
        {activeTab === "viewings" && (
          <BezelCard variant="light" innerClassName="p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-[28px] text-[#151b26]">
              Private Viewing Requests
            </h2>
            {data.viewings.length === 0 ? (
              <p className="text-[13px] text-[#5b6472]">
                No viewing appointments requested yet.
              </p>
            ) : (
              <div className="space-y-3">
                {data.viewings.map((vw) => (
                  <div
                    key={vw.id}
                    className="rounded-2xl border border-[#151b26]/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#785921]">
                        {vw.preferredDate} · {vw.preferredTime}
                      </p>
                      <p className="font-display text-[22px] text-[#151b26]">
                        {vw.propertyName} — {vw.buyerName}
                      </p>
                      <p className="text-[12.5px] text-[#5b6472]">
                        {vw.buyerEmail}
                        {vw.notes ? ` · "${vw.notes}"` : ""}
                      </p>
                    </div>
                    <select
                      aria-label={`Viewing status for ${vw.buyerName}`}
                      value={vw.status}
                      disabled={busyKey === `vw-${vw.id}`}
                      onChange={(e) =>
                        runAction(
                          `vw-${vw.id}`,
                          () =>
                            adminUpdateViewingStatusAction({
                              viewingId: vw.id,
                              status: e.target
                                .value as ViewingRequestItem["status"],
                            }),
                          `Viewing updated to ${e.target.value}.`
                        )
                      }
                      className="h-[40px] px-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px] text-[#151b26] cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>
        )}

        {/* Tab 5: Support Inbox */}
        {activeTab === "support" && (
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
            <BezelCard variant="light" innerClassName="p-4 space-y-2">
              <p className="px-2 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#785921]">
                Buyer Threads ({liveThreads.length})
              </p>
              {liveThreads.length === 0 ? (
                <p className="p-3 text-[13px] text-[#5b6472]">
                  No active buyer conversations yet.
                </p>
              ) : (
                liveThreads.map((t) => {
                  const selected = activeThread?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveThreadId(t.id)}
                      className={`w-full text-left rounded-2xl p-3.5 cursor-pointer ${SPRING_EASE} ${
                        selected
                          ? "bg-[#151b26] text-white"
                          : "bg-[#fdfbf7] hover:bg-[#f8f4ec] text-[#151b26]"
                      }`}
                    >
                      <p className="text-[13px] font-semibold truncate">
                        {t.buyerName}
                      </p>
                      <p
                        className={`text-[11px] truncate ${
                          selected ? "text-white/70" : "text-[#5b6472]"
                        }`}
                      >
                        {t.propertyName} · {t.messages.length} msgs
                      </p>
                    </button>
                  );
                })
              )}
            </BezelCard>

            <BezelCard variant="light" innerClassName="flex flex-col">
              {activeThread ? (
                <>
                  <div className="border-b border-[#151b26]/[0.07] p-6">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#785921]">
                      {activeThread.propertyName}
                    </p>
                    <h2 className="font-display text-[26px] text-[#151b26]">
                      {activeThread.buyerName}{" "}
                      <span className="text-[14px] font-sans font-normal text-[#5b6472]">
                        ({activeThread.buyerEmail})
                      </span>
                    </h2>
                  </div>

                  <div className="p-6 space-y-4 bg-white min-h-[260px]">
                    {activeThread.messages.map((m) => {
                      const isAgent = m.senderRole === "agent";
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col gap-1 ${
                            isAgent ? "items-end" : "items-start"
                          }`}
                        >
                          <span className="text-[11px] text-[#5b6472]">
                            {m.senderName} ({m.senderRole})
                          </span>
                          <div
                            className={`max-w-[540px] rounded-2xl px-4 py-3 text-[13.5px] ${
                              isAgent
                                ? "bg-[#151b26] text-white"
                                : "bg-[#f8f4ec] text-[#151b26]"
                            }`}
                          >
                            <p>{m.body}</p>
                            {m.attachmentSignedUrl && (
                              <a
                                href={m.attachmentSignedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-block text-[12px] underline"
                              >
                                {m.attachmentName ?? "Download attachment"} ↗
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!replyDraft.trim()) return;
                      const ok = await runAction(
                        "reply-msg",
                        () =>
                          sendSupportMessageAction({
                            threadId: activeThread.id,
                            body: replyDraft,
                          }),
                        "Reply delivered."
                      );
                      if (ok) setReplyDraft("");
                    }}
                    className="border-t border-[#151b26]/[0.07] p-5 bg-[#fdfbf7] flex gap-3"
                  >
                    <input
                      type="text"
                      aria-label="Agent reply"
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder="Reply to buyer..."
                      className="flex-1 h-11 px-4 rounded-full bg-white ring-1 ring-[#151b26]/12 text-[13px]"
                    />
                    <MagneticButton
                      type="submit"
                      disabled={busyKey === "reply-msg"}
                      variant="gold"
                    >
                      Send Reply
                    </MagneticButton>
                  </form>
                </>
              ) : (
                <div className="p-8 text-[13px] text-[#5b6472]">
                  Select a buyer conversation thread to inspect and reply.
                </div>
              )}
            </BezelCard>
          </div>
        )}
      </main>

      <PortalFooter rightText="© 2026 Megaworld Corporation · Staff Operations" />
    </div>
  );
}
