import Link from "next/link";

export function ReservationProgress({
  currentStep,
  variant = "card",
}: {
  currentStep: 2 | 3 | 4;
  variant?: "card" | "inline";
}) {
  const steps = [
    { num: 1, label: "Property", href: "/properties/the-florence" },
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
              className="flex items-center gap-2.5 group"
            >
              <span
                className={`h-[33px] w-[29px] rounded-full flex items-center justify-center text-[12px] font-semibold border transition-colors ${
                  isDone
                    ? "bg-[#eee8d9] border-[#b89a5a] text-[#785921]"
                    : isActive
                    ? "bg-[#172033] border-[#172033] text-white font-bold"
                    : "bg-white border-[#d3d5d0] text-[#576375]"
                }`}
              >
                {isDone ? "✓" : step.num}
              </span>
              <span
                className={`text-[12px] ${
                  isDone
                    ? "font-semibold text-[#785921]"
                    : isActive
                    ? "font-bold text-[#172033]"
                    : "font-semibold text-[#576375]"
                }`}
              >
                {step.label}
              </span>
            </Link>
            {index < steps.length - 1 && (
              <div className="hidden sm:block w-[60px] lg:w-[75px] h-px bg-[#e1e2de]" />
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
    <div className="bg-white border border-[#e1e2de] px-6 py-4">{inner}</div>
  );
}
