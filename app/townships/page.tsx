import { Suspense } from "react";
import { TownshipsView } from "@/components/townships-view";
import { getCatalogTownships } from "@/lib/portal-queries";
import { TOWNSHIPS } from "@/lib/portal-data";

async function TownshipsLoader() {
  const townships = await getCatalogTownships();
  return <TownshipsView townships={townships} />;
}

export default function TownshipsPage() {
  return (
    <Suspense fallback={<TownshipsView townships={TOWNSHIPS} />}>
      <TownshipsLoader />
    </Suspense>
  );
}
