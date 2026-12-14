import { NextResponse } from "next/server";
import { logAuditEvent, requireStaffSession } from "@/lib/admin-auth";
import { canModifyAdminAccount, isStrongPassword } from "@/lib/catalog-helpers";

export async function GET() {
  const auth = await requireStaffSession(["admin", "agent"]);
  if (auth.error) return auth.error;
  const { adminClient } = auth.session;

  const [agentsRes, threadsRes, viewingsRes, propertiesRes] = await Promise.all([
    adminClient
      .from("profiles")
      .select(
        "id, first_name, last_name, email, mobile, role, is_active, agent_title, agent_phone, agent_office, agent_hours, agent_avatar_url, agent_online, updated_at"
      )
      .in("role", ["agent", "admin"])
      .order("first_name", { ascending: true }),
    adminClient
      .from("support_threads")
      .select("assigned_agent_id, status")
      .eq("status", "Open"),
    adminClient
      .from("viewing_requests")
      .select("assigned_agent_id, status")
      .in("status", ["Pending", "Confirmed"]),
    adminClient
      .from("properties")
      .select("slug, name, default_agent_id")
      .not("default_agent_id", "is", null),
  ]);

  if (agentsRes.error) {
    return NextResponse.json({ error: agentsRes.error.message }, { status: 500 });
  }

  const threads = threadsRes.data ?? [];
  const viewings = viewingsRes.data ?? [];
  const props = propertiesRes.data ?? [];

  const enriched = (agentsRes.data ?? []).map((agent) => ({
    ...agent,
    openThreadsCount: threads.filter((t) => t.assigned_agent_id === agent.id).length,
    upcomingViewingsCount: viewings.filter((v) => v.assigned_agent_id === agent.id).length,
    assignedProperties: props
      .filter((p) => p.default_agent_id === agent.id)
      .map((p) => ({ slug: p.slug, name: p.name })),
  }));

  return NextResponse.json({ agents: enriched });
}

export async function POST(request: Request) {
  const auth = await requireStaffSession(["admin"]);
  if (auth.error) return auth.error;
  const { session } = auth;
  const { adminClient } = session;

  const body = await request.json().catch(() => null);
  const firstName = String(body?.firstName ?? "").trim();
  const lastName = String(body?.lastName ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const agentTitle = String(body?.agentTitle ?? "Property Specialist").trim();
  const agentPhone = String(body?.agentPhone ?? "+63 (02) 8888-6342").trim();
  const agentOffice = String(
    body?.agentOffice ?? "36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City"
  ).trim();
  const agentHours = String(
    body?.agentHours ?? "Mon - Sat · 8:00 AM - 6:00 PM"
  ).trim();

  if (!firstName || !lastName || !email || !isStrongPassword(password)) {
    return NextResponse.json(
      {
        error:
          "First name, last name, email, and an 8+ character password with a number and symbol are required.",
      },
      { status: 400 }
    );
  }

  const { data: created, error: createError } =
    await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
      },
    });

  if (createError || !created.user) {
    return NextResponse.json(
      { error: createError?.message ?? "Unable to create agent account." },
      { status: 400 }
    );
  }

  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: created.user.id,
    email,
    first_name: firstName,
    last_name: lastName,
    mobile: agentPhone,
    role: "agent",
    is_active: true,
    agent_title: agentTitle,
    agent_phone: agentPhone,
    agent_office: agentOffice,
    agent_hours: agentHours,
    agent_online: true,
  });

  if (profileError) {
    // Roll back Auth user so the email is not left orphaned
    await adminClient.auth.admin.deleteUser(created.user.id).catch(() => undefined);
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  const { error: routeErr } = await adminClient.rpc("auto_assign_waiting_threads");
  if (routeErr) {
    console.error("auto_assign_waiting_threads failed after agent create:", routeErr.message);
  }

  await logAuditEvent(adminClient, session, {
    action: "agent.created",
    entityType: "profile",
    entityId: created.user.id,
    summary: `Created Property Agent account for ${firstName} ${lastName} (${email})`,
  });

  return NextResponse.json({
    id: created.user.id,
    email,
    name: `${firstName} ${lastName}`,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireStaffSession(["admin"]);
  if (auth.error) return auth.error;
  const { session } = auth;
  const { adminClient } = session;

  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) {
    return NextResponse.json({ error: "Agent id is required." }, { status: 400 });
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.agentTitle === "string") patch.agent_title = body.agentTitle.trim();
  if (typeof body.agentPhone === "string") patch.agent_phone = body.agentPhone.trim();
  if (typeof body.agentOffice === "string") patch.agent_office = body.agentOffice.trim();
  if (typeof body.agentHours === "string") patch.agent_hours = body.agentHours.trim();
  if (typeof body.agentOnline === "boolean") patch.agent_online = body.agentOnline;
  if (typeof body.isActive === "boolean") {
    const { count } = await adminClient
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);

    const check = canModifyAdminAccount({
      targetId: id,
      actorId: session.userId,
      nextActive: body.isActive,
      activeAdminCount: count ?? 0,
    });
    if (!check.allowed) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    patch.is_active = body.isActive;
  }

  const { error } = await adminClient.from("profiles").update(patch).eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (typeof body.isActive === "boolean") {
    await adminClient.auth.admin
      .updateUserById(id, { ban_duration: body.isActive ? "none" : "876000h" })
      .catch(() => undefined);
  }

  if (body.agentOnline === true) {
    const { error: routeErr } = await adminClient.rpc("auto_assign_waiting_threads");
    if (routeErr) {
      console.error("auto_assign_waiting_threads failed after agent update:", routeErr.message);
    }
  }

  await logAuditEvent(adminClient, session, {
    action: "agent.updated",
    entityType: "profile",
    entityId: id,
    summary: `Updated agent settings for ${id}`,
  });

  return NextResponse.json({ ok: true });
}
