import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ReservationConfirmationView } from "@/components/reservation-confirmation-view";
import {
  getBuyerActivity,
  getCatalogProperties,
  getCurrentUserContext,
} from "@/lib/portal-queries";

async function ConfirmationLoader({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [{ configured, user }, { ref }, properties] = await Promise.all([
    getCurrentUserContext(),
    searchParams,
    getCatalogProperties(),
  ]);

  if (configured && !user) {
    redirect("/sign-in?next=%2Freservations%2Fconfirmation");
  }

  const activity = user
    ? await getBuyerActivity(user.id)
    : { savedSlugs: [], reservations: [], payments: [], viewings: [] };

  const target =
    (ref
      ? activity.reservations.find((r) => r.referenceNo === ref)
      : undefined) ??
    activity.reservations[0] ??
    null;

  const matchedProp = target
    ? properties.find((p) => p.slug === target.propertySlug)
    : undefined;

  return (
    <ReservationConfirmationView
      reservation={target}
      confirmImage={matchedProp?.confirmImage ?? null}
    />
  );
}

export default function ReservationConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading reservation confirmation...
        </div>
      }
    >
      <ConfirmationLoader searchParams={searchParams} />
    </Suspense>
  );
}
