import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/lib/catalog-helpers";

export interface StaffSession {
  userId: string;
  email: string;
  fullName: string;
  role: "admin" | "agent";
  adminClient: SupabaseClient;
}

export async function requireStaffSession(
  allowedRoles: ("admin" | "agent")[]
): Promise<{ session: StaffSession; error?: never } | { session?: never; error: NextResponse }> {
  const supabase = await getSupabaseServerClient();
  const adminClient = getSupabaseAdminClient();
  if (!supabase || !adminClient) {
    return {
      error: NextResponse.json(
        { error: "Supabase server credentials are not configured." },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, is_active, first_name, last_name")
    .eq("id", user.id)
    .maybeSingle();

  const role = (profile?.role as UserRole | undefined) ?? "customer";
  const isActive = profile?.is_active !== false;

  if (
    profileError ||
    !isActive ||
    (role !== "admin" && role !== "agent") ||
    !allowedRoles.includes(role)
  ) {
    return {
      error: NextResponse.json({ error: "Insufficient permissions." }, { status: 403 }),
    };
  }

  const fullName =
    `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() ||
    user.email ||
    "Staff Member";

  return {
    session: {
      userId: user.id,
      email: user.email ?? "",
      fullName,
      role,
      adminClient,
    },
  };
}

export async function logAuditEvent(
  adminClient: SupabaseClient,
  actor: Pick<StaffSession, "userId" | "fullName" | "role">,
  entry: {
    action: string;
    entityType: string;
    entityId?: string;
    summary: string;
  }
) {
  try {
    await adminClient.from("audit_logs").insert({
      actor_id: actor.userId,
      actor_name: actor.fullName,
      actor_role: actor.role,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId ?? "",
      summary: entry.summary,
    });
  } catch {
    // Audit logging should never crash a completed mutation
  }
}
