export type DashboardPeriod = "7d" | "30d" | "90d" | "all";

export interface InventorySummaryRow {
  property_slug: string;
  property_name: string;
  property_type: string;
  total_units: number;
  available_units: number;
  reserved_units: number;
  sold_units: number;
  available_value: number;
  committed_value: number;
}

export interface KpiDelta {
  pct: number | null;
  direction: "up" | "down" | "flat" | "none";
}

export interface ActivityBucket {
  label: string;
  reservations: number;
  pipelineValue: number;
  collectionsValue: number;
}

export interface InventoryTypeBreakdown {
  type: string;
  total: number;
  available: number;
  reserved: number;
  sold: number;
  absorptionPct: number;
}

export interface FunnelStage {
  label: string;
  count: number;
  conversionFromPrevPct: number | null;
}

export interface DashboardAlert {
  id: string;
  severity: "critical" | "warning" | "healthy";
  title: string;
  detail: string;
  href: string;
  ctaLabel: string;
}

export function parseDashboardPeriod(raw: string | null | undefined): DashboardPeriod {
  if (raw === "7d" || raw === "30d" || raw === "90d" || raw === "all") {
    return raw;
  }
  return "30d";
}

export function getManilaDateIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function splitCurrentPrevious<T>(
  rows: T[],
  getDate: (row: T) => string,
  currentStart: Date | null,
  previousStart: Date | null
): { current: T[]; previous: T[] } {
  if (!currentStart || !previousStart) {
    return { current: rows, previous: [] };
  }
  const curMs = currentStart.getTime();
  const prevMs = previousStart.getTime();
  const current: T[] = [];
  const previous: T[] = [];
  for (const row of rows) {
    const t = new Date(getDate(row)).getTime();
    if (!Number.isFinite(t)) continue;
    if (t >= curMs) current.push(row);
    else if (t >= prevMs) previous.push(row);
  }
  return { current, previous };
}

export function getPeriodRange(
  period: DashboardPeriod,
  now: Date = new Date()
): {
  period: DashboardPeriod;
  days: number | null;
  currentStart: Date | null;
  previousStart: Date | null;
} {
  const days =
    period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : null;
  if (!days) {
    return { period, days: null, currentStart: null, previousStart: null };
  }
  const dayMs = 24 * 60 * 60 * 1000;
  const currentStart = new Date(now.getTime() - days * dayMs);
  const previousStart = new Date(now.getTime() - days * 2 * dayMs);
  return { period, days, currentStart, previousStart };
}

export function computeDeltaPct(current: number, previous: number): KpiDelta {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) {
    return { pct: null, direction: "none" };
  }
  if (previous === 0) {
    if (current === 0) return { pct: 0, direction: "flat" };
    return { pct: 100, direction: "up" };
  }
  const raw = ((current - previous) / Math.abs(previous)) * 100;
  const pct = Math.round(raw * 10) / 10;
  if (Math.abs(pct) < 0.1) return { pct: 0, direction: "flat" };
  return { pct, direction: pct > 0 ? "up" : "down" };
}

export function formatWaitDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "0m";
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const hours = Math.floor(minutes / 60);
  const rem = Math.round(minutes % 60);
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
}

export function buildInventoryByType(rows: InventorySummaryRow[]): {
  totalUnits: number;
  availableUnits: number;
  reservedUnits: number;
  soldUnits: number;
  availableValue: number;
  committedValue: number;
  absorptionPct: number;
  byType: InventoryTypeBreakdown[];
  lowAvailabilityProperties: {
    slug: string;
    name: string;
    available: number;
    total: number;
    availablePct: number;
  }[];
} {
  const groups = new Map<string, InventoryTypeBreakdown>();
  let totalUnits = 0;
  let availableUnits = 0;
  let reservedUnits = 0;
  let soldUnits = 0;
  let availableValue = 0;
  let committedValue = 0;
  const lowAvailabilityProperties: {
    slug: string;
    name: string;
    available: number;
    total: number;
    availablePct: number;
  }[] = [];

  for (const row of rows) {
    const t = row.property_type || "Condominium";
    const entry = groups.get(t) ?? {
      type: t,
      total: 0,
      available: 0,
      reserved: 0,
      sold: 0,
      absorptionPct: 0,
    };
    const rowTotal = Number(row.total_units) || 0;
    const rowAvail = Number(row.available_units) || 0;
    const rowRes = Number(row.reserved_units) || 0;
    const rowSold = Number(row.sold_units) || 0;

    entry.total += rowTotal;
    entry.available += rowAvail;
    entry.reserved += rowRes;
    entry.sold += rowSold;
    groups.set(t, entry);

    totalUnits += rowTotal;
    availableUnits += rowAvail;
    reservedUnits += rowRes;
    soldUnits += rowSold;
    availableValue += Number(row.available_value) || 0;
    committedValue += Number(row.committed_value) || 0;

    if (rowTotal > 0) {
      const availPct = Math.round((rowAvail / rowTotal) * 100);
      if (availPct <= 25) {
        lowAvailabilityProperties.push({
          slug: row.property_slug,
          name: row.property_name,
          available: rowAvail,
          total: rowTotal,
          availablePct: availPct,
        });
      }
    }
  }

  const byType = Array.from(groups.values()).map((g) => ({
    ...g,
    absorptionPct:
      g.total > 0 ? Math.round(((g.reserved + g.sold) / g.total) * 1000) / 10 : 0,
  }));

  const absorptionPct =
    totalUnits > 0
      ? Math.round(((reservedUnits + soldUnits) / totalUnits) * 1000) / 10
      : 0;

  return {
    totalUnits,
    availableUnits,
    reservedUnits,
    soldUnits,
    availableValue,
    committedValue,
    absorptionPct,
    byType,
    lowAvailabilityProperties,
  };
}

export function buildActivityBuckets(params: {
  period: DashboardPeriod;
  reservations: { created_at: string; unit_price: number; status: string }[];
  payments: { submitted_at: string; amount: number; status: string }[];
  now?: Date;
}): ActivityBucket[] {
  const now = params.now ?? new Date();
  const bucketCount = params.period === "7d" ? 7 : 6;
  const spanDays =
    params.period === "7d"
      ? 1
      : params.period === "30d"
      ? 5
      : params.period === "90d"
      ? 15
      : 30;
  const dayMs = 24 * 60 * 60 * 1000;
  const spanMs = spanDays * dayMs;
  const startMs = now.getTime() - bucketCount * spanMs;

  const buckets: ActivityBucket[] = Array.from({ length: bucketCount }, (_, i) => {
    const bucketDate = new Date(startMs + (i + 1) * spanMs);
    const label = bucketDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "Asia/Manila",
    });
    return { label, reservations: 0, pipelineValue: 0, collectionsValue: 0 };
  });

  for (const r of params.reservations) {
    if (r.status === "Cancelled") continue;
    const t = new Date(r.created_at).getTime();
    if (!Number.isFinite(t) || t < startMs || t > now.getTime() + 60_000) continue;
    const idx = Math.min(
      bucketCount - 1,
      Math.max(0, Math.floor((t - startMs) / spanMs))
    );
    buckets[idx].reservations += 1;
    buckets[idx].pipelineValue += Number(r.unit_price) || 0;
  }

  for (const p of params.payments) {
    if (p.status !== "Verified") continue;
    const t = new Date(p.submitted_at).getTime();
    if (!Number.isFinite(t) || t < startMs || t > now.getTime() + 60_000) continue;
    const idx = Math.min(
      bucketCount - 1,
      Math.max(0, Math.floor((t - startMs) / spanMs))
    );
    buckets[idx].collectionsValue += Number(p.amount) || 0;
  }

  return buckets;
}

export function buildFunnelStages(stages: { label: string; count: number }[]): FunnelStage[] {
  return stages.map((stage, idx) => {
    if (idx === 0) {
      return { ...stage, conversionFromPrevPct: null };
    }
    const prev = stages[idx - 1].count;
    const conversionFromPrevPct =
      prev > 0 ? Math.min(100, Math.round((stage.count / prev) * 1000) / 10) : 0;
    return { ...stage, conversionFromPrevPct };
  });
}

export function evaluateDashboardAlerts(input: {
  role: "admin" | "agent";
  unassignedInquiries: number;
  oldestUnassignedMinutes: number;
  openInquiries: number;
  onlineAgents: number;
  pendingPayments: number;
  pendingReservations: number;
  lowAvailabilityCount?: number;
}): DashboardAlert[] {
  const alerts: DashboardAlert[] = [];

  if (input.unassignedInquiries > 0 && input.oldestUnassignedMinutes >= 30) {
    alerts.push({
      id: "sla-breach",
      severity: "critical",
      title: `Inquiry SLA Alert (${formatWaitDuration(input.oldestUnassignedMinutes)} wait)`,
      detail: `${input.unassignedInquiries} unassigned customer thread(s) waiting over 30 minutes.`,
      href: "/admin/inquiries",
      ctaLabel: "Claim Queue",
    });
  } else if (input.unassignedInquiries > 0) {
    alerts.push({
      id: "unassigned-queue",
      severity: "warning",
      title: `${input.unassignedInquiries} Unassigned Inquiry Thread${input.unassignedInquiries > 1 ? "s" : ""}`,
      detail: `Oldest customer message waiting ${formatWaitDuration(input.oldestUnassignedMinutes)}.`,
      href: "/admin/inquiries",
      ctaLabel: "Open Inbox",
    });
  }

  if (input.role === "admin" && input.openInquiries > 0 && input.onlineAgents === 0) {
    alerts.push({
      id: "no-agents-online",
      severity: "critical",
      title: "Zero Specialists Online",
      detail: `${input.openInquiries} open inquiry thread(s) with no agent status marked Online.`,
      href: "/admin/users",
      ctaLabel: "Check Roster",
    });
  }

  if (input.role === "admin" && input.pendingPayments > 0) {
    alerts.push({
      id: "pending-payments",
      severity: "warning",
      title: `${input.pendingPayments} Payment${input.pendingPayments > 1 ? "s" : ""} Awaiting Verification`,
      detail: "Review deposit proofs to confirm reservations and mark units Sold.",
      href: "/admin/payments",
      ctaLabel: "Verify Payments",
    });
  }

  if (input.role === "admin" && input.pendingReservations > 0) {
    alerts.push({
      id: "pending-reservations",
      severity: "warning",
      title: `${input.pendingReservations} Reservation${input.pendingReservations > 1 ? "s" : ""} Pending Confirmation`,
      detail: "Confirm buyer documents or assign a specialist.",
      href: "/admin/reservations",
      ctaLabel: "Review Bookings",
    });
  }

  if (input.role === "admin" && (input.lowAvailabilityCount ?? 0) > 0) {
    alerts.push({
      id: "low-inventory",
      severity: "warning",
      title: `${input.lowAvailabilityCount} Property Below 25% Available Stock`,
      detail: "Inspect unit allocations across Condo, House & Lot, and Commercial projects.",
      href: "/admin/inventory",
      ctaLabel: "Inspect Stock",
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: "all-clear",
      severity: "healthy",
      title: "Operations Healthy",
      detail:
        input.role === "admin"
          ? "No unassigned SLA breaches, pending payment backlogs, or inventory warnings."
          : "No unassigned customer inquiries waiting in queue.",
      href: "/admin/inquiries",
      ctaLabel: "Open Inbox",
    });
  }

  return alerts;
}
