import { Suspense } from "react";
import { PropertyDetailView } from "@/components/property-detail-view";
import { getCatalogTownships, getPropertyWithUnits } from "@/lib/portal-queries";

async function PropertyDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ property, units }, townships] = await Promise.all([
    getPropertyWithUnits(slug),
    getCatalogTownships(),
  ]);
  const township = townships.find((t) => t.slug === property.townshipSlug);
  const availableUnitsCount = units.filter((u) => u.status === "Available").length;
  return (
    <PropertyDetailView
      property={property}
      township={township}
      availableUnitsCount={availableUnitsCount}
    />
  );
}

export default function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading residence details...
        </div>
      }
    >
      <PropertyDetailLoader params={params} />
    </Suspense>
  );
}
