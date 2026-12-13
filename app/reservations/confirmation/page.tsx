"use client";

import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import {
  formatDisplayDate,
  formatPeso,
} from "@/lib/portal-data";
import { Check } from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticLink,
  Reveal,
} from "@/components/luxury-primitives";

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
  const {
    selectedProperty,
    selectedUnit,
    reservationForm,
    reservationRef,
    reservationsList,
    portalSettings,
  } = usePortal();

  const matchedReservation =
    reservationsList.find((r) => r.referenceNo === reservationRef) ?? reservationsList[0];
  const liveStatus = matchedReservation?.status ?? "Pending Verification";

  const firstName = reservationForm.firstName.trim() || "Juan";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="reservations" showSupportLinks />

      <main className="flex-1 max-w-[920px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24 space-y-6">
        <Reveal>
          <section className="text-center mb-12">
            <div className="w-16 h-16 rounded-full bg-[#5b6d5b] mx-auto flex items-center justify-center text-white mb-6 shadow-[0_18px_40px_-15px_rgba(91,109,91,0.5)]">
              <Check size={28} weight="bold" />
            </div>
            <EyebrowPill className="mb-4">Reservation Received</EyebrowPill>
            <h1 className="font-display text-[40px] sm:text-[54px] leading-[1.06] text-[#151b26] mb-3">
              Your reservation request is{" "}
              <span className="italic text-[#785921]">submitted.</span>
            </h1>
            <p className="text-[14px] leading-[1.6] text-[#5b6472] max-w-[520px] mx-auto">
              Thank you, {firstName}. Your reservation request has been successfully submitted. Our property specialist will contact you with the next steps.
            </p>
          </section>
        </Reveal>

        <Reveal delay={60}>
          <BezelCard variant="dark" innerClassName="px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-white/60 mb-1">
                Reservation Reference
              </p>
              <p className="font-display text-[28px] tracking-[0.04em] text-[#d4bc8b]">
                {reservationRef || "Pending Reservation"}
              </p>
            </div>
            <span className="rounded-full bg-[#d4bc8b]/15 ring-1 ring-[#d4bc8b]/40 px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#d4bc8b] self-start sm:self-auto">
              Request Received
            </span>
          </BezelCard>
        </Reveal>

        <Reveal delay={100}>
          <BezelCard variant="light" innerClassName="p-7">
            <h2 className="font-display text-[24px] text-[#151b26] mb-4">
              Reserved property
            </h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-[170px] h-[115px] rounded-2xl overflow-hidden shrink-0">
                <img
                  src={selectedProperty.catalogImage}
                  alt={selectedProperty.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1">
                  {selectedProperty.location}
                </p>
                <p className="font-display text-[28px] leading-[1.1] text-[#151b26] mb-1.5">
                  {selectedProperty.name}
                </p>
                <p className="text-[13px] text-[#5b6472]">
                  Unit {selectedUnit.id} · {selectedUnit.type} ·{" "}
                  {selectedUnit.areaSqm} sqm
                </p>
              </div>
            </div>
          </BezelCard>
        </Reveal>

        <Reveal delay={140}>
          <BezelCard variant="light" innerClassName="p-7">
            <h2 className="font-display text-[24px] text-[#151b26] mb-5">
              Reservation details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-[13px]">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Reservation Date
                </p>
                <p className="font-medium text-[#151b26]">
                  {formatDisplayDate(reservationForm.preferredDate)}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Preferred Time
                </p>
                <p className="font-medium text-[#151b26]">
                  {reservationForm.preferredTime}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Payment Preference
                </p>
                <p className="font-medium text-[#151b26]">
                  {reservationForm.paymentOption}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Reservation Fee
                </p>
                <p className="font-price text-[#151b26]">
                  {formatPeso(portalSettings.reservationFee)}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Indicative Property Price
                </p>
                <p className="font-price text-[#151b26]">
                  {selectedUnit.priceDisplay}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                  Status
                </p>
                <p className="font-medium text-[#151b26]">{liveStatus}</p>
              </div>
            </div>
          </BezelCard>
        </Reveal>

        <Reveal delay={180}>
          <BezelCard variant="light" innerClassName="p-7">
            <h2 className="font-display text-[24px] text-[#151b26] mb-5">
              What happens next?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {NEXT_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl bg-[#f8f4ec] p-5"
                >
                  <p className="text-[11px] font-semibold text-[#785921] mb-3">
                    {step.num}
                  </p>
                  <h3 className="font-display text-[20px] text-[#151b26] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-[12px] leading-[1.5] text-[#5b6472]">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </BezelCard>
        </Reveal>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <MagneticLink href="/support" variant="primary">
            Consult Property Specialist
          </MagneticLink>
          <MagneticLink href="/payment" variant="gold">
            Proceed to Payments
          </MagneticLink>
          <MagneticLink href="/account?tab=reservations" variant="outline">
            Manage in Account
          </MagneticLink>
          <MagneticLink href="/properties" variant="outline">
            Back to Properties
          </MagneticLink>
        </div>
      </main>

      <PortalFooter maxWidthClass="max-w-[920px]" />
    </div>
  );
}
