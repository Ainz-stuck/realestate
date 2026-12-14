"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePortal } from "@/components/portal-provider";
import { resolvePropertyName } from "@/lib/catalog-helpers";
import { formatPeso } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatWaitDuration,
  type ActivityBucket,
  type DashboardAlert,
  type DashboardPeriod,
  type FunnelStage,
  type InventoryTypeBreakdown,
  type KpiDelta,
} from "@/lib/kpi-metrics";
import {
  ArrowGlyph,
  BezelCard,
  EyebrowPill,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
import {
  ArrowsClockwise,
  CalendarBlank,
  ChartBar,
  ChatCircle,
  CheckCircle,
  CreditCard,
  Info,
  TrendDown,
  TrendUp,
  WarningCircle,
} from "@/components/portal-icons";

interface OverviewResponse {
  role: "admin" | "agent";
  period: DashboardPeriod;
  generatedAt: string;
  kpis: Record<string, number>;
  deltas?: Record<string, KpiDelta>;
  alerts?: DashboardAlert[];
  activityTrend?: ActivityBucket[];
  inventoryByType?: InventoryTypeBreakdown[];
  lowAvailabilityProperties?: {
    slug: string;
    name: string;
    available: number;
    total: number;
    availablePct: number;
  }[];
  funnel?: FunnelStage[];
  recentReservations?: {
    id: string;
    reference_no: string;
    property_slug: string;
    unit_id: string;
    unit_price: number;
    status: string;
    created_at: string;
    first_name?: string;
    last_name?: string;
    units?: { unit_code?: string } | { unit_code?: string }[] | null;
  }[];
  recentInquiries?: {
    id: string;
    customer_name: string;
    property_slug: string;
    assigned_agent_id: string | null;
    status: string;
    priority: string;
    last_message_preview: string;
    updated_at: string;
  }[];
  recentViewings?: {
    id: string;
    property_slug: string;
    preferred_date: string;
    preferred_time: string;
    visit_mode: string;
    status: string;
  }[];
  agents?: {
    id: string;
    first_name: string;
    last_name: string;
    agent_title: string;
    agent_online: boolean;
    is_active: boolean;
  }[];
  auditLogs?: {
    id: string;
    actor_name: string;
    action: string;
    summary: string;
    created_at: string;
  }[];
}

const PERIOD_OPTIONS: { value: DashboardPeriod; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "All" },
];

function compactPeso(amount: number): string {
  if (amount <= 0) return "₱0";
  if (amount >= 1_000_000) return `₱${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `₱${Math.round(amount / 1_000)}K`;
  return `₱${Math.round(amount)}`;
}

function SkeletonBar({
  className = "h-8 w-32",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-xl animate-pulse ${
        dark ? "bg-white/12" : "bg-[#151b26]/[0.08]"
      } ${className}`}
    />
  );
}

function QueueSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 py-2" aria-busy="true" aria-label="Loading queue">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.05] px-4 py-3.5 flex items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <SkeletonBar className="h-3.5 w-44" />
            <SkeletonBar className="h-3 w-64 max-w-full" />
          </div>
          <SkeletonBar className="h-6 w-20 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}

function DeltaBadge({
  delta,
  dark = false,
}: {
  delta?: KpiDelta;
  dark?: boolean;
}) {
  if (!delta || delta.direction === "none" || delta.pct === null) return null;
  const isUp = delta.direction === "up";
  const isDown = delta.direction === "down";
  const cls = isUp
    ? dark
      ? "bg-[#5b6d5b]/35 text-[#c7e6c7] ring-1 ring-[#5b6d5b]/40"
      : "bg-[#eef4ee] text-[#3f573f] ring-1 ring-[#5b6d5b]/25"
    : isDown
    ? dark
      ? "bg-[#9f2f2f]/35 text-[#ffd2d2] ring-1 ring-[#9f2f2f]/40"
      : "bg-[#f8e6e4] text-[#9f2f2f] ring-1 ring-[#9f2f2f]/20"
    : dark
    ? "bg-white/10 text-white/75"
    : "bg-[#f3f1ec] text-[#5b6472]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tabular-nums ${cls}`}
    >
      {isUp && <TrendUp size={11} weight="bold" />}
      {isDown && <TrendDown size={11} weight="bold" />}
      <span>{delta.pct > 0 ? `+${delta.pct}%` : `${delta.pct}%`}</span>
    </span>
  );
}

function FormulaHint({
  formula,
  dark = false,
}: {
  formula: string;
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onBlur={() => setOpen(false)}
        aria-label={`Metric definition: ${formula}`}
        title={formula}
        className={`w-6 h-6 rounded-full inline-flex items-center justify-center cursor-pointer ${SPRING_EASE} ${
          dark
            ? "text-white/55 hover:text-white hover:bg-white/10"
            : "text-[#5b6472] hover:text-[#151b26] hover:bg-[#151b26]/[0.06]"
        }`}
      >
        <Info size={13} weight="light" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute right-0 top-7 z-30 w-60 rounded-2xl bg-[#151b26] text-white p-3 text-[11px] leading-[1.45] shadow-xl ring-1 ring-white/15 pointer-events-none"
        >
          {formula}
        </span>
      )}
    </span>
  );
}

function MicroDrillLink({
  href,
  label,
  dark = false,
}: {
  href: string;
  label: string;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 text-[12px] font-medium ${SPRING_EASE} ${
        dark
          ? "text-[#d4bc8b] hover:text-white"
          : "text-[#785921] hover:text-[#151b26]"
      }`}
    >
      <span>{label}</span>
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 ${
          dark
            ? "bg-white/10 text-[#d4bc8b]"
            : "bg-[#151b26]/[0.06] text-[#151b26]"
        }`}
      >
        <ArrowGlyph />
      </span>
    </Link>
  );
}

export default function AdminOverviewPage() {
  const { userName, userRole, properties } = usePortal();
  const [period, setPeriod] = useState<DashboardPeriod>("30d");
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [hoveredBucketIdx, setHoveredBucketIdx] = useState<number | null>(null);
  const [teamTab, setTeamTab] = useState<"roster" | "audit">("roster");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadOverview = useCallback(
    async (targetPeriod: DashboardPeriod, background = false) => {
      if (background) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetch(`/api/admin/overview?period=${targetPeriod}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load dashboard.");
        setData(json);
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load overview.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void Promise.resolve().then(() => loadOverview(period));
  }, [period, loadOverview]);

  // Debounced Realtime invalidation so live updates refresh KPIs without hammering DB
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const triggerRefresh = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void loadOverview(period, true);
      }, 2500);
    };

    const channel = supabase
      .channel("admin-kpi-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        triggerRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payments" },
        triggerRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "support_threads" },
        triggerRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "viewing_requests" },
        triggerRefresh
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "units" },
        triggerRefresh
      )
      .subscribe();

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      void supabase.removeChannel(channel);
    };
  }, [period, loadOverview]);

  const isAdmin = userRole === "admin";
  const isInitialLoad = loading && !data;
  const firstName = userName.split(/\s+/)[0] || "Team";
  const propName = (slug: string) => resolvePropertyName(properties, slug);

  const updatedLabel = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "--:--:--";

  const activityTrend = data?.activityTrend ?? [];
  const hasAnyTrendData = activityTrend.some(
    (b) => b.pipelineValue > 0 || b.collectionsValue > 0 || b.reservations > 0
  );
  const rawMaxValue = Math.max(
    0,
    ...activityTrend.map((b) => Math.max(b.pipelineValue, b.collectionsValue))
  );
  const maxTrendValue = Math.max(1, rawMaxValue);
  const maxTrendCount = Math.max(1, ...activityTrend.map((b) => b.reservations));
  const funnelStages = data?.funnel ?? [];
  const maxFunnelCount = Math.max(1, ...funnelStages.map((s) => s.count));
  const activeBucket =
    hoveredBucketIdx !== null ? activityTrend[hoveredBucketIdx] ?? null : null;

  const totalPortfolioUnits = data?.kpis.totalUnits ?? 0;
  const committedUnitsCount =
    (data?.kpis.reservedUnits ?? 0) + (data?.kpis.soldUnits ?? 0);
  const pendingTotal =
    (data?.kpis.pendingPayments ?? 0) + (data?.kpis.pendingReservations ?? 0);

  return (
    <div className="space-y-8">
      {/* Executive Header + Compact Action Dock */}
      <Reveal>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-2 border-b border-[#151b26]/[0.06]">
          <div>
            <EyebrowPill className="mb-3">
              {isAdmin
                ? "Executive Telemetry · Live Sync"
                : "Specialist Desk · Real-Time Queue"}
            </EyebrowPill>
            <h1 className="font-display text-[36px] sm:text-[46px] leading-[1.03] tracking-[-0.01em] text-[#151b26]">
              {isAdmin ? "Operations " : "Specialist Desk, "}
              <span className="italic text-[#785921]">
                {isAdmin ? "Overview." : `${firstName}.`}
              </span>
            </h1>
            <p className="text-[13px] sm:text-[14px] text-[#5b6472] mt-1.5 max-w-[560px]">
              {isAdmin
                ? "Reservation pipeline, verified receipts, portfolio absorption, and specialist SLA."
                : "Active buyer conversations, unassigned SLA wait time, scheduled tours, and bookings."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="KPI timeframe"
              className="inline-flex items-center rounded-full bg-white ring-1 ring-[#151b26]/10 p-1 shadow-[0_12px_30px_-20px_rgba(21,27,38,0.2)]"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPeriod(opt.value)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.04em] cursor-pointer active:scale-[0.98] ${SPRING_EASE} ${
                    period === opt.value
                      ? "bg-[#151b26] text-white"
                      : "text-[#5b6472] hover:text-[#151b26]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadOverview(period, true)}
              title="Refresh telemetry"
              className={`h-9 px-3.5 rounded-full bg-white ring-1 ring-[#151b26]/10 hover:ring-[#b5945b] inline-flex items-center gap-2 text-[11px] font-medium text-[#5b6472] hover:text-[#151b26] tabular-nums cursor-pointer active:scale-[0.98] ${SPRING_EASE}`}
            >
              <span className="w-2 h-2 rounded-full bg-[#5b6d5b]" />
              <span>{updatedLabel}</span>
              <ArrowsClockwise
                size={13}
                weight="light"
                className={refreshing ? "animate-spin text-[#785921]" : ""}
              />
            </button>

            <MagneticLink href="/admin/inquiries" variant="primary">
              Open Inbox
            </MagneticLink>
          </div>
        </div>
      </Reveal>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-[#f8e6e4] ring-1 ring-[#9f2f2f]/25 px-4 py-3 text-[13px] text-[#7c2323] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadOverview(period)}
            className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#7c2323] ring-1 ring-[#9f2f2f]/25 hover:bg-[#fdf5f4] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!error || data ? (
        <>

      {/* Slim Threshold Alert Rail */}
      {Boolean(data?.alerts?.length) && (
        <Reveal delay={40}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {data?.alerts?.map((alert) => {
              const outerTone =
                alert.severity === "critical"
                  ? "bg-[#9f2f2f]/[0.06] ring-[#9f2f2f]/20"
                  : alert.severity === "warning"
                  ? "bg-[#b5945b]/[0.08] ring-[#b5945b]/25"
                  : "bg-[#5b6d5b]/[0.07] ring-[#5b6d5b]/20";
              const innerTone =
                alert.severity === "critical"
                  ? "bg-[#fdf5f4] text-[#7c2323]"
                  : alert.severity === "warning"
                  ? "bg-[#faf5eb] text-[#785921]"
                  : "bg-[#f2f7f2] text-[#3f573f]";
              const circleTone =
                alert.severity === "critical"
                  ? "bg-[#9f2f2f]/12 text-[#7c2323]"
                  : alert.severity === "warning"
                  ? "bg-[#b5945b]/18 text-[#785921]"
                  : "bg-[#5b6d5b]/15 text-[#3f573f]";

              return (
                <Link
                  key={alert.id}
                  href={alert.href}
                  className={`group p-1 rounded-2xl ring-1 block active:scale-[0.99] ${SPRING_EASE} ${outerTone}`}
                >
                  <div
                    className={`rounded-[calc(1rem-0.25rem)] px-3.5 py-2.5 flex items-center justify-between gap-3 ${innerTone}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {alert.severity === "healthy" ? (
                        <CheckCircle size={16} weight="light" className="shrink-0" />
                      ) : (
                        <WarningCircle size={16} weight="light" className="shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold leading-tight truncate">
                          {alert.title}
                        </p>
                        <p className="text-[11px] opacity-85 truncate">
                          {alert.detail}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0">
                      <span>{alert.ctaLabel}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${circleTone}`}
                      >
                        <ArrowGlyph />
                      </span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Reveal>
      )}

      {/* Executive KPI Bento */}
      <Reveal delay={70}>
        {isAdmin ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Tall Obsidian Hero KPI Anchor (5 cols) */}
            <BezelCard
              variant="dark"
              className="lg:col-span-5 flex"
              innerClassName="p-7 sm:p-8 flex flex-col justify-between gap-8 w-full relative"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#d4bc8b]">
                    Reservation Pipeline
                  </span>
                  <div className="flex items-center gap-1.5">
                    <DeltaBadge delta={data?.deltas?.pipelineValue} dark />
                    <FormulaHint
                      formula="Sum of unit_price across non-Cancelled reservations created in the selected timeframe, compared against the prior equal period."
                      dark
                    />
                  </div>
                </div>

                {isInitialLoad ? (
                  <SkeletonBar className="h-11 w-52 mb-3" dark />
                ) : (
                  <p className="font-price tabular-nums text-[38px] sm:text-[44px] leading-none text-white mb-3">
                    {formatPeso(data?.kpis.pipelineValue ?? 0)}
                  </p>
                )}
                <p className="text-[13px] text-white/65 tabular-nums">
                  {data?.kpis.pipelineReservations ?? 0} active buyer reservation(s) in period
                </p>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-white/65">Committed Inventory</span>
                    <span className="font-price tabular-nums text-[#d4bc8b]">
                      {committedUnitsCount} / {totalPortfolioUnits} units
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Committed unit ratio"
                    aria-valuenow={Math.round(data?.kpis.absorptionPct ?? 0)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2 w-full rounded-full bg-white/10 overflow-hidden"
                  >
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(2, data?.kpis.absorptionPct ?? 0))}%`,
                      }}
                      className={`h-full rounded-full bg-[#b5945b] ${SPRING_EASE}`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/10">
                  <span className="text-[12px] text-white/65 tabular-nums">
                    {data?.kpis.pendingReservations ?? 0} awaiting verification
                  </span>
                  <MicroDrillLink href="/admin/reservations" label="Inspect Bookings" dark />
                </div>
              </div>
            </BezelCard>

            {/* Right Clean 2x2 KPI Bento (7 cols) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <BezelCard
                variant="cream"
                innerClassName="p-6 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                    Verified Collections
                  </span>
                  <div className="flex items-center gap-1.5">
                    <DeltaBadge delta={data?.deltas?.verifiedCollections} />
                    <FormulaHint formula="Sum of payment amounts with status Verified submitted in the selected timeframe." />
                    <CreditCard size={16} weight="light" className="text-[#785921]" />
                  </div>
                </div>
                <div>
                  {isInitialLoad ? (
                    <SkeletonBar className="h-9 w-40 mb-2" />
                  ) : (
                    <p className="font-price tabular-nums text-[30px] leading-none text-[#151b26] mb-2">
                      {formatPeso(data?.kpis.verifiedCollections ?? 0)}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
                    <span className="tabular-nums">
                      {data?.kpis.verifiedPaymentsCount ?? 0} verified receipts
                    </span>
                    <MicroDrillLink href="/admin/payments" label="Ledger" />
                  </div>
                </div>
              </BezelCard>

              <BezelCard
                variant="light"
                innerClassName="p-6 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                    Portfolio Absorption
                  </span>
                  <div className="flex items-center gap-1.5">
                    <FormulaHint formula="Percentage of all inventory units currently Reserved or Sold across Megaworld projects." />
                    <ChartBar size={16} weight="light" className="text-[#785921]" />
                  </div>
                </div>
                <div>
                  {isInitialLoad ? (
                    <SkeletonBar className="h-9 w-24 mb-2" />
                  ) : (
                    <p className="font-price tabular-nums text-[30px] leading-none text-[#151b26] mb-2">
                      {data?.kpis.absorptionPct ?? 0}%
                    </p>
                  )}
                  <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
                    <span className="tabular-nums">
                      {data?.kpis.availableUnits ?? 0} open units
                    </span>
                    <MicroDrillLink href="/admin/inventory" label="Stock Matrix" />
                  </div>
                </div>
              </BezelCard>

              <BezelCard
                variant="light"
                innerClassName="p-6 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                    Inquiry Queue &amp; SLA
                  </span>
                  <div className="flex items-center gap-1.5">
                    <FormulaHint formula="Open support threads awaiting assignment and oldest buyer wait duration." />
                    <ChatCircle size={16} weight="light" className="text-[#785921]" />
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline gap-2.5 mb-2">
                    {isInitialLoad ? (
                      <SkeletonBar className="h-8 w-20" />
                    ) : (
                      <p className="font-price tabular-nums text-[28px] leading-none text-[#151b26]">
                        {data?.kpis.unassignedInquiries ?? 0}
                      </p>
                    )}
                    <span className="text-[12px] text-[#5b6472] tabular-nums">
                      {(data?.kpis.unassignedInquiries ?? 0) > 0
                        ? `waiting · ${formatWaitDuration(data?.kpis.oldestUnassignedMinutes ?? 0)}`
                        : `${data?.kpis.onlineAgents ?? 0}/${data?.kpis.totalAgents ?? 0} online`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
                    <span className="tabular-nums">
                      {data?.kpis.openInquiries ?? 0} open threads
                    </span>
                    <MicroDrillLink href="/admin/inquiries" label="Inbox" />
                  </div>
                </div>
              </BezelCard>

              <BezelCard
                variant="light"
                innerClassName="p-6 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                    Reviews &amp; Viewings
                  </span>
                  <div className="flex items-center gap-1.5">
                    <DeltaBadge delta={data?.deltas?.periodViewings} />
                    <FormulaHint formula="Combined pending verification payments/reservations alongside upcoming confirmed showroom tours." />
                    <CalendarBlank size={16} weight="light" className="text-[#785921]" />
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline gap-2.5 mb-2">
                    {isInitialLoad ? (
                      <SkeletonBar className="h-8 w-24" />
                    ) : (
                      <p className="font-price tabular-nums text-[28px] leading-none text-[#151b26]">
                        {pendingTotal}
                      </p>
                    )}
                    <span className="text-[12px] text-[#5b6472] tabular-nums">
                      pending · {data?.kpis.upcomingViewings ?? 0} tours ahead
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
                    <span className="tabular-nums">
                      {data?.kpis.pendingPayments ?? 0} pay · {data?.kpis.pendingReservations ?? 0} res
                    </span>
                    <MicroDrillLink href="/admin/payments" label="Verify Queue" />
                  </div>
                </div>
              </BezelCard>
            </div>
          </div>
        ) : (
          /* Specialist (Agent) Executive Bento */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <BezelCard
              variant="dark"
              className="lg:col-span-5 flex"
              innerClassName="p-7 sm:p-8 flex flex-col justify-between gap-7 w-full"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#d4bc8b]">
                    My Period Pipeline
                  </span>
                  <div className="flex items-center gap-1.5">
                    <DeltaBadge delta={data?.deltas?.myPipelineValue} dark />
                    <FormulaHint
                      formula="Non-cancelled reservation value assigned to you in the selected timeframe."
                      dark
                    />
                  </div>
                </div>
                {isInitialLoad ? (
                  <SkeletonBar className="h-10 w-44 mb-2" dark />
                ) : (
                  <p className="font-price tabular-nums text-[36px] sm:text-[42px] leading-none text-white mb-2">
                    {formatPeso(data?.kpis.myPipelineValue ?? 0)}
                  </p>
                )}
                <p className="text-[13px] text-white/65 tabular-nums">
                  {data?.kpis.myAssignedReservations ?? 0} active assigned bookings
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-[12px] text-white/65 tabular-nums">
                  {data?.kpis.myOpenThreads ?? 0} active buyer chats
                </span>
                <MicroDrillLink href="/admin/inquiries" label="Open Inbox" dark />
              </div>
            </BezelCard>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <BezelCard
                variant="cream"
                className="sm:col-span-2"
                innerClassName="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                      Unassigned Queue SLA
                    </span>
                    <FormulaHint formula="Open inquiries waiting to be claimed across the portal and oldest buyer wait time." />
                  </div>
                  {isInitialLoad ? (
                    <SkeletonBar className="h-8 w-36" />
                  ) : (
                    <p className="font-price tabular-nums text-[30px] leading-none text-[#151b26]">
                      {data?.kpis.unassignedInquiries ?? 0}{" "}
                      <span className="text-[13px] font-sans font-normal text-[#5b6472]">
                        {(data?.kpis.unassignedInquiries ?? 0) > 0
                          ? `waiting · oldest ${formatWaitDuration(
                              data?.kpis.oldestUnassignedMinutes ?? 0
                            )}`
                          : "in queue right now"}
                      </span>
                    </p>
                  )}
                </div>
                <MicroDrillLink href="/admin/inquiries" label="Claim Next" />
              </BezelCard>

              <BezelCard variant="light" innerClassName="p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                    My Active Chats
                  </span>
                  <ChatCircle size={17} weight="light" className="text-[#785921]" />
                </div>
                {isInitialLoad ? (
                  <SkeletonBar className="h-8 w-16" />
                ) : (
                  <p className="font-price tabular-nums text-[30px] leading-none text-[#151b26]">
                    {data?.kpis.myOpenThreads ?? 0}
                  </p>
                )}
                <MicroDrillLink href="/admin/inquiries" label="Reply Now" />
              </BezelCard>

              <BezelCard variant="light" innerClassName="p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                    My Viewings
                  </span>
                  <div className="flex items-center gap-1.5">
                    <DeltaBadge delta={data?.deltas?.myViewings} />
                    <CalendarBlank size={17} weight="light" className="text-[#785921]" />
                  </div>
                </div>
                {isInitialLoad ? (
                  <SkeletonBar className="h-8 w-16" />
                ) : (
                  <p className="font-price tabular-nums text-[30px] leading-none text-[#151b26]">
                    {data?.kpis.myUpcomingViewings ?? 0}
                  </p>
                )}
                <MicroDrillLink href="/admin/viewings" label="Manage Schedule" />
              </BezelCard>
            </div>
          </div>
        )}
      </Reveal>

      {/* Analytics Split: Gridlined Activity Chart + Absorption & Funnel */}
      <Reveal delay={110}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <BezelCard
            variant="light"
            className="lg:col-span-6"
            innerClassName="p-6 sm:p-7 flex flex-col justify-between h-full"
          >
            <div>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-[25px] leading-tight text-[#151b26]">
                    Pipeline &amp; Booking Activity
                  </h2>
                  <p className="text-[12px] text-[#5b6472] mt-0.5">
                    Inspect reservation volume and verified collections across time buckets
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#5b6472] shrink-0">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#151b26]" />
                    Pipeline
                  </span>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#b5945b]" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="min-h-[36px] mb-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-3.5 py-2 flex items-center justify-between gap-3 text-[11px]">
                {activeBucket ? (
                  <>
                    <span className="font-semibold text-[#151b26]">
                      {activeBucket.label}
                    </span>
                    <span className="font-price tabular-nums text-[#5b6472]">
                      {activeBucket.reservations} booking(s) ·{" "}
                      <strong className="text-[#151b26]">
                        {formatPeso(activeBucket.pipelineValue)}
                      </strong>
                      {isAdmin
                        ? ` · Verified ${formatPeso(activeBucket.collectionsValue)}`
                        : ""}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[#5b6472]">
                      Hover any bucket to inspect values
                    </span>
                    <span className="text-[#785921] font-medium tabular-nums">
                      Peak: {compactPeso(rawMaxValue)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {isInitialLoad ? (
              <div className="h-[195px] flex items-end gap-3 pt-4">
                {Array.from({ length: 7 }).map((_, i) => (
                  <SkeletonBar key={i} className="flex-1 h-28 rounded-2xl" />
                ))}
              </div>
            ) : !hasAnyTrendData ? (
              <div className="h-[195px] rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.05] flex flex-col items-center justify-center text-center px-6">
                <p className="text-[13px] font-medium text-[#151b26] mb-1">
                  No bookings recorded in this window
                </p>
                <p className="text-[12px] text-[#5b6472]">
                  Switch timeframe above or check All Time to inspect historical pipeline.
                </p>
              </div>
            ) : (
              <div>
                <div className="relative flex gap-3 items-stretch h-[170px] border-b border-[#151b26]/[0.08] pb-2.5">
                  {/* Y-axis scale ticks */}
                  <div className="w-12 shrink-0 flex flex-col justify-between text-right pr-1 text-[10px] font-price tabular-nums text-[#5b6472] py-1">
                    <span>{compactPeso(rawMaxValue)}</span>
                    <span>{compactPeso(rawMaxValue / 2)}</span>
                    <span>₱0</span>
                  </div>

                  {/* Gridlines + Bars */}
                  <div className="relative flex-1">
                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between py-2">
                      <div className="border-t border-dashed border-[#151b26]/[0.08]" />
                      <div className="border-t border-dashed border-[#151b26]/[0.08]" />
                      <div className="border-t border-dashed border-[#151b26]/[0.04]" />
                    </div>

                    <div
                      className={`relative z-10 grid ${
                        activityTrend.length === 7 ? "grid-cols-7" : "grid-cols-6"
                      } gap-1.5 sm:gap-2.5 items-end h-full`}
                    >
                      {activityTrend.map((b, idx) => {
                        const hasAnyValue = maxTrendValue > 1;
                        const pipeScale = hasAnyValue
                          ? Math.max(
                              b.pipelineValue > 0 ? 0.14 : 0.04,
                              b.pipelineValue / maxTrendValue
                            )
                          : Math.max(
                              b.reservations > 0 ? 0.18 : 0.04,
                              b.reservations / maxTrendCount
                            );
                        const colScale = hasAnyValue
                          ? Math.max(
                              b.collectionsValue > 0 ? 0.14 : 0,
                              b.collectionsValue / maxTrendValue
                            )
                          : 0;
                        const isActive = hoveredBucketIdx === idx;

                        return (
                          <button
                            key={`${b.label}-${idx}`}
                            type="button"
                            onMouseEnter={() => setHoveredBucketIdx(idx)}
                            onMouseLeave={() => setHoveredBucketIdx(null)}
                            onFocus={() => setHoveredBucketIdx(idx)}
                            onBlur={() => setHoveredBucketIdx(null)}
                            aria-label={`${b.label}: ${b.reservations} reservations, ${formatPeso(
                              b.pipelineValue
                            )}`}
                            className={`flex flex-col items-center justify-end h-full gap-1 rounded-2xl py-1 cursor-pointer ${SPRING_EASE} ${
                              isActive ? "bg-[#f8f4ec]" : "hover:bg-[#fdfbf7]/80"
                            }`}
                          >
                            <span className="text-[10px] font-price tabular-nums text-[#785921]">
                              {b.reservations > 0 ? b.reservations : ""}
                            </span>
                            <div className="w-full flex items-end justify-center gap-1 h-[116px]">
                              <div
                                style={{ transform: `scaleY(${pipeScale})` }}
                                className={`w-2.5 sm:w-3.5 h-full origin-bottom rounded-full bg-[#151b26] ${SPRING_EASE}`}
                              />
                              {isAdmin && colScale > 0 && (
                                <div
                                  style={{ transform: `scaleY(${colScale})` }}
                                  className={`w-2.5 sm:w-3.5 h-full origin-bottom rounded-full bg-[#b5945b] ${SPRING_EASE}`}
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2.5">
                  <div className="w-12 shrink-0" />
                  <div
                    className={`flex-1 grid ${
                      activityTrend.length === 7 ? "grid-cols-7" : "grid-cols-6"
                    } gap-1.5 sm:gap-2.5`}
                  >
                    {activityTrend.map((b, idx) => (
                      <span
                        key={`lbl-${b.label}-${idx}`}
                        className={`text-center text-[10px] truncate ${
                          hoveredBucketIdx === idx
                            ? "font-semibold text-[#151b26]"
                            : "text-[#5b6472]"
                        }`}
                      >
                        {b.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </BezelCard>

          <BezelCard
            variant="light"
            className="lg:col-span-6"
            innerClassName="p-6 sm:p-7 flex flex-col justify-between gap-6 h-full"
          >
            {isAdmin && (data?.inventoryByType?.length ?? 0) > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-[25px] leading-tight text-[#151b26]">
                    Inventory Absorption
                  </h2>
                  <MicroDrillLink href="/admin/inventory" label="Inspect Units" />
                </div>
                <div className="space-y-3.5">
                  {data?.inventoryByType?.map((seg) => {
                    const soldPct = seg.total > 0 ? (seg.sold / seg.total) * 100 : 0;
                    const resPct = seg.total > 0 ? (seg.reserved / seg.total) * 100 : 0;
                    return (
                      <div key={seg.type}>
                        <div className="flex items-center justify-between text-[12px] mb-1.5">
                          <span className="font-semibold text-[#151b26]">{seg.type}</span>
                          <span className="text-[#5b6472] tabular-nums">
                            <strong className="font-price text-[#151b26]">
                              {seg.absorptionPct}%
                            </strong>{" "}
                            committed ({seg.sold} sold · {seg.reserved} res · {seg.available}{" "}
                            open)
                          </span>
                        </div>
                        <div
                          role="progressbar"
                          aria-label={`${seg.type} absorption`}
                          aria-valuenow={Math.round(seg.absorptionPct)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="h-2.5 w-full rounded-full bg-[#efeee9] p-0.5 flex overflow-hidden"
                        >
                          {soldPct > 0 && (
                            <div
                              style={{ width: `${soldPct}%` }}
                              className="h-full rounded-full bg-[#151b26]"
                            />
                          )}
                          {resPct > 0 && (
                            <div
                              style={{ width: `${resPct}%` }}
                              className="h-full rounded-full bg-[#b5945b] ml-0.5"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              className={
                isAdmin && (data?.inventoryByType?.length ?? 0) > 0
                  ? "pt-6 border-t border-[#151b26]/[0.07]"
                  : ""
              }
            >
              <h3 className="font-display text-[22px] text-[#151b26] mb-3.5">
                Buyer Conversion Funnel
              </h3>
              {isInitialLoad ? (
                <div className="space-y-3">
                  <SkeletonBar className="h-7 w-full" />
                  <SkeletonBar className="h-7 w-4/5" />
                  <SkeletonBar className="h-7 w-3/5" />
                </div>
              ) : (
                <div className="space-y-3">
                  {funnelStages.map((stage) => {
                    const widthPct =
                      stage.count > 0
                        ? Math.max(8, Math.round((stage.count / maxFunnelCount) * 100))
                        : 4;
                    return (
                      <div key={stage.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="text-[#5b6472]">{stage.label}</span>
                          <span className="font-price tabular-nums text-[#151b26]">
                            {stage.count}
                            {stage.conversionFromPrevPct !== null && (
                              <span className="ml-2 text-[11px] font-sans text-[#785921]">
                                ({stage.conversionFromPrevPct}% step)
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#f3ece0] overflow-hidden">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className={`h-full rounded-full bg-[#b5945b] ${SPRING_EASE}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </BezelCard>
        </div>
      </Reveal>

      {/* Actionable Operational Queues */}
      <Reveal delay={150}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <BezelCard
            variant="light"
            className="lg:col-span-7"
            innerClassName="p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[25px] text-[#151b26]">
                Latest Customer Inquiries
              </h2>
              <MicroDrillLink href="/admin/inquiries" label="Open Inbox" />
            </div>
            {isInitialLoad ? (
              <QueueSkeleton rows={4} />
            ) : !data?.recentInquiries?.length ? (
              <p className="text-[13px] text-[#5b6472] py-8 text-center">
                No customer inquiries yet. New messages from `/support` stream here live.
              </p>
            ) : (
              <div className="divide-y divide-[#151b26]/[0.07]">
                {data.recentInquiries.map((thread) => (
                  <Link
                    key={thread.id}
                    href={`/admin/inquiries?thread=${thread.id}`}
                    className={`group py-3.5 flex items-center justify-between gap-4 hover:bg-[#fdfbf7] px-2.5 -mx-2.5 rounded-2xl ${SPRING_EASE}`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-[13px] font-semibold text-[#151b26] group-hover:text-[#785921] truncate">
                          {thread.customer_name || "Buyer"}
                        </p>
                        <span className="rounded-full bg-[#f8f4ec] px-2.5 py-0.5 text-[10px] font-medium text-[#785921] shrink-0">
                          {propName(thread.property_slug)}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#5b6472] truncate">
                        {thread.last_message_preview || "New consultation thread"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shrink-0 ${
                        !thread.assigned_agent_id
                          ? "bg-[#f8efdc] text-[#785921]"
                          : thread.status === "Resolved"
                          ? "bg-[#efeee9] text-[#5b6472]"
                          : "bg-[#eef4ee] text-[#3f573f]"
                      }`}
                    >
                      {!thread.assigned_agent_id ? "Unassigned" : thread.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </BezelCard>

          <BezelCard
            variant="light"
            className="lg:col-span-5"
            innerClassName="p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[25px] text-[#151b26]">
                {isAdmin ? "Recent Reservations" : "Upcoming Viewings"}
              </h2>
              <MicroDrillLink
                href={isAdmin ? "/admin/reservations" : "/admin/viewings"}
                label="View All"
              />
            </div>
            {isInitialLoad ? (
              <QueueSkeleton rows={4} />
            ) : isAdmin ? (
              !data?.recentReservations?.length ? (
                <p className="text-[13px] text-[#5b6472] py-8 text-center">
                  No reservation requests recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-[#151b26]/[0.07]">
                  {data.recentReservations.map((res) => (
                    <Link
                      key={res.id}
                      href="/admin/reservations"
                      className={`group py-3.5 flex items-center justify-between gap-3 hover:bg-[#fdfbf7] px-2.5 -mx-2.5 rounded-2xl ${SPRING_EASE}`}
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#151b26] group-hover:text-[#785921] truncate">
                          {res.reference_no} · {propName(res.property_slug)}
                        </p>
                        <p className="text-[12px] text-[#5b6472]">
                          Unit{" "}
                          {(Array.isArray(res.units)
                            ? res.units[0]?.unit_code
                            : res.units?.unit_code) ?? res.unit_id}{" "}
                          ·{" "}
                          <span className="font-price tabular-nums text-[#151b26]">
                            {formatPeso(Number(res.unit_price) || 0)}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium shrink-0 ${
                          res.status === "Confirmed"
                            ? "bg-[#eef4ee] text-[#3f573f]"
                            : res.status === "Cancelled"
                            ? "bg-[#f8e6e4] text-[#9f2f2f]"
                            : "bg-[#f8f4ec] text-[#785921]"
                        }`}
                      >
                        {res.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )
            ) : !data?.recentViewings?.length ? (
              <p className="text-[13px] text-[#5b6472] py-8 text-center">
                No viewings assigned to you yet.
              </p>
            ) : (
              <div className="divide-y divide-[#151b26]/[0.07]">
                {data.recentViewings.map((v) => (
                  <Link
                    key={v.id}
                    href="/admin/viewings"
                    className={`group py-3.5 flex items-center justify-between gap-3 hover:bg-[#fdfbf7] px-2.5 -mx-2.5 rounded-2xl ${SPRING_EASE}`}
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#151b26] group-hover:text-[#785921] truncate">
                        {propName(v.property_slug)}
                      </p>
                      <p className="text-[12px] text-[#5b6472]">
                        {v.preferred_date} · {v.preferred_time} ({v.visit_mode})
                      </p>
                    </div>
                    <span className="rounded-full bg-[#eef4ee] px-2.5 py-1 text-[10px] font-medium text-[#3f573f] shrink-0">
                      {v.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </BezelCard>
        </div>
      </Reveal>

      {/* Compact Tabbed Team & Governance Panel (Admin) */}
      {isAdmin && (
        <Reveal delay={180}>
          <BezelCard variant="light" innerClassName="p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#151b26]/[0.07] mb-5">
              <div role="tablist" aria-label="Team and audit views" className="flex items-center gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={teamTab === "roster"}
                  onClick={() => setTeamTab("roster")}
                  className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                    teamTab === "roster"
                      ? "bg-[#151b26] text-white"
                      : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472] hover:text-[#151b26]"
                  }`}
                >
                  Agent Roster ({data?.kpis.onlineAgents ?? 0}/{data?.kpis.totalAgents ?? 0} Online)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={teamTab === "audit"}
                  onClick={() => setTeamTab("audit")}
                  className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                    teamTab === "audit"
                      ? "bg-[#151b26] text-white"
                      : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472] hover:text-[#151b26]"
                  }`}
                >
                  Audit Log ({data?.auditLogs?.length ?? 0})
                </button>
              </div>
              <MicroDrillLink href="/admin/users" label="Manage Team" />
            </div>

            {teamTab === "roster" ? (
              !data?.agents?.length ? (
                <p className="text-[13px] text-[#5b6472] py-6 text-center">
                  No agent accounts yet. Create specialists under Agents &amp; Customers.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.agents.map((ag) => (
                    <div
                      key={ag.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#151b26] truncate">
                          {`${ag.first_name} ${ag.last_name}`.trim() || "Agent"}
                        </p>
                        <p className="text-[11px] text-[#5b6472] truncate">
                          {ag.agent_title}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium shrink-0 ${
                          !ag.is_active
                            ? "bg-[#f8e6e4] text-[#9f2f2f]"
                            : ag.agent_online
                            ? "bg-[#eef4ee] text-[#3f573f]"
                            : "bg-[#efeee9] text-[#5b6472]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            !ag.is_active
                              ? "bg-[#9f2f2f]"
                              : ag.agent_online
                              ? "bg-[#5b6d5b]"
                              : "bg-[#b5945b]"
                          }`}
                        />
                        {!ag.is_active ? "Inactive" : ag.agent_online ? "Online" : "Away"}
                      </span>
                    </div>
                  ))}
                </div>
              )
            ) : !data?.auditLogs?.length ? (
              <p className="text-[13px] text-[#5b6472] py-6 text-center">
                Administrative actions will be logged here automatically.
              </p>
            ) : (
              <div className="divide-y divide-[#151b26]/[0.07]">
                {data.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex items-start justify-between gap-4 text-[12px]"
                  >
                    <div>
                      <p className="font-medium text-[#151b26]">{log.summary}</p>
                      <p className="text-[#5b6472]">
                        {log.actor_name} · {log.action}
                      </p>
                    </div>
                    <span className="text-[#5b6472] tabular-nums whitespace-nowrap">
                      {new Date(log.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>
        </Reveal>
      )}
        </>
      ) : null}
    </div>
  );
}
