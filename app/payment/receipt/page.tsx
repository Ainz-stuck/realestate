"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { formatPeso } from "@/lib/portal-data";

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
    <div className="min-h-screen bg-[#f7f7f5] py-8 px-6">
      <div className="max-w-[900px] mx-auto">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 no-print">
          <p className="text-[14px] font-bold tracking-[1.92px] text-[#172033]">
            MEGAWORLD · CUSTOMER PORTAL
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/payment"
              className="border border-[#e7e3db] bg-white px-4 py-2 rounded-[8px] text-[12px] font-semibold text-[#172033] hover:border-[#172033]"
            >
              ← Back to Payments
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#172033] text-white px-4 py-2 rounded-[8px] text-[12px] font-bold hover:bg-[#24314c] cursor-pointer"
            >
              Print Receipt
            </button>
          </div>
        </div>

        {/* Receipt Card */}
        <article className="bg-white border border-[#e7e3db] rounded-[20px] shadow-[0px_24px_70px_rgba(32,30,26,0.1)] overflow-hidden">
          {/* Header */}
          <header className="border-b border-[#e7e3db] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div>
              <div className="mb-5">
                <BrandLogo compact />
              </div>
              <h1 className="font-display font-medium text-[30px] sm:text-[33px] leading-[1.05] text-[#172033] mb-2">
                Payment Confirmation Receipt
              </h1>
              <p className="text-[14px] text-[#576375]">
                Property Payments &amp; Financing · Customer Portal
              </p>
            </div>

            <div className="sm:text-right">
              <span className="bg-[#f8efdc] rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 text-[14px] font-bold tracking-[0.6px] uppercase text-[#8a652b] mb-2">
                <span className="w-[6px] h-[6px] rounded-full bg-[#b98b3f]" />
                Pending Verification
              </span>
              <p className="text-[12px] text-[#576375]">
                Submitted: {paymentRecord.submittedDate}
              </p>
            </div>
          </header>

          {/* Content */}
          <div className="p-7 sm:p-9 space-y-10">
            {/* Payment & Customer Details */}
            <section>
              <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#8b642f] mb-3">
                Payment &amp; Customer Details
              </p>
              <div className="border border-[#e7e3db] rounded-[14px] overflow-hidden grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0">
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
                    className={`p-4 border-[#e7e3db] ${
                      idx < 6 ? "sm:border-b" : ""
                    } ${idx % 2 === 0 ? "sm:border-r" : ""}`}
                  >
                    <p className="text-[12px] tracking-[0.72px] uppercase text-[#576375] mb-1">
                      {cell.label}
                    </p>
                    <p className="text-[14px] font-semibold text-[#172033]">
                      {cell.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Property Cost Breakdown */}
            <section>
              <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#8b642f] mb-1.5">
                Property Cost Breakdown
              </p>
              <h2 className="font-display font-medium text-[25px] leading-[1.45] text-[#172033] mb-4">
                Reservation &amp; Financing Position
              </h2>

              <div className="border border-[#e7e3db] rounded-[15px] overflow-hidden divide-y divide-[#e7e3db]">
                {COST_POSITION_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className={`px-4 py-3.5 flex items-center justify-between text-[14px] ${
                      row.tinted ? "bg-[#fcf8f1]" : "bg-white"
                    }`}
                  >
                    <span className="text-[#576375]">{row.label}</span>
                    <span className="font-bold text-[#172033]">{row.value}</span>
                  </div>
                ))}
                <div className="bg-[#f8f6f1] px-4 py-5 flex items-center justify-between">
                  <span className="text-[15px] text-[#576375]">
                    Estimated Monthly Payment
                  </span>
                  <span className="text-[23px] font-bold text-[#172033]">
                    ₱71,757
                  </span>
                </div>
              </div>
            </section>

            {/* Bank Financing Breakdown */}
            <section>
              <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#8b642f] mb-1.5">
                Bank Financing Breakdown
              </p>
              <h2 className="font-display font-medium text-[25px] leading-[1.45] text-[#172033] mb-4">
                Sample Financing Calculation
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {SAMPLE_FINANCE_CARDS.map((card) => (
                  <div
                    key={card.label}
                    className="bg-white border border-[#e7e3db] rounded-[13px] p-4"
                  >
                    <p className="text-[12px] tracking-[0.72px] uppercase text-[#576375] mb-1">
                      {card.label}
                    </p>
                    <p className="text-[18px] font-semibold text-[#172033]">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-[#faf8f4] border-l-[2.4px] border-[#b78a4a] rounded-[10px] px-4 py-3 text-[12px] text-[#576375] space-y-1">
                <p className="font-bold">
                  Sample Bank Financing Calculation — For UI Demonstration Only.
                </p>
                <p>
                  Figures shown are static UI values supplied for this portal concept. They are not a bank quotation, loan approval, or final settlement statement.
                </p>
              </div>
            </section>

            {/* Payment Confirmation */}
            <section>
              <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#8b642f] mb-1.5">
                Payment Confirmation
              </p>
              <h2 className="font-display font-medium text-[25px] leading-[1.45] text-[#172033] mb-4">
                Payment Recorded
              </h2>

              <div className="border border-[#e7e3db] rounded-[15px] overflow-hidden grid grid-cols-1 md:grid-cols-[1.35fr_1fr] mb-4">
                <div className="bg-[#f8f6f1] border-b md:border-b-0 md:border-r border-[#e7e3db] p-5">
                  <p className="text-[12px] tracking-[1px] uppercase text-[#576375] mb-1">
                    Payment Amount Paid
                  </p>
                  <p className="text-[34px] font-bold leading-[1.4] text-[#172033]">
                    {formattedAmount}
                  </p>
                  <p className="text-[14px] text-[#576375]">
                    {paymentRecord.method}
                  </p>
                </div>

                <div className="p-5 flex flex-col justify-center space-y-3 text-[14px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#576375]">Payment Status</span>
                    <span className="font-bold text-[#172033]">
                      Pending Verification
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#576375]">Submission Date</span>
                    <span className="font-bold text-[#172033]">
                      {paymentRecord.submittedDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#576375]">Reference No.</span>
                    <span className="font-bold text-[#172033]">
                      {paymentRecord.referenceNo}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#f8efdc] rounded-[12px] p-4 text-[14px] text-[#6f5321]">
                Payment is recorded as submitted. Verification, posting, and final clearance remain subject to the applicable Megaworld payment review process.
              </div>
            </section>

            {/* Complete Cost Summary */}
            <section>
              <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#8b642f] mb-1.5">
                Complete Cost Summary
              </p>
              <h2 className="font-display font-medium text-[25px] leading-[1.45] text-[#172033] mb-4">
                At-a-Glance Totals
              </h2>

              <div className="border border-[#e7e3db] rounded-[15px] overflow-hidden divide-y divide-[#e7e3db] mb-4">
                {AT_A_GLANCE_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className={`px-4 py-3.5 flex items-center justify-between text-[14px] ${
                      row.tinted ? "bg-[#fcf8f1]" : "bg-white"
                    }`}
                  >
                    <span className="text-[#576375]">{row.label}</span>
                    <span className="font-bold text-[#172033]">{row.value}</span>
                  </div>
                ))}
                <div className="bg-[#f8f6f1] px-4 py-5 flex items-center justify-between gap-4">
                  <span className="text-[15px] text-[#576375]">
                    Estimated Total Outlay Including Reservation Fee
                  </span>
                  <span className="text-[23px] font-bold text-[#172033] shrink-0">
                    ₱19,941,680
                  </span>
                </div>
              </div>

              <div className="bg-[#faf8f4] border-l-[2.4px] border-[#b78a4a] rounded-[10px] px-4 py-3 text-[12px] text-[#576375] space-y-1">
                <p>Estimated total outlay is shown as</p>
                <p className="font-bold">
                  ₱2,720,000 reservation fee + ₱17,221,680 estimated financed payments.
                </p>
              </div>
            </section>

            {/* Acknowledgment */}
            <section>
              <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#8b642f] mb-2">
                Acknowledgment
              </p>
              <p className="text-[12px] leading-[1.5] text-[#576375] mb-6">
                This receipt confirms submission of the payment information displayed above. It is not proof of cleared funds and does not constitute a final contract of sale, loan approval, or official bank statement. Final pricing, payment terms, availability, verification, and posting are subject to confirmation by the appropriate property and financial teams.
              </p>

              <div className="border-t border-[#e7e3db] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <div className="border-b border-[#cbc7bf] pb-1.5 mb-1.5 text-[16px] text-[#172033]">
                    {userName}
                  </div>
                  <p className="text-[12px] text-[#576375]">Customer / Buyer</p>
                </div>
                <div>
                  <div className="border-b border-[#cbc7bf] pb-1.5 mb-1.5 text-[16px] text-[#172033]">
                    Megaworld Customer Portal
                  </div>
                  <p className="text-[12px] text-[#576375]">System Record</p>
                </div>
              </div>
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}
