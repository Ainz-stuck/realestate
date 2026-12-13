"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";
import { createReservationAction } from "@/lib/portal-actions";
import { RESERVATION_FEE, formatPeso } from "@/lib/portal-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
} from "@/components/luxury-primitives";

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
  const {
    selectedProperty,
    selectedUnit,
    reservationForm,
    setReservationRef,
  } = usePortal();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmitReservation = async () => {
    setSubmitError("");
    if (!isSupabaseConfigured()) {
      router.push("/reservations/confirmation");
      return;
    }

    setSubmitting(true);
    const result = await createReservationAction({
      propertySlug: selectedProperty.slug,
      unitDbId: selectedUnit.dbId,
      unitCode: selectedUnit.id,
      firstName: reservationForm.firstName,
      lastName: reservationForm.lastName,
      email: reservationForm.email,
      mobile: reservationForm.mobile,
      address: reservationForm.address,
      preferredDate: reservationForm.preferredDate,
      preferredTime: reservationForm.preferredTime,
      paymentOption: reservationForm.paymentOption,
      agreedToTerms: reservationForm.agreedToTerms,
    });
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setReservationRef(result.data.referenceNo);
    router.push(
      `/reservations/confirmation?ref=${encodeURIComponent(result.data.referenceNo)}`
    );
  };

  const fullName =
    `${reservationForm.firstName} ${reservationForm.lastName}`.trim() ||
    "Juan Dela Cruz";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="reservations" />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <nav className="flex items-center gap-2 text-[12px] text-[#5b6472] mb-6">
          <Link href="/reservations" className="hover:text-[#151b26]">
            Reservation
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26]">Review</span>
        </nav>

        <div className="mb-10">
          <ReservationProgress currentStep={4} variant="inline" />
        </div>

        <Reveal>
          <div className="mb-10">
            <EyebrowPill className="mb-4">Final Review</EyebrowPill>
            <h1 className="font-display text-[40px] sm:text-[52px] leading-[1.06] text-[#151b26] mb-2">
              Review your{" "}
              <span className="italic text-[#785921]">reservation.</span>
            </h1>
            <p className="text-[14px] text-[#5b6472]">
              Please check your information before submitting your reservation request.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-7 items-start">
          <div className="space-y-5">
            <Reveal>
              <BezelCard variant="light" innerClassName="p-7">
                <h2 className="font-display text-[24px] text-[#151b26] mb-4">
                  Selected property
                </h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <div className="w-[150px] h-[108px] rounded-2xl overflow-hidden shrink-0">
                    <img
                      src={selectedProperty.reviewImage}
                      alt={selectedProperty.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1">
                      {selectedProperty.location}
                    </p>
                    <p className="font-display text-[26px] text-[#151b26] mb-1">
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

            <Reveal delay={60}>
              <BezelCard variant="light" innerClassName="p-7">
                <h2 className="font-display text-[24px] text-[#151b26] mb-5">
                  Personal information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-[13px]">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                      Full Name
                    </p>
                    <p className="font-medium text-[#151b26]">{fullName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                      Mobile Number
                    </p>
                    <p className="font-medium text-[#151b26]">
                      {reservationForm.mobile}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                      Email Address
                    </p>
                    <p className="font-medium text-[#151b26]">
                      {reservationForm.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#5b6472] mb-1">
                      Reservation Date
                    </p>
                    <p className="font-medium text-[#151b26]">
                      {formatDisplayDate(reservationForm.preferredDate)}
                    </p>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={120}>
              <BezelCard variant="light" innerClassName="p-7">
                <h2 className="font-display text-[24px] text-[#151b26] mb-4">
                  Payment preference
                </h2>
                <div className="rounded-2xl bg-[#f8f4ec] p-5 flex items-center justify-between gap-4 text-[13px]">
                  <div>
                    <p className="text-[#5b6472] mb-1">Preferred payment method</p>
                    <p className="font-semibold text-[#151b26]">
                      {reservationForm.paymentOption}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#5b6472] mb-1">Reservation fee</p>
                    <p className="font-price text-[#151b26]">
                      {formatPeso(RESERVATION_FEE)}
                    </p>
                  </div>
                </div>
              </BezelCard>
            </Reveal>

            <Reveal delay={160}>
              <BezelCard variant="light" innerClassName="p-7">
                <h2 className="font-display text-[24px] text-[#151b26] mb-3">
                  Reservation terms
                </h2>
                <p className="text-[12px] leading-[1.6] text-[#5b6472] mb-2">
                  Your reservation request is subject to property availability and verification. The reservation does not constitute a final contract of sale. Pricing, payment terms and availability may change upon confirmation.
                </p>
                <p className="text-[12px] leading-[1.6] text-[#5b6472]">
                  By submitting this reservation, you confirm that the information provided is accurate and agree to the applicable{" "}
                  <strong className="text-[#151b26]">terms and conditions.</strong>
                </p>
              </BezelCard>
            </Reveal>
          </div>

          {/* Sidebar */}
          <Reveal delay={100} className="space-y-5">
            <BezelCard variant="dark" innerClassName="p-7">
              <EyebrowPill tone="dark" className="mb-4">
                Reservation Summary
              </EyebrowPill>
              <h2 className="font-display text-[28px] leading-[1.1] text-white mb-1">
                {selectedProperty.name}
              </h2>
              <p className="text-[12px] text-white/60 mb-5">
                {selectedProperty.location}
              </p>

              <div className="divide-y divide-white/10 text-[13px] mb-5">
                <div className="py-3 flex justify-between">
                  <span className="text-white/60">Unit</span>
                  <span className="font-semibold text-white">{selectedUnit.id}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-white/60">Unit Type</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.type}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-white/60">Floor Area</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-white/60">Payment</span>
                  <span className="font-semibold text-white">
                    {reservationForm.paymentOption}
                  </span>
                </div>
              </div>

              <p className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1">
                Indicative Price
              </p>
              <p className="font-price text-[28px] leading-none text-white mb-6">
                {selectedUnit.priceDisplay}
              </p>

              {submitError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-[12px] text-red-200"
                >
                  {submitError}
                </div>
              )}

              <MagneticButton
                type="button"
                disabled={submitting}
                onClick={handleSubmitReservation}
                variant="gold"
                className="w-full mb-4"
              >
                {submitting ? "Submitting Reservation..." : "Submit Reservation"}
              </MagneticButton>

              <div className="text-center">
                <Link
                  href="/reservations/details"
                  className="text-[12px] text-white/65 underline hover:text-white"
                >
                  ← Edit reservation
                </Link>
              </div>
            </BezelCard>

            <BezelCard variant="light" innerClassName="p-5 text-[12px] text-[#5b6472]">
              <p className="font-semibold text-[#151b26] mb-1.5">Important:</p>
              <p className="leading-[1.5]">
                This page is a reservation request interface. Final pricing, availability and approval are subject to confirmation by the property team.
              </p>
            </BezelCard>
          </Reveal>
        </div>
      </main>

      <PortalFooter maxWidthClass="max-w-[1160px]" />
    </div>
  );
}
