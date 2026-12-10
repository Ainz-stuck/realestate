"use client";

import Link from "next/link";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";

function formatDisplayDate(iso: string): string {
  if (!iso) return "September 12, 2026";
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const NEXT_STEPS = [
  {
    num: "01",
    title: "Verification",
    desc: "Our property team will review your reservation information and unit availability.",
  },
  {
    num: "02",
    title: "Property Specialist",
    desc: "A specialist will contact you through your registered mobile number or email.",
  },
  {
    num: "03",
    title: "Next Steps",
    desc: "You will receive instructions regarding documents, payment and the reservation process.",
  },
];

export default function ReservationConfirmationPage() {
  const { selectedProperty, selectedUnit, reservationForm, reservationRef } =
    usePortal();

  const firstName = reservationForm.firstName.trim() || "Juan";

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f1]">
      <PortalHeader active="reservations" showSupportLinks />

      <main className="flex-1 max-w-[900px] w-full mx-auto px-6 py-14">
        {/* Success Hero */}
        <section className="text-center mb-10">
          <div className="w-[78px] h-[72px] rounded-[50px] bg-[#637d6a] mx-auto flex items-center justify-center text-[30px] text-white mb-5">
            ✓
          </div>
          <p className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#785921] mb-3">
            RESERVATION RECEIVED
          </p>
          <h1 className="font-display text-[34px] sm:text-[42px] leading-[1.14] text-[#172033] mb-3">
            Your reservation request is submitted.
          </h1>
          <p className="text-[12px] leading-[1.45] text-[#576375] max-w-[528px] mx-auto">
            Thank you, {firstName}. Your reservation request has been successfully submitted. Our property specialist will contact you with the next steps.
          </p>
        </section>

        {/* Reference Banner */}
        <section className="bg-[#172033] px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-[12px] tracking-[1.5px] uppercase text-[#c2ccdb] mb-1">
              Reservation Reference
            </p>
            <p className="font-display text-[21px] tracking-[1px] text-[#d8c28f]">
              {reservationRef}
            </p>
          </div>
          <span className="bg-[#d8c28f1f] border border-[#d8c28f59] px-3 py-2 text-[12px] font-bold tracking-[1px] text-[#d8c28f] self-start sm:self-auto">
            REQUEST RECEIVED
          </span>
        </section>

        {/* Reserved Property */}
        <section className="bg-white border border-[#dedfdc] p-7 mb-5">
          <h2 className="font-display text-[21px] text-[#172033] mb-4">
            Reserved property
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-[170px] h-[115px] overflow-hidden shrink-0">
              <img
                src={selectedProperty.confirmImage}
                alt={selectedProperty.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-[12px] font-bold tracking-[1px] uppercase text-[#785921] mb-1">
                MCKINLEY WEST · TAGUIG
              </p>
              <p className="font-display text-[24px] leading-[1.13] text-[#172033] mb-1.5">
                {selectedProperty.name}
              </p>
              <p className="text-[12px] text-[#576375]">
                Unit {selectedUnit.id} · {selectedUnit.type} ·{" "}
                {selectedUnit.areaSqm} sqm
              </p>
            </div>
          </div>
        </section>

        {/* Reservation Details */}
        <section className="bg-white border border-[#dedfdc] p-7 mb-5">
          <h2 className="font-display text-[21px] text-[#172033] mb-5">
            Reservation details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-[12px]">
            <div>
              <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                Reservation Date
              </p>
              <p className="text-[#172033]">
                {formatDisplayDate(reservationForm.preferredDate)}
              </p>
            </div>
            <div>
              <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                Preferred Time
              </p>
              <p className="text-[#172033]">{reservationForm.preferredTime}</p>
            </div>
            <div>
              <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                Payment Preference
              </p>
              <p className="text-[#172033]">{reservationForm.paymentOption}</p>
            </div>
            <div>
              <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                Reservation Fee
              </p>
              <p className="text-[#172033]">₱100,000</p>
            </div>
            <div>
              <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                Indicative Property Price
              </p>
              <p className="text-[#172033]">{selectedUnit.priceDisplay}</p>
            </div>
            <div>
              <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                Status
              </p>
              <p className="text-[#172033]">Pending Verification</p>
            </div>
          </div>
        </section>

        {/* What happens next */}
        <section className="bg-white border border-[#dedfdc] p-7 mb-8">
          <h2 className="font-display text-[21px] text-[#172033] mb-5">
            What happens next?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {NEXT_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-white border border-[#dedfdc] p-5"
              >
                <p className="text-[12px] font-bold text-[#785921] mb-4">
                  {step.num}
                </p>
                <h3 className="font-display text-[16px] text-[#172033] mb-2">
                  {step.title}
                </h3>
                <p className="text-[12px] leading-[1.45] text-[#576375]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/support"
            className="bg-[#172033] hover:bg-[#24314c] transition-colors h-[52px] px-6 flex items-center justify-center text-[12px] font-bold tracking-[0.5px] text-white"
          >
            CONSULT PROPERTY SPECIALIST →
          </Link>
          <Link
            href="/payment"
            className="bg-[#b89a5a] hover:bg-[#a6894b] transition-colors h-[52px] px-6 flex items-center justify-center text-[12px] font-bold tracking-[0.5px] text-white"
          >
            PROCEED TO PAYMENTS →
          </Link>
          <Link
            href="/properties"
            className="border border-[#172033] hover:bg-white transition-colors h-[52px] px-6 flex items-center justify-center text-[12px] font-bold text-[#172033]"
          >
            BACK TO PROPERTIES
          </Link>
        </div>
      </main>

      <PortalFooter maxWidthClass="max-w-[900px]" />
    </div>
  );
}
