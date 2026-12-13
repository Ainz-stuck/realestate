import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/admin-auth";
import {
  buildActivityBuckets,
  buildFunnelStages,
  buildInventoryByType,
  computeDeltaPct,
  evaluateDashboardAlerts,
  getManilaDateIso,
  getPeriodRange,
  parseDashboardPeriod,
  splitCurrentPrevious,
  type InventorySummaryRow,
} from "@/lib/kpi-metrics";

export async function GET(request: Request) {
  const auth = await requireStaffSession(["admin", "agent"]);
  if (auth.error) return auth.error;
  const { session } = auth;
  const { adminClient, role, userId } = session;

  const { searchParams } = new URL(request.url);
  const period = parseDashboardPeriod(searchParams.get("period"));
  const now = new Date();
  const { currentStart, previousStart } = getPeriodRange(period, now);
  const sinceIso = previousStart?.toISOString() ?? null;
  const todayIso = getManilaDateIso(now);

  try {
    if (role === "admin") {
      // shortcut: caps period=all scan at 5,000 rows per table; replace with SQL aggregation RPC if volume exceeds 5k rows
      let resQuery = adminClient
        .from("reservations")
        .select("id, unit_price, status, created_at")
        .limit(5000);
      let payQuery = adminClient
        .from("payments")
        .select("id, amount, status, submitted_at, verified_at")
        .limit(5000);
      let viewQuery = adminClient
        .from("viewing_requests")
        .select("id, status, created_at")
        .limit(5000);

      if (sinceIso) {
        resQuery = resQuery.gte("created_at", sinceIso);
        payQuery = payQuery.gte("submitted_at", sinceIso);
        viewQuery = viewQuery.gte("created_at", sinceIso);
      }

      const [
        invRpcRes,
        resRowsRes,
        payRowsRes,
        viewRowsRes,
        pendingResCount,
        pendingPayCount,
        unassignedThreadsRes,
        openThreadsCount,
        upcomingViewingsCount,
        threadsCreatedRes,
        recentReservationsRes,
        recentThreadsRes,
        agentsRes,
        logsRes,
      ] = await Promise.all([
        adminClient.rpc("get_admin_inventory_summary"),
        resQuery,
        payQuery,
        viewQuery,
        adminClient
          .from("reservations")
          .select("id", { count: "exact", head: true })
          .eq("status", "Pending Verification"),
        adminClient
          .from("payments")
          .select("id", { count: "exact", head: true })
          .eq("status", "Pending Verification"),
        adminClient
          .from("support_threads")
          .select("id, updated_at")
          .is("assigned_agent_id", null)
          .eq("status", "Open")
          .order("updated_at", { ascending: true }),
        adminClient
          .from("support_threads")
          .select("id", { count: "exact", head: true })
          .eq("status", "Open"),
        adminClient
          .from("viewing_requests")
          .select("id", { count: "exact", head: true })
          .in("status", ["Pending", "Confirmed"])
          .gte("preferred_date", todayIso),
        currentStart
          ? adminClient
              .from("support_threads")
              .select("id", { count: "exact", head: true })
              .gte("created_at", currentStart.toISOString())
          : adminClient
              .from("support_threads")
              .select("id", { count: "exact", head: true }),
        adminClient
          .from("reservations")
          .select(
            "id, reference_no, property_slug, unit_id, unit_price, status, created_at, first_name, last_name, units(unit_code)"
          )
          .order("created_at", { ascending: false })
          .limit(6),
        adminClient
          .from("support_threads")
          .select(
            "id, customer_name, property_slug, assigned_agent_id, status, priority, last_message_preview, updated_at"
          )
          .order("updated_at", { ascending: false })
          .limit(6),
        adminClient
          .from("profiles")
          .select("id, first_name, last_name, email, agent_title, agent_online, is_active")
          .eq("role", "agent")
          .order("first_name", { ascending: true }),
        adminClient
          .from("audit_logs")
          .select("id, actor_name, actor_role, action, entity_type, summary, created_at")
          .order("created_at", { ascending: false })
          .limit(12),
      ]);

      const firstQueryError = [
        invRpcRes.error,
        resRowsRes.error,
        payRowsRes.error,
        viewRowsRes.error,
        pendingResCount.error,
        pendingPayCount.error,
        unassignedThreadsRes.error,
        openThreadsCount.error,
        upcomingViewingsCount.error,
        threadsCreatedRes.error,
        recentReservationsRes.error,
        recentThreadsRes.error,
        agentsRes.error,
        logsRes.error,
      ].find(Boolean);
      if (firstQueryError) {
        return NextResponse.json({ error: firstQueryError.message }, { status: 500 });
      }

      const invRows = (invRpcRes.data ?? []) as InventorySummaryRow[];
      const inventory = buildInventoryByType(invRows);

      const agentQueryError = [
      myOpenCount.error,
      unassignedThreadsRes.error,
      myUpcomingCount.error,
      myResTotalCount.error,
      myResRowsRes.error,
      myViewRowsRes.error,
      recentThreadsRes.error,
      recentViewingsRes.error,
      recentResRes.error,
    ].find(Boolean);
    if (agentQueryError) {
      return NextResponse.json({ error: agentQueryError.message }, { status: 500 });
    }

    const resSplit = splitCurrentPrevious(
        resRowsRes.data ?? [],
        (r) => String(r.created_at),
        currentStart,
        previousStart
      );
      const paySplit = splitCurrentPrevious(
        payRowsRes.data ?? [],
        (p) => String(p.submitted_at),
        currentStart,
        previousStart
      );
      const viewSplit = splitCurrentPrevious(
        viewRowsRes.data ?? [],
        (v) => String(v.created_at),
        currentStart,
        previousStart
      );

      const activeResCurrent = resSplit.current.filter((r) => r.status !== "Cancelled");
      const activeResPrev = resSplit.previous.filter((r) => r.status !== "Cancelled");
      const pipelineValue = activeResCurrent.reduce(
        (s, r) => s + (Number(r.unit_price) || 0),
        0
      );
      const prevPipelineValue = activeResPrev.reduce(
        (s, r) => s + (Number(r.unit_price) || 0),
        0
      );

      const verifiedPayCurrent = paySplit.current.filter((p) => p.status === "Verified");
      const verifiedPayPrev = paySplit.previous.filter((p) => p.status === "Verified");
      const verifiedCollections = verifiedPayCurrent.reduce(
        (s, p) => s + (Number(p.amount) || 0),
        0
      );
      const prevVerifiedCollections = verifiedPayPrev.reduce(
        (s, p) => s + (Number(p.amount) || 0),
        0
      );

      const unassignedRows = unassignedThreadsRes.data ?? [];
      const unassignedInquiries = unassignedRows.length;
      const oldestUnassignedMinutes =
        unassignedRows.length > 0
          ? Math.max(
              0,
              Math.round(
                (now.getTime() - new Date(unassignedRows[0].updated_at).getTime()) /
                  60_000
              )
            )
          : 0;

      const agents = agentsRes.data ?? [];
      const onlineAgents = agents.filter((a) => a.is_active && a.agent_online).length;
      const totalAgents = agents.filter((a) => a.is_active).length;
      const pendingReservations = pendingResCount.count ?? 0;
      const pendingPayments = pendingPayCount.count ?? 0;
      const openInquiries = openThreadsCount.count ?? 0;
      const upcomingViewings = upcomingViewingsCount.count ?? 0;

      const alerts = evaluateDashboardAlerts({
        role,
        unassignedInquiries,
        oldestUnassignedMinutes,
        openInquiries,
        onlineAgents,
        pendingPayments,
        pendingReservations,
        lowAvailabilityCount: inventory.lowAvailabilityProperties.length,
      });

      const activityTrend = buildActivityBuckets({
        period,
        reservations: resSplit.current.map((r) => ({
          created_at: String(r.created_at),
          unit_price: Number(r.unit_price) || 0,
          status: String(r.status),
        })),
        payments: paySplit.current.map((p) => ({
          submitted_at: String(p.submitted_at),
          amount: Number(p.amount) || 0,
          status: String(p.status),
        })),
        now,
      });

      const funnel = buildFunnelStages([
        {
          label: "Inquiries & Viewings",
          count: (threadsCreatedRes.count ?? 0) + viewSplit.current.length,
        },
        { label: "Reservations Placed", count: activeResCurrent.length },
        { label: "Verified Payments", count: verifiedPayCurrent.length },
      ]);

      return NextResponse.json({
        role,
        period,
        generatedAt: now.toISOString(),
        kpis: {
          pipelineValue,
          pipelineReservations: activeResCurrent.length,
          verifiedCollections,
          verifiedPaymentsCount: verifiedPayCurrent.length,
          absorptionPct: inventory.absorptionPct,
          availableUnits: inventory.availableUnits,
          totalUnits: inventory.totalUnits,
          reservedUnits: inventory.reservedUnits,
          soldUnits: inventory.soldUnits,
          pendingReservations,
          pendingPayments,
          unassignedInquiries,
          oldestUnassignedMinutes,
          openInquiries,
          upcomingViewings,
          periodViewings: viewSplit.current.length,
          onlineAgents,
          totalAgents,
        },
        deltas: {
          pipelineValue:
            period === "all"
              ? { pct: null, direction: "none" }
              : computeDeltaPct(pipelineValue, prevPipelineValue),
          verifiedCollections:
            period === "all"
              ? { pct: null, direction: "none" }
              : computeDeltaPct(verifiedCollections, prevVerifiedCollections),
          periodViewings:
            period === "all"
              ? { pct: null, direction: "none" }
              : computeDeltaPct(viewSplit.current.length, viewSplit.previous.length),
        },
        alerts,
        activityTrend,
        inventoryByType: inventory.byType,
        lowAvailabilityProperties: inventory.lowAvailabilityProperties,
        funnel,
        recentReservations: recentReservationsRes.data ?? [],
        recentInquiries: recentThreadsRes.data ?? [],
        agents,
        auditLogs: logsRes.data ?? [],
      });
    }

    // Agent-scoped KPI overview
    let myResQuery = adminClient
      .from("reservations")
      .select("id, unit_price, status, created_at")
      .eq("assigned_agent_id", userId)
      .limit(5000);
    let myViewQuery = adminClient
      .from("viewing_requests")
      .select("id, status, created_at")
      .eq("assigned_agent_id", userId)
      .limit(5000);

    if (sinceIso) {
      myResQuery = myResQuery.gte("created_at", sinceIso);
      myViewQuery = myViewQuery.gte("created_at", sinceIso);
    }

    const [
      myOpenCount,
      unassignedThreadsRes,
      myUpcomingCount,
      myResTotalCount,
      myResRowsRes,
      myViewRowsRes,
      recentThreadsRes,
      recentViewingsRes,
      recentResRes,
    ] = await Promise.all([
      adminClient
        .from("support_threads")
        .select("id", { count: "exact", head: true })
        .eq("assigned_agent_id", userId)
        .eq("status", "Open"),
      adminClient
        .from("support_threads")
        .select("id, updated_at")
        .is("assigned_agent_id", null)
        .eq("status", "Open")
        .order("updated_at", { ascending: true }),
      adminClient
        .from("viewing_requests")
        .select("id", { count: "exact", head: true })
        .eq("assigned_agent_id", userId)
        .in("status", ["Pending", "Confirmed"])
        .gte("preferred_date", todayIso),
      adminClient
        .from("reservations")
        .select("id", { count: "exact", head: true })
        .eq("assigned_agent_id", userId)
        .neq("status", "Cancelled"),
      myResQuery,
      myViewQuery,
      adminClient
        .from("support_threads")
        .select(
          "id, customer_name, property_slug, assigned_agent_id, status, priority, last_message_preview, updated_at"
        )
        .or(`assigned_agent_id.is.null,assigned_agent_id.eq.${userId}`)
        .order("updated_at", { ascending: false })
        .limit(8),
      adminClient
        .from("viewing_requests")
        .select("id, property_slug, preferred_date, preferred_time, visit_mode, status")
        .eq("assigned_agent_id", userId)
        .order("created_at", { ascending: false })
        .limit(6),
      adminClient
        .from("reservations")
        .select(
          "id, reference_no, property_slug, unit_id, unit_price, status, created_at, first_name, last_name, units(unit_code)"
        )
        .eq("assigned_agent_id", userId)
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    const agentQueryError = [
      myOpenCount.error,
      unassignedThreadsRes.error,
      myUpcomingCount.error,
      myResTotalCount.error,
      myResRowsRes.error,
      myViewRowsRes.error,
      recentThreadsRes.error,
      recentViewingsRes.error,
      recentResRes.error,
    ].find(Boolean);
    if (agentQueryError) {
      return NextResponse.json({ error: agentQueryError.message }, { status: 500 });
    }

    const resSplit = splitCurrentPrevious(
      myResRowsRes.data ?? [],
      (r) => String(r.created_at),
      currentStart,
      previousStart
    );
    const viewSplit = splitCurrentPrevious(
      myViewRowsRes.data ?? [],
      (v) => String(v.created_at),
      currentStart,
      previousStart
    );

    const activeResCurrent = resSplit.current.filter((r) => r.status !== "Cancelled");
    const activeResPrev = resSplit.previous.filter((r) => r.status !== "Cancelled");
    const myPipelineValue = activeResCurrent.reduce(
      (s, r) => s + (Number(r.unit_price) || 0),
      0
    );
    const prevPipelineValue = activeResPrev.reduce(
      (s, r) => s + (Number(r.unit_price) || 0),
      0
    );

    const unassignedRows = unassignedThreadsRes.data ?? [];
    const unassignedInquiries = unassignedRows.length;
    const oldestUnassignedMinutes =
      unassignedRows.length > 0
        ? Math.max(
            0,
            Math.round(
              (now.getTime() - new Date(unassignedRows[0].updated_at).getTime()) /
                60_000
            )
          )
        : 0;
    const myOpenThreads = myOpenCount.count ?? 0;

    const alerts = evaluateDashboardAlerts({
      role,
      unassignedInquiries,
      oldestUnassignedMinutes,
      openInquiries: myOpenThreads + unassignedInquiries,
      onlineAgents: 1,
      pendingPayments: 0,
      pendingReservations: 0,
    });

    const activityTrend = buildActivityBuckets({
      period,
      reservations: resSplit.current.map((r) => ({
        created_at: String(r.created_at),
        unit_price: Number(r.unit_price) || 0,
        status: String(r.status),
      })),
      payments: [],
      now,
    });

    const confirmedCount = activeResCurrent.filter((r) => r.status === "Confirmed").length;
    const funnel = buildFunnelStages([
      { label: "Assigned Viewings", count: viewSplit.current.length },
      { label: "Assigned Reservations", count: activeResCurrent.length },
      { label: "Confirmed Bookings", count: confirmedCount },
    ]);

    return NextResponse.json({
      role,
      period,
      generatedAt: now.toISOString(),
      kpis: {
        myOpenThreads,
        unassignedInquiries,
        oldestUnassignedMinutes,
        myUpcomingViewings: myUpcomingCount.count ?? 0,
        myAssignedReservations: myResTotalCount.count ?? 0,
        myPipelineValue,
      },
      deltas: {
        myPipelineValue:
          period === "all"
            ? { pct: null, direction: "none" }
            : computeDeltaPct(myPipelineValue, prevPipelineValue),
        myViewings:
          period === "all"
            ? { pct: null, direction: "none" }
            : computeDeltaPct(viewSplit.current.length, viewSplit.previous.length),
      },
      alerts,
      activityTrend,
      funnel,
      recentInquiries: recentThreadsRes.data ?? [],
      recentReservations: recentResRes.data ?? [],
      recentViewings: recentViewingsRes.data ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load overview." },
      { status: 500 }
    );
  }
}
