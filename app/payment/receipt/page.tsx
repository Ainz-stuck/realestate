"use client";

import { useState } from "react";
import { BrandLogo } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { resolvePropertyName, signStorageUrl } from "@/lib/catalog-helpers";
import { calculateFinancing, formatDisplayDate, formatPeso } from "@/lib/portal-data";
import { FileText } from "@/components/portal-icons";
import {
  BezelCard,
  MagneticButton,
  MagneticLink,
} from "@/components/luxury-primitives";

export default function PaymentReceiptPage() {
  const {
    userName,
    properties,
    selectedProperty,
    selectedUnit,
    reservationRef,
    reservationsList,
    financingConfig,
    paymentRecord,
    paymentsList,
  } = usePortal();

  const matchedPayment =
    paymentsList.find((p) => p.referenceNo === paymentRecord.referenceNo) ??
    paymentsList[0];
  const linkedReservation =
    (matchedPayment
      ? reservationsList.find((r) => r.id === matchedPayment.reservationId)
      : undefined) ??
    reservationsList.find((r) => r.referenceNo === reservationRef) ??
    null;
  const receiptProperty = linkedReservation
    ? properties.find((p) => p.slug === linkedReservation.propertySlug) ??
      selectedProperty
    : selectedProperty;
  const receiptPropertyName = linkedReservation
    ? resolvePropertyName(properties, linkedReservation.propertySlug)
    : selectedProperty.name;
  const receiptUnitCode = linkedReservation?.unitCode || selectedUnit.id;
  const receiptUnitType = linkedReservation?.unitType || selectedUnit.type;
  const receiptAreaSqm = linkedReservation?.areaSqm || selectedUnit.areaSqm;
  const receiptPriceNumeric =
    linkedReservation && linkedReservation.unitPrice > 0
      ? linkedReservation.unitPrice
      : selectedUnit.priceNumeric;
  const receiptReservationRef =
    linkedReservation?.referenceNo || reservationRef || "Pending Reservation";

  const finance = calculateFinancing(receiptPriceNumeric, financingConfig);
  const formattedAmount = formatPeso(matchedPayment?.amount ?? paymentRecord.amount);

  const costPositionRows = [
    { label: "Total Property Price", value: formatPeso(finance.propertyPrice), tinted: false },
    { label: `Downpayment (${finance.downpaymentPct}%)`, value: formatPeso(finance.downpayment), tinted: true },
    { label: "Financed Balance", value: formatPeso(finance.principal), tinted: false },
    { label: "Financing Term", value: `${finance.termYears} years · ${finance.termMonths} months`, tinted: false },
    { label: "Annual Interest Rate", value: `${finance.annualRatePct}%`, tinted: false },
  ];

  const sampleFinanceCards = [
    { label: "Principal", value: formatPeso(finance.principal) },
    { label: "Annual Interest", value: `${finance.annualRatePct}%` },
    { label: "Monthly Interest", value: finance.monthlyRatePct },
    { label: "Term", value: `${finance.termMonths} months` },
    { label: "Estimated Monthly Payment", value: formatPeso(finance.monthlyPayment) },
    { label: "Estimated Total Payments", value: formatPeso(finance.totalLoanPayments) },
    { label: "Estimated Total Interest", value: formatPeso(finance.totalInterest) },
    { label: "Estimated Interest Share", value: `${finance.interestSharePct}% of principal` },
  ];

  const atAGlanceRows = [
    { label: "Property Price", value: formatPeso(finance.propertyPrice), tinted: false },
    { label: `Less: Downpayment (${finance.downpaymentPct}%)`, value: `− ${formatPeso(finance.downpayment)}`, tinted: false },
    { label: "Remaining / Financed Principal", value: formatPeso(finance.principal), tinted: false },
    { label: "Estimated Total Interest", value: formatPeso(finance.totalInterest), tinted: false },
    { label: "Estimated Total Loan Payments", value: formatPeso(finance.totalLoanPayments), tinted: true },
  ];

  const paymentStatus = matchedPayment?.status || paymentRecord.status || "Pending Verification";
  const adminNote = matchedPayment?.adminNotes ?? "";
  const statusPillClass =
    paymentStatus === "Verified"
      ? "bg-[#eef4ee] ring-1 ring-[#5b6d5b]/30 text-[#5b6d5b]"
      : paymentStatus === "Rejected"
      ? "bg-[#faeaea] ring-1 ring-[#9f2f2f]/30 text-[#9f2f2f]"
      : "bg-[#f8efdc] ring-1 ring-[#b5945b]/30 text-[#785921]";
  const statusDotClass =
    paymentStatus === "Verified"
      ? "bg-[#5b6d5b]"
      : paymentStatus === "Rejected"
      ? "bg-[#9f2f2f]"
      : "bg-[#b5945b]";
  const [proofError, setProofError] = useState("");

  const handleViewProof = async () => {
    if (!paymentRecord.proofPath) return;
    setProofError("");
    const signed = await signStorageUrl("payment-proofs", paymentRecord.proofPath);
    if (signed.url) {
      window.open(signed.url, "_blank", "noopener,noreferrer");
    } else {
      setProofError(signed.error ?? "Unable to open uploaded proof.");
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#fdfbf7] py-12 px-4 sm:px-8">
      <div className="max-w-[920px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 no-print">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#151b26]">
            Megaworld · Customer Portal
          </p>
          <div className="flex items-center gap-3">
            <MagneticLink href="/payment" variant="outline">
              Back to Payments
            </MagneticLink>
            <MagneticButton
              type="button"
              variant="primary"
              onClick={() => window.print()}
            >
              Print Receipt
            </MagneticButton>
          </div>
        </div>

        <BezelCard variant="light" innerClassName="overflow-hidden">
          <header className="border-b border-[#151b26]/[0.08] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div>
              <div className="mb-6">
                <BrandLogo compact />
              </div>
              <h1 className="font-display text-[34px] sm:text-[42px] leading-[1.06] text-[#151b26] mb-2">
                Payment Confirmation{" "}
                <span className="italic text-[#785921]">Receipt</span>
              </h1>
              <p className="text-[13px] text-[#5b6472]">
                Property Payments &amp; Financing · Customer Portal
              </p>
            </div>

            <div className="sm:text-right">
              <span className={`${statusPillClass} rounded-full px-4 py-1.5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase mb-2`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                {paymentStatus}
              </span>
              <p className="text-[12px] text-[#5b6472]">
                Submitted:{" "}
                {matchedPayment?.submittedAt
                  ? formatDisplayDate(matchedPayment.submittedAt)
                  : paymentRecord.submittedDate}
              </p>
            </div>
          </header>

          <div className="p-7 sm:p-10 space-y-10">
            {/* Payment & Customer Details */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-3">
                Payment &amp; Customer Details
              </p>
              <div className="ring-1 ring-[#151b26]/[0.08] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0">
                {[
                  { label: "Payment Reference", value: matchedPayment?.referenceNo || paymentRecord.referenceNo },
                  { label: "Reservation Reference", value: receiptReservationRef },
                  { label: "Customer Name", value: userName },
                  {
                    label: "Payment Date",
                    value: matchedPayment?.submittedAt
                      ? formatDisplayDate(matchedPayment.submittedAt)
                      : paymentRecord.submittedDate,
                  },
                  { label: "Property", value: receiptPropertyName },
                  {
                    label: "Unit",
                    value: `${receiptUnitCode} · ${receiptUnitType} · ${receiptAreaSqm} sqm`,
                  },
                  { label: "Location", value: receiptProperty.location },
                  { label: "Payment Method", value: matchedPayment?.method || paymentRecord.method },
                ].map((cell, idx) => (
                  <div
                    key={cell.label}
                    className={`p-4 border-[#151b26]/[0.08] ${
                      idx < 6 ? "sm:border-b" : ""
                    } ${idx % 2 === 0 ? "sm:border-r" : ""}`}
                  >
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                      {cell.label}
                    </p>
                    <p className="text-[14px] font-semibold text-[#151b26]">
                      {cell.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Property Cost Breakdown */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-1.5">
                Property Cost Breakdown
              </p>
              <h2 className="font-display text-[28px] text-[#151b26] mb-4">
                Reservation &amp; Financing Position
              </h2>

              <div className="ring-1 ring-[#151b26]/[0.08] rounded-2xl overflow-hidden divide-y divide-[#151b26]/[0.07]">
                {costPositionRows.map((row) => (
                  <div
                    key={row.label}
                    className={`px-5 py-3.5 flex items-center justify-between text-[14px] ${
                      row.tinted ? "bg-[#f8f4ec]" : "bg-white"
                    }`}
                  >
                    <span className="text-[#5b6472]">{row.label}</span>
                    <span className="font-price text-[#151b26]">
                      {row.value}
                    </span>
                  </div>
                ))}
                <div className="bg-[#f8f4ec] px-5 py-5 flex items-center justify-between">
                  <span className="text-[15px] text-[#5b6472]">
                    Estimated Monthly Payment
                  </span>
                  <span className="font-price text-[24px] text-[#151b26]">
                    {formatPeso(finance.monthlyPayment)}
                  </span>
                </div>
              </div>
            </section>

            {/* Bank Financing Breakdown */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-1.5">
                Bank Financing Breakdown
              </p>
              <h2 className="font-display text-[28px] text-[#151b26] mb-4">
                Sample Financing Calculation
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {sampleFinanceCards.map((card) => (
                  <div
                    key={card.label}
                    className="bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.07] rounded-2xl p-4"
                  >
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                      {card.label}
                    </p>
                    <p className="font-price text-[18px] text-[#151b26]">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 rounded-2xl px-5 py-4 text-[12px] text-[#5b6472] space-y-1">
                <p className="font-semibold text-[#151b26] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                  Interactive Bank Financing Estimate (Illustrative Only).
                </p>
                <p>
                  Figures shown are static UI values supplied for this portal concept. They are not a bank quotation, loan approval, or final settlement statement.
                </p>
              </div>
            </section>

            {/* Payment Confirmation */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-1.5">
                Payment Confirmation
              </p>
              <h2 className="font-display text-[28px] text-[#151b26] mb-4">
                Payment Recorded
              </h2>

              <div className="ring-1 ring-[#151b26]/[0.08] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[1.35fr_1fr] mb-4">
                <div className="bg-[#f8f4ec] border-b md:border-b-0 md:border-r border-[#151b26]/[0.08] p-6">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                    Payment Amount Paid
                  </p>
                  <p className="font-price text-[34px] leading-tight text-[#151b26]">
                    {formattedAmount}
                  </p>
                  <p className="text-[13px] text-[#5b6472]">
                    {paymentRecord.method}
                  </p>
                </div>

                <div className="p-6 flex flex-col justify-center space-y-3 text-[13px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5b6472]">Payment Status</span>
                    <span className="font-semibold text-[#151b26]">
                      {paymentStatus}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5b6472]">Submission Date</span>
                    <span className="font-semibold text-[#151b26]">
                      {paymentRecord.submittedDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5b6472]">Reference No.</span>
                    <span className="font-semibold text-[#151b26]">
                      {paymentRecord.referenceNo}
                    </span>
                  </div>
                  {paymentRecord.proofPath && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[#5b6472]">Payment Proof</span>
                      <button
                        type="button"
                        onClick={() => void handleViewProof()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f4ec] hover:bg-[#151b26] hover:text-white px-3 py-1 text-[11px] font-medium text-[#785921] cursor-pointer no-print"
                      >
                        <FileText size={13} weight="light" />
                        <span>{paymentRecord.proofName || "View Proof"}</span>
                      </button>
                    </div>
                  )}
                  {proofError && (
                    <p role="alert" className="text-[11px] text-[#9f2f2f]">
                      {proofError}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-[#f8efdc] rounded-2xl p-4 text-[13px] text-[#785921]">
                Payment is recorded as submitted. Verification, posting, and final clearance remain subject to the applicable Megaworld payment review process.
              </div>
              {adminNote && (
                <div className="mt-3 rounded-2xl bg-[#f8f4ec] ring-1 ring-[#151b26]/[0.08] p-4 text-[13px] text-[#151b26]">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#785921] block mb-1">
                    Reviewer Note
                  </span>
                  {adminNote}
                </div>
              )}
            </section>

            {/* Complete Cost Summary */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-1.5">
                Complete Cost Summary
              </p>
              <h2 className="font-display text-[28px] text-[#151b26] mb-4">
                At-a-Glance Totals
              </h2>

              <div className="ring-1 ring-[#151b26]/[0.08] rounded-2xl overflow-hidden divide-y divide-[#151b26]/[0.07] mb-4">
                {atAGlanceRows.map((row) => (
                  <div
                    key={row.label}
                    className={`px-5 py-3.5 flex items-center justify-between text-[14px] ${
                      row.tinted ? "bg-[#f8f4ec]" : "bg-white"
                    }`}
                  >
                    <span className="text-[#5b6472]">{row.label}</span>
                    <span className="font-price text-[#151b26]">
                      {row.value}
                    </span>
                  </div>
                ))}
                <div className="bg-[#f8f4ec] px-5 py-5 flex items-center justify-between gap-4">
                  <span className="text-[15px] text-[#5b6472]">
                    Estimated Total Outlay Including Downpayment
                  </span>
                  <span className="font-price text-[24px] text-[#151b26] shrink-0">
                    {formatPeso(finance.totalOutlay)}
                  </span>
                </div>
              </div>

              <div className="bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 rounded-2xl px-5 py-4 text-[12px] text-[#5b6472] space-y-1">
                <p className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                  Estimated total outlay is shown as
                </p>
                <p className="font-price text-[#151b26]">
                  {formatPeso(finance.downpayment)} downpayment +{" "}
                  {formatPeso(finance.totalLoanPayments)} estimated financed payments.
                </p>
              </div>
            </section>

            {/* Acknowledgment */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-2">
                Acknowledgment
              </p>
              <p className="text-[12px] leading-[1.6] text-[#5b6472] mb-7">
                This receipt confirms submission of the payment information displayed above. It is not proof of cleared funds and does not constitute a final contract of sale, loan approval, or official bank statement. Final pricing, payment terms, availability, verification, and posting are subject to confirmation by the appropriate property and financial teams.
              </p>

              <div className="border-t border-[#151b26]/[0.08] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <div className="border-b border-[#151b26]/20 pb-2 mb-1.5 font-display text-[20px] text-[#151b26]">
                    {userName}
                  </div>
                  <p className="text-[12px] text-[#5b6472]">Customer / Buyer</p>
                </div>
                <div>
                  <div className="border-b border-[#151b26]/20 pb-2 mb-1.5 font-display text-[20px] text-[#151b26]">
                    Megaworld Customer Portal
                  </div>
                  <p className="text-[12px] text-[#5b6472]">System Record</p>
                </div>
              </div>
            </section>
          </div>
        </BezelCard>
      </div>
    </div>
  );
}
