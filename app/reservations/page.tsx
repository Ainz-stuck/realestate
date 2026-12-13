import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ReservationsUnitPicker } from "@/components/reservations-unit-picker";
import {
  getCatalogProperties,
  getCurrentUserContext,
  getPropertyWithUnits,
} from "@/lib/portal-queries";

async function ReservationsLoader({
  searchParams,
}: {
  searchParams: Promise<{ property?: string }>;
}) {
  const [{ configured, user }, { property: propertyParam }, allProperties] =
    await Promise.all([
      getCurrentUserContext(),
      searchParams,
      getCatalogProperties(),
    ]);

  if (configured && !user) {
    const nextUrl = propertyParam
      ? `/reservations?property=${encodeURIComponent(propertyParam)}`
      : "/reservations";
    redirect(`/sign-in?next=${encodeURIComponent(nextUrl)}`);
  }

  const targetSlug =
    propertyParam && allProperties.some((p) => p.slug === propertyParam)
      ? propertyParam
      : allProperties[0]?.slug ?? "the-albany";

  const { property, units, fromDatabase } =
    await getPropertyWithUnits(targetSlug);

  return (
    <ReservationsUnitPicker
      property={property}
      units={units}
      allProperties={allProperties}
      fromDatabase={fromDatabase}
    />
  );
}

export default function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ property?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading available units...
        </div>
      }
    >
      <ReservationsLoader searchParams={searchParams} />
    </Suspense>
  );
}
