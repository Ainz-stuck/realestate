"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchStaffOptions, writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, MagneticButton, SPRING_EASE } from "@/components/luxury-primitives";
import {
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
  X,
} from "@/components/portal-icons";

interface PropertyRow {
  slug: string;
  name: string;
  location: string;
  city_tag: string;
  township_slug: string;
  developer: string;
  type: "Condominium" | "House & Lot" | "Commercial";
  status: "Pre-selling" | "Ready for Occupancy" | "Newly Launched";
  badge: string;
  units_range: string;
  area_range: string;
  highlight: string;
  starting_price: string;
  starting_price_value: number;
  description: string;
  location_summary: string;
  image: string;
  catalog_image: string;
  hero_image: string;
  summary_image: string;
  default_agent_id: string | null;
  is_featured: boolean;
  is_published: boolean;
}

const EMPTY_FORM: PropertyRow = {
  slug: "",
  name: "",
  location: "",
  city_tag: "Taguig City",
  township_slug: "mckinley-west",
  developer: "Megaworld Premier",
  type: "Condominium",
  status: "Pre-selling",
  badge: "Pre-selling",
  units_range: "1BR - 3BR",
  area_range: "45 - 120 sqm",
  highlight: "Smart Home Ready",
  starting_price: "₱12.5M",
  starting_price_value: 12.5,
  description: "",
  location_summary: "",
  image: "/assets/mw-the-albany.webp",
  catalog_image: "/assets/mw-the-albany.webp",
  hero_image: "/assets/mw-the-albany.webp",
  summary_image: "/assets/mw-the-albany.webp",
  default_agent_id: null,
  is_featured: false,
  is_published: true,
};

export default function AdminPropertiesPage() {
  const { authUser, userName, userRole, townships, refreshCatalog } = usePortal();
  const [rows, setRows] = useState<PropertyRow[]>([]);
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyRow>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("properties")
      .select("*")
      .order("sort_order", { ascending: true });
    if (Array.isArray(data)) {
      setRows(data as PropertyRow[]);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
    void fetchStaffOptions().then(setAgents);
  }, [loadData]);

  const openCreate = () => {
    setEditingSlug(null);
    setForm({ ...EMPTY_FORM, township_slug: townships[0]?.slug ?? "mckinley-west" });
    setDrawerOpen(true);
  };

  const openEdit = (row: PropertyRow) => {
    setEditingSlug(row.slug);
    setForm({ ...row });
    setDrawerOpen(true);
  };

  const handleImageUpload = async (file: File) => {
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
        catalog_image: json.url,
        hero_image: json.url,
        summary_image: json.url,
      }));
    } else {
      setNotice(json?.error ?? "Image upload failed.");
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
    const payload = {
      ...form,
      slug,
      starting_price_value: Number(form.starting_price_value) || 10,
      default_agent_id: form.default_agent_id || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("properties").upsert(payload);
    setSaving(false);
    if (error) {
      setNotice(error.message);
      return;
    }

    setDrawerOpen(false);
    setNotice(`Saved ${form.name}. Customer catalog updated live.`);
    await Promise.all([
      loadData(),
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: editingSlug ? "property.updated" : "property.created",
        entityType: "property",
        entityId: slug,
        summary: `${editingSlug ? "Updated" : "Created"} property ${form.name}`,
      }),
    ]);
  };

  const toggleFlag = async (
    slug: string,
    field: "is_published" | "is_featured",
    value: boolean
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("properties")
      .update({ [field]: value, updated_at: new Date().toISOString() })
      .eq("slug", slug);
    if (error) {
      setNotice(error.message);
      return;
    }
    await Promise.all([
      loadData(),
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "property.flag_toggled",
        entityType: "property",
        entityId: slug,
        summary: `Set ${field}=${value} on ${slug}`,
      }),
    ]);
  };

  const handleDelete = async (slug: string, name: string) => {
    if (
      !window.confirm(
        `Delete "${name}" and all its unit inventory? This cannot be undone.`
      )
    ) {
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from("properties").delete().eq("slug", slug);
    if (error) {
      setNotice(`Cannot remove ${name}: ${error.message}`);
      return;
    }
    setNotice(`Removed ${name}.`);
    await Promise.all([
      loadData(),
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "property.deleted",
        entityType: "property",
        entityId: slug,
        summary: `Deleted property ${name} (${slug})`,
      }),
    ]);
  };

  const filtered = rows.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.location.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
            Property <span className="italic text-[#785921]">Catalog</span>
          </h1>
          <p className="text-[13px] text-[#5b6472]">
            Create, edit, publish, or assign default specialists for every customer-facing listing.
          </p>
        </div>
        <MagneticButton type="button" variant="primary" onClick={openCreate}>
          <span className="inline-flex items-center gap-2">
            <Plus size={15} weight="light" />
            <span>Add Property</span>
          </span>
        </MagneticButton>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <BezelCard variant="light" innerClassName="p-5 sm:p-6">
        <div className="relative max-w-[360px] mb-5">
          <MagnifyingGlass
            size={15}
            weight="light"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5b6472]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter properties..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[13px] focus:outline-none focus:ring-[#b5945b]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#151b26]/[0.08] text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                <th className="py-3 pr-4">Property</th>
                <th className="py-3 pr-4">Type</th>
                <th className="py-3 pr-4">Guide Price</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Published</th>
                <th className="py-3 pr-4">Featured</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151b26]/[0.06]">
              {filtered.map((row) => (
                <tr key={row.slug} className="hover:bg-[#fdfbf7]">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={row.catalog_image}
                        alt={row.name}
                        className="w-12 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-[#151b26]">{row.name}</p>
                        <p className="text-[11px] text-[#5b6472]">{row.location}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-[#5b6472]">{row.type}</td>
                  <td className="py-3.5 pr-4 font-price text-[#151b26]">
                    {row.starting_price}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="rounded-full bg-[#f8f4ec] px-2.5 py-1 text-[11px] font-medium text-[#785921]">
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() =>
                        void toggleFlag(row.slug, "is_published", !row.is_published)
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                        row.is_published
                          ? "bg-[#eef4ee] text-[#5b6d5b]"
                          : "bg-[#efeee9] text-[#5b6472]"
                      }`}
                    >
                      {row.is_published ? "Live" : "Hidden"}
                    </button>
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() =>
                        void toggleFlag(row.slug, "is_featured", !row.is_featured)
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                        row.is_featured
                          ? "bg-[#151b26] text-[#d4bc8b]"
                          : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                      }`}
                    >
                      {row.is_featured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      aria-label={`Edit ${row.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#151b26]/[0.07] text-[#151b26] cursor-pointer mr-1"
                    >
                      <PencilSimple size={15} weight="light" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(row.slug, row.name)}
                      aria-label={`Delete ${row.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#f8e6e4] text-[#9f2f2f] cursor-pointer"
                    >
                      <Trash size={15} weight="light" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-[13px] text-[#5b6472] py-8 text-center">
              No database properties loaded yet. Run `003_seed_catalog.sql` in Supabase or add one above.
            </p>
          )}
        </div>
      </BezelCard>

      {/* Slide-over Editor Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#0e131b]/60 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-full max-w-[560px] h-full bg-[#fdfbf7] shadow-2xl flex flex-col">
            <div className="px-6 py-5 border-b border-[#151b26]/[0.08] flex items-center justify-between">
              <h2 className="font-display text-[26px] text-[#151b26]">
                {editingSlug ? "Edit Property" : "New Property"}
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
                    Property Name *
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
                    Slug
                  </label>
                  <input
                    disabled={Boolean(editingSlug)}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="auto-generated"
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Location *
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="McKinley West · Taguig City"
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Township
                  </label>
                  <select
                    value={form.township_slug}
                    onChange={(e) =>
                      setForm({ ...form, township_slug: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  >
                    {townships.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Property Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as PropertyRow["type"],
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  >
                    <option value="Condominium">Condominium</option>
                    <option value="House & Lot">House &amp; Lot</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Sales Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as PropertyRow["status"],
                        badge: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  >
                    <option value="Pre-selling">Pre-selling</option>
                    <option value="Ready for Occupancy">Ready for Occupancy</option>
                    <option value="Newly Launched">Newly Launched</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Display Price
                  </label>
                  <input
                    value={form.starting_price}
                    onChange={(e) =>
                      setForm({ ...form, starting_price: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 font-price"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Numeric Price (₱M)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.starting_price_value}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        starting_price_value: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 font-price"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Units Range
                  </label>
                  <input
                    value={form.units_range}
                    onChange={(e) =>
                      setForm({ ...form, units_range: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Area Range
                  </label>
                  <input
                    value={form.area_range}
                    onChange={(e) =>
                      setForm({ ...form, area_range: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Default Assigned Specialist
                </label>
                <select
                  value={form.default_agent_id ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, default_agent_id: e.target.value || null })
                  }
                  className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                >
                  <option value="">Shared Unassigned Queue</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Cover Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.hero_image}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        image: e.target.value,
                        catalog_image: e.target.value,
                        hero_image: e.target.value,
                        summary_image: e.target.value,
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
                        if (file) void handleImageUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Description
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

              <div className="pt-4 border-t border-[#151b26]/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="px-4 py-2 text-[#5b6472] cursor-pointer"
                >
                  Cancel
                </button>
                <MagneticButton type="submit" variant="primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Property"}
                </MagneticButton>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
