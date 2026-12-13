import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireStaffSession(["admin", "agent"]);
  if (auth.error) return auth.error;
  const { session } = auth;
  const { adminClient, role, userId } = session;

  try {
    if (role === "admin") {
      const [
        pipelineRpcRes,
        pendingResCount,
        pendingPayCount,
        unassignedCount,
        openThreadsCount,
        upcomingViewingsCount,
        recentReservationsRes,
        recentThreadsRes,
        agentsRes,
        logsRes,
      ] = await Promise.all([
        adminClient.rpc("get_reservation_pipeline_total"),
        adminClient
          .from("reservations")
          .select("id", { count: "exact", head: true })
          .eq("status", "Pending Verification"),
        adminClient
          .from("payments")
          .select("id", { count: "exact", head: true })
          .eq("status", "Pending Verification"),
        adminClient
          .from("inquiry_threads")
          .select("id", { count: "exact", head: true })
          .is("assigned_agent_id", null)
          .neq("status", "resolved"),
        adminClient
          .from("inquiry_threads")
          .select("id", { count: "exact", head: true })
          .neq("status", "resolved"),
        adminClient
          .from("scheduled_viewings")
          .select("id", { count: "exact", head: true })
          .in("status", ["Scheduled", "Confirmed"]),
        adminClient
          .from("reservations")
          .select("id, reference_no, property_slug, unit_id, unit_price, status, created_at, buyer_snapshot")
          .order("created_at", { ascending: false })
          .limit(6),
        adminClient
          .from("inquiry_threads")
          .select("id, customer_name, property_slug, assigned_agent_id, status, priority, last_message_preview, last_message_at")
          .order("last_message_at", { ascending: false })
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

      let pipelineValue = 0;
      if (!pipelineRpcRes.error && pipelineRpcRes.data !== null) {
        pipelineValue = Number(pipelineRpcRes.data) || 0;
      } else {
        const { data: fallbackRows } = await adminClient
          .from("reservations")
          .select("unit_price")
          .neq("status", "Cancelled");
        pipelineValue = (fallbackRows ?? []).reduce(
          (sum, r) => sum + (Number(r.unit_price) || 0),
          0
        );
      }
      const agents = agentsRes.data ?? [];

      return NextResponse.json({
        role,
        kpis: {
          pipelineValue,
          pendingReservations: pendingResCount.count ?? 0,
          pendingPayments: pendingPayCount.count ?? 0,
          unassignedInquiries: unassignedCount.count ?? 0,
          openInquiries: openThreadsCount.count ?? 0,
          upcomingViewings: upcomingViewingsCount.count ?? 0,
          onlineAgents: agents.filter((a) => a.is_active && a.agent_online).length,
          totalAgents: agents.filter((a) => a.is_active).length,
        },
        recentReservations: recentReservationsRes.data ?? [],
        recentInquiries: recentThreadsRes.data ?? [],
        agents,
        auditLogs: logsRes.data ?? [],
      });
    }

    // Agent-scoped overview with exact DB counts
    const [
      myOpenCount,
      unassignedCount,
      myViewingsCount,
      myResCount,
      recentThreadsRes,
      recentViewingsRes,
      recentResRes,
    ] = await Promise.all([
      adminClient
        .from("inquiry_threads")
        .select("id", { count: "exact", head: true })
        .eq("assigned_agent_id", userId)
        .neq("status", "resolved"),
      adminClient
        .from("inquiry_threads")
        .select("id", { count: "exact", head: true })
        .is("assigned_agent_id", null)
        .neq("status", "resolved"),
      adminClient
        .from("scheduled_viewings")
        .select("id", { count: "exact", head: true })
        .eq("assigned_agent_id", userId)
        .in("status", ["Scheduled", "Confirmed"]),
      adminClient
        .from("reservations")
        .select("id", { count: "exact", head: true })
        .eq("assigned_agent_id", userId),
      adminClient
        .from("inquiry_threads")
        .select("id, customer_name, property_slug, assigned_agent_id, status, priority, last_message_preview, last_message_at")
        .or(`assigned_agent_id.is.null,assigned_agent_id.eq.${userId}`)
        .order("last_message_at", { ascending: false })
        .limit(8),
      adminClient
        .from("scheduled_viewings")
        .select("id, property_slug, visit_date, visit_time, visit_mode, status")
        .eq("assigned_agent_id", userId)
        .order("created_at", { ascending: false })
        .limit(6),
      adminClient
        .from("reservations")
        .select("id, reference_no, property_slug, unit_id, unit_price, status, created_at, buyer_snapshot")
        .eq("assigned_agent_id", userId)
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    return NextResponse.json({
      role,
      kpis: {
        myOpenThreads: myOpenCount.count ?? 0,
        unassignedInquiries: unassignedCount.count ?? 0,
        myUpcomingViewings: myViewingsCount.count ?? 0,
        myAssignedReservations: myResCount.count ?? 0,
      },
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
