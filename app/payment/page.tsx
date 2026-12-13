"use client";

import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import {
  calculateFinancing,
  formatDisplayDate,
  formatPeso,
  parsePaymentAmount,
} from "@/lib/portal-data";
import {
  resolveActiveReservation,
  resolvePropertyName,
} from "@/lib/catalog-helpers";
import { FinancingCalculator } from "@/components/financing-calculator";
import {
  FileText,
  Paperclip,
  PaymentMethodIcon,
  X,
} from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const PAYMENT_METHODS = [
  {
    name: "Bank Transfer" as const,
    desc: "Submit transfer details for verification.",
  },
  {
    name: "Cheque" as const,
    desc: "Submit cheque information for review.",
  },
  {
    name: "Cash" as const,
    desc: "Record an over-the-counter cash payment.",
  },
];

function PaymentPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryReservationId = searchParams.get("reservation");
  const {
    authUser,
    authLoading,
    userName,
    selectedProperty,
    selectedUnit,
    properties,
    reservationId,
    setSelectedReservationId,
    reservationRef,
    reservationsList,
    paymentsList,
    portalSettings,
    financingConfig,
    assignedAgent,
    submitPayment,
  } = usePortal();

  const { eligible: eligibleReservations, active: activeReservation } =
    resolveActiveReservation(
      reservationsList,
      queryReservationId,
      reservationId
    );
  const activePaymentForBooking = activeReservation
    ? paymentsList.find((p) => p.reservationId === activeReservation.id) ?? null
    : paymentsList[0] ?? null;
  const activeReservationRef =
    activeReservation?.referenceNo || reservationRef || "Pending Reservation";
  const matchedProperty = activeReservation
    ? properties.find((p) => p.slug === activeReservation.propertySlug) ??
      selectedProperty
    : selectedProperty;
  const displayPropertyName = activeReservation
    ? resolvePropertyName(properties, activeReservation.propertySlug)
    : selectedProperty.name;
  const displayPropertyLocation = matchedProperty.location;
  const displayUnitCode = activeReservation?.unitCode || selectedUnit.id;
  const displayUnitType = activeReservation?.unitType || selectedUnit.type;
  const displayAreaSqm = activeReservation?.areaSqm || selectedUnit.areaSqm;
  const displayPriceNumeric =
    activeReservation && activeReservation.unitPrice > 0
      ? activeReservation.unitPrice
      : selectedUnit.priceNumeric;

  const finance = calculateFinancing(displayPriceNumeric, financingConfig);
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
  >(null);
  const [customAmount, setCustomAmount] = useState<string | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const proofInputRef = useRef<HTMLInputElement>(null);
  const amountInput = customAmount ?? String(finance.monthlyPayment);

  const handleMakePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod) {
      setFormError("Please select a payment method before submitting.");
      return;
    }
    const numericAmount = parsePaymentAmount(amountInput);
    if (numericAmount === null) {
      setFormError("Please enter a valid payment amount greater than zero.");
      return;
    }
    setFormError("");
    setSubmitting(true);
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(now.getDate()).padStart(2, "0")}`;
    const unitCode = displayUnitCode.replace(/[^A-Za-z0-9]/g, "");
    const submittedDate = now.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const result = await submitPayment(
      {
        method: selectedMethod,
        amount: numericAmount,
        referenceNo: `MW-PAY-${ymd}-${unitCode}-${String(now.getTime()).slice(-4)}`,
        submittedDate,
      },
      proofFile,
      activeReservation?.id
    );
    if (!result.ok) {
      setFormError(result.error);
      setSubmitting(false);
      return;
    }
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
                <strong>Property:</strong> {displayPropertyName}
              </span>
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Unit:</strong> {displayUnitCode}
              </span>
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Customer:</strong> {userName}
              </span>
              <span className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-full px-4 py-2">
                <strong>Reservation Ref:</strong> {activeReservationRef}
              </span>
            </div>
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
                      Current property and financing assumptions.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#785921] self-start">
                    {displayPropertyName} · {displayUnitCode}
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
                      Downpayment ({finance.downpaymentPct}%)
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

            <Reveal delay={60}>
              <BezelCard variant="light" innerClassName="p-2">
                <FinancingCalculator priceNumeric={displayPriceNumeric} />
              </BezelCard>
            </Reveal>

            <Reveal delay={80}>
              <BezelCard variant="light" innerClassName="p-7 sm:p-9">
                <div className="mb-6">
                  <h2 className="font-display text-[30px] text-[#151b26] mb-1">
                    Bank Financing Breakdown
                  </h2>
                  <p className="text-[13px] text-[#5b6472]">
                    Illustrative figures synced to your calculator assumptions above.
                  </p>
                </div>

                <div className="bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                  <p className="text-[13px] font-medium text-[#151b26]">
                    Interactive Bank Financing Estimate (Illustrative Only)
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
                          row.highlight ? "font-price text-[21px]" : "font-price text-[13px]"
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
                      Payment Selection &amp; Submission
                    </h2>
                    <p className="text-[13px] text-[#5b6472]">
                      Choose a booking, payment method, and preset or custom amount.
                    </p>
                  </div>

                  {eligibleReservations.length > 0 && (
                    <div className="mb-6">
                      <label
                        htmlFor="payment-reservation-select"
                        className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                      >
                        Booking to Pay
                      </label>
                      <select
                        id="payment-reservation-select"
                        value={activeReservation?.id ?? ""}
                        onChange={(e) => {
                          const nextId = e.target.value || null;
                          setSelectedReservationId(nextId);
                          setCustomAmount(null);
                          if (queryReservationId && nextId) {
                            router.replace(`/payment?reservation=${nextId}`, {
                              scroll: false,
                            });
                          }
                        }}
                        className="w-full h-[46px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px] font-medium text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                      >
                        {eligibleReservations.map((res) => (
                          <option key={res.id} value={res.id}>
                            {res.referenceNo} · {resolvePropertyName(properties, res.propertySlug)} ({res.unitCode}) · {res.status}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {activePaymentForBooking && (
                    <div className="mb-6 rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 p-4 text-[13px] text-[#151b26]">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-semibold">
                          Latest Payment: {activePaymentForBooking.referenceNo}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#785921]">
                          {activePaymentForBooking.status}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#5b6472]">
                        {formatPeso(activePaymentForBooking.amount)} via {activePaymentForBooking.method} submitted {formatDisplayDate(activePaymentForBooking.submittedAt)}.
                      </p>
                      {activePaymentForBooking.adminNotes && (
                        <p className="mt-1.5 text-[12px] text-[#785921]">
                          Reviewer note: {activePaymentForBooking.adminNotes}
                        </p>
                      )}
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
                          <div className="bg-white ring-1 ring-[#151b26]/[0.08] rounded-xl w-9 h-9 flex items-center justify-center text-[#151b26] mb-3">
                            <PaymentMethodIcon method={method.name} size={18} />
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
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472]"
                    >
                      Payment amount
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: "Reservation Fee", value: portalSettings.reservationFee },
                        { label: "Monthly", value: finance.monthlyPayment },
                        { label: "Downpayment", value: finance.downpayment },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setCustomAmount(String(preset.value));
                            setFormError("");
                          }}
                          className="rounded-full bg-[#f8f4ec] hover:bg-[#ebe1cf] ring-1 ring-[#b5945b]/25 px-2.5 py-1 text-[11px] font-medium text-[#785921] cursor-pointer"
                        >
                          {preset.label}: {formatPeso(preset.value)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex ring-1 ring-[#151b26]/12 rounded-2xl overflow-hidden h-[52px] mb-6 focus-within:ring-[#b5945b]">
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
                        setCustomAmount(e.target.value);
                        setFormError("");
                      }}
                      className="flex-1 px-4 bg-white font-price text-[16px] text-[#151b26] focus:outline-none"
                    />
                  </div>

                  <div className="mb-6">
                    <p className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2">
                      Payment Proof / Deposit Slip (Optional)
                    </p>
                    <input
                      ref={proofInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setProofFile(file);
                        setFormError("");
                      }}
                      className="sr-only"
                      aria-label="Upload payment proof"
                    />
                    {proofFile ? (
                      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/35 px-4 py-3 text-[13px] text-[#151b26]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText size={16} weight="light" className="text-[#785921] shrink-0" />
                          <span className="truncate font-medium">{proofFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setProofFile(null);
                            if (proofInputRef.current) proofInputRef.current.value = "";
                          }}
                          aria-label="Remove payment proof"
                          className="w-7 h-7 rounded-full hover:bg-[#151b26]/10 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <X size={14} weight="light" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => proofInputRef.current?.click()}
                        className={`w-full rounded-2xl border border-dashed border-[#151b26]/20 hover:border-[#b5945b] bg-[#fdfbf7] px-4 py-3.5 text-[13px] text-[#5b6472] hover:text-[#151b26] inline-flex items-center justify-center gap-2 cursor-pointer ${SPRING_EASE}`}
                      >
                        <Paperclip size={16} weight="light" />
                        <span>Attach transfer receipt, cheque photo, or PDF (max 10 MB)</span>
                      </button>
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

                  {!authLoading && !authUser ? (
                    <div className="rounded-2xl bg-[#151b26] p-6 text-white text-center space-y-3">
                      <p className="text-[14px] font-medium">
                        Sign in to submit and track your payment
                      </p>
                      <p className="text-[12px] text-white/70">
                        Guest mode lets you run financing estimates. Sign in with your buyer account to submit deposits to treasury verification.
                      </p>
                      <div className="pt-1 flex flex-wrap justify-center gap-3">
                        <MagneticLink href="/sign-in?next=/payment" variant="gold">
                          Sign In to Pay
                        </MagneticLink>
                        <MagneticLink href="/register?next=/payment" variant="ghost-dark">
                          Create Account
                        </MagneticLink>
                      </div>
                    </div>
                  ) : (
                    <MagneticButton
                      type="submit"
                      variant="primary"
                      disabled={submitting || authLoading}
                      className={`w-full ${
                        selectedMethod ? "opacity-100" : "opacity-55 hover:opacity-85"
                      }`}
                    >
                      {submitting ? "Recording Payment..." : "Make Payment"}
                    </MagneticButton>
                  )}
                </form>
              </BezelCard>
            </Reveal>
          </div>

          {/* Right Stack */}
          <div className="space-y-6">
            <Reveal delay={80}>
              <BezelCard variant="light" innerClassName="p-7">
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921] mb-3">
                  Payment Context
                </p>
                <h2 className="font-display text-[28px] text-[#151b26] mb-1">
                  {displayPropertyName}
                </h2>
                <p className="text-[13px] text-[#5b6472] mb-5">
                  {displayPropertyLocation}
                </p>

                <div className="border-t border-[#151b26]/[0.07] pt-4 space-y-3 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Unit</span>
                    <span className="font-semibold text-[#151b26]">
                      {displayUnitCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Unit Type</span>
                    <span className="font-semibold text-[#151b26]">
                      {displayUnitType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Floor Area</span>
                    <span className="font-semibold text-[#151b26]">
                      {displayAreaSqm} sqm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5b6472]">Reservation Ref.</span>
                    <span className="font-semibold text-[#151b26]">
                      {activeReservationRef}
                    </span>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={120}>
              <BezelCard variant="dark" innerClassName="p-7">
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#d4bc8b] mb-3">
                  Property Specialist
                </p>
                <h2 className="font-display text-[30px] text-white mb-1">
                  {assignedAgent.name}
                </h2>
                <p className="text-[13px] text-white/65 mb-5">
                  {assignedAgent.title} · Megaworld Corporation
                </p>

                <div className="border-t border-white/10 pt-4 space-y-3 text-[13px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-white/60">Email</span>
                    <span className="font-medium text-white truncate">
                      {assignedAgent.email}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/60">Hours</span>
                    <span className="font-medium text-white">
                      {assignedAgent.hours}
                    </span>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={160}>
              <BezelCard variant="light" innerClassName="p-7">
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921] mb-3">
                  Supported Methods
                </p>
                <p className="text-[13px] leading-[1.55] text-[#5b6472] mb-5">
                  This page intentionally supports only Bank Transfer, Cheque, and Cash. Credit/debit cards and e-wallets are not available.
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

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#fdfbf7] text-[14px] text-[#5b6472]">
          Loading payments desk...
        </div>
      }
    >
      <PaymentPageInner />
    </Suspense>
  );
}
