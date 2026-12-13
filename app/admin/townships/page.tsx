"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, MagneticButton, SPRING_EASE } from "@/components/luxury-primitives";
import { PencilSimple, Plus, UploadSimple, X } from "@/components/portal-icons";

interface TownshipRow {
  slug: string;
  name: string;
  location: string;
  region: "Metro Manila" | "Luzon" | "Visayas" | "Mindanao";
  subtitle: string;
  description: string;
  address: string;
  community_type: string;
  residences_count: string;
  image: string;
  dashboard_image: string;
  bento_image: string;
  hero_image: string;
  about_text: string;
  is_published: boolean;
}

const EMPTY_TOWNSHIP: TownshipRow = {
  slug: "",
  name: "",
  location: "",
  region: "Metro Manila",
  subtitle: "",
  description: "",
  address: "",
  community_type: "Integrated Urban Township",
  residences_count: "",
  image: "/assets/mw-mckinley-west.webp",
  dashboard_image: "/assets/mw-mckinley-west.webp",
  bento_image: "/assets/mw-mckinley-west.webp",
  hero_image: "/assets/mw-mckinley-west.webp",
  about_text: "",
  is_published: true,
};

export default function AdminTownshipsPage() {
  const { authUser, userName, userRole, refreshCatalog } = usePortal();
  const [rows, setRows] = useState<TownshipRow[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<TownshipRow>(EMPTY_TOWNSHIP);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("townships")
      .select("*")
      .order("sort_order", { ascending: true });
    if (Array.isArray(data)) setRows(data as TownshipRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadRows());
  }, [loadRows]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body });
    const json = await res.json().catch(() => null);
    setUploading(false);
    if (res.ok && json?.url) {
      setForm((prev) => ({
        ...prev,
        image: json.url,
        dashboard_image: json.url,
        bento_image: json.url,
        hero_image: json.url,
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const slug =
      editingSlug ||
      form.slug.trim() ||
      form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    if (!slug || !form.name.trim()) return;

    setSaving(true);
    const { error } = await supabase
      .from("townships")
      .upsert({ ...form, slug, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) {
      setNotice(error.message);
      return;
    }

    setDrawerOpen(false);
    setNotice(`Saved township ${form.name}.`);
    await Promise.all([
      loadRows(),
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: editingSlug ? "township.updated" : "township.created",
        entityType: "township",
        entityId: slug,
        summary: `${editingSlug ? "Updated" : "Created"} township ${form.name}`,
      }),
    ]);
  };

  const togglePublished = async (slug: string, nextVal: boolean) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("townships")
      .update({ is_published: nextVal, updated_at: new Date().toISOString() })
      .eq("slug", slug);
    if (error) {
      setNotice(error.message);
      return;
    }
    await Promise.all([
      loadRows(),
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "township.published_toggled",
        entityType: "township",
        entityId: slug,
        summary: `Set township ${slug} published=${nextVal}`,
      }),
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
            Township <span className="italic text-[#785921]">Estates</span>
          </h1>
          <p className="text-[13px] text-[#5b6472]">
            Control published Megaworld townships, descriptions, regions, and cover photography.
          </p>
        </div>
        <MagneticButton
          type="button"
          variant="primary"
          onClick={() => {
            setEditingSlug(null);
            setForm(EMPTY_TOWNSHIP);
            setDrawerOpen(true);
          }}
        >
          <span className="inline-flex items-center gap-2">
            <Plus size={15} weight="light" />
            <span>Add Township</span>
          </span>
        </MagneticButton>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {rows.map((t) => (
          <BezelCard key={t.slug} variant="light" innerClassName="overflow-hidden flex flex-col">
            <div className="h-40 relative">
              <img
                src={t.hero_image}
                alt={t.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#151b26]">
                {t.region}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h2 className="font-display text-[24px] leading-tight text-[#151b26] mb-1">
                {t.name}
              </h2>
              <p className="text-[12px] text-[#785921] mb-2">{t.location}</p>
              <p className="text-[12px] text-[#5b6472] line-clamp-2 mb-4 flex-1">
                {t.description}
              </p>
              <div className="pt-3 border-t border-[#151b26]/[0.07] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => void togglePublished(t.slug, !t.is_published)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                    t.is_published
                      ? "bg-[#eef4ee] text-[#5b6d5b]"
                      : "bg-[#efeee9] text-[#5b6472]"
                  }`}
                >
                  {t.is_published ? "Published" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlug(t.slug);
                    setForm(t);
                    setDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#151b26]/[0.05] hover:bg-[#151b26] hover:text-white px-3.5 py-1.5 text-[12px] font-medium text-[#151b26] cursor-pointer"
                >
                  <PencilSimple size={14} weight="light" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          </BezelCard>
        ))}
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#0e131b]/60 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-full max-w-[540px] h-full bg-[#fdfbf7] shadow-2xl flex flex-col">
            <div className="px-6 py-5 border-b border-[#151b26]/[0.08] flex items-center justify-between">
              <h2 className="font-display text-[26px] text-[#151b26]">
                {editingSlug ? "Edit Township" : "New Township"}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-full bg-[#151b26]/[0.06] flex items-center justify-center cursor-pointer"
              >
                <X size={16} weight="light" />
              </button>
            </div>
            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-4 text-[13px]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Township Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Region
                  </label>
                  <select
                    value={form.region}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        region: e.target.value as TownshipRow["region"],
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  >
                    <option value="Metro Manila">Metro Manila</option>
                    <option value="Luzon">Luzon</option>
                    <option value="Visayas">Visayas</option>
                    <option value="Mindanao">Mindanao</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Location *
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Land Area / Scale
                  </label>
                  <input
                    value={form.residences_count}
                    onChange={(e) =>
                      setForm({ ...form, residences_count: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Hero Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.hero_image}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        image: e.target.value,
                        dashboard_image: e.target.value,
                        bento_image: e.target.value,
                        hero_image: e.target.value,
                      })
                    }
                    className="flex-1 h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                  <label className="h-10 px-3.5 rounded-xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#785921] cursor-pointer whitespace-nowrap">
                    <UploadSimple size={15} weight="light" />
                    <span>{uploading ? "Uploading..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Summary Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full p-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  About Community
                </label>
                <textarea
                  rows={3}
                  value={form.about_text}
                  onChange={(e) =>
                    setForm({ ...form, about_text: e.target.value })
                  }
                  className="w-full p-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                />
              </div>

              <div className="pt-4 border-t border-[#151b26]/[0.08] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="px-4 py-2 text-[#5b6472] cursor-pointer"
                >
                  Cancel
                </button>
                <MagneticButton type="submit" variant="primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Township"}
                </MagneticButton>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
