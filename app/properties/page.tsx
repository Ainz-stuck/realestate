import { Suspense } from "react";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { PropertiesCatalog } from "@/components/properties-catalog";
import { getCatalogProperties } from "@/lib/portal-queries";

async function PropertiesLoader() {
  const properties = await getCatalogProperties();
  return <PropertiesCatalog properties={properties} />;
}

export default function PropertiesPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="properties" showHeart />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center py-24 text-[13px] text-[#5b6472]">
            Loading properties...
          </div>
        }
      >
        <PropertiesLoader />
      </Suspense>
      <PortalFooter />
    </div>
  );
}
