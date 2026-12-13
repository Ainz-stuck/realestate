import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardView } from "@/components/dashboard-view";
import {
  getBuyerActivity,
  getCatalogProperties,
  getCatalogTownships,
  getCurrentUserContext,
} from "@/lib/portal-queries";

async function DashboardLoader() {
  const { configured, user, profile } = await getCurrentUserContext();

  if (configured && !user) {
    redirect("/sign-in?next=%2Fdashboard");
  }

  const [properties, townships, activity] = await Promise.all([
    getCatalogProperties(),
    getCatalogTownships(),
    user
      ? getBuyerActivity(user.id)
      : Promise.resolve({
          savedSlugs: [],
          reservations: [],
          payments: [],
          viewings: [],
        }),
  ]);

  const firstNameFallback =
    profile?.firstName ||
    String(user?.user_metadata?.first_name ?? "") ||
    "Buyer";

  return (
    <DashboardView
      properties={properties}
      townships={townships}
      firstNameFallback={firstNameFallback}
      reservations={activity.reservations}
      payments={activity.payments}
      viewings={activity.viewings}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading dashboard...
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}
