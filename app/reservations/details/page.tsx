"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { ReservationProgress } from "@/components/reservation-progress";
import { usePortal } from "@/components/portal-provider";

const PAYMENT_OPTIONS = [
  {
    value: "Cash" as const,
    icon: "₱",
    desc: "Full or structured cash payment.",
  },
  {
    value: "Bank Financing" as const,
    icon: "▣",
    desc: "Subject to bank approval.",
  },
  {
    value: "Installment" as const,
    icon: "◫",
    desc: "Flexible payment terms.",
  },
];

export default function ReservationDetailsPage() {
  const router = useRouter();
  const {
    selectedProperty,
    selectedUnit,
    reservationForm,
    updateReservationForm,
  } = usePortal();

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/reservations/review");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f6f3]">
      <PortalHeader active="reservations" />

      <main className="flex-1 max-w-[1180px] w-full mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#576375] mb-5">
          <Link href="/properties" className="hover:text-[#172033]">
            Properties
          </Link>
          <span className="text-[#785921]">›</span>
          <Link
            href={`/properties/${selectedProperty.slug}`}
            className="hover:text-[#172033]"
          >
            {selectedProperty.name}
          </Link>
          <span className="text-[#785921]">›</span>
          <Link href="/reservations" className="hover:text-[#172033]">
            Unit {selectedUnit.id}
          </Link>
          <span className="text-[#785921]">›</span>
          <span className="text-[#172033] font-medium">Reservation</span>
        </nav>

        {/* Progress */}
        <div className="mb-7">
          <ReservationProgress currentStep={3} />
        </div>

        {/* Heading */}
        <div className="mb-7">
          <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
            Reserve your residence
          </p>
          <h1 className="font-display text-[32px] sm:text-[35px] leading-[1.14] text-[#172033] mb-2">
            Complete your reservation.
          </h1>
          <p className="text-[14px] text-[#576375]">
            Provide your details and preferred reservation information to continue.
          </p>
        </div>

        {/* Form + Sidebar */}
        <form
          onSubmit={handleReview}
          className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-6 items-start"
        >
          <div className="bg-white border border-[#e0e1dd] p-7 sm:p-8 space-y-8">
            {/* 01 Personal Information */}
            <section className="pb-7 border-b border-[#e0e1dd]">
              <div className="flex items-center gap-3 mb-5">
                <span className="bg-[#eee9dc] text-[#785921] text-[12px] font-bold w-[32px] h-[34px] flex items-center justify-center">
                  01
                </span>
                <h2 className="font-display text-[21px] text-[#172033]">
                  Personal information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={reservationForm.firstName}
                    onChange={(e) =>
                      updateReservationForm({ firstName: e.target.value })
                    }
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={reservationForm.lastName}
                    onChange={(e) =>
                      updateReservationForm({ lastName: e.target.value })
                    }
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={reservationForm.email}
                    onChange={(e) =>
                      updateReservationForm({ email: e.target.value })
                    }
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={reservationForm.mobile}
                    onChange={(e) =>
                      updateReservationForm({ mobile: e.target.value })
                    }
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    Current Address
                  </label>
                  <input
                    type="text"
                    value={reservationForm.address}
                    onChange={(e) =>
                      updateReservationForm({ address: e.target.value })
                    }
                    placeholder="House / Unit, Street, City, Province"
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                </div>
              </div>
            </section>

            {/* 02 Reservation Details */}
            <section className="pb-7 border-b border-[#e0e1dd]">
              <div className="flex items-center gap-3 mb-5">
                <span className="bg-[#eee9dc] text-[#785921] text-[12px] font-bold w-[33px] h-[34px] flex items-center justify-center">
                  02
                </span>
                <h2 className="font-display text-[21px] text-[#172033]">
                  Reservation details
                </h2>
              </div>

              <div className="bg-[#efeee9] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={reservationForm.preferredDate}
                    onChange={(e) =>
                      updateReservationForm({ preferredDate: e.target.value })
                    }
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.8px] uppercase text-[#576375] mb-1.5">
                    Preferred Time
                  </label>
                  <select
                    value={reservationForm.preferredTime}
                    onChange={(e) =>
                      updateReservationForm({ preferredTime: e.target.value })
                    }
                    className="w-full h-[48px] px-3 bg-[#fbfbf9] border border-[#e0e1dd] text-[12px] text-[#172033] focus:outline-none focus:border-[#172033]"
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

            {/* 03 Preferred Payment Option */}
            <section className="pb-7 border-b border-[#e0e1dd]">
              <div className="flex items-center gap-3 mb-5">
                <span className="bg-[#eee9dc] text-[#785921] text-[12px] font-bold w-[34px] h-[34px] flex items-center justify-center">
                  03
                </span>
                <h2 className="font-display text-[21px] text-[#172033]">
                  Preferred payment option
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const selected = reservationForm.paymentOption === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateReservationForm({ paymentOption: opt.value })
                      }
                      className={`p-3.5 text-left transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#f6f1e7] border-2 border-[#b89a5a]"
                          : "bg-white border border-[#e0e1dd] hover:border-[#b89a5a]/60"
                      }`}
                    >
                      <p className="text-[15px] text-[#785921] mb-3">
                        {opt.icon}
                      </p>
                      <p className="text-[12px] font-bold text-[#172033] mb-1">
                        {opt.value}
                      </p>
                      <p className="text-[12px] text-[#576375]">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 04 Terms & Confirmation */}
            <section>
              <div className="flex items-center gap-3 mb-5">
                <span className="bg-[#eee9dc] text-[#785921] text-[12px] font-bold w-[34px] h-[34px] flex items-center justify-center">
                  04
                </span>
                <h2 className="font-display text-[21px] text-[#172033]">
                  Terms &amp; confirmation
                </h2>
              </div>

              <label className="bg-[#f8f8f5] border border-[#e0e1dd] p-4 flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reservationForm.agreedToTerms}
                  onChange={(e) =>
                    updateReservationForm({ agreedToTerms: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 accent-[#172033]"
                />
                <span className="text-[12px] leading-[1.45] text-[#747c88]">
                  I confirm that the information provided is accurate and I understand that this reservation request is subject to availability and verification. I agree to the applicable{" "}
                  <strong className="text-[#172033]">
                    reservation terms and conditions.
                  </strong>
                </span>
              </label>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <div className="bg-[#172033] p-7 text-white">
              <p className="text-[12px] font-bold tracking-[2px] uppercase text-[#d7c08c] mb-2">
                Reservation Summary
              </p>
              <h2 className="font-display text-[25px] leading-[1.12] text-white mb-1">
                {selectedProperty.name}
              </h2>
              <p className="text-[12px] text-[#aeb6c1] mb-4">
                {selectedProperty.location}
              </p>

              <div className="h-[130px] w-full overflow-hidden mb-4">
                <img
                  src={selectedProperty.summaryImage}
                  alt={selectedProperty.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="border-y border-[#ffffff21] py-4 space-y-2.5 text-[12px] mb-4">
                <div className="flex justify-between">
                  <span className="text-[#c2ccdb]">Unit</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c2ccdb]">Unit Type</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c2ccdb]">Floor Area</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.areaSqm} sqm
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c2ccdb]">Floor</span>
                  <span className="font-semibold text-white">
                    {selectedUnit.floor}
                  </span>
                </div>
              </div>

              <p className="text-[12px] tracking-[0.8px] uppercase text-[#c2ccdb] mb-1">
                Indicative Price
              </p>
              <p className="font-display text-[26px] text-white mb-4">
                {selectedUnit.priceDisplay}
              </p>

              <div className="bg-[#ffffff0f] p-3 space-y-1.5 text-[12px] mb-5">
                <div className="flex justify-between">
                  <span className="text-[#c2ccdb]">Reservation Fee</span>
                  <span className="font-bold text-[#d7c08c]">₱100,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c2ccdb]">Balance</span>
                  <span className="font-bold text-[#d7c08c]">
                    ₱{((selectedUnit.priceNumeric - 100000) / 1_000_000).toFixed(1)}M
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[47px] bg-[#b89a5a] hover:bg-[#a6894b] transition-colors text-[12px] font-bold tracking-[0.4px] text-white cursor-pointer mb-3"
              >
                REVIEW RESERVATION →
              </button>

              <p className="text-[12px] leading-[1.45] text-[#c2ccdb]">
                This reservation request does not constitute a final sale. Pricing and availability are subject to confirmation.
              </p>
            </div>

            <div className="bg-white border border-[#e0e1dd] p-4 flex items-start gap-3">
              <span className="text-[15px] text-[#785921]">◇</span>
              <div>
                <p className="text-[12px] font-bold text-[#172033] mb-1">
                  Your information is secure
                </p>
                <p className="text-[12px] text-[#576375]">
                  Your information will only be used to process your property inquiry and reservation request.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </main>

      <PortalFooter maxWidthClass="max-w-[1180px]" />
    </div>
  );
}
