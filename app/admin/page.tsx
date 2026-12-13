"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePortal } from "@/components/portal-provider";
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
import { BezelCard, MagneticLink, SPRING_EASE } from "@/components/luxury-primitives";
import {
  ArrowsClockwise,
  CalendarBlank,
  ChartBar,
  ChatCircle,
  CheckCircle,
  ClipboardText,
  CreditCard,
  Info,
  TrendDown,
  TrendUp,
  UsersThree,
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
  { value: "all", label: "All Time" },
];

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
      ? "bg-[#5b6d5b]/35 text-[#c7e6c7]"
      : "bg-[#eef4ee] text-[#3f573f]"
    : isDown
    ? dark
      ? "bg-[#9f2f2f]/35 text-[#ffd2d2]"
      : "bg-[#f8e6e4] text-[#9f2f2f]"
    : dark
    ? "bg-white/10 text-white/70"
    : "bg-[#f3f1ec] text-[#5b6472]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}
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
        className={`w-5 h-5 rounded-full inline-flex items-center justify-center cursor-pointer ${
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
          className="absolute right-0 top-6 z-20 w-56 rounded-xl bg-[#151b26] text-white p-2.5 text-[11px] leading-[1.4] shadow-xl ring-1 ring-white/15 pointer-events-none"
        >
          {formula}
        </span>
      )}
    </span>
  );
}

export default function AdminOverviewPage() {
  const { userName, userRole, properties } = usePortal();
  const [period, setPeriod] = useState<DashboardPeriod>("30d");
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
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
  const firstName = userName.split(/\s+/)[0] || "Team";
  const propName = (slug: string) =>
    properties.find((p) => p.slug === slug)?.name ?? slug;

  const updatedLabel = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "--:--:--";

  const activityTrend = data?.activityTrend ?? [];
  const maxTrendValue = Math.max(
    1,
    ...activityTrend.map((b) => Math.max(b.pipelineValue, b.collectionsValue))
  );
  const maxTrendCount = Math.max(1, ...activityTrend.map((b) => b.reservations));
  const funnelStages = data?.funnel ?? [];
  const maxFunnelCount = Math.max(1, ...funnelStages.map((s) => s.count));

  return (
    <div className="space-y-7">
      {/* Header + Period Selector + Live Sync Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-[36px] sm:text-[44px] leading-[1.06] text-[#151b26]">
            {isAdmin ? "Operations " : "Specialist Desk, "}
            <span className="italic text-[#785921]">
              {isAdmin ? "KPI Overview" : `${firstName}.`}
            </span>
          </h1>
          <p className="text-[14px] text-[#5b6472] mt-1">
            {isAdmin
              ? "Executive pipeline, cash verification, unit absorption, and live customer SLA telemetry."
              : "Your real-time inquiry queue, scheduled showroom viewings, and assigned reservation funnel."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="KPI timeframe"
            className="inline-flex items-center rounded-full bg-white ring-1 ring-[#151b26]/10 p-1"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPeriod(opt.value)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.04em] cursor-pointer ${SPRING_EASE} ${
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
            className="h-9 px-3.5 rounded-full bg-white ring-1 ring-[#151b26]/10 hover:ring-[#b5945b] inline-flex items-center gap-2 text-[11px] font-medium text-[#5b6472] hover:text-[#151b26] cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#5b6d5b]" />
            <span>Live · {updatedLabel}</span>
            <ArrowsClockwise
              size={13}
              weight="light"
              className={refreshing ? "animate-spin text-[#785921]" : ""}
            />
          </button>

          <MagneticLink href="/admin/inquiries" variant="primary">
            Open Live Inbox
          </MagneticLink>
          {isAdmin && (
            <MagneticLink href="/admin/properties" variant="outline">
              Manage Catalog
            </MagneticLink>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/35 p-4 text-[13px] text-[#785921]">
          {error}
        </div>
      )}

      {/* Actionable Threshold Alerts */}
      {Boolean(data?.alerts?.length) && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {data?.alerts?.map((alert) => {
            const tone =
              alert.severity === "critical"
                ? "bg-[#f8e6e4] ring-[#9f2f2f]/25 text-[#7c2323]"
                : alert.severity === "warning"
                ? "bg-[#f8f4ec] ring-[#b5945b]/35 text-[#785921]"
                : "bg-[#eef4ee] ring-[#5b6d5b]/30 text-[#3f573f]";
            return (
              <Link
                key={alert.id}
                href={alert.href}
                className={`rounded-2xl ring-1 px-4 py-3 flex items-start justify-between gap-3 hover:opacity-90 ${SPRING_EASE} ${tone}`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {alert.severity === "healthy" ? (
                    <CheckCircle size={17} weight="light" className="shrink-0 mt-0.5" />
                  ) : (
                    <WarningCircle size={17} weight="light" className="shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold leading-tight">
                      {alert.title}
                    </p>
                    <p className="text-[11px] opacity-85 mt-0.5 truncate">
                      {alert.detail}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold whitespace-nowrap underline mt-0.5">
                  {alert.ctaLabel} →
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Headline KPI Row */}
      {isAdmin ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          <BezelCard variant="dark" innerClassName="p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#d4bc8b]">
                Reservation Pipeline
              </span>
              <div className="flex items-center gap-1.5">
                <DeltaBadge delta={data?.deltas?.pipelineValue} dark />
                <FormulaHint
                  formula="Sum of unit_price across non-Cancelled reservations created in the selected timeframe, compared against the prior equal period."
                  dark
                />
                <ClipboardText size={17} weight="light" className="text-[#d4bc8b]" />
              </div>
            </div>
            <p className="font-price text-[28px] leading-none text-white mb-2">
              {loading ? "..." : formatPeso(data?.kpis.pipelineValue ?? 0)}
            </p>
            <div className="flex items-center justify-between text-[12px] text-white/65">
              <span>{data?.kpis.pipelineReservations ?? 0} active bookings in period</span>
              <Link href="/admin/reservations" className="text-[#d4bc8b] hover:underline">
                View →
              </Link>
            </div>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Verified Collections
              </span>
              <div className="flex items-center gap-1.5">
                <DeltaBadge delta={data?.deltas?.verifiedCollections} />
                <FormulaHint formula="Sum of payment amounts with status Verified submitted in the selected timeframe." />
                <CreditCard size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[28px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : formatPeso(data?.kpis.verifiedCollections ?? 0)}
            </p>
            <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
              <span>{data?.kpis.verifiedPaymentsCount ?? 0} verified receipts posted</span>
              <Link href="/admin/payments" className="font-medium text-[#785921] hover:underline">
                Ledger →
              </Link>
            </div>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Portfolio Absorption
              </span>
              <div className="flex items-center gap-1.5">
                <FormulaHint formula="Percentage of all seeded/live units currently marked Reserved or Sold across 14 properties." />
                <ChartBar size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[28px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : `${data?.kpis.absorptionPct ?? 0}%`}
            </p>
            <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
              <span>
                {data?.kpis.availableUnits ?? 0} of {data?.kpis.totalUnits ?? 0} units available
              </span>
              <Link href="/admin/inventory" className="font-medium text-[#785921] hover:underline">
                Stock →
              </Link>
            </div>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Unassigned Inquiries &amp; SLA
              </span>
              <div className="flex items-center gap-1.5">
                <FormulaHint formula="Open support_threads with assigned_agent_id IS NULL, plus age since last update on the oldest waiting buyer." />
                <ChatCircle size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[28px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.unassignedInquiries ?? 0}
              {(data?.kpis.unassignedInquiries ?? 0) > 0 && (
                <span className="ml-2 text-[13px] font-sans font-medium text-[#785921]">
                  (Oldest {formatWaitDuration(data?.kpis.oldestUnassignedMinutes ?? 0)})
                </span>
              )}
            </p>
            <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
              <span>
                {data?.kpis.openInquiries ?? 0} open threads · {data?.kpis.onlineAgents ?? 0}/
                {data?.kpis.totalAgents ?? 0} agents online
              </span>
              <Link href="/admin/inquiries" className="font-medium text-[#785921] hover:underline">
                Inbox →
              </Link>
            </div>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Pending Verifications
              </span>
              <div className="flex items-center gap-1.5">
                <FormulaHint formula="Combined count of payments and reservations currently in Pending Verification status." />
                <CreditCard size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[28px] leading-none text-[#151b26] mb-2">
              {loading
                ? "..."
                : (data?.kpis.pendingPayments ?? 0) +
                  (data?.kpis.pendingReservations ?? 0)}
            </p>
            <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
              <span>
                {data?.kpis.pendingPayments ?? 0} payments · {data?.kpis.pendingReservations ?? 0}{" "}
                reservations
              </span>
              <Link href="/admin/payments" className="font-medium text-[#785921] hover:underline">
                Review →
              </Link>
            </div>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Upcoming Viewings
              </span>
              <div className="flex items-center gap-1.5">
                <DeltaBadge delta={data?.deltas?.periodViewings} />
                <FormulaHint formula="Pending and Confirmed viewing requests scheduled from today forward; delta compares new viewing bookings in the period." />
                <CalendarBlank size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[28px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.upcomingViewings ?? 0}
            </p>
            <div className="flex items-center justify-between text-[12px] text-[#5b6472]">
              <span>{data?.kpis.periodViewings ?? 0} booked in selected period</span>
              <Link href="/admin/viewings" className="font-medium text-[#785921] hover:underline">
                Schedule →
              </Link>
            </div>
          </BezelCard>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <BezelCard variant="dark" innerClassName="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#d4bc8b]">
                My Active Threads
              </span>
              <div className="flex items-center gap-1.5">
                <FormulaHint
                  formula="Open support threads currently assigned to your specialist account."
                  dark
                />
                <ChatCircle size={17} weight="light" className="text-[#d4bc8b]" />
              </div>
            </div>
            <p className="font-price text-[30px] leading-none text-white mb-2">
              {loading ? "..." : data?.kpis.myOpenThreads ?? 0}
            </p>
            <Link href="/admin/inquiries" className="text-[12px] text-[#d4bc8b] hover:underline">
              Reply to customers →
            </Link>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Unassigned Queue
              </span>
              <div className="flex items-center gap-1.5">
                <FormulaHint formula="Open inquiries waiting to be claimed, plus oldest wait duration." />
                <UsersThree size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.unassignedInquiries ?? 0}
            </p>
            <p className="text-[12px] text-[#5b6472]">
              {(data?.kpis.unassignedInquiries ?? 0) > 0
                ? `Oldest wait: ${formatWaitDuration(data?.kpis.oldestUnassignedMinutes ?? 0)}`
                : "Queue clear"}
            </p>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                My Viewings
              </span>
              <div className="flex items-center gap-1.5">
                <DeltaBadge delta={data?.deltas?.myViewings} />
                <FormulaHint formula="Your assigned Pending or Confirmed viewings from today forward." />
                <CalendarBlank size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.myUpcomingViewings ?? 0}
            </p>
            <Link
              href="/admin/viewings"
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              Manage schedule →
            </Link>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                My Period Pipeline
              </span>
              <div className="flex items-center gap-1.5">
                <DeltaBadge delta={data?.deltas?.myPipelineValue} />
                <FormulaHint formula="Non-cancelled reservation value assigned to you in the selected timeframe." />
                <ClipboardText size={17} weight="light" className="text-[#785921]" />
              </div>
            </div>
            <p className="font-price text-[26px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : formatPeso(data?.kpis.myPipelineValue ?? 0)}
            </p>
            <p className="text-[12px] text-[#5b6472]">
              {data?.kpis.myAssignedReservations ?? 0} active assigned bookings
            </p>
          </BezelCard>
        </div>
      )}

      {/* Visual Analytics Row: Activity Trend + Portfolio Absorption / Conversion Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <BezelCard
          variant="light"
          className="lg:col-span-6"
          innerClassName="p-6 sm:p-7"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-[24px] text-[#151b26]">
                Pipeline &amp; Booking Activity
              </h2>
              <p className="text-[12px] text-[#5b6472]">
                Reservation value and verified collections across time buckets
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#5b6472]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#151b26]" />
                Pipeline
              </span>
              {isAdmin && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#b5945b]" />
                  Verified
                </span>
              )}
            </div>
          </div>

          <div
            className={`grid ${
              activityTrend.length === 7 ? "grid-cols-7" : "grid-cols-6"
            } gap-2 sm:gap-3 items-end h-[170px] pt-4 border-b border-[#151b26]/[0.08] pb-3`}
          >
            {activityTrend.map((b, idx) => {
              const hasAnyValue = maxTrendValue > 1;
              const pipePct = hasAnyValue
                ? Math.max(b.pipelineValue > 0 ? 12 : 4, Math.round((b.pipelineValue / maxTrendValue) * 100))
                : Math.max(b.reservations > 0 ? 16 : 4, Math.round((b.reservations / maxTrendCount) * 100));
              const colPct = hasAnyValue
                ? Math.max(b.collectionsValue > 0 ? 12 : 0, Math.round((b.collectionsValue / maxTrendValue) * 100))
                : 0;
              return (
                <div
                  key={`${b.label}-${idx}`}
                  title={`${b.label}: ${b.reservations} reservation(s), ${formatPeso(b.pipelineValue)} pipeline, ${formatPeso(b.collectionsValue)} verified`}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[10px] font-price text-[#5b6472]">
                    {b.reservations > 0 ? b.reservations : ""}
                  </span>
                  <div className="w-full flex items-end justify-center gap-1 h-[120px]">
                    <div
                      style={{ height: `${pipePct}%` }}
                      className="w-3 sm:w-4 rounded-t-md bg-[#151b26]/85 transition-all"
                    />
                    {isAdmin && colPct > 0 && (
                      <div
                        style={{ height: `${colPct}%` }}
                        className="w-3 sm:w-4 rounded-t-md bg-[#b5945b] transition-all"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div
            className={`grid ${
              activityTrend.length === 7 ? "grid-cols-7" : "grid-cols-6"
            } gap-2 sm:gap-3 pt-2`}
          >
            {activityTrend.map((b, idx) => (
              <span
                key={`lbl-${b.label}-${idx}`}
                className="text-center text-[10px] text-[#5b6472] truncate"
              >
                {b.label}
              </span>
            ))}
          </div>
        </BezelCard>

        <BezelCard
          variant="light"
          className="lg:col-span-6"
          innerClassName="p-6 sm:p-7 space-y-6"
        >
          {isAdmin && (data?.inventoryByType?.length ?? 0) > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-[24px] text-[#151b26]">
                  Inventory Absorption by Type
                </h2>
                <Link
                  href="/admin/inventory"
                  className="text-[12px] font-medium text-[#785921] hover:underline"
                >
                  Inspect Units →
                </Link>
              </div>
              <div className="space-y-3">
                {data?.inventoryByType?.map((seg) => {
                  const soldPct = seg.total > 0 ? (seg.sold / seg.total) * 100 : 0;
                  const resPct = seg.total > 0 ? (seg.reserved / seg.total) * 100 : 0;
                  return (
                    <div key={seg.type}>
                      <div className="flex items-center justify-between text-[12px] mb-1">
                        <span className="font-medium text-[#151b26]">{seg.type}</span>
                        <span className="text-[#5b6472]">
                          <strong className="font-price text-[#151b26]">
                            {seg.absorptionPct}%
                          </strong>{" "}
                          committed ({seg.sold} sold · {seg.reserved} reserved ·{" "}
                          {seg.available} open)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#efeee9] overflow-hidden flex">
                        {soldPct > 0 && (
                          <div
                            style={{ width: `${soldPct}%` }}
                            className="h-full bg-[#151b26]"
                          />
                        )}
                        {resPct > 0 && (
                          <div
                            style={{ width: `${resPct}%` }}
                            className="h-full bg-[#b5945b]"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-display text-[20px] text-[#151b26] mb-3">
              Buyer Conversion Funnel
            </h3>
            <div className="space-y-2.5">
              {funnelStages.map((stage) => {
                const widthPct =
                  stage.count > 0
                    ? Math.max(8, Math.round((stage.count / maxFunnelCount) * 100))
                    : 4;
                return (
                  <div key={stage.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#5b6472]">{stage.label}</span>
                      <span className="font-price text-[#151b26]">
                        {stage.count}
                        {stage.conversionFromPrevPct !== null && (
                          <span className="ml-2 text-[11px] font-sans text-[#785921]">
                            ({stage.conversionFromPrevPct}% step conv.)
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#f3ece0] overflow-hidden">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-[#b5945b]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </BezelCard>
      </div>

      {/* Lower Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <BezelCard
          variant="light"
          className="lg:col-span-7"
          innerClassName="p-6 sm:p-7"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-[26px] text-[#151b26]">
              Latest Customer Inquiries
            </h2>
            <Link
              href="/admin/inquiries"
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              Open Inbox →
            </Link>
          </div>
          {!data?.recentInquiries?.length ? (
            <p className="text-[13px] text-[#5b6472] py-8 text-center">
              No customer inquiries yet. New messages from `/support` will stream here in real time.
            </p>
          ) : (
            <div className="divide-y divide-[#151b26]/[0.07]">
              {data.recentInquiries.map((thread) => (
                <Link
                  key={thread.id}
                  href={`/admin/inquiries?thread=${thread.id}`}
                  className={`py-3.5 flex items-center justify-between gap-4 hover:bg-[#fdfbf7] px-2 rounded-xl ${SPRING_EASE}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-[13px] font-semibold text-[#151b26] truncate">
                        {thread.customer_name || "Buyer"}
                      </p>
                      <span className="rounded-full bg-[#f8f4ec] px-2.5 py-0.5 text-[10px] font-medium text-[#785921]">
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
                        : "bg-[#eef4ee] text-[#5b6d5b]"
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
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-[26px] text-[#151b26]">
              {isAdmin ? "Recent Reservations" : "Upcoming Viewings"}
            </h2>
            <Link
              href={isAdmin ? "/admin/reservations" : "/admin/viewings"}
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              View All →
            </Link>
          </div>
          {isAdmin ? (
            !data?.recentReservations?.length ? (
              <p className="text-[13px] text-[#5b6472] py-8 text-center">
                No reservation requests recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[#151b26]/[0.07]">
                {data.recentReservations.map((res) => (
                  <div
                    key={res.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#151b26] truncate">
                        {res.reference_no} · {propName(res.property_slug)}
                      </p>
                      <p className="text-[12px] text-[#5b6472]">
                        Unit{" "}
                        {(Array.isArray(res.units)
                          ? res.units[0]?.unit_code
                          : res.units?.unit_code) ?? res.unit_id}{" "}
                        ·{" "}
                        <span className="font-price text-[#151b26]">
                          {formatPeso(Number(res.unit_price) || 0)}
                        </span>
                      </p>
                    </div>
                    <span className="rounded-full bg-[#f8f4ec] px-2.5 py-1 text-[10px] font-medium text-[#785921] shrink-0">
                      {res.status}
                    </span>
                  </div>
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
                <div
                  key={v.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-[#151b26]">
                      {propName(v.property_slug)}
                    </p>
                    <p className="text-[12px] text-[#5b6472]">
                      {v.preferred_date} · {v.preferred_time} ({v.visit_mode})
                    </p>
                  </div>
                  <span className="rounded-full bg-[#eef4ee] px-2.5 py-1 text-[10px] font-medium text-[#5b6d5b]">
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </BezelCard>
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <BezelCard
            variant="light"
            className="lg:col-span-5"
            innerClassName="p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[24px] text-[#151b26]">
                Specialist Roster
              </h2>
              <Link
                href="/admin/users"
                className="text-[12px] font-medium text-[#785921] hover:underline"
              >
                Manage Agents →
              </Link>
            </div>
            {!data?.agents?.length ? (
              <p className="text-[13px] text-[#5b6472] py-6">
                No agent accounts yet. Create your first specialist in Agents &amp; Customers.
              </p>
            ) : (
              <div className="space-y-3">
                {data.agents.map((ag) => (
                  <div
                    key={ag.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-4 py-3"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#151b26]">
                        {`${ag.first_name} ${ag.last_name}`.trim() || "Agent"}
                      </p>
                      <p className="text-[11px] text-[#5b6472]">{ag.agent_title}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        ag.agent_online
                          ? "bg-[#eef4ee] text-[#5b6d5b]"
                          : "bg-[#efeee9] text-[#5b6472]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          ag.agent_online ? "bg-[#5b6d5b]" : "bg-[#b5945b]"
                        }`}
                      />
                      {ag.agent_online ? "Online" : "Away"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>

          <BezelCard
            variant="light"
            className="lg:col-span-7"
            innerClassName="p-6 sm:p-7"
          >
            <h2 className="font-display text-[24px] text-[#151b26] mb-4">
              Audit Activity
            </h2>
            {!data?.auditLogs?.length ? (
              <p className="text-[13px] text-[#5b6472] py-6">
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
                    <span className="text-[#5b6472] whitespace-nowrap">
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
        </div>
      )}
    </div>
  );
}
