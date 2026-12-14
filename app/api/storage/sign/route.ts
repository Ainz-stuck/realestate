import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { validateStorageAccess, type UserRole } from "@/lib/catalog-helpers";

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const adminClient = getSupabaseAdminClient();
  if (!supabase || !adminClient) {
    return NextResponse.json(
      { error: "Supabase storage credentials are not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const bucket = String(body?.bucket ?? "");
  const path = String(body?.path ?? "");

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  const role = (profile?.role as UserRole | undefined) ?? "buyer";
  const isActive = !profileError && profile?.is_active === true;

  const access = validateStorageAccess({
    bucket,
    path,
    userId: user.id,
    role,
    isActive,
  });

  if (!access.allowed) {
    return NextResponse.json({ error: access.error ?? "Forbidden." }, { status: 403 });
  }

  const { data, error } = await adminClient.storage
    .from(bucket)
    .createSignedUrl(path, 60);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: error?.message ?? "Unable to sign storage URL." },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: data.signedUrl });
}
