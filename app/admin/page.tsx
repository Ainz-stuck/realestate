import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminConsole } from "@/components/admin-console";
import { PortalFooter, PortalHeader } from "@/components/site-chrome";
import { BezelCard, EyebrowPill } from "@/components/luxury-primitives";
import {
  getAdminOverview,
  getCurrentUserContext,
} from "@/lib/portal-queries";

async function AdminLoader() {
  const { configured, user, profile } = await getCurrentUserContext();

  if (!configured) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
        <PortalHeader active="admin" />
        <main className="flex-1 max-w-[780px] w-full mx-auto px-4 sm:px-8 py-20">
          <BezelCard variant="light" innerClassName="p-8 sm:p-10">
            <EyebrowPill className="mb-4">Supabase Setup Required</EyebrowPill>
            <h1 className="font-display text-[36px] text-[#151b26] mb-3">
              Connect your new Supabase project to activate{" "}
              <span className="italic text-[#785921]">Staff Operations.</span>
            </h1>
            <p className="text-[14px] leading-[1.6] text-[#5b6472] mb-6">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in{" "}
              <code>.env.local</code>, execute the three SQL files inside{" "}
              <code>supabase/migrations/</code>, and promote your staff account
              role to <code>admin</code> in Supabase SQL Editor.
            </p>
            <Link
              href="/dashboard"
              className="rounded-full bg-[#151b26] px-6 py-3 text-[12px] font-medium text-white inline-block"
            >
              Return to Dashboard
            </Link>
          </BezelCard>
        </main>
        <PortalFooter rightText="© 2026 Megaworld Corporation" />
      </div>
    );
  }

  if (!user) {
    redirect("/sign-in?next=%2Fadmin");
  }

  if (!profile || (profile.role !== "admin" && profile.role !== "agent")) {
    redirect("/dashboard");
  }

  const overview = await getAdminOverview();
  if (!overview) {
    redirect("/dashboard");
  }

  const staffName =
    `${profile.firstName} ${profile.lastName}`.trim() || profile.email;

  return (
    <AdminConsole
      staffName={staffName}
      staffRole={profile.role}
      data={overview}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading staff console...
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
