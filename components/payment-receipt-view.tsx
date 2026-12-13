"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { calculateFinancing, formatPeso } from "@/lib/portal-data";
import type { PaymentItem } from "@/lib/portal-queries";
import {
  BezelCard,
  MagneticButton,
  MagneticLink,
} from "@/components/luxury-primitives";

function formatIsoDate(iso: string | null): string {
  if (!iso) return "Pending";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function statusPillClasses(status: PaymentItem["status"]) {
  if (status === "Verified") {
    return "bg-[#eef4ee] ring-1 ring-[#5b6d5b]/30 text-[#3c573c]";
  }
  if (status === "Rejected") {
    return "bg-red-50 ring-1 ring-red-200 text-red-700";
  }
  return "bg-[#f8efdc] ring-1 ring-[#b5945b]/30 text-[#785921]";
}

interface PaymentReceiptViewProps {
  payment: PaymentItem | null;
  allPayments: PaymentItem[];
  userNameFallback: string;
}

export function PaymentReceiptView({
  payment,
  allPayments,
  userNameFallback,
}: PaymentReceiptViewProps) {
  const router = useRouter();
  const {
    userName,
    selectedProperty,
    selectedUnit,
    reservationRef,
    paymentRecord,
  } = usePortal();

  const resolvedUserName =
    payment?.buyerName ||
    (userName && userName !== "Guest Client" ? userName : userNameFallback);
  const resolvedUnitPrice = payment?.unitPrice ?? selectedUnit.priceNumeric;
  const finance = calculateFinancing(resolvedUnitPrice);
  const amountValue = payment?.amount ?? paymentRecord.amount;
  const formattedAmount = formatPeso(amountValue);
  const submittedDate = payment
    ? formatIsoDate(payment.submittedAt)
    : paymentRecord.submittedDate;
  const paymentRefNo = payment?.referenceNo ?? paymentRecord.referenceNo;
  const resRefNo = payment?.reservationRef ?? reservationRef;
  const propertyName = payment?.propertyName ?? selectedProperty.name;
  const propertyLocation =
    payment?.propertyLocation ?? selectedProperty.location;
  const unitLabel = payment
    ? `${payment.unitCode} · ${payment.unitType} · ${payment.areaSqm} sqm`
    : `${selectedUnit.id} · ${selectedUnit.type} · ${selectedUnit.areaSqm} sqm`;
  const paymentMethod = payment?.method ?? paymentRecord.method;
  const status: PaymentItem["status"] =
    payment?.status ?? "Pending Verification";

  const costPositionRows = [
    {
      label: "Total Property Price",
      value: formatPeso(finance.propertyPrice),
      tinted: false,
    },
    {
      label: "Downpayment (20%)",
      value: formatPeso(finance.downpayment),
      tinted: true,
    },
    {
      label: "Financed Balance",
      value: formatPeso(finance.principal),
      tinted: false,
    },
    {
      label: "Financing Term",
      value: `${finance.termYears} years · ${finance.termMonths} months`,
      tinted: false,
    },
    {
      label: "Annual Interest Rate",
      value: `${finance.annualRatePct}%`,
      tinted: false,
    },
  ];

  const sampleFinanceCards = [
    { label: "Principal", value: formatPeso(finance.principal) },
    { label: "Annual Interest", value: `${finance.annualRatePct}%` },
    { label: "Monthly Interest", value: finance.monthlyRatePct },
    { label: "Term", value: `${finance.termMonths} months` },
    {
      label: "Estimated Monthly Payment",
      value: formatPeso(finance.monthlyPayment),
    },
    {
      label: "Estimated Total Payments",
      value: formatPeso(finance.totalLoanPayments),
    },
    {
      label: "Estimated Total Interest",
      value: formatPeso(finance.totalInterest),
    },
    {
      label: "Estimated Interest Share",
      value: `${finance.interestSharePct}% of principal`,
    },
  ];

  const atAGlanceRows = [
    {
      label: "Property Price",
      value: formatPeso(finance.propertyPrice),
      tinted: false,
    },
    {
      label: "Less: Downpayment (20%)",
      value: `− ${formatPeso(finance.downpayment)}`,
      tinted: false,
    },
    {
      label: "Remaining / Financed Principal",
      value: formatPeso(finance.principal),
      tinted: false,
    },
    {
      label: "Estimated Total Interest",
      value: formatPeso(finance.totalInterest),
      tinted: false,
    },
    {
      label: "Estimated Total Loan Payments",
      value: formatPeso(finance.totalLoanPayments),
      tinted: true,
    },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#fdfbf7] py-12 px-4 sm:px-8">
      <div className="max-w-[920px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 no-print">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#151b26] hover:text-[#785921]"
            >
              Megaworld · Customer Portal
            </Link>
            {allPayments.length > 1 && payment && (
              <select
                aria-label="Select payment receipt"
                value={payment.id}
                onChange={(e) =>
                  router.push(
                    `/payment/receipt?payment=${encodeURIComponent(e.target.value)}`
                  )
                }
                className="h-[36px] px-3 rounded-full bg-white ring-1 ring-[#151b26]/12 text-[12px] text-[#151b26]"
              >
                {allPayments.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.referenceNo} ({p.status})
                  </option>
                ))}
              </select>
            )}
          </div>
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
              <span
                className={`rounded-full px-4 py-1.5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase mb-2 ${statusPillClasses(status)}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {status}
              </span>
              <p className="text-[12px] text-[#5b6472]">
                Submitted: {submittedDate}
              </p>
              {payment?.verifiedAt && (
                <p className="text-[12px] text-[#5b6d5b]">
                  Reviewed: {formatIsoDate(payment.verifiedAt)}
                </p>
              )}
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
                  { label: "Payment Reference", value: paymentRefNo },
                  { label: "Reservation Reference", value: resRefNo },
                  { label: "Customer Name", value: resolvedUserName },
                  { label: "Payment Date", value: submittedDate },
                  { label: "Property", value: propertyName },
                  { label: "Unit", value: unitLabel },
                  { label: "Location", value: propertyLocation },
                  { label: "Payment Method", value: paymentMethod },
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
                  <p className="text-[13px] text-[#5b6472]">{paymentMethod}</p>
                </div>

                <div className="p-6 flex flex-col justify-center space-y-3 text-[13px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5b6472]">Payment Status</span>
                    <span className="font-semibold text-[#151b26]">{status}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5b6472]">Submission Date</span>
                    <span className="font-semibold text-[#151b26]">
                      {submittedDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5b6472]">Reference No.</span>
                    <span className="font-semibold text-[#151b26]">
                      {paymentRefNo}
                    </span>
                  </div>
                  {payment?.proofSignedUrl && (
                    <div className="pt-2 border-t border-[#151b26]/[0.07] no-print">
                      <a
                        href={payment.proofSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[12px] font-medium text-[#785921] hover:underline"
                      >
                        Download Uploaded Proof ↗
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {payment?.adminNotes && (
                <div className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 p-4 mb-4 text-[13px] text-[#151b26]">
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#785921] block mb-1">
                    Reviewer Notes
                  </span>
                  {payment.adminNotes}
                </div>
              )}

              <div className="bg-[#f8efdc] rounded-2xl p-4 text-[13px] text-[#785921]">
                {status === "Verified"
                  ? "Payment proof has been verified by Megaworld Treasury and applied to your reservation."
                  : status === "Rejected"
                  ? "This submission requires attention. Please upload a clearer proof of payment from the Payments page."
                  : "Payment is recorded as submitted. Verification, posting, and final clearance remain subject to Megaworld Treasury review."}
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
            </section>

            {/* Acknowledgment */}
            <section>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#785921] mb-2">
                Acknowledgment
              </p>
              <p className="text-[12px] leading-[1.6] text-[#5b6472] mb-7">
                This receipt confirms submission of the payment information
                displayed above. Final pricing, payment terms, availability,
                verification, and posting remain subject to confirmation by the
                appropriate property and financial teams.
              </p>

              <div className="border-t border-[#151b26]/[0.08] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <div className="border-b border-[#151b26]/20 pb-2 mb-1.5 font-display text-[20px] text-[#151b26]">
                    {resolvedUserName}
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
