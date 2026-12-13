import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SupportChatView } from "@/components/support-chat-view";
import {
  getBuyerActivity,
  getBuyerSupportThread,
  getCurrentUserContext,
} from "@/lib/portal-queries";

async function SupportLoader() {
  const { configured, user } = await getCurrentUserContext();

  if (configured && !user) {
    redirect("/sign-in?next=%2Fsupport");
  }

  const [thread, activity] = user
    ? await Promise.all([
        getBuyerSupportThread(user.id),
        getBuyerActivity(user.id),
      ])
    : [
        null,
        { savedSlugs: [], reservations: [], payments: [], viewings: [] },
      ];

  const latestReservation =
    activity.reservations.find((r) => r.status !== "Cancelled") ??
    activity.reservations[0] ??
    null;

  return (
    <SupportChatView
      userId={user?.id ?? null}
      initialThread={thread}
      latestReservation={latestReservation}
    />
  );
}

export default function AgentSupportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading concierge chat...
        </div>
      }
    >
      <SupportLoader />
    </Suspense>
  );
}
