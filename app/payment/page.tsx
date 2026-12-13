import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PaymentPortalView } from "@/components/payment-portal-view";
import {
  getBuyerActivity,
  getCurrentUserContext,
} from "@/lib/portal-queries";

async function PaymentLoader({
  searchParams,
}: {
  searchParams: Promise<{ reservation?: string }>;
}) {
  const [{ configured, user, profile }, { reservation }] = await Promise.all([
    getCurrentUserContext(),
    searchParams,
  ]);

  if (configured && !user) {
    redirect("/sign-in?next=%2Fpayment");
  }

  const activity = user
    ? await getBuyerActivity(user.id)
    : { savedSlugs: [], reservations: [], payments: [], viewings: [] };

  const userNameFallback = profile
    ? `${profile.firstName} ${profile.lastName}`.trim() || profile.email
    : "Valued Client";

  return (
    <PaymentPortalView
      userId={user?.id ?? null}
      userNameFallback={userNameFallback}
      reservations={activity.reservations}
      initialReservationId={reservation ?? null}
    />
  );
}

export default function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ reservation?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading payment portal...
        </div>
      }
    >
      <PaymentLoader searchParams={searchParams} />
    </Suspense>
  );
}
