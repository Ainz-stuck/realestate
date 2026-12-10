"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";

const INTEREST_OPTIONS = ["Condominium", "House & Lot", "Commercial"] as const;

export default function RegisterPage() {
  const router = useRouter();
  const { setUserProfile, updateReservationForm } = usePortal();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [propertyPurpose, setPropertyPurpose] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [wantsUpdates, setWantsUpdates] = useState(false);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (firstName.trim() || lastName.trim()) {
      setUserProfile(firstName || "Juan", lastName || "Dela Cruz");
    }
    if (email.trim() || mobile.trim()) {
      updateReservationForm({
        email: email.trim() || "juan.delacruz@email.com",
        mobile: mobile.trim() ? `+63 ${mobile.trim()}` : "+63 917 123 4567",
      });
    }
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f5]">
      <AuthHeader mode="register" />

      <main className="flex-1 py-12 px-6">
        <div className="max-w-[940px] mx-auto">
          <div className="text-center mb-9">
            <p className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#785921] mb-3">
              Customer Portal
            </p>
            <h1 className="font-display text-[34px] sm:text-[38px] leading-[1.13] text-[#172033] mb-3">
              Create your account.
            </h1>
            <p className="text-[14px] text-[#576375]">
              Save properties, receive personalized updates, and manage your property journey.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#e8e8e4] shadow-[0px_18px_25px_rgba(23,32,51,0.07)] p-7 sm:p-[52px]"
          >
            {/* 01 Personal Information */}
            <section className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-[#172033] text-white text-[14px] font-bold w-[32px] h-[32px] flex items-center justify-center">
                  01
                </span>
                <h2 className="text-[14px] font-bold text-[#172033]">
                  Personal Information
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    First name <span className="text-[#b89a5a]">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter first name"
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Last name <span className="text-[#b89a5a]">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter last name"
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Email address <span className="text-[#b89a5a]">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Mobile number <span className="text-[#b89a5a]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <div className="bg-[#fafaf8] border border-[#e2e3df] h-[53px] w-[90px] flex items-center justify-center text-[14px] font-semibold text-[#172033] shrink-0">
                      +63
                    </div>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="9XX XXX XXXX"
                      className="flex-1 min-w-0 h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 02 Account Security */}
            <section className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-[#172033] text-white text-[14px] font-bold w-[33px] h-[32px] flex items-center justify-center">
                  02
                </span>
                <h2 className="text-[14px] font-bold text-[#172033]">
                  Account Security
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Password <span className="text-[#b89a5a]">*</span>
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                  <p className="text-[12px] text-[#576375] mt-2">
                    Use at least 8 characters with a number and special character.
                  </p>
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Confirm password <span className="text-[#b89a5a]">*</span>
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                </div>
              </div>
            </section>

            {/* 03 Property Preferences */}
            <section className="mb-9">
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-[#172033] text-white text-[14px] font-bold w-[33px] h-[32px] flex items-center justify-center">
                  03
                </span>
                <h2 className="text-[14px] font-bold text-[#172033]">
                  Property Preferences
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Preferred location
                  </label>
                  <select
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value)}
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  >
                    <option value="">Select a location</option>
                    <option value="Taguig City">Taguig City (BGC / McKinley)</option>
                    <option value="Pasig City">Pasig City</option>
                    <option value="Quezon City">Quezon City</option>
                    <option value="Cavite">Cavite</option>
                    <option value="Iloilo City">Iloilo City</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-[#394355] mb-2">
                    Property purpose
                  </label>
                  <select
                    value={propertyPurpose}
                    onChange={(e) => setPropertyPurpose(e.target.value)}
                    className="w-full h-[53px] px-3.5 bg-white border border-[#e2e3df] text-[14px] text-[#172033] focus:outline-none focus:border-[#172033]"
                  >
                    <option value="">Select your purpose</option>
                    <option value="Primary Residence">Primary Residence</option>
                    <option value="Investment">Investment</option>
                    <option value="Weekend Home">Weekend / Vacation Home</option>
                    <option value="Business / Commercial">Business / Commercial</option>
                  </select>
                </div>
              </div>

              <div>
                <p className="text-[14px] font-bold text-[#394355] mb-3">
                  What are you interested in?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {INTEREST_OPTIONS.map((option) => {
                    const selected = interests.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => toggleInterest(option)}
                        className={`h-[72px] px-4 border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                          selected
                            ? "border-[#b89a5a] bg-[#f6f1e7]"
                            : "border-[#e2e3df] bg-white hover:border-[#b89a5a]/60"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 border flex items-center justify-center text-[11px] shrink-0 ${
                            selected
                              ? "border-[#172033] bg-[#172033] text-white"
                              : "border-[#c7c9ce] bg-white"
                          }`}
                        >
                          {selected ? "✓" : ""}
                        </span>
                        <span className="text-[14px] font-semibold text-[#4f5867]">
                          {option}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Consent */}
            <div className="border-t border-[#e2e3df] pt-6 space-y-4 mb-8">
              <label className="flex items-start gap-3 text-[14px] text-[#6f7783] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#172033] rounded-[3px]"
                />
                <span>
                  I agree to the{" "}
                  <span className="font-bold text-[#9b7938]">Terms &amp; Conditions</span>{" "}
                  and <span className="font-bold text-[#9b7938]">Privacy Policy</span>.
                </span>
              </label>

              <label className="flex items-start gap-3 text-[14px] text-[#576375] cursor-pointer">
                <input
                  type="checkbox"
                  checked={wantsUpdates}
                  onChange={(e) => setWantsUpdates(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#172033] rounded-[3px]"
                />
                <span>
                  I&apos;d like to receive property updates, new development announcements, and selected offers from Megaworld.
                </span>
              </label>
            </div>

            {/* Actions */}
            <div className="border-t border-[#e2e3df] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                href="/sign-in"
                className="text-[14px] font-semibold text-[#737b89] hover:text-[#172033] transition-colors"
              >
                <span className="text-[#b89a5a]">←</span> Back to Sign In
              </Link>
              <button
                type="submit"
                className="bg-[#172033] hover:bg-[#24314c] transition-colors text-white text-[14px] font-bold tracking-[0.2px] h-[51px] px-8 cursor-pointer"
              >
                Create My Account
              </button>
            </div>
          </form>

          <p className="text-center text-[14px] text-[#737b89] mt-7">
            Already registered?{" "}
            <Link
              href="/sign-in"
              className="font-bold text-[#9b7938] hover:underline"
            >
              Sign in to your account
            </Link>
          </p>
        </div>
      </main>

      <footer className="py-6 text-center text-[12px] text-[#576375]">
        © 2026 Megaworld Corporation · Customer Portal
      </footer>
    </div>
  );
}
