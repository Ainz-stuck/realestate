"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isStrongPassword, sanitizeNextPath } from "@/lib/catalog-helpers";
import { Check } from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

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
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [verificationNotice, setVerificationNotice] = useState("");

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !mobile.trim()) {
      setFormError("Please complete all required personal information fields.");
      return;
    }
    if (!isStrongPassword(password)) {
      setFormError(
        "Password must be at least 8 characters with a number and special character."
      );
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    if (!agreedTerms) {
      setFormError("Please agree to the Terms & Conditions and Privacy Policy.");
      return;
    }
    setFormError("");
    setVerificationNotice("");
    setSubmitting(true);

    const normalizedMobile = mobile.trim().replace(/^(\+?63\s*)?0?/, "").trim();
    const formattedMobile = `+63 ${normalizedMobile}`;

    const safeNext = sanitizeNextPath(
      new URLSearchParams(window.location.search).get("next"),
      "/dashboard"
    );

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        "Registration service is not configured for this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel and redeploy."
      );
      setSubmitting(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            mobile: formattedMobile,
            preferred_location: preferredLocation,
            property_purpose: propertyPurpose,
            interests,
            wants_updates: wantsUpdates,
          },
        },
      });

      if (error) {
        setFormError(error.message || "Unable to create account.");
        setSubmitting(false);
        return;
      }

      if (data.user && data.session) {
        try {
          await supabase
            .from("profiles")
            .update({
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              mobile: formattedMobile,
              preferred_location: preferredLocation,
              property_purpose: propertyPurpose,
              interests,
              wants_updates: wantsUpdates,
              updated_at: new Date().toISOString(),
            })
            .eq("id", data.user.id);
        } catch {
          // handle_new_user trigger already saves auth metadata
        }
      } else if (data.user && !data.session) {
        setUserProfile(firstName, lastName);
        updateReservationForm({
          email: email.trim(),
          mobile: formattedMobile,
        });
        setVerificationNotice(
          `Account created for ${email.trim()}. Please check your inbox to verify your email, or continue exploring the portal now.`
        );
        setSubmitting(false);
        return;
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create account right now. Please try again."
      );
      setSubmitting(false);
      return;
    }

    setUserProfile(firstName, lastName);
    updateReservationForm({
      email: email.trim(),
      mobile: formattedMobile,
    });
    router.push(safeNext);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <AuthHeader mode="register" />

      <main className="flex-1 py-20 lg:py-28 px-4 sm:px-8">
        <div className="max-w-[940px] mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <EyebrowPill className="mb-5">Customer Portal</EyebrowPill>
              <h1 className="font-display text-[42px] sm:text-[54px] leading-[1.06] text-[#151b26] mb-3">
                Create your <span className="italic text-[#785921]">account.</span>
              </h1>
              <p className="text-[14px] text-[#5b6472] max-w-[480px] mx-auto">
                Save properties, receive personalized updates, and manage your property journey.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <BezelCard variant="light" innerClassName="p-7 sm:p-12">
              <form onSubmit={handleSubmit}>
                {/* 01 Personal Information */}
                <section className="mb-10">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-[#151b26] text-[#d4bc8b] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                      01
                    </span>
                    <h2 className="font-display text-[24px] text-[#151b26]">
                      Personal Information
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="reg-first-name"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                      >
                        First name <span className="text-[#b5945b]">*</span>
                      </label>
                      <input
                        id="reg-first-name"
                        name="firstName"
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter first name"
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-last-name"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                      >
                        Last name <span className="text-[#b5945b]">*</span>
                      </label>
                      <input
                        id="reg-last-name"
                        name="lastName"
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Enter last name"
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-email"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                      >
                        Email address <span className="text-[#b5945b]">*</span>
                      </label>
                      <input
                        id="reg-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-mobile"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                      >
                        Mobile number <span className="text-[#b5945b]">*</span>
                      </label>
                      <div className="flex gap-2">
                        <div className="bg-[#f4efe5] ring-1 ring-[#151b26]/10 rounded-2xl h-[52px] w-[84px] flex items-center justify-center text-[14px] font-medium text-[#151b26] shrink-0">
                          +63
                        </div>
                        <input
                          id="reg-mobile"
                          name="mobile"
                          type="tel"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="9XX XXX XXXX"
                          className="flex-1 min-w-0 h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* 02 Account Security */}
                <section className="mb-10 pt-8 border-t border-[#151b26]/[0.07]">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-[#151b26] text-[#d4bc8b] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                      02
                    </span>
                    <h2 className="font-display text-[24px] text-[#151b26]">
                      Account Security
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="reg-password"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                      >
                        Password <span className="text-[#b5945b]">*</span>
                      </label>
                      <input
                        id="reg-password"
                        name="password"
                        type="password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a password"
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                      />
                      <p className="text-[12px] text-[#5b6472] mt-2">
                        Use at least 8 characters with a number and special character.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-confirm-password"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                      >
                        Confirm password <span className="text-[#b5945b]">*</span>
                      </label>
                      <input
                        id="reg-confirm-password"
                        name="confirmPassword"
                        type="password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                      />
                    </div>
                  </div>
                </section>

                {/* 03 Property Preferences */}
                <section className="mb-9 pt-8 border-t border-[#151b26]/[0.07]">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-[#151b26] text-[#d4bc8b] rounded-full text-[12px] font-semibold w-8 h-8 flex items-center justify-center">
                      03
                    </span>
                    <h2 className="font-display text-[24px] text-[#151b26]">
                      Property Preferences
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2">
                        Preferred location
                      </label>
                      <select
                        value={preferredLocation}
                        onChange={(e) => setPreferredLocation(e.target.value)}
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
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
                      <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2">
                        Property purpose
                      </label>
                      <select
                        value={propertyPurpose}
                        onChange={(e) => setPropertyPurpose(e.target.value)}
                        className="w-full h-[52px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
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
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-3">
                      What are you interested in?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {INTEREST_OPTIONS.map((option) => {
                        const selected = interests.includes(option);
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => toggleInterest(option)}
                            className={`h-[68px] px-4 rounded-2xl ring-1 flex items-center gap-3 text-left cursor-pointer ${SPRING_EASE} ${
                              selected
                                ? "ring-[#b5945b] bg-[#f8f4ec]"
                                : "ring-[#151b26]/10 bg-[#fdfbf7] hover:ring-[#b5945b]/60"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${SPRING_EASE} ${
                                selected
                                  ? "bg-[#151b26] text-white"
                                  : "ring-1 ring-[#151b26]/20 bg-white"
                              }`}
                            >
                              {selected ? <Check size={10} weight="bold" /> : null}
                            </span>
                            <span className="text-[14px] font-medium text-[#151b26]">
                              {option}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* Consent */}
                <div className="border-t border-[#151b26]/[0.07] pt-7 space-y-4 mb-9">
                  <label className="flex items-start gap-3 text-[13px] text-[#5b6472] cursor-pointer">
                    <input
                      type="checkbox"
                      name="agreedTerms"
                      required
                      checked={agreedTerms}
                      onChange={(e) => {
                        setAgreedTerms(e.target.checked);
                        setFormError("");
                      }}
                      className="mt-0.5 w-4 h-4 accent-[#151b26] rounded"
                    />
                    <span>
                      I agree to the{" "}
                      <span className="font-semibold text-[#785921]">
                        Terms &amp; Conditions
                      </span>{" "}
                      and{" "}
                      <span className="font-semibold text-[#785921]">
                        Privacy Policy
                      </span>
                      .
                    </span>
                  </label>

                  <label className="flex items-start gap-3 text-[13px] text-[#5b6472] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wantsUpdates}
                      onChange={(e) => setWantsUpdates(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#151b26] rounded"
                    />
                    <span>
                      I&apos;d like to receive property updates, new development announcements, and selected offers from Megaworld.
                    </span>
                  </label>
                </div>

                {/* Actions */}
                {verificationNotice && (
                  <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-[13px] text-[#151b26]">{verificationNotice}</p>
                    <Link
                      href="/dashboard"
                      className="text-[12px] font-semibold text-[#785921] hover:underline whitespace-nowrap"
                    >
                      Continue to Portal →
                    </Link>
                  </div>
                )}
                {formError && (
                  <p
                    role="alert"
                    className="text-[13px] font-medium text-[#9f2f2f] mb-5"
                  >
                    {formError}
                  </p>
                )}
                <div className="border-t border-[#151b26]/[0.07] pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <Link
                    href="/sign-in"
                    className={`text-[13px] font-medium text-[#5b6472] hover:text-[#151b26] ${SPRING_EASE}`}
                  >
                    <span className="text-[#b5945b]">←</span> Back to Sign In
                  </Link>
                  <MagneticButton type="submit" variant="primary" disabled={submitting}>
                    {submitting ? "Creating Account..." : "Create My Account"}
                  </MagneticButton>
                </div>
              </form>
            </BezelCard>
          </Reveal>

          <p className="text-center text-[13px] text-[#5b6472] mt-8">
            Already registered?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-[#785921] hover:underline"
            >
              Sign in to your account
            </Link>
          </p>
        </div>
      </main>

      <footer className="py-8 text-center text-[12px] text-[#5b6472]">
        © 2026 Megaworld Corporation · Customer Portal
      </footer>
    </div>
  );
}
