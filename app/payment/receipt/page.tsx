import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PaymentReceiptView } from "@/components/payment-receipt-view";
import {
  getBuyerActivity,
  getCurrentUserContext,
} from "@/lib/portal-queries";

async function PaymentReceiptLoader({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const [{ configured, user, profile }, { payment: paymentParam }] =
    await Promise.all([getCurrentUserContext(), searchParams]);

  if (configured && !user) {
    redirect("/sign-in?next=%2Fpayment%2Freceipt");
  }

  const activity = user
    ? await getBuyerActivity(user.id)
    : { savedSlugs: [], reservations: [], payments: [], viewings: [] };

  const targetPayment =
    (paymentParam
      ? activity.payments.find((p) => p.id === paymentParam)
      : undefined) ??
    activity.payments[0] ??
    null;

  const userNameFallback = profile
    ? `${profile.firstName} ${profile.lastName}`.trim() || profile.email
    : "Valued Client";

  return (
    <PaymentReceiptView
      payment={targetPayment}
      allPayments={activity.payments}
      userNameFallback={userNameFallback}
    />
  );
}

export default function PaymentReceiptPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#fdfbf7] flex items-center justify-center text-[13px] text-[#5b6472]">
          Loading receipt...
        </div>
      }
    >
      <PaymentReceiptLoader searchParams={searchParams} />
    </Suspense>
  );
}
