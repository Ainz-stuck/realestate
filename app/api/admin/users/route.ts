import { NextResponse } from "next/server";
import { logAuditEvent, requireStaffSession } from "@/lib/admin-auth";
import { canModifyAdminAccount, type UserRole } from "@/lib/catalog-helpers";

const VALID_ROLES: UserRole[] = ["buyer", "agent", "admin"];

export async function GET(request: Request) {
  const auth = await requireStaffSession(["admin"]);
  if (auth.error) return auth.error;
  const { adminClient } = auth.session;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().replace(/[,%()]/g, "");

  // shortcut: caps account listing at 500 matching rows; add keyset pagination if directory exceeds 500 matches
  let query = adminClient
    .from("profiles")
    .select(
      "id, first_name, last_name, email, mobile, preferred_location, role, is_active, agent_title, agent_online, updated_at"
    )
    .order("updated_at", { ascending: false })
    .limit(500);

  if (q) {
    query = query.or(
      `first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`
    );
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ users: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireStaffSession(["admin"]);
  if (auth.error) return auth.error;
  const { session } = auth;
  const { adminClient } = session;

  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }

  const nextRole =
    typeof body.role === "string" && VALID_ROLES.includes(body.role as UserRole)
      ? (body.role as UserRole)
      : undefined;
  const nextActive =
    typeof body.isActive === "boolean" ? body.isActive : undefined;

  const { count } = await adminClient
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin")
    .eq("is_active", true);

  const check = canModifyAdminAccount({
    targetId: id,
    actorId: session.userId,
    nextRole,
    nextActive,
    activeAdminCount: count ?? 0,
  });
  if (!check.allowed) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (nextRole) patch.role = nextRole;
  if (nextActive !== undefined) patch.is_active = nextActive;

  const { error } = await adminClient.from("profiles").update(patch).eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (nextActive !== undefined) {
    await adminClient.auth.admin
      .updateUserById(id, { ban_duration: nextActive ? "none" : "876000h" })
      .catch(() => undefined);
  }

  await logAuditEvent(adminClient, session, {
    action: "user.role_updated",
    entityType: "profile",
    entityId: id,
    summary: `Updated user ${id}: ${nextRole ? `role=${nextRole}` : ""} ${
      nextActive !== undefined ? `active=${nextActive}` : ""
    }`.trim(),
  });

  return NextResponse.json({ ok: true });
}
