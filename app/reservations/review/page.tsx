"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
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

export default function ReviewReservationPage() {
  const router = useRouter();
  const { selectedProperty, selectedUnit, reservationForm } = usePortal();

  const fullName = `${reservationForm.firstName} ${reservationForm.lastName}`.trim() || "Juan Dela Cruz";

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f1]">
      <PortalHeader active="reservations" />

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[12px] text-[#979da5] mb-5">
          <Link href="/reservations" className="hover:text-[#172033]">
            Reservation
          </Link>
          <span className="text-[#b89a5a]">›</span>
          <span className="text-[#172033]">Review</span>
        </nav>

        {/* Progress */}
        <div className="mb-8">
          <ReservationProgress currentStep={4} variant="inline" />
        </div>

        {/* Heading */}
        <div className="mb-7">
          <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
            FINAL REVIEW
          </p>
          <h1 className="font-display text-[34px] sm:text-[38px] leading-[1.13] text-[#172033] mb-2">
            Review your reservation.
          </h1>
          <p className="text-[12px] text-[#576375]">
            Please check your information before submitting your reservation request.
          </p>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
          <div className="space-y-4">
            {/* Selected Property */}
            <section className="bg-white border border-[#dedfdc] p-7">
              <h2 className="font-display text-[21px] text-[#172033] mb-4">
                Selected property
              </h2>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-[145px] h-[105px] overflow-hidden shrink-0">
                  <img
                    src={selectedProperty.reviewImage}
                    alt={selectedProperty.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[12px] font-bold tracking-[1px] uppercase text-[#785921] mb-1">
                    MCKINLEY WEST · TAGUIG
                  </p>
                  <p className="font-display text-[20px] text-[#172033] mb-1">
                    {selectedProperty.name}
                  </p>
                  <p className="text-[12px] text-[#576375]">
                    Unit {selectedUnit.id} · {selectedUnit.type} ·{" "}
                    {selectedUnit.areaSqm} sqm
                  </p>
                </div>
              </div>
            </section>

            {/* Personal Information */}
            <section className="bg-white border border-[#dedfdc] p-7">
              <h2 className="font-display text-[21px] text-[#172033] mb-4">
                Personal information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-[12px]">
                <div>
                  <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                    Full Name
                  </p>
                  <p className="text-[#172033]">{fullName}</p>
                </div>
                <div>
                  <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                    Mobile Number
                  </p>
                  <p className="text-[#172033]">{reservationForm.mobile}</p>
                </div>
                <div>
                  <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                    Email Address
                  </p>
                  <p className="text-[#172033]">{reservationForm.email}</p>
                </div>
                <div>
                  <p className="tracking-[1px] uppercase text-[#576375] mb-1">
                    Reservation Date
                  </p>
                  <p className="text-[#172033]">
                    {formatDisplayDate(reservationForm.preferredDate)}
                  </p>
                </div>
              </div>
            </section>

            {/* Payment Preference */}
            <section className="bg-white border border-[#dedfdc] p-7">
              <h2 className="font-display text-[21px] text-[#172033] mb-4">
                Payment preference
              </h2>
              <div className="bg-[#f8f7f2] border border-[#dedfdc] p-4 flex items-center justify-between gap-4 text-[12px]">
                <div>
                  <p className="text-[#576375] mb-1">Preferred payment method</p>
                  <p className="font-bold text-[#172033]">
                    {reservationForm.paymentOption}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[#576375] mb-1">Reservation fee</p>
                  <p className="font-bold text-[#172033]">₱100,000</p>
                </div>
              </div>
            </section>

            {/* Reservation Terms */}
            <section className="bg-white border border-[#dedfdc] p-7">
              <h2 className="font-display text-[21px] text-[#172033] mb-3">
                Reservation terms
              </h2>
              <p className="text-[11px] leading-[1.6] text-[#737b87] mb-2">
                Your reservation request is subject to property availability and verification. The reservation does not constitute a final contract of sale. Pricing, payment terms and availability may change upon confirmation.
              </p>
              <p className="text-[11px] leading-[1.6] text-[#737b87]">
                By submitting this reservation, you confirm that the information provided is accurate and agree to the applicable{" "}
                <strong className="text-[#172033]">terms and conditions.</strong>
              </p>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="bg-[#172033] p-7 text-white">
              <p className="text-[12px] font-bold tracking-[2px] uppercase text-[#d8c28f] mb-2">
                RESERVATION SUMMARY
              </p>
              <h2 className="font-display text-[25px] leading-[1.12] text-white mb-1">
                {selectedProperty.name}
              </h2>
              <p className="text-[12px] text-[#aeb6c1] mb-5">
                {selectedProperty.location}
              </p>

              <div className="divide-y divide-[#ffffff1f] text-[12px] mb-5">
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#c2ccdb]">Unit</span>
                  <span className="font-bold text-white">{selectedUnit.id}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#c2ccdb]">Unit Type</span>
                  <span className="font-bold text-white">
                    {selectedUnit.type}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#c2ccdb]">Floor Area</span>
                  <span className="font-bold text-white">
                    {selectedUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#c2ccdb]">Payment</span>
                  <span className="font-bold text-white">
                    {reservationForm.paymentOption}
                  </span>
                </div>
              </div>

              <p className="text-[12px] uppercase text-[#c2ccdb] mb-1">
                Indicative Price
              </p>
              <p className="font-display text-[27px] leading-[1.15] text-white mb-5">
                {selectedUnit.priceDisplay}
              </p>

              <button
                type="button"
                onClick={() => router.push("/reservations/confirmation")}
                className="w-full h-[47px] bg-[#b89a5a] hover:bg-[#a6894b] transition-colors text-[12px] font-bold tracking-[0.7px] text-white cursor-pointer mb-3.5"
              >
                SUBMIT RESERVATION →
              </button>

              <div className="text-center">
                <Link
                  href="/reservations/details"
                  className="text-[12px] text-[#aeb6c1] underline hover:text-white"
                >
                  ← Edit reservation
                </Link>
              </div>
            </div>

            <div className="bg-white border border-[#dedfdc] p-4 text-[12px] text-[#576375]">
              <p className="font-bold text-[#172033] mb-1.5">Important:</p>
              <p className="leading-[1.45]">
                This page is a reservation request interface. Final pricing, availability and approval are subject to confirmation by the property team.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <PortalFooter maxWidthClass="max-w-[1120px]" />
    </div>
  );
}
