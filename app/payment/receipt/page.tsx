"use client";

import { BrandLogo } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { formatPeso } from "@/lib/portal-data";
import {
  BezelCard,
  MagneticButton,
  MagneticLink,
} from "@/components/luxury-primitives";

const COST_POSITION_ROWS = [
  { label: "Total Property Price", value: "₱13,600,000", tinted: false },
  { label: "Reservation Fee (20%)", value: "₱2,720,000", tinted: true },
  { label: "Financed Balance", value: "₱10,880,000", tinted: false },
  { label: "Financing Term", value: "20 years · 240 months", tinted: false },
  { label: "Annual Interest Rate", value: "5%", tinted: false },
];

const SAMPLE_FINANCE_CARDS = [
  { label: "Principal", value: "₱10,880,000" },
  { label: "Annual Interest", value: "5%" },
  { label: "Monthly Interest", value: "0.4167%" },
  { label: "Term", value: "240 months" },
  { label: "Estimated Monthly Payment", value: "₱71,757" },
  { label: "Estimated Total Payments", value: "₱17,221,680" },
  { label: "Estimated Total Interest", value: "₱6,341,680" },
  { label: "Estimated Interest Share", value: "58.29% of principal" },
];

const AT_A_GLANCE_ROWS = [
  { label: "Property Price", value: "₱13,600,000", tinted: false },
  { label: "Less: Reservation Fee", value: "− ₱2,720,000", tinted: false },
  { label: "Remaining / Financed Principal", value: "₱10,880,000", tinted: false },
  { label: "Estimated Total Interest", value: "₱6,341,680", tinted: false },
  { label: "Estimated Total Loan Payments", value: "₱17,221,680", tinted: true },
];

export default function PaymentReceiptPage() {
  const {
    userName,
    selectedProperty,
    selectedUnit,
    reservationRef,
    paymentRecord,
  } = usePortal();

  const formattedAmount = formatPeso(paymentRecord.amount);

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
              <span className="bg-[#f8efdc] ring-1 ring-[#b5945b]/30 rounded-full px-4 py-1.5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#785921] mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b]" />
                Pending Verification
              </span>
              <p className="text-[12px] text-[#5b6472]">
                Submitted: {paymentRecord.submittedDate}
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
                  { label: "Payment Reference", value: paymentRecord.referenceNo },
                  { label: "Reservation Reference", value: reservationRef },
                  { label: "Customer Name", value: userName },
                  { label: "Payment Date", value: paymentRecord.submittedDate },
                  { label: "Property", value: selectedProperty.name },
                  {
                    label: "Unit",
                    value: `${selectedUnit.id} · ${selectedUnit.type} · ${selectedUnit.areaSqm} sqm`,
                  },
                  { label: "Location", value: selectedProperty.location },
                  { label: "Payment Method", value: paymentRecord.method },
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
                {COST_POSITION_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className={`px-5 py-3.5 flex items-center justify-between text-[14px] ${
                      row.tinted ? "bg-[#f8f4ec]" : "bg-white"
                    }`}
                  >
                    <span className="text-[#5b6472]">{row.label}</span>
                    <span className="font-semibold text-[#151b26]">
                      {row.value}
                    </span>
                  </div>
                ))}
                <div className="bg-[#f8f4ec] px-5 py-5 flex items-center justify-between">
                  <span className="text-[15px] text-[#5b6472]">
                    Estimated Monthly Payment
                  </span>
                  <span className="font-display text-[28px] text-[#151b26]">
                    ₱71,757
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
                {SAMPLE_FINANCE_CARDS.map((card) => (
                  <div
                    key={card.label}
                    className="bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.07] rounded-2xl p-4"
                  >
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-1">
                      {card.label}
                    </p>
                    <p className="text-[18px] font-semibold text-[#151b26]">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 rounded-2xl px-5 py-4 text-[12px] text-[#5b6472] space-y-1">
                <p className="font-semibold text-[#151b26] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                  Sample Bank Financing Calculation — For UI Demonstration Only.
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
                  <p className="font-display text-[40px] leading-tight text-[#151b26]">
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
                      Pending Verification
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
                </div>
              </div>

              <div className="bg-[#f8efdc] rounded-2xl p-4 text-[13px] text-[#785921]">
                Payment is recorded as submitted. Verification, posting, and final clearance remain subject to the applicable Megaworld payment review process.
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
                {AT_A_GLANCE_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className={`px-5 py-3.5 flex items-center justify-between text-[14px] ${
                      row.tinted ? "bg-[#f8f4ec]" : "bg-white"
                    }`}
                  >
                    <span className="text-[#5b6472]">{row.label}</span>
                    <span className="font-semibold text-[#151b26]">
                      {row.value}
                    </span>
                  </div>
                ))}
                <div className="bg-[#f8f4ec] px-5 py-5 flex items-center justify-between gap-4">
                  <span className="text-[15px] text-[#5b6472]">
                    Estimated Total Outlay Including Reservation Fee
                  </span>
                  <span className="font-display text-[28px] text-[#151b26] shrink-0">
                    ₱19,941,680
                  </span>
                </div>
              </div>

              <div className="bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 rounded-2xl px-5 py-4 text-[12px] text-[#5b6472] space-y-1">
                <p className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b5945b] shrink-0" />
                  Estimated total outlay is shown as
                </p>
                <p className="font-semibold text-[#151b26]">
                  ₱2,720,000 reservation fee + ₱17,221,680 estimated financed payments.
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
