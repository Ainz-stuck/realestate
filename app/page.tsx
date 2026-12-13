import { Suspense } from "react";
import { HomeView } from "@/components/home-view";
import { getCatalogProperties, getCatalogTownships } from "@/lib/portal-queries";
import { PROPERTIES, TOWNSHIPS } from "@/lib/portal-data";

async function HomeLoader() {
  const [properties, townships] = await Promise.all([
    getCatalogProperties(),
    getCatalogTownships(),
  ]);
  return <HomeView properties={properties} townships={townships} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeView properties={PROPERTIES} townships={TOWNSHIPS} />}>
      <HomeLoader />
    </Suspense>
  );
}
