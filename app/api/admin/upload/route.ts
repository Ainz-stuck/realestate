import { NextResponse } from "next/server";
import { logAuditEvent, requireStaffSession } from "@/lib/admin-auth";
import { validateUploadMeta } from "@/lib/catalog-helpers";

export async function POST(request: Request) {
  const auth = await requireStaffSession(["admin"]);
  if (auth.error) return auth.error;
  const { session } = auth;
  const { adminClient } = session;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  const check = validateUploadMeta(file.type, file.size);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
  const safeName = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .slice(0, 40);
  const storagePath = `catalog/${Date.now()}-${safeName}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await adminClient.storage
    .from("portal-media")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicData } = adminClient.storage
    .from("portal-media")
    .getPublicUrl(storagePath);

  await logAuditEvent(adminClient, session, {
    action: "media.uploaded",
    entityType: "storage",
    entityId: storagePath,
    summary: `Uploaded catalog image ${file.name}`,
  });

  return NextResponse.json({ url: publicData.publicUrl, path: storagePath });
}
