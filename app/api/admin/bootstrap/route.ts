import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST() {
  const bootstrapEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  if (!bootstrapEmail) {
    return NextResponse.json(
      { error: "ADMIN_BOOTSTRAP_EMAIL is not configured on the server." },
      { status: 403 }
    );
  }

  const supabase = await getSupabaseServerClient();
  const adminClient = getSupabaseAdminClient();
  if (!supabase || !adminClient) {
    return NextResponse.json(
      { error: "Supabase credentials are missing." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || (user.email ?? "").toLowerCase() !== bootstrapEmail) {
    return NextResponse.json(
      { error: "Signed-in account does not match ADMIN_BOOTSTRAP_EMAIL." },
      { status: 403 }
    );
  }

  const { count } = await adminClient
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      { error: "An admin account already exists." },
      { status: 409 }
    );
  }

  const { error } = await adminClient
    .from("profiles")
    .upsert({
      id: user.id,
      email: user.email ?? "",
      role: "admin",
      is_active: true,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, role: "admin" });
}
