"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/catalog-helpers";

export interface StaffOption {
  id: string;
  name: string;
  role: string;
  online: boolean;
}

export async function fetchStaffOptions(): Promise<StaffOption[]> {
  try {
    const res = await fetch("/api/admin/agents");
    if (!res.ok) return [];
    const json = await res.json();
    if (!Array.isArray(json?.agents)) return [];
    return json.agents
      .filter((a: Record<string, unknown>) => a.is_active !== false)
      .map((a: Record<string, unknown>) => ({
        id: String(a.id),
        name:
          `${String(a.first_name ?? "")} ${String(a.last_name ?? "")}`.trim() ||
          String(a.email ?? "Agent"),
        role: String(a.role ?? "agent"),
        online: Boolean(a.agent_online),
      }));
  } catch {
    return [];
  }
}

export async function uploadAdminCatalogImage(
  file: File
): Promise<{ url: string; error?: never } | { url?: never; error: string }> {
  try {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.url) {
      return { url: String(json.url) };
    }
    return { error: String(json?.error ?? "Image upload failed.") };
  } catch {
    return { error: "Network error during image upload." };
  }
}

export async function writeClientAuditLog(entry: {
  actorId: string | undefined;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
}) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || !entry.actorId) return;
  try {
    await supabase.from("audit_logs").insert({
      actor_id: entry.actorId,
      actor_name: entry.actorName,
      actor_role: entry.actorRole,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId ?? "",
      summary: entry.summary,
    });
  } catch {
    // Non-fatal audit write
  }
}
