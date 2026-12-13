"use client";

import Link from "next/link";
import { usePortal } from "@/components/portal-provider";
import { SPRING_EASE } from "@/components/luxury-primitives";
import { Check } from "@/components/portal-icons";

export function ReservationProgress({
  currentStep,
  variant = "card",
}: {
  currentStep: 2 | 3 | 4;
  variant?: "card" | "inline";
}) {
  const { selectedPropertySlug } = usePortal();
  const steps = [
    { num: 1, label: "Property", href: `/properties/${selectedPropertySlug}` },
    { num: 2, label: "Select Unit", href: "/reservations" },
    { num: 3, label: "Reservation", href: "/reservations/details" },
    {
      num: 4,
      label: currentStep === 4 ? "Review" : "Confirmation",
      href: "/reservations/review",
    },
  ];

  const inner = (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
      {steps.map((step, index) => {
        const isDone = step.num < currentStep;
        const isActive = step.num === currentStep;
        return (
          <div key={step.num} className="flex items-center gap-3 sm:gap-4">
            <Link
              href={step.href}
              className={`flex items-center gap-2.5 group ${SPRING_EASE}`}
            >
              <span
                className={`h-8 w-8 rounded-full flex items-center justify-center text-[12px] font-medium ring-1 ${SPRING_EASE} ${
                  isDone
                    ? "bg-[#f3ece0] ring-[#b5945b]/40 text-[#785921]"
                    : isActive
                    ? "bg-[#151b26] ring-[#151b26] text-white"
                    : "bg-white ring-[#151b26]/10 text-[#5b6472]"
                }`}
              >
                {isDone ? <Check size={13} weight="bold" /> : step.num}
              </span>
              <span
                className={`text-[12px] tracking-[0.02em] ${
                  isDone
                    ? "font-medium text-[#785921]"
                    : isActive
                    ? "font-semibold text-[#151b26]"
                    : "font-normal text-[#5b6472]"
                }`}
              >
                {step.label}
              </span>
            </Link>
            {index < steps.length - 1 && (
              <div className="hidden sm:block w-12 lg:w-16 h-px bg-[#151b26]/10" />
            )}
          </div>
        );
      })}
    </div>
  );

  if (variant === "inline") {
    return <div className="py-1">{inner}</div>;
  }

  return (
    <div className="p-1.5 rounded-[1.5rem] bg-[#151b26]/[0.03] ring-1 ring-[#151b26]/[0.06]">
      <div className="rounded-[calc(1.5rem-0.375rem)] bg-white px-6 py-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
        {inner}
      </div>
    </div>
  );
}
