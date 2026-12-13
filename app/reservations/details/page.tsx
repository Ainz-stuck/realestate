"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";
import { formatPeso, getUpcomingManilaDateIso } from "@/lib/portal-data";
import { PaymentMethodIcon, ShieldCheck } from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const PAYMENT_OPTIONS = [
  {
    value: "Cash" as const,
    desc: "Full or structured cash payment.",
  },
  {
    value: "Bank Financing" as const,
    desc: "Subject to bank approval.",
  },
  {
    value: "Installment" as const,
    desc: "Flexible payment terms.",
  },
];

const subscribeNoop = () => () => {};

export default function ReservationDetailsPage() {
  const router = useRouter();
  const {
    selectedProperty,
    selectedUnit,
    reservationForm,
    updateReservationForm,
    portalSettings,
  } = usePortal();
  const reservationFee = portalSettings.reservationFee;
  const defaultPreferredDate = useSyncExternalStore(
    subscribeNoop,
    () => getUpcomingManilaDateIso(7),
    () => ""
  );
  const preferredDateValue =
    reservationForm.preferredDate || defaultPreferredDate;

  const [formError, setFormError] = useState("");

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !reservationForm.firstName.trim() ||
      !reservationForm.lastName.trim() ||
      !reservationForm.email.trim() ||
      !reservationForm.mobile.trim()
    ) {
      setFormError("Please complete all required buyer details.");
      return;
    }
    if (!reservationForm.agreedToTerms) {
      setFormError("Please confirm the reservation terms before continuing.");
      return;
    }
    if (!reservationForm.preferredDate && preferredDateValue) {
      updateReservationForm({ preferredDate: preferredDateValue });
    }
    setFormError("");
    router.push("/reservations/review");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="reservations" />

      <main className="flex-1 max-w-[1220px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <nav className="flex flex-wrap items-center gap-2 text-[12px] text-[#5b6472] mb-6">
          <Link href="/properties" className="hover:text-[#151b26]">
            Properties
          </Link>
          <span className="text-[#b5945b]">›</span>
          <Link
            href={`/properties/${selectedProperty.slug}`}
            className="hover:text-[#151b26]"
          >
            {selectedProperty.name}
          </Link>
          <span className="text-[#b5945b]">›</span>
          <Link href="/reservations" className="hover:text-[#151b26]">
            Unit {selectedUnit.id}
          </Link>
          <span className="text-[#b5945b]">›</span>
          <span className="text-[#151b26] font-medium">Reservation</span>
        </nav>

        <div className="mb-10">
          <ReservationProgress currentStep={3} />
        </div>

        <Reveal>
          <div className="mb-10">
            <EyebrowPill className="mb-4">Reserve Your Residence</EyebrowPill>
            <h1 className="font-display text-[40px] sm:text-[50px] leading-[1.06] text-[#151b26] mb-2">
              Complete your{" "}
              <span className="italic text-[#785921]">reservation.</span>
            </h1>
            <p className="text-[14px] text-[#5b6472]">
              Provide your details and preferred reservation information to continue.
            </p>
          </div>
        </Reveal>

        <form
          onSubmit={handleReview}
          className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-7 items-start"
        >
          <Reveal>
            <BezelCard variant="light" innerClassName="p-7 sm:p-10 space-y-9">
              {/* 01 Personal Information */}
              <section className="pb-8 border-b border-[#151b26]/[0.07]">
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-[#f3ece0] text-[#785921] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                    01
                  </span>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Personal information
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-first-name"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      First Name
                    </label>
                    <input
                      id="res-first-name"
                      name="firstName"
                      type="text"
                      required
                      value={reservationForm.firstName}
                      onChange={(e) =>
                        updateReservationForm({ firstName: e.target.value })
                      }
                      className="w-full h-[48px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-last-name"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Last Name
                    </label>
                    <input
                      id="res-last-name"
                      name="lastName"
                      type="text"
                      required
                      value={reservationForm.lastName}
                      onChange={(e) =>
                        updateReservationForm({ lastName: e.target.value })
                      }
                      className="w-full h-[48px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-email"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="res-email"
                      name="email"
                      type="email"
                      required
                      value={reservationForm.email}
                      onChange={(e) =>
                        updateReservationForm({ email: e.target.value })
                      }
                      className="w-full h-[48px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-mobile"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="res-mobile"
                      name="mobile"
                      type="tel"
                      required
                      value={reservationForm.mobile}
                      onChange={(e) =>
                        updateReservationForm({ mobile: e.target.value })
                      }
                      className="w-full h-[48px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="res-address"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Current Address
                    </label>
                    <input
                      id="res-address"
                      name="address"
                      type="text"
                      value={reservationForm.address}
                      onChange={(e) =>
                        updateReservationForm({ address: e.target.value })
                      }
                      placeholder="House / Unit, Street, City, Province"
                      className="w-full h-[48px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                </div>
              </section>

              {/* 02 Reservation Details */}
              <section className="pb-8 border-b border-[#151b26]/[0.07]">
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-[#f3ece0] text-[#785921] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                    02
                  </span>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Reservation details
                  </h2>
                </div>

                <div className="rounded-2xl bg-[#f8f4ec] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-preferred-date"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="res-preferred-date"
                      name="preferredDate"
                      type="date"
                      required
                      value={preferredDateValue}
                      onChange={(e) =>
                        updateReservationForm({ preferredDate: e.target.value })
                      }
                      className="w-full h-[48px] px-4 rounded-xl bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-preferred-time"
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#5b6472] mb-2"
                    >
                      Preferred Time
                    </label>
                    <select
                      id="res-preferred-time"
                      name="preferredTime"
                      value={reservationForm.preferredTime}
                      onChange={(e) =>
                        updateReservationForm({ preferredTime: e.target.value })
                      }
                      className="w-full h-[48px] px-4 rounded-xl bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                    >
                      <option value="9:00 AM">9:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="1:00 PM">1:00 PM</option>
                      <option value="3:00 PM">3:00 PM</option>
                      <option value="5:00 PM">5:00 PM</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* 03 Payment Option */}
              <section className="pb-8 border-b border-[#151b26]/[0.07]">
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-[#f3ece0] text-[#785921] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                    03
                  </span>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Preferred payment option
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const selected = reservationForm.paymentOption === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateReservationForm({ paymentOption: opt.value })
                        }
                        className={`p-4 rounded-2xl text-left cursor-pointer ${SPRING_EASE} ${
                          selected
                            ? "bg-[#f8f4ec] ring-2 ring-[#b5945b]"
                            : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 hover:ring-[#b5945b]"
                        }`}
                      >
                        <div className="text-[#785921] mb-3">
                          <PaymentMethodIcon method={opt.value} size={20} />
                        </div>
                        <p className="text-[13px] font-semibold text-[#151b26] mb-1">
                          {opt.value}
                        </p>
                        <p className="text-[12px] text-[#5b6472]">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 04 Terms */}
              <section>
                <div className="flex items-center gap-3 mb-5">
                  <span className="bg-[#f3ece0] text-[#785921] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                    04
                  </span>
                  <h2 className="font-display text-[24px] text-[#151b26]">
                    Terms &amp; confirmation
                  </h2>
                </div>

                <label className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#151b26]/[0.06] p-4 flex items-start gap-3 cursor-pointer">
                  <input
                    id="res-agreed-terms"
                    name="agreedToTerms"
                    type="checkbox"
                    required
                    checked={reservationForm.agreedToTerms}
                    onChange={(e) => {
                      updateReservationForm({ agreedToTerms: e.target.checked });
                      setFormError("");
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#151b26]"
                  />
                  <span className="text-[12px] leading-[1.55] text-[#5b6472]">
                    I confirm that the information provided is accurate and I understand that this reservation request is subject to availability and verification. I agree to the applicable{" "}
                    <strong className="text-[#151b26]">
                      reservation terms and conditions.
                    </strong>
                  </span>
                </label>
              </section>
            </BezelCard>
          </Reveal>

          {/* Sidebar */}
          <Reveal delay={100} className="space-y-5">
            <BezelCard variant="dark" innerClassName="p-7">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#d4bc8b] mb-3">
                Reservation Summary
              </p>
              <h2 className="font-display text-[28px] leading-[1.1] text-white mb-1">
                {selectedProperty.name}
              </h2>
              <p className="text-[12px] text-white/60 mb-5">
                {selectedProperty.location}
              </p>

              <div className="h-[130px] rounded-2xl w-full overflow-hidden mb-5">
                <img
                  src={selectedProperty.summaryImage}
                  alt={selectedProperty.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="border-y border-white/10 py-4 space-y-2.5 text-[12px] mb-5">
                <div className="flex justify-between">
                  <span className="text-white/60">Unit</span>
                  <span className="font-semibold text-white">{selectedUnit.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Unit Type</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Floor Area</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Floor</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.floor}
                  </span>
                </div>
              </div>

              <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 mb-1">
                Indicative Price
              </p>
              <p className="font-price text-[28px] text-white mb-4">
                {selectedUnit.priceDisplay}
              </p>

              <div className="rounded-2xl bg-white/[0.06] p-3.5 space-y-1.5 text-[12px] mb-6">
                <div className="flex justify-between">
                  <span className="text-white/65">Reservation Fee</span>
                  <span className="font-price text-[#d4bc8b]">
                    {formatPeso(reservationFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/65">Balance</span>
                  <span className="font-price text-[#d4bc8b]">
                    ₱{((selectedUnit.priceNumeric - reservationFee) / 1_000_000).toFixed(1)}M
                  </span>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-[12px] font-medium text-[#f5b7b1] mb-3"
                >
                  {formError}
                </p>
              )}

              <MagneticButton type="submit" variant="gold" className="w-full mb-3.5">
                Review Reservation
              </MagneticButton>

              <p className="text-[12px] leading-[1.45] text-white/60">
                This reservation request does not constitute a final sale. Pricing and availability are subject to confirmation.
              </p>
            </BezelCard>

            <BezelCard variant="light" innerClassName="p-5 flex items-start gap-3">
              <span className="text-[#785921] mt-0.5 shrink-0">
                <ShieldCheck size={18} weight="light" />
              </span>
              <div>
                <p className="text-[12px] font-semibold text-[#151b26] mb-1">
                  Your information is secure
                </p>
                <p className="text-[12px] text-[#5b6472]">
                  Your information will only be used to process your property inquiry and reservation request.
                </p>
              </div>
            </BezelCard>
          </Reveal>
        </form>
      </main>

      <PortalFooter maxWidthClass="max-w-[1220px]" />
    </div>
  );
}
