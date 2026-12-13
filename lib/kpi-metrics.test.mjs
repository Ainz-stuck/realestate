import test from "node:test";
import assert from "node:assert/strict";
import {
  buildActivityBuckets,
  buildFunnelStages,
  buildInventoryByType,
  computeDeltaPct,
  evaluateDashboardAlerts,
  formatWaitDuration,
  getManilaDateIso,
  getPeriodRange,
  parseDashboardPeriod,
  splitCurrentPrevious,
} from "./kpi-metrics.ts";

test("parseDashboardPeriod and getPeriodRange normalize inputs and window boundaries", () => {
  assert.equal(parseDashboardPeriod("7d"), "7d");
  assert.equal(parseDashboardPeriod("all"), "all");
  assert.equal(parseDashboardPeriod("invalid"), "30d");

  const now = new Date("2026-12-13T12:00:00.000Z");
  const r30 = getPeriodRange("30d", now);
  assert.equal(r30.days, 30);
  assert.ok(r30.currentStart && r30.previousStart);
  assert.equal(
    Math.round((now.getTime() - r30.currentStart.getTime()) / (24 * 60 * 60 * 1000)),
    30
  );
  assert.equal(
    Math.round(
      (r30.currentStart.getTime() - r30.previousStart.getTime()) / (24 * 60 * 60 * 1000)
    ),
    30
  );

  const rAll = getPeriodRange("all", now);
  assert.equal(rAll.currentStart, null);
});

test("computeDeltaPct handles positive, negative, zero baseline, and flat cases", () => {
  assert.deepEqual(computeDeltaPct(150, 100), { pct: 50, direction: "up" });
  assert.deepEqual(computeDeltaPct(75, 100), { pct: -25, direction: "down" });
  assert.deepEqual(computeDeltaPct(40, 0), { pct: 100, direction: "up" });
  assert.deepEqual(computeDeltaPct(0, 0), { pct: 0, direction: "flat" });
  assert.equal(formatWaitDuration(45), "45m");
  assert.equal(formatWaitDuration(95), "1h 35m");
});

test("buildInventoryByType aggregates absorption and flags low-stock properties", () => {
  const summary = buildInventoryByType([
    {
      property_slug: "the-albany",
      property_name: "The Albany",
      property_type: "Condominium",
      total_units: 100,
      available_units: 20,
      reserved_units: 10,
      sold_units: 70,
      available_value: 500_000_000,
      committed_value: 2_000_000_000,
    },
    {
      property_slug: "maple-grove",
      property_name: "Maple Grove",
      property_type: "House & Lot",
      total_units: 40,
      available_units: 30,
      reserved_units: 0,
      sold_units: 10,
      available_value: 300_000_000,
      committed_value: 100_000_000,
    },
  ]);

  assert.equal(summary.totalUnits, 140);
  assert.equal(summary.absorptionPct, 64.3);
  assert.equal(summary.byType.length, 2);
  assert.equal(summary.lowAvailabilityProperties.length, 1);
  assert.equal(summary.lowAvailabilityProperties[0].slug, "the-albany");
});

test("buildActivityBuckets excludes cancelled reservations and unverified payments", () => {
  const now = new Date("2026-12-13T12:00:00.000Z");
  const buckets = buildActivityBuckets({
    period: "7d",
    now,
    reservations: [
      { created_at: "2026-12-12T10:00:00.000Z", unit_price: 15_000_000, status: "Confirmed" },
      { created_at: "2026-12-12T11:00:00.000Z", unit_price: 99_000_000, status: "Cancelled" },
    ],
    payments: [
      { submitted_at: "2026-12-13T08:00:00.000Z", amount: 1_500_000, status: "Verified" },
      { submitted_at: "2026-12-13T09:00:00.000Z", amount: 500_000, status: "Pending Verification" },
    ],
  });

  assert.equal(buckets.length, 7);
  const totalRes = buckets.reduce((s, b) => s + b.reservations, 0);
  const totalPipe = buckets.reduce((s, b) => s + b.pipelineValue, 0);
  const totalPaid = buckets.reduce((s, b) => s + b.collectionsValue, 0);
  assert.equal(totalRes, 1);
  assert.equal(totalPipe, 15_000_000);
  assert.equal(totalPaid, 1_500_000);
});

test("buildFunnelStages and evaluateDashboardAlerts produce conversion steps and SLA alerts", () => {
  const funnel = buildFunnelStages([
    { label: "Viewings & Inquiries", count: 20 },
    { label: "Reservations", count: 5 },
    { label: "Verified Sales", count: 2 },
  ]);
  assert.equal(funnel[0].conversionFromPrevPct, null);
  assert.equal(funnel[1].conversionFromPrevPct, 25);
  assert.equal(funnel[2].conversionFromPrevPct, 40);

  const criticalAlerts = evaluateDashboardAlerts({
    role: "admin",
    unassignedInquiries: 2,
    oldestUnassignedMinutes: 45,
    openInquiries: 3,
    onlineAgents: 0,
    pendingPayments: 1,
    pendingReservations: 1,
  });
  assert.equal(criticalAlerts[0].id, "sla-breach");
  assert.equal(criticalAlerts[0].severity, "critical");
  assert.ok(criticalAlerts.some((a) => a.id === "no-agents-online"));
  assert.ok(criticalAlerts.some((a) => a.id === "pending-payments"));

  const healthy = evaluateDashboardAlerts({
    role: "agent",
    unassignedInquiries: 0,
    oldestUnassignedMinutes: 0,
    openInquiries: 0,
    onlineAgents: 1,
    pendingPayments: 0,
    pendingReservations: 0,
  });
  assert.equal(healthy.length, 1);
  assert.equal(healthy[0].severity, "healthy");
});

test("getManilaDateIso and splitCurrentPrevious handle UTC+8 boundaries and window splits", () => {
  // 20:00 UTC on Dec 13 is 04:00 AM Dec 14 in Asia/Manila
  const utcEvening = new Date("2026-12-13T20:00:00.000Z");
  assert.equal(getManilaDateIso(utcEvening), "2026-12-14");

  const range = getPeriodRange("7d", new Date("2026-12-14T00:00:00.000Z"));
  const rows = [
    { id: "cur", created_at: "2026-12-10T00:00:00.000Z" },
    { id: "prev", created_at: "2026-12-03T00:00:00.000Z" },
    { id: "old", created_at: "2026-11-15T00:00:00.000Z" },
    { id: "bad", created_at: "not-a-date" },
  ];
  const split = splitCurrentPrevious(
    rows,
    (r) => r.created_at,
    range.currentStart,
    range.previousStart
  );
  assert.deepEqual(split.current.map((r) => r.id), ["cur"]);
  assert.deepEqual(split.previous.map((r) => r.id), ["prev"]);

  const allSplit = splitCurrentPrevious(rows, (r) => r.created_at, null, null);
  assert.equal(allSplit.current.length, 4);
  assert.equal(allSplit.previous.length, 0);
});
