import { NextResponse } from "next/server";
import { logAuditEvent, requireStaffSession } from "@/lib/admin-auth";
import type { UserRole } from "@/lib/catalog-helpers";

const VALID_ROLES: UserRole[] = ["customer", "agent", "admin"];

export async function GET() {
  const auth = await requireStaffSession(["admin"]);
  if (auth.error) return auth.error;
  const { adminClient } = auth.session;

  const { data, error } = await adminClient
    .from("profiles")
    .select(
      "id, first_name, last_name, email, mobile, preferred_location, role, is_active, agent_title, agent_online, updated_at"
    )
    .order("updated_at", { ascending: false })
    .limit(200);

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

  // Prevent locking out the last active admin
  if (id === session.userId && (nextRole !== undefined && nextRole !== "admin" || nextActive === false)) {
    const { count } = await adminClient
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);
    if ((count ?? 0) <= 1) {
      return NextResponse.json(
        { error: "Cannot demote or disable the last active admin account." },
        { status: 400 }
      );
    }
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (nextRole) patch.role = nextRole;
  if (nextActive !== undefined) patch.is_active = nextActive;

  const { error } = await adminClient.from("profiles").update(patch).eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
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
