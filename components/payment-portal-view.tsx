"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { submitPaymentAction } from "@/lib/portal-actions";
import {
  RESERVATION_FEE,
  calculateFinancing,
  formatPeso,
} from "@/lib/portal-data";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ReservationItem } from "@/lib/portal-queries";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const PAYMENT_METHODS = [
  {
    name: "Bank Transfer" as const,
    icon: "↗",
    desc: "Submit transfer details and deposit slip for verification.",
  },
  {
    name: "Cheque" as const,
    icon: "▭",
    desc: "Submit manager's or personal cheque proof for review.",
  },
  {
    name: "Cash" as const,
    icon: "₱",
    desc: "Record an over-the-counter cash receipt for verification.",
  },
];

interface PaymentPortalViewProps {
  userId: string | null;
  userNameFallback: string;
  reservations: ReservationItem[];
  initialReservationId?: string | null;
}

export function PaymentPortalView({
  userId,
  userNameFallback,
  reservations,
  initialReservationId,
}: PaymentPortalViewProps) {
  const router = useRouter();
  const {
    userName,
    selectedProperty,
    selectedUnit,
    reservationRef,
    setPaymentRecord,
  } = usePortal();

  const activeReservations = reservations.filter(
    (r) => r.status !== "Cancelled"
  );
  const [selectedResId, setSelectedResId] = useState<string>(
    () =>
      (initialReservationId &&
      activeReservations.some((r) => r.id === initialReservationId)
        ? initialReservationId
        : activeReservations[0]?.id) ?? ""
  );

  const activeReservation =
    activeReservations.find((r) => r.id === selectedResId) ??
    activeReservations[0] ??
    null;

  const displayName =
    userName && userName !== "Guest Client" ? userName : userNameFallback;
  const propertyName = activeReservation?.propertyName ?? selectedProperty.name;
  const propertyLocation =
    activeReservation?.propertyLocation ?? selectedProperty.location;
  const unitCode = activeReservation?.unitCode ?? selectedUnit.id;
  const unitType = activeReservation?.unitType ?? selectedUnit.type;
  const areaSqm = activeReservation?.areaSqm ?? selectedUnit.areaSqm;
  const unitPrice = activeReservation?.unitPrice ?? selectedUnit.priceNumeric;
  const activeRef = activeReservation?.referenceNo ?? reservationRef;

  const finance = calculateFinancing(unitPrice);
  const financingRows = [
    { label: "Principal", value: formatPeso(finance.principal) },
    { label: "Annual Interest", value: `${finance.annualRatePct}%` },
    { label: "Monthly Interest", value: finance.monthlyRatePct },
    { label: "Term", value: `${finance.termMonths} months` },
    {
      label: "Estimated Monthly Payment",
      value: formatPeso(finance.monthlyPayment),
      highlight: true,
    },
    {
      label: "Estimated Total Payments",
      value: formatPeso(finance.totalLoanPayments),
    },
    {
      label: "Estimated Total Interest",
      value: formatPeso(finance.totalInterest),
    },
  ];

  const [selectedMethod, setSelectedMethod] = useState<
    "Bank Transfer" | "Cheque" | "Cash" | null
  >("Bank Transfer");
  const [amountInput, setAmountInput] = useState<string>(String(RESERVATION_FEE));
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const configured = isSupabaseConfigured();

  const handleMakePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod) {
      setFormError("Please select a payment method before submitting.");
      return;
    }

    const numericAmount = Number(amountInput.replace(/[₱,\s]/g, "").trim());
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Please enter a valid payment amount greater than zero.");
      return;
    }

    if (configured) {
      if (!activeReservation || !userId) {
        setFormError(
          "Please reserve an available unit before submitting a payment."
        );
        return;
      }

      setFormError("");
      setSubmitting(true);

      let proofPath: string | null = null;
      if (proofFile) {
        if (proofFile.size > 10 * 1024 * 1024) {
          setSubmitting(false);
          setFormError("Proof file must be 10 MB or smaller.");
          return;
        }
        const supabase = getBrowserSupabaseClient();
        if (supabase) {
          const safeName = proofFile.name.replace(/[^A-Za-z0-9._-]/g, "_");
          const path = `${userId}/${activeReservation.id}/${Date.now()}-${safeName}`;
          const { error: uploadError } = await supabase.storage
            .from("payment-proofs")
            .upload(path, proofFile, { upsert: false });

          if (uploadError) {
            setSubmitting(false);
            setFormError(`Proof upload failed: ${uploadError.message}`);
            return;
          }
          proofPath = path;
        }
      }

      const res = await submitPaymentAction({
        reservationId: activeReservation.id,
        method: selectedMethod,
        amountRaw: amountInput,
        proofPath,
      });

      setSubmitting(false);
      if (!res.ok) {
        setFormError(res.error);
        return;
      }

      setPaymentRecord({
        id: res.data.id,
        method: selectedMethod,
        amount: numericAmount,
        referenceNo: res.data.referenceNo,
        submittedDate: new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      });
      router.push(
        `/payment/receipt?payment=${encodeURIComponent(res.data.id)}`
      );
      return;
    }

    setFormError("");
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(now.getDate()).padStart(2, "0")}`;
    const cleanCode = unitCode.replace(/[^A-Za-z0-9]/g, "");
    const submittedDate = now.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    setPaymentRecord({
      method: selectedMethod,
      amount: numericAmount,
      referenceNo: `MW-PAY-${ymd}-${cleanCode}`,
      submittedDate,
    });
    router.push("/payment/receipt");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="payments" showSupportLinks />

      <main className="flex-1 max-w-[1260px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <Reveal>
          <section className="mb-14">
            <EyebrowPill className="mb-5">
              Customer Portal · Property Finance
            </EyebrowPill>
            <h1 className="font-display text-[46px] sm:text-[64px] leading-[1.01] tracking-[-0.02em] text-[#151b26] mb-8">
              Property Payments
              <br />
              <span className="italic text-[#785921]">&amp; Financing</span>
            </h1>

            <div className="flex flex-wrap gap-2.5 text-[13px] text-[#151b26]">
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Property:</strong> {propertyName}
              </span>
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Unit:</strong> {unitCode}
              </span>
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Customer:</strong> {displayName}
              </span>
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Reservation Ref:</strong> {activeRef}
              </span>
            </div>

            {configured && activeReservations.length === 0 && (
              <div className="mt-6 rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-[13px] text-[#151b26]">
                  No active unit reservation found. Reserve an available unit
                  first to submit a verifiable payment.
                </p>
                <Link
                  href="/reservations"
                  className="rounded-full bg-[#151b26] px-5 py-2.5 text-[12px] font-medium text-white hover:bg-[#785921]"
                >
                  Select a Unit →
                </Link>
              </div>
            )}
          </section>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-7 items-start">
          {/* Left Stack */}
          <div className="space-y-7">
            <Reveal>
              <BezelCard variant="light" innerClassName="p-7 sm:p-9">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-7">
                  <div>
                    <h2 className="font-display text-[30px] text-[#151b26] mb-1">
                      Payment Summary
                    </h2>
                    <p className="text-[13px] text-[#5b6472]">
                      Current property and financing schedule.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#785921] self-start">
                    {propertyName} · {unitCode}
                  </span>
                </div>

                <div className="rounded-2xl ring-1 ring-[#151b26]/[0.08] overflow-hidden grid grid-cols-1 sm:grid-cols-2 bg-[#151b26]/[0.06] gap-px">
                  <div className="bg-white p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                      Property Price
                    </p>
                    <p className="font-price text-[24px] text-[#151b26]">
                      {formatPeso(finance.propertyPrice)}
                    </p>
                  </div>
                  <div className="bg-[#f8f4ec] p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                      Downpayment (20%)
                    </p>
                    <p className="font-price text-[24px] text-[#151b26]">
                      {formatPeso(finance.downpayment)}
                    </p>
                  </div>
                  <div className="bg-white p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                      Financed Balance
                    </p>
                    <p className="font-price text-[18px] text-[#151b26]">
                      {formatPeso(finance.principal)}
                    </p>
                  </div>
                  <div className="bg-white p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                      Loan Term
                    </p>
                    <p className="text-[18px] font-semibold text-[#151b26]">
                      {finance.termYears} years{" "}
                      <span className="text-[12px] font-normal text-[#5b6472]">
                        ({finance.termMonths} months)
                      </span>
                    </p>
                  </div>
                  <div className="bg-white p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                      Annual Interest Rate
                    </p>
                    <p className="text-[18px] font-semibold text-[#151b26]">
                      {finance.annualRatePct}%
                    </p>
                  </div>
                  <div className="bg-[#f8f4ec] p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1.5">
                      Estimated Monthly Payment
                    </p>
                    <p className="font-price text-[18px] text-[#151b26]">
                      {formatPeso(finance.monthlyPayment)}
                    </p>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={80}>
              <BezelCard variant="light" innerClassName="p-7 sm:p-9">
                <div className="mb-6">
                  <h2 className="font-display text-[30px] text-[#151b26] mb-1">
                    Bank Financing Breakdown
                  </h2>
                  <p className="text-[13px] text-[#5b6472]">
                    Indicative amortization based on selected unit price.
                  </p>
                </div>

                <div className="bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                  <p className="text-[13px] font-medium text-[#151b26]">
                    20% Downpayment · 80% Bank Financing at 5% Annual Rate (20
                    Years)
                  </p>
                </div>

                <div className="border-t border-[#151b26]/[0.07] divide-y divide-[#151b26]/[0.07]">
                  {financingRows.map((row) => (
                    <div
                      key={row.label}
                      className={`flex items-center justify-between gap-4 ${
                        row.highlight ? "py-4" : "py-3.5"
                      }`}
                    >
                      <span
                        className={`text-[#5b6472] ${
                          row.highlight ? "text-[14px]" : "text-[13px]"
                        }`}
                      >
                        {row.label}
                      </span>
                      <span
                        className={`text-[#151b26] ${
                          row.highlight
                            ? "font-price text-[21px]"
                            : "font-price text-[13px]"
                        }`}
                      >
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={140}>
              <BezelCard variant="light" innerClassName="p-7 sm:p-9">
                <form onSubmit={handleMakePayment}>
                  <div className="mb-6">
                    <h2 className="font-display text-[30px] text-[#151b26] mb-1">
                      Payment Selection &amp; Proof Upload
                    </h2>
                    <p className="text-[13px] text-[#5b6472]">
                      Choose a supported settlement method and upload your
                      transfer slip or official receipt.
                    </p>
                  </div>

                  {activeReservations.length > 1 && (
                    <div className="mb-6">
                      <label
                        htmlFor="payment-reservation-select"
                        className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                      >
                        Reservation Account
                      </label>
                      <select
                        id="payment-reservation-select"
                        value={selectedResId}
                        onChange={(e) => setSelectedResId(e.target.value)}
                        className="w-full h-[46px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px] text-[#151b26] focus:outline-none"
                      >
                        {activeReservations.map((res) => (
                          <option key={res.id} value={res.id}>
                            {res.referenceNo} — {res.propertyName} (
                            {res.unitCode})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = selectedMethod === method.name;
                      return (
                        <button
                          key={method.name}
                          type="button"
                          onClick={() => {
                            setSelectedMethod(method.name);
                            setFormError("");
                          }}
                          className={`rounded-2xl p-4 text-left cursor-pointer ${SPRING_EASE} ${
                            isSelected
                              ? "bg-[#f8f4ec] ring-2 ring-[#b5945b]"
                              : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 hover:ring-[#b5945b]"
                          }`}
                        >
                          <div className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-xl w-9 h-9 flex items-center justify-center text-[15px] text-[#151b26] mb-3">
                            {method.icon}
                          </div>
                          <p className="text-[13px] font-semibold text-[#151b26] mb-1">
                            {method.name}
                          </p>
                          <p className="text-[12px] leading-[1.45] text-[#5b6472]">
                            {method.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="payment-amount"
                      className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472]"
                    >
                      Payment amount
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setAmountInput(String(RESERVATION_FEE))}
                        className="rounded-full bg-[#f8f4ec] px-3 py-1 text-[11px] text-[#785921] hover:ring-1 hover:ring-[#b5945b] cursor-pointer"
                      >
                        Reservation Fee ({formatPeso(RESERVATION_FEE)})
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAmountInput(String(finance.monthlyPayment))
                        }
                        className="rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 px-3 py-1 text-[11px] text-[#5b6472] hover:ring-[#b5945b] cursor-pointer"
                      >
                        Est. Monthly ({formatPeso(finance.monthlyPayment)})
                      </button>
                    </div>
                  </div>

                  <div className="flex ring-1 ring-[#151b26]/12 rounded-2xl overflow-hidden h-[52px] mb-5 focus-within:ring-[#b5945b]">
                    <span className="bg-[#f8f4ec] border-r border-[#151b26]/10 w-11 flex items-center justify-center text-[16px] text-[#5b6472] shrink-0">
                      ₱
                    </span>
                    <input
                      id="payment-amount"
                      name="paymentAmount"
                      type="text"
                      inputMode="decimal"
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setFormError("");
                      }}
                      className="flex-1 px-4 bg-white font-price text-[16px] text-[#151b26] focus:outline-none"
                    />
                  </div>

                  <div className="mb-6">
                    <label
                      htmlFor="payment-proof-file"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Proof of Payment (Receipt, Deposit Slip, or Cheque Copy)
                    </label>
                    <input
                      id="payment-proof-file"
                      name="proofFile"
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setProofFile(file);
                        setFormError("");
                      }}
                      className="block w-full text-[13px] text-[#5b6472] file:mr-4 file:rounded-full file:border-0 file:bg-[#f8f4ec] file:px-4 file:py-2 file:text-[12px] file:font-medium file:text-[#785921] hover:file:bg-[#efe6d4] cursor-pointer"
                    />
                    {proofFile && (
                      <p className="mt-1.5 text-[12px] text-[#5b6d5b]">
                        Attached: {proofFile.name} (
                        {(proofFile.size / 1024).toFixed(1)} KB)
                      </p>
                    )}
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="text-[12px] font-medium text-[#9f2f2f] mb-4"
                    >
                      {formError}
                    </p>
                  )}

                  <MagneticButton
                    type="submit"
                    disabled={
                      submitting || (configured && activeReservations.length === 0)
                    }
                    variant="primary"
                    className={`w-full ${
                      selectedMethod
                        ? "opacity-100"
                        : "opacity-55 hover:opacity-85"
                    }`}
                  >
                    {submitting ? "Submitting & Uploading..." : "Make Payment"}
                  </MagneticButton>
                </form>
              </BezelCard>
            </Reveal>
          </div>

          {/* Right Stack */}
          <div className="space-y-6">
            <Reveal delay={80}>
              <BezelCard variant="light" innerClassName="p-7">
                <EyebrowPill className="mb-4">Payment Context</EyebrowPill>
                <h2 className="font-display text-[28px] text-[#151b26] mb-1">
                  {propertyName}
                </h2>
                <p className="text-[13px] text-[#5b6472] mb-5">
                  {propertyLocation}
                </p>

                <div className="border-t border-[#151b26]/[0.07] pt-4 space-y-3 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Unit</span>
                    <span className="font-semibold text-[#151b26]">
                      {unitCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Unit Type</span>
                    <span className="font-semibold text-[#151b26]">
                      {unitType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Area</span>
                    <span className="font-semibold text-[#151b26]">
                      {areaSqm} sqm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Reservation Ref.</span>
                    <span className="font-semibold text-[#151b26]">
                      {activeRef}
                    </span>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={120}>
              <BezelCard variant="dark" innerClassName="p-7">
                <EyebrowPill tone="dark" className="mb-4">
                  Treasury &amp; Verification
                </EyebrowPill>
                <h2 className="font-display text-[30px] text-white mb-1">
                  Maria Santos
                </h2>
                <p className="text-[13px] text-white/65 mb-5">
                  Customer Service · Megaworld Corporation
                </p>

                <div className="border-t border-white/10 pt-4 space-y-3 text-[13px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-white/60">Email</span>
                    <span className="font-medium text-white truncate">
                      customerservice@megaworldcorp.com
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/60">Hours</span>
                    <span className="font-medium text-white">
                      Mon – Sat · 8:00 AM – 12:00 MN
                    </span>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={160}>
              <BezelCard variant="light" innerClassName="p-7">
                <EyebrowPill className="mb-4">Supported Methods</EyebrowPill>
                <p className="text-[13px] leading-[1.55] text-[#5b6472] mb-5">
                  This portal accepts Bank Transfer, Cheque, and Cash deposits
                  verified against uploaded proof by Megaworld Treasury.
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Bank Transfer", "Cheque", "Cash"].map((chip) => (
                    <span
                      key={chip}
                      className="bg-[#fdfbf7] ring-1 ring-[#151b26]/10 rounded-full px-3.5 py-1.5 text-[12px] text-[#151b26]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </BezelCard>
            </Reveal>
          </div>
        </div>
      </main>

      <PortalFooter
        maxWidthClass="max-w-[1260px]"
        rightText="MEGAWORLD RESIDENCES · Property Discovery Portal · 2026"
      />
    </div>
  );
}
