"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import {
  resolvePropertyName,
  signStorageUrl,
  type BuyerProfileDetails,
  type BuyerReservationItem,
} from "@/lib/catalog-helpers";
import { formatDisplayDate, formatPeso } from "@/lib/portal-data";
import {
  CalendarBlank,
  CheckCircle,
  ClipboardText,
  CreditCard,
  FileText,
  Heart,
  ShieldCheck,
  UserCircle,
  WarningCircle,
  X,
} from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

type AccountTab = "reservations" | "payments" | "viewings" | "profile";

const INTEREST_OPTIONS = ["Condominium", "House & Lot", "Commercial"] as const;

function parseTab(raw: string | null): AccountTab {
  if (
    raw === "reservations" ||
    raw === "payments" ||
    raw === "viewings" ||
    raw === "profile"
  ) {
    return raw;
  }
  return "reservations";
}

function AccountHubInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));
  const setTab = (nextTab: AccountTab) => {
    router.replace(`/account?tab=${nextTab}`, { scroll: false });
  };

  const {
    authUser,
    authLoading,
    properties,
    reservationsList,
    paymentsList,
    scheduledViewings,
    savedSlugs,
    profileDetails,
    setShortlistOpen,
    setSelectedReservationId,
    cancelReservation,
    cancelViewing,
    updateBuyerProfile,
  } = usePortal();

  const [notice, setNotice] = useState<{
    msg: string;
    tone: "info" | "success" | "error";
  }>({ msg: "", tone: "info" });
  const [cancelTarget, setCancelTarget] = useState<BuyerReservationItem | null>(
    null
  );
  const [cancelling, setCancelling] = useState(false);

  const [profileDraft, setProfileDraft] = useState<Partial<BuyerProfileDetails>>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const firstName = profileDraft.firstName ?? profileDetails?.firstName ?? "";
  const lastName = profileDraft.lastName ?? profileDetails?.lastName ?? "";
  const mobile = profileDraft.mobile ?? profileDetails?.mobile ?? "";
  const address = profileDraft.address ?? profileDetails?.address ?? "";
  const preferredLocation = profileDraft.preferredLocation ?? profileDetails?.preferredLocation ?? "";
  const propertyPurpose = profileDraft.propertyPurpose ?? profileDetails?.propertyPurpose ?? "";
  const interests = profileDraft.interests ?? profileDetails?.interests ?? [];
  const wantsUpdates = profileDraft.wantsUpdates ?? profileDetails?.wantsUpdates ?? false;

  useEffect(() => {
    if (!cancelTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !cancelling) setCancelTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelTarget, cancelling]);

  const verifiedTotal = useMemo(
    () =>
      paymentsList
        .filter((p) => p.status === "Verified")
        .reduce((sum, p) => sum + p.amount, 0),
    [paymentsList]
  );

  const activeReservationsCount = useMemo(
    () => reservationsList.filter((r) => r.status !== "Cancelled").length,
    [reservationsList]
  );

  const upcomingViewingsCount = useMemo(
    () =>
      scheduledViewings.filter(
        (v) => v.status === "Pending" || v.status === "Confirmed"
      ).length,
    [scheduledViewings]
  );

  const hasVerifiedPaymentForRes = (resId: string) =>
    paymentsList.some(
      (p) => p.reservationId === resId && p.status === "Verified"
    );

  const handleConfirmCancelRes = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    const res = await cancelReservation(cancelTarget.id);
    setCancelling(false);
    setCancelTarget(null);
    if (!res.ok) {
      setNotice({ msg: res.error, tone: "error" });
      return;
    }
    setNotice({
      msg: `Cancelled reservation ${cancelTarget.referenceNo}. Unit released to inventory.`,
      tone: "success",
    });
  };

  const handleCancelViewing = async (id: string) => {
    const res = await cancelViewing(id);
    if (!res.ok) {
      setNotice({ msg: res.error, tone: "error" });
      return;
    }
    setNotice({ msg: "Viewing request cancelled.", tone: "success" });
  };

  const handleViewProof = async (path: string) => {
    const signed = await signStorageUrl("payment-proofs", path);
    if (signed.url) {
      window.open(signed.url, "_blank", "noopener,noreferrer");
    } else {
      setNotice({
        msg: signed.error ?? "Unable to open uploaded receipt.",
        tone: "error",
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setNotice({ msg: "", tone: "info" });
    const res = await updateBuyerProfile({
      firstName,
      lastName,
      mobile,
      address,
      preferredLocation,
      propertyPurpose,
      interests,
      wantsUpdates,
    });
    setSavingProfile(false);
    if (!res.ok) {
      setNotice({ msg: res.error, tone: "error" });
      return;
    }
    setProfileDraft({});
    setNotice({ msg: "Your profile details have been saved.", tone: "success" });
  };

  const statusTone = (status: string) =>
    status === "Confirmed" || status === "Verified" || status === "Completed"
      ? "bg-[#eef4ee] text-[#3f573f]"
      : status === "Cancelled" || status === "Rejected"
      ? "bg-[#f8e6e4] text-[#9f2f2f]"
      : "bg-[#f8f4ec] text-[#785921]";

  if (!authLoading && !authUser) {
    return (
      <main className="flex-1 max-w-[820px] w-full mx-auto px-4 sm:px-8 py-20 lg:py-28">
        <BezelCard variant="light" innerClassName="p-8 sm:p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 flex items-center justify-center text-[#785921] mx-auto mb-5">
            <UserCircle size={28} weight="light" />
          </div>
          <EyebrowPill className="mb-4">Buyer Portfolio</EyebrowPill>
          <h1 className="font-display text-[38px] sm:text-[46px] leading-[1.06] text-[#151b26] mb-3">
            Sign in to view your{" "}
            <span className="italic text-[#785921]">account.</span>
          </h1>
          <p className="text-[14px] leading-[1.6] text-[#5b6472] max-w-[460px] mx-auto mb-8">
            Track live unit reservations, inspect verified payment receipts and specialist remarks, manage showroom tours, and update your preferences.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <MagneticLink href="/sign-in?next=/account" variant="primary">
              Sign In to Portal
            </MagneticLink>
            <MagneticLink href="/register" variant="outline">
              Create Buyer Account
            </MagneticLink>
          </div>
        </BezelCard>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24 space-y-10">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <EyebrowPill className="mb-4">Customer Portfolio</EyebrowPill>
            <h1 className="font-display text-[40px] sm:text-[52px] leading-[1.04] text-[#151b26]">
              Reservations &amp;{" "}
              <span className="italic text-[#785921]">Account Hub.</span>
            </h1>
            <p className="text-[14px] text-[#5b6472] mt-2">
              {profileDetails?.email || authUser?.email || "Synchronizing your records..."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MagneticLink href="/properties" variant="outline">
              Browse Residences
            </MagneticLink>
            <MagneticLink href="/support" variant="gold">
              Message Specialist
            </MagneticLink>
          </div>
        </div>
      </Reveal>

      {/* Summary Bento */}
      <Reveal delay={60}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <BezelCard variant="dark" innerClassName="p-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#d4bc8b] mb-1.5">
              Verified Payments
            </p>
            <p className="font-price text-[26px] text-white leading-tight">
              {formatPeso(verifiedTotal)}
            </p>
            <p className="text-[11px] text-white/60 mt-1">
              {paymentsList.length} total receipt(s)
            </p>
          </BezelCard>
          <BezelCard variant="cream" innerClassName="p-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#785921] mb-1.5">
              Active Reservations
            </p>
            <p className="font-price text-[26px] text-[#151b26] leading-tight">
              {activeReservationsCount}
            </p>
            <p className="text-[11px] text-[#5b6472] mt-1">
              {reservationsList.length} lifetime request(s)
            </p>
          </BezelCard>
          <BezelCard variant="light" innerClassName="p-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#785921] mb-1.5">
              Scheduled Viewings
            </p>
            <p className="font-price text-[26px] text-[#151b26] leading-tight">
              {upcomingViewingsCount}
            </p>
            <p className="text-[11px] text-[#5b6472] mt-1">
              Upcoming showroom / virtual tours
            </p>
          </BezelCard>
          <BezelCard variant="light" innerClassName="p-6 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#785921] mb-1.5">
                Saved Shortlist
              </p>
              <p className="font-price text-[26px] text-[#151b26] leading-tight">
                {savedSlugs.length}
              </p>
              <p className="text-[11px] text-[#5b6472] mt-1">Pinned residences</p>
            </div>
            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              aria-label="Open shortlist drawer"
              className="w-10 h-10 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 flex items-center justify-center text-[#785921] hover:bg-[#151b26] hover:text-white cursor-pointer"
            >
              <Heart size={16} weight="fill" />
            </button>
          </BezelCard>
        </div>
      </Reveal>

      {notice.msg && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-2xl ring-1 px-4 py-3 text-[13px] flex items-center justify-between gap-3 ${
            notice.tone === "error"
              ? "bg-[#f8e6e4] ring-[#9f2f2f]/25 text-[#9f2f2f]"
              : "bg-[#eef4ee] ring-[#5b6d5b]/30 text-[#3f573f]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notice.tone === "error" ? (
              <WarningCircle size={16} weight="light" />
            ) : (
              <CheckCircle size={16} weight="light" />
            )}
            <span>{notice.msg}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice({ msg: "", tone: "info" })}
            aria-label="Dismiss notice"
            className="p-1 cursor-pointer"
          >
            <X size={14} weight="light" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Account sections"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            {
              key: "reservations",
              label: `My Reservations (${reservationsList.length})`,
              icon: <ClipboardText size={15} weight="light" />,
            },
            {
              key: "payments",
              label: `Payment History (${paymentsList.length})`,
              icon: <CreditCard size={15} weight="light" />,
            },
            {
              key: "viewings",
              label: `Viewings (${scheduledViewings.length})`,
              icon: <CalendarBlank size={15} weight="light" />,
            },
            {
              key: "profile",
              label: "Buyer Profile",
              icon: <UserCircle size={15} weight="light" />,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
              tab === item.key
                ? "bg-[#151b26] text-white"
                : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472] hover:text-[#151b26]"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <Reveal delay={80}>
        <BezelCard variant="light" innerClassName="p-6 sm:p-8">
          {tab === "reservations" && (
            <>
              {reservationsList.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <ClipboardText
                    size={28}
                    weight="light"
                    className="text-[#b5945b] mx-auto"
                  />
                  <h2 className="font-display text-[28px] text-[#151b26]">
                    No reservations placed yet
                  </h2>
                  <p className="text-[13px] text-[#5b6472] max-w-[380px] mx-auto">
                    Explore Megaworld residences and reserve your preferred unit directly online.
                  </p>
                  <MagneticLink href="/reservations" variant="primary">
                    Select a Unit
                  </MagneticLink>
                </div>
              ) : (
                <div className="space-y-4">
                  {reservationsList.map((res) => {
                    const lockedVerified = hasVerifiedPaymentForRes(res.id);
                    const canCancel =
                      res.status !== "Cancelled" && !lockedVerified;
                    return (
                      <div
                        key={res.id}
                        className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-semibold text-[14px] text-[#151b26]">
                              {res.referenceNo}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusTone(
                                res.status
                              )}`}
                            >
                              {res.status}
                            </span>
                          </div>
                          <p className="font-display text-[22px] text-[#151b26]">
                            {resolvePropertyName(properties, res.propertySlug)}
                            {res.unitCode ? ` · Unit ${res.unitCode}` : ""}
                          </p>
                          <p className="text-[12px] text-[#5b6472]">
                            {res.unitType ? `${res.unitType} · ` : ""}
                            {res.areaSqm > 0 ? `${res.areaSqm} sqm · ` : ""}
                            {res.paymentOption} · Preferred:{" "}
                            {formatDisplayDate(res.preferredDate)}
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="lg:text-right">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                              Indicative Price
                            </p>
                            <p className="font-price text-[20px] text-[#151b26]">
                              {formatPeso(res.unitPrice)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {res.status !== "Cancelled" && (
                              <Link
                                href={`/payment?reservation=${res.id}`}
                                onClick={() => setSelectedReservationId(res.id)}
                                className="rounded-full bg-[#151b26] text-white hover:bg-[#232c3d] px-4 py-2 text-[12px] font-medium whitespace-nowrap"
                              >
                                Make Payment
                              </Link>
                            )}
                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => setCancelTarget(res)}
                                className="rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white px-4 py-2 text-[12px] font-medium text-[#9f2f2f] cursor-pointer"
                              >
                                Cancel Booking
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === "payments" && (
            <>
              {paymentsList.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <CreditCard
                    size={28}
                    weight="light"
                    className="text-[#b5945b] mx-auto"
                  />
                  <h2 className="font-display text-[28px] text-[#151b26]">
                    No payment receipts submitted
                  </h2>
                  <p className="text-[13px] text-[#5b6472] max-w-[380px] mx-auto">
                    Submit a reservation deposit or installment proof on the Payments desk to track verification here.
                  </p>
                  <MagneticLink href="/payment" variant="primary">
                    Go to Payments
                  </MagneticLink>
                </div>
              ) : (
                <div className="space-y-4">
                  {paymentsList.map((pay) => {
                    const linkedRes = reservationsList.find(
                      (r) => r.id === pay.reservationId
                    );
                    return (
                      <div
                        key={pay.id}
                        className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-5 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5 mb-1">
                              <span className="font-semibold text-[14px] text-[#151b26]">
                                {pay.referenceNo}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusTone(
                                  pay.status
                                )}`}
                              >
                                {pay.status}
                              </span>
                            </div>
                            <p className="text-[12px] text-[#5b6472]">
                              {pay.method} ·{" "}
                              {linkedRes
                                ? `${resolvePropertyName(
                                    properties,
                                    linkedRes.propertySlug
                                  )} (${linkedRes.referenceNo})`
                                : "Linked Reservation"}{" "}
                              · Submitted{" "}
                              {new Date(pay.submittedAt).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                }
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-price text-[20px] text-[#151b26]">
                              {formatPeso(pay.amount)}
                            </span>
                            {pay.proofPath && (
                              <button
                                type="button"
                                onClick={() => void handleViewProof(pay.proofPath!)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white ring-1 ring-[#151b26]/12 hover:bg-[#151b26] hover:text-white px-3.5 py-1.5 text-[11px] font-medium text-[#785921] cursor-pointer"
                              >
                                <FileText size={13} weight="light" />
                                <span>View Proof</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {pay.adminNotes && (
                          <div className="rounded-xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 px-4 py-2.5 text-[12px] text-[#151b26]">
                            <strong className="text-[#785921]">
                              Reviewer Note:
                            </strong>{" "}
                            {pay.adminNotes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === "viewings" && (
            <>
              {scheduledViewings.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <CalendarBlank
                    size={28}
                    weight="light"
                    className="text-[#b5945b] mx-auto"
                  />
                  <h2 className="font-display text-[28px] text-[#151b26]">
                    No tours scheduled
                  </h2>
                  <p className="text-[13px] text-[#5b6472] max-w-[380px] mx-auto">
                    Book a private showroom or virtual walkthrough from any property page.
                  </p>
                  <MagneticLink href="/properties" variant="primary">
                    Explore Residences
                  </MagneticLink>
                </div>
              ) : (
                <div className="space-y-4">
                  {scheduledViewings.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/properties/${v.propertySlug}`}
                            className="font-display text-[22px] text-[#151b26] hover:text-[#785921]"
                          >
                            {resolvePropertyName(properties, v.propertySlug)}
                          </Link>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusTone(
                              v.status
                            )}`}
                          >
                            {v.status}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#5b6472]">
                          {v.visitMode} · {formatDisplayDate(v.visitDate)} at{" "}
                          {v.visitTime}
                        </p>
                        {v.notes && (
                          <p className="text-[12px] text-[#5b6472]">
                            Notes: {v.notes}
                          </p>
                        )}
                      </div>
                      {v.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => void handleCancelViewing(v.id)}
                          className="rounded-full bg-[#f8e6e4] hover:bg-[#9f2f2f] hover:text-white px-4 py-2 text-[12px] font-medium text-[#9f2f2f] self-start sm:self-center cursor-pointer"
                        >
                          Cancel Viewing
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-6 max-w-[760px]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#151b26]/[0.07]">
                <div>
                  <h2 className="font-display text-[28px] text-[#151b26]">
                    Personal Information &amp; Preferences
                  </h2>
                  <p className="text-[13px] text-[#5b6472]">
                    Used automatically to pre-fill reservation requests.
                  </p>
                </div>
                <Link
                  href="/reset-password"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-2 text-[12px] font-medium text-[#785921] hover:bg-[#151b26] hover:text-white"
                >
                  <ShieldCheck size={14} weight="light" />
                  <span>Change Password</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                <div>
                  <label
                    htmlFor="prof-first"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    First Name
                  </label>
                  <input
                    id="prof-first"
                    required
                    value={firstName}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, firstName: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-last"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    Last Name
                  </label>
                  <input
                    id="prof-last"
                    required
                    value={lastName}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, lastName: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-mobile"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="prof-mobile"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, mobile: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-loc"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    Preferred Location
                  </label>
                  <select
                    id="prof-loc"
                    value={preferredLocation}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, preferredLocation: e.target.value }))}
                    className="w-full h-11 px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12"
                  >
                    <option value="">No preference</option>
                    <option value="Metro Manila">Metro Manila</option>
                    <option value="Taguig City">Taguig City / BGC</option>
                    <option value="Pasig City">Pasig City</option>
                    <option value="Cavite">Cavite</option>
                    <option value="Pampanga">Pampanga</option>
                    <option value="Iloilo">Iloilo</option>
                    <option value="Cebu">Cebu</option>
                    <option value="Bacolod">Bacolod</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prof-address"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    Residential Address
                  </label>
                  <input
                    id="prof-address"
                    value={address}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, address: e.target.value }))}
                    placeholder="House / Unit, Street, City, Province"
                    className="w-full h-11 px-4 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prof-purpose"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    Buying Purpose
                  </label>
                  <select
                    id="prof-purpose"
                    value={propertyPurpose}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, propertyPurpose: e.target.value }))}
                    className="w-full h-11 px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12"
                  >
                    <option value="">Select purpose</option>
                    <option value="Primary Residence">Primary Residence</option>
                    <option value="Investment / Rental">Investment / Rental</option>
                    <option value="Business / Commercial">Business / Commercial</option>
                  </select>
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-2">
                  Property Interests
                </p>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = interests.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setProfileDraft((prev) => {
                            const curr = prev.interests ?? profileDetails?.interests ?? [];
                            return {
                              ...prev,
                              interests: curr.includes(opt)
                                ? curr.filter((i) => i !== opt)
                                : [...curr, opt],
                            };
                          })
                        }
                        className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                          active
                            ? "bg-[#151b26] text-white"
                            : "bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[#5b6472]"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-3 text-[13px] text-[#5b6472] cursor-pointer">
                <input
                  type="checkbox"
                  checked={wantsUpdates}
                  onChange={(e) => setProfileDraft((prev) => ({ ...prev, wantsUpdates: e.target.checked }))}
                  className="w-4 h-4 accent-[#151b26]"
                />
                <span>Receive curated launch updates and private viewing invitations.</span>
              </label>

              <MagneticButton type="submit" variant="primary" disabled={savingProfile}>
                {savingProfile ? "Saving Profile..." : "Save Profile Changes"}
              </MagneticButton>
            </form>
          )}
        </BezelCard>
      </Reveal>

      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="buyer-cancel-title"
        >
          <div
            onClick={() => {
              if (!cancelling) setCancelTarget(null);
            }}
            className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-[440px] p-1.5 rounded-[2rem] bg-white/10 ring-1 ring-white/20 shadow-2xl">
            <div className="rounded-[calc(2rem-0.375rem)] bg-[#fdfbf7] p-6 sm:p-7 space-y-4">
              <h2
                id="buyer-cancel-title"
                className="font-display text-[26px] text-[#151b26]"
              >
                Cancel {cancelTarget.referenceNo}?
              </h2>
              <p className="text-[13px] text-[#5b6472] leading-[1.55]">
                This releases Unit {cancelTarget.unitCode || "selected"} back to Available inventory immediately. If you have questions first, contact our specialist desk.
              </p>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setCancelTarget(null)}
                  className="px-4 py-2 text-[13px] text-[#5b6472] cursor-pointer"
                >
                  Keep Booking
                </button>
                <MagneticButton
                  type="button"
                  variant="primary"
                  disabled={cancelling}
                  onClick={() => void handleConfirmCancelRes()}
                >
                  {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function BuyerAccountPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="account" />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center text-[14px] text-[#5b6472]">
            Loading buyer portfolio...
          </div>
        }
      >
        <AccountHubInner />
      </Suspense>
      <PortalFooter />
    </div>
  );
}
