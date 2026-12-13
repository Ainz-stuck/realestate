import { Suspense } from "react";
import { TownshipDetailView } from "@/components/township-detail-view";
import { getTownshipBySlug } from "@/lib/portal-queries";
import { TOWNSHIPS } from "@/lib/portal-data";

async function TownshipDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const township = await getTownshipBySlug(slug);
  return <TownshipDetailView township={township} />;
}

export default function TownshipDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<TownshipDetailView township={TOWNSHIPS[0]} />}>
      <TownshipDetailLoader params={params} />
    </Suspense>
  );
}
