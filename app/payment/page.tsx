"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";

const PAYMENT_METHODS = [
  {
    name: "Bank Transfer" as const,
    icon: "↗",
    desc: "Submit transfer details for verification.",
  },
  {
    name: "Cheque" as const,
    icon: "▭",
    desc: "Submit cheque information for review.",
  },
  {
    name: "Cash" as const,
    icon: "₱",
    desc: "Record an over-the-counter cash payment.",
  },
];

const FINANCING_ROWS = [
  { label: "Principal", value: "₱10,880,000" },
  { label: "Annual Interest", value: "5%" },
  { label: "Monthly Interest", value: "0.4167%" },
  { label: "Term", value: "240 months" },
  { label: "Estimated Monthly Payment", value: "₱71,757", highlight: true },
  { label: "Estimated Total Payments", value: "₱17,221,680" },
  { label: "Estimated Total Interest", value: "₱6,341,680" },
];

export default function PaymentPage() {
  const router = useRouter();
  const {
    userName,
    selectedProperty,
    selectedUnit,
    reservationRef,
    setPaymentRecord,
  } = usePortal();

  const [selectedMethod, setSelectedMethod] = useState<
    "Bank Transfer" | "Cheque" | "Cash" | null
  >(null);
  const [amountInput, setAmountInput] = useState("71757");

  const handleMakePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amountInput.replace(/,/g, "")) || 71757;
    setPaymentRecord({
      method: selectedMethod ?? "Bank Transfer",
      amount: numericAmount,
      referenceNo: "MW-PAY-20260904-0803",
      submittedDate: "September 4, 2026",
    });
    router.push("/payment/receipt");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f5]">
      <PortalHeader active="payments" showSupportLinks />

      <main className="flex-1 max-w-[1220px] w-full mx-auto px-6 py-12">
        {/* Hero */}
        <section className="mb-10">
          <p className="text-[14px] font-bold tracking-[1.98px] uppercase text-[#8b642f] mb-3">
            Customer Portal · Property Finance
          </p>
          <h1 className="font-display font-medium text-[42px] sm:text-[62px] leading-[1.02] tracking-[-1.55px] text-[#172033] mb-7">
            Property Payments
            <br />
            &amp; Financing
          </h1>

          <div className="flex flex-wrap gap-2.5 text-[14px] text-[#172033]">
            <span className="bg-white border border-[#e8e5df] rounded-full px-3.5 py-2.5">
              <strong>Property:</strong> {selectedProperty.name}
            </span>
            <span className="bg-white border border-[#e8e5df] rounded-full px-3.5 py-2.5">
              <strong>Unit:</strong> {selectedUnit.id}
            </span>
            <span className="bg-white border border-[#e8e5df] rounded-full px-3.5 py-2.5">
              <strong>Customer:</strong> {userName}
            </span>
            <span className="bg-white border border-[#e8e5df] rounded-full px-3.5 py-2.5">
              <strong>Reservation Ref:</strong> {reservationRef}
            </span>
          </div>
        </section>

        {/* Main 2-column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_436px] gap-6 items-start">
          {/* Left Stack */}
          <div className="space-y-6">
            {/* Payment Summary */}
            <section className="bg-white border border-[#e8e5df] rounded-[8px] shadow-[0px_3px_6px_rgba(0,0,0,0.04)] p-7">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
                <div>
                  <h2 className="font-display font-medium text-[28px] leading-[1.3] text-[#172033] mb-1">
                    Payment Summary
                  </h2>
                  <p className="text-[14px] text-[#576375]">
                    Current property and financing assumptions.
                  </p>
                </div>
                <span className="bg-[#faf6ee] border border-[#e2d5bf] rounded-full px-3 py-1.5 text-[12px] font-bold tracking-[0.8px] uppercase text-[#8b642f] self-start">
                  {selectedProperty.name.toUpperCase()} · {selectedUnit.id}
                </span>
              </div>

              <div className="border border-[#e8e5df] rounded-[14px] overflow-hidden grid grid-cols-1 sm:grid-cols-2 bg-[#e8e5df] gap-px">
                <div className="bg-white p-5">
                  <p className="text-[14px] tracking-[0.88px] uppercase text-[#576375] mb-1.5">
                    Property Price
                  </p>
                  <p className="text-[25px] font-semibold text-[#172033]">
                    ₱13,600,000
                  </p>
                </div>
                <div className="bg-[#fcf8f1] p-5">
                  <p className="text-[14px] tracking-[0.88px] uppercase text-[#576375] mb-1.5">
                    Reservation Fee (20%)
                  </p>
                  <p className="text-[25px] font-semibold text-[#172033]">
                    ₱2,720,000
                  </p>
                </div>
                <div className="bg-white p-5">
                  <p className="text-[14px] tracking-[0.88px] uppercase text-[#576375] mb-1.5">
                    Financed Balance
                  </p>
                  <p className="text-[18px] font-semibold text-[#172033]">
                    ₱10,880,000
                  </p>
                </div>
                <div className="bg-white p-5">
                  <p className="text-[14px] tracking-[0.88px] uppercase text-[#576375] mb-1.5">
                    Loan Term
                  </p>
                  <p className="text-[18px] font-semibold text-[#20201f]">
                    20 years{" "}
                    <span className="text-[12px] text-[#73736f]">
                      (240 months)
                    </span>
                  </p>
                </div>
                <div className="bg-white p-5">
                  <p className="text-[14px] tracking-[0.88px] uppercase text-[#576375] mb-1.5">
                    Annual Interest Rate
                  </p>
                  <p className="text-[18px] font-semibold text-[#172033]">5%</p>
                </div>
                <div className="bg-[#fcf8f1] p-5">
                  <p className="text-[14px] tracking-[0.88px] uppercase text-[#576375] mb-1.5">
                    Estimated Monthly Payment
                  </p>
                  <p className="text-[18px] font-semibold text-[#172033]">
                    ₱71,757
                  </p>
                </div>
              </div>
            </section>

            {/* Bank Financing Breakdown */}
            <section className="bg-white border border-[#e8e5df] rounded-[8px] shadow-[0px_3px_6px_rgba(0,0,0,0.04)] p-7">
              <div className="mb-5">
                <h2 className="font-display font-medium text-[28px] leading-[1.3] text-[#172033] mb-1">
                  Bank Financing Breakdown
                </h2>
                <p className="text-[14px] text-[#576375]">
                  Illustrative figures for the selected financing context.
                </p>
              </div>

              <div className="bg-[#f6f4ef] border-l-[2.4px] border-[#b78a4a] rounded-[12px] px-4 py-4 mb-5">
                <p className="text-[14px] font-bold text-[#595752]">
                  Sample Bank Financing Calculation — For UI Demonstration Only
                </p>
              </div>

              <div className="border-t border-[#e8e5df] divide-y divide-[#e8e5df]">
                {FINANCING_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className={`flex items-center justify-between gap-4 ${
                      row.highlight ? "py-4" : "py-3.5"
                    }`}
                  >
                    <span
                      className={`text-[#576375] ${
                        row.highlight ? "text-[15px]" : "text-[14px]"
                      }`}
                    >
                      {row.label}
                    </span>
                    <span
                      className={`font-semibold text-[#172033] ${
                        row.highlight ? "text-[20px]" : "text-[14px]"
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Payment Selection & Submission */}
            <form
              onSubmit={handleMakePayment}
              className="bg-white border border-[#e8e5df] rounded-[18px] shadow-[0px_18px_25px_rgba(31,29,25,0.08)] p-7"
            >
              <div className="mb-6">
                <h2 className="font-display font-medium text-[28px] leading-[1.3] text-[#172033] mb-1">
                  Payment Selection &amp; Submission
                </h2>
                <p className="text-[14px] text-[#576375]">
                  Choose one of the supported payment methods below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedMethod === method.name;
                  return (
                    <button
                      key={method.name}
                      type="button"
                      onClick={() => setSelectedMethod(method.name)}
                      className={`rounded-[14px] p-4 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#faf6ee] border-2 border-[#b89a5a]"
                          : "bg-white border border-[#e8e5df] hover:border-[#b89a5a]"
                      }`}
                    >
                      <div className="bg-[#f7f6f3] rounded-[10px] w-[36px] h-[34px] flex items-center justify-center text-[16px] text-[#172033] mb-3">
                        {method.icon}
                      </div>
                      <p className="text-[14px] font-bold text-[#172033] mb-1">
                        {method.name}
                      </p>
                      <p className="text-[14px] leading-[1.45] text-[#576375]">
                        {method.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <label
                htmlFor="payment-amount"
                className="block text-[14px] font-bold tracking-[0.88px] uppercase text-[#576375] mb-2"
              >
                Payment amount
              </label>
              <div className="flex border border-[#e8e5df] rounded-[12px] overflow-hidden h-[50px] mb-4">
                <span className="bg-[#faf9f6] border-r border-[#e8e5df] w-[38px] flex items-center justify-center text-[16px] text-[#576375] shrink-0">
                  ₱
                </span>
                <input
                  id="payment-amount"
                  type="text"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="flex-1 px-3 bg-white text-[16px] font-bold text-[#172033] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className={`w-full h-[50px] rounded-[12px] bg-[#172033] text-[14px] font-bold tracking-[0.39px] text-white transition-opacity cursor-pointer ${
                  selectedMethod ? "opacity-100 hover:bg-[#24314c]" : "opacity-45 hover:opacity-80"
                }`}
              >
                Make Payment
              </button>
            </form>
          </div>

          {/* Right Stack */}
          <aside className="space-y-6">
            {/* Payment Context */}
            <div className="bg-white border border-[#e8e5df] rounded-[8px] shadow-[0px_3px_6px_rgba(0,0,0,0.04)] p-7">
              <p className="text-[14px] font-bold tracking-[1.98px] uppercase text-[#8b642f] mb-2">
                Payment Context
              </p>
              <h2 className="font-display font-medium text-[26px] text-[#172033] mb-1">
                {selectedProperty.name}
              </h2>
              <p className="text-[14px] text-[#576375] mb-5">
                {selectedProperty.location}
              </p>

              <div className="border-t border-[#e8e5df] pt-4 space-y-3 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[#576375]">Unit</span>
                  <span className="font-semibold text-[#172033]">
                    {selectedUnit.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#576375]">Unit Type</span>
                  <span className="font-semibold text-[#172033]">
                    {selectedUnit.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#576375]">Floor Area</span>
                  <span className="font-semibold text-[#172033]">
                    {selectedUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#576375]">Reservation Ref.</span>
                  <span className="font-semibold text-[#172033]">
                    {reservationRef}
                  </span>
                </div>
              </div>
            </div>

            {/* Property Specialist */}
            <div className="bg-[#172033] rounded-[8px] shadow-[0px_3px_6px_rgba(0,0,0,0.04)] p-7 text-white">
              <p className="text-[14px] font-bold tracking-[1.98px] uppercase text-[#c2ccdb] mb-2">
                Property Specialist
              </p>
              <h2 className="font-display font-medium text-[28px] text-white mb-1">
                Maria Santos
              </h2>
              <p className="text-[14px] text-[#cfcfca] mb-5">
                Senior Property Specialist · Megaworld - McKinley West Division
              </p>

              <div className="border-t border-[#ffffff24] pt-4 space-y-3 text-[14px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#c2ccdb]">Email</span>
                  <span className="font-semibold text-white truncate">
                    maria.santos@megaworld.com.ph
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#c2ccdb]">Hours</span>
                  <span className="font-semibold text-white">
                    9:00 AM – 6:00 PM
                  </span>
                </div>
              </div>
            </div>

            {/* Supported Methods */}
            <div className="bg-white border border-[#e8e5df] rounded-[8px] shadow-[0px_3px_6px_rgba(0,0,0,0.04)] p-7">
              <p className="text-[14px] font-bold tracking-[1.98px] uppercase text-[#8b642f] mb-2">
                Supported Methods
              </p>
              <p className="text-[14px] leading-[1.45] text-[#576375] mb-5">
                This page intentionally supports only Bank Transfer, Cheque, and Cash. Credit/debit cards and e-wallets are not available.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Bank Transfer", "Cheque", "Cash"].map((chip) => (
                  <span
                    key={chip}
                    className="bg-white border border-[#e8e5df] rounded-full px-3.5 py-2 text-[14px] text-[#172033]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <PortalFooter
        maxWidthClass="max-w-[1220px]"
        rightText="MEGAWORLD RESIDENCES · Property Discovery Portal · 2026"
      />
    </div>
  );
}
