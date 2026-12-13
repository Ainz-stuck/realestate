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
        reservationsRes,
        paymentsRes,
        threadsRes,
        viewingsRes,
        agentsRes,
        logsRes,
      ] = await Promise.all([
        adminClient
          .from("reservations")
          .select("id, reference_no, property_slug, unit_id, unit_price, status, created_at, buyer_snapshot")
          .order("created_at", { ascending: false })
          .limit(50),
        adminClient
          .from("payments")
          .select("id, reference_no, amount, method, status, submitted_date, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
        adminClient
          .from("inquiry_threads")
          .select("id, customer_name, property_slug, assigned_agent_id, status, priority, last_message_preview, last_message_at")
          .order("last_message_at", { ascending: false })
          .limit(50),
        adminClient
          .from("scheduled_viewings")
          .select("id, property_slug, visit_date, visit_time, visit_mode, status, assigned_agent_id")
          .order("created_at", { ascending: false })
          .limit(50),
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

      const reservations = reservationsRes.data ?? [];
      const payments = paymentsRes.data ?? [];
      const threads = threadsRes.data ?? [];
      const viewings = viewingsRes.data ?? [];
      const agents = agentsRes.data ?? [];

      const pipelineValue = reservations
        .filter((r) => r.status !== "Cancelled")
        .reduce((sum, r) => sum + (Number(r.unit_price) || 0), 0);
      const pendingReservations = reservations.filter(
        (r) => r.status === "Pending Verification"
      ).length;
      const pendingPayments = payments.filter(
        (p) => p.status === "Pending Verification"
      ).length;
      const unassignedInquiries = threads.filter(
        (t) => t.status !== "resolved" && !t.assigned_agent_id
      ).length;
      const openInquiries = threads.filter((t) => t.status !== "resolved").length;
      const upcomingViewings = viewings.filter(
        (v) => v.status === "Scheduled" || v.status === "Confirmed"
      ).length;

      return NextResponse.json({
        role,
        kpis: {
          pipelineValue,
          pendingReservations,
          pendingPayments,
          unassignedInquiries,
          openInquiries,
          upcomingViewings,
          onlineAgents: agents.filter((a) => a.is_active && a.agent_online).length,
          totalAgents: agents.filter((a) => a.is_active).length,
        },
        recentReservations: reservations.slice(0, 6),
        recentInquiries: threads.slice(0, 6),
        agents,
        auditLogs: logsRes.data ?? [],
      });
    }

    // Agent-scoped overview
    const [threadsRes, viewingsRes, reservationsRes] = await Promise.all([
      adminClient
        .from("inquiry_threads")
        .select("id, customer_name, property_slug, assigned_agent_id, status, priority, last_message_preview, last_message_at")
        .or(`assigned_agent_id.is.null,assigned_agent_id.eq.${userId}`)
        .order("last_message_at", { ascending: false })
        .limit(40),
      adminClient
        .from("scheduled_viewings")
        .select("id, property_slug, visit_date, visit_time, visit_mode, status")
        .eq("assigned_agent_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
      adminClient
        .from("reservations")
        .select("id, reference_no, property_slug, unit_id, unit_price, status, created_at, buyer_snapshot")
        .eq("assigned_agent_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const threads = threadsRes.data ?? [];
    const viewings = viewingsRes.data ?? [];
    const reservations = reservationsRes.data ?? [];

    return NextResponse.json({
      role,
      kpis: {
        myOpenThreads: threads.filter(
          (t) => t.assigned_agent_id === userId && t.status !== "resolved"
        ).length,
        unassignedInquiries: threads.filter(
          (t) => !t.assigned_agent_id && t.status !== "resolved"
        ).length,
        myUpcomingViewings: viewings.filter(
          (v) => v.status === "Scheduled" || v.status === "Confirmed"
        ).length,
        myAssignedReservations: reservations.length,
      },
      recentInquiries: threads.slice(0, 8),
      recentReservations: reservations.slice(0, 6),
      recentViewings: viewings.slice(0, 6),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load overview." },
      { status: 500 }
    );
  }
}
