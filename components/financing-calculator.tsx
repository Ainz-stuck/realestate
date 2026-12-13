"use client";

import { usePortal } from "@/components/portal-provider";
import { calculateFinancing, formatPeso } from "@/lib/portal-data";
import { SPRING_EASE } from "@/components/luxury-primitives";

const DOWNPAYMENT_OPTIONS = [10, 20, 30, 40, 50] as const;
const TERM_OPTIONS = [5, 10, 15, 20] as const;

export function FinancingCalculator({
  priceNumeric,
  compact = false,
}: {
  priceNumeric: number;
  compact?: boolean;
}) {
  const { financingConfig, setFinancingConfig } = usePortal();
  const finance = calculateFinancing(priceNumeric, financingConfig);

  const adjustRate = (delta: number) => {
    const next = Math.min(12, Math.max(3, Math.round((financingConfig.annualRatePct + delta) * 2) / 2));
    setFinancingConfig({ ...financingConfig, annualRatePct: next });
  };

  return (
    <div
      className={`rounded-3xl bg-[#f8f4ec] ring-1 ring-[#151b26]/[0.07] ${
        compact ? "p-5 sm:p-6" : "p-6 sm:p-7"
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <div>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#785921] mb-1">
            Interactive Estimator
          </p>
          <h3 className="font-display text-[24px] leading-tight text-[#151b26]">
            Financing Calculator
          </h3>
        </div>
        <span className="text-[11px] text-[#5b6472]">
          Live sync with checkout
        </span>
      </div>

      <div className="space-y-4 mb-5">
        <div>
          <div className="flex items-center justify-between text-[12px] mb-2">
            <span className="text-[#5b6472]">Downpayment</span>
            <span className="font-price text-[#151b26]">
              {financingConfig.downpaymentPct}% ({formatPeso(finance.downpayment)})
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {DOWNPAYMENT_OPTIONS.map((pct) => {
              const active = financingConfig.downpaymentPct === pct;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() =>
                    setFinancingConfig({ ...financingConfig, downpaymentPct: pct })
                  }
                  className={`h-9 rounded-full text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                    active
                      ? "bg-[#151b26] text-white"
                      : "bg-white text-[#5b6472] ring-1 ring-[#151b26]/10 hover:ring-[#151b26]"
                  }`}
                >
                  {pct}%
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-[12px] text-[#5b6472] mb-2">Loan Term</p>
            <div className="grid grid-cols-4 gap-1.5">
              {TERM_OPTIONS.map((yr) => {
                const active = financingConfig.termYears === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() =>
                      setFinancingConfig({ ...financingConfig, termYears: yr })
                    }
                    className={`h-9 rounded-full text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                      active
                        ? "bg-[#151b26] text-white"
                        : "bg-white text-[#5b6472] ring-1 ring-[#151b26]/10 hover:ring-[#151b26]"
                    }`}
                  >
                    {yr}y
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[12px] text-[#5b6472] mb-2">Annual Interest Rate</p>
            <div className="flex items-center justify-between h-9 rounded-full bg-white ring-1 ring-[#151b26]/10 px-1.5">
              <button
                type="button"
                aria-label="Decrease interest rate"
                onClick={() => adjustRate(-0.5)}
                className="w-7 h-7 rounded-full hover:bg-[#151b26]/[0.06] text-[#151b26] text-[14px] cursor-pointer"
              >
                -
              </button>
              <span className="font-price text-[13px] text-[#151b26]">
                {financingConfig.annualRatePct.toFixed(1)}%
              </span>
              <button
                type="button"
                aria-label="Increase interest rate"
                onClick={() => adjustRate(0.5)}
                className="w-7 h-7 rounded-full hover:bg-[#151b26]/[0.06] text-[#151b26] text-[14px] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white ring-1 ring-[#151b26]/[0.06] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-0.5">
            Financed Principal
          </p>
          <p className="font-price text-[16px] text-[#151b26]">
            {formatPeso(finance.principal)}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#5b6472] mb-0.5">
            Total Interest
          </p>
          <p className="font-price text-[16px] text-[#151b26]">
            {formatPeso(finance.totalInterest)}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#785921] mb-0.5">
            Est. Monthly
          </p>
          <p className="font-price text-[18px] text-[#151b26]">
            {formatPeso(finance.monthlyPayment)}
          </p>
        </div>
      </div>
    </div>
  );
}
