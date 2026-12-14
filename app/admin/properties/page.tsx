"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { mapPropertyRow } from "@/lib/catalog-helpers";
import { PROPERTIES, buildStarterUnitsForProperty } from "@/lib/portal-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  fetchStaffOptions,
  uploadAdminCatalogImage,
  writeClientAuditLog,
  type StaffOption,
} from "@/lib/admin-client";
import {
  BezelCard,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
import {
  HouseLine,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
} from "@/components/portal-icons";
import {
  AdminConfirmDialog,
  AdminDrawer,
  AdminEmptyState,
  AdminFilterToolbar,
  AdminNoticeBanner,
  AdminPageHeader,
  AdminSummaryStrip,
} from "@/components/admin/admin-ui";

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

const TYPE_FILTERS = ["All", "Condominium", "House & Lot", "Commercial"] as const;

export default function AdminPropertiesPage() {
  const { authUser, userName, userRole, townships, refreshCatalog } = usePortal();
  const [rows, setRows] = useState<PropertyRow[]>([]);
  const [agents, setAgents] = useState<StaffOption[]>([]);
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyRow>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ msg: string; tone: "info" | "error" | "success" }>({
    msg: "",
    tone: "info",
  });
  const [deleteTarget, setDeleteTarget] = useState<{ slug: string; name: string } | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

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
    const uploaded = await uploadAdminCatalogImage(file);
    setUploading(false);
    if (uploaded.url) {
      setForm((prev) => ({
        ...prev,
        image: uploaded.url,
        catalog_image: uploaded.url,
        hero_image: uploaded.url,
        summary_image: uploaded.url,
      }));
    } else {
      setNotice({ msg: uploaded.error ?? "Image upload failed.", tone: "error" });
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
    let unitSeedError: string | null = null;
    if (!error && !editingSlug) {
      const starterUnits = buildStarterUnitsForProperty(
        mapPropertyRow(payload, PROPERTIES)
      );
      if (starterUnits.length > 0) {
        const { error: uErr } = await supabase.from("units").upsert(starterUnits, {
          onConflict: "property_slug,unit_code",
          ignoreDuplicates: true,
        });
        if (uErr) unitSeedError = uErr.message;
      }
    }
    setSaving(false);
    if (error) {
      setNotice({ msg: error.message, tone: "error" });
      return;
    }

    setDrawerOpen(false);
    setNotice(
      unitSeedError
        ? {
            msg: `Saved ${form.name}, but starter units failed to seed: ${unitSeedError}`,
            tone: "error",
          }
        : {
            msg: `Saved ${form.name}. Customer catalog updated live.`,
            tone: "success",
          }
    );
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
      setNotice({ msg: error.message, tone: "error" });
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setDeleting(true);
    const { error } = await supabase
      .from("properties")
      .delete()
      .eq("slug", deleteTarget.slug);
    setDeleting(false);
    if (error) {
      setDeleteTarget(null);
      setNotice({
        msg: `Cannot remove ${deleteTarget.name}: ${error.message}`,
        tone: "error",
      });
      return;
    }
    const deleted = deleteTarget;
    setDeleteTarget(null);
    setNotice({ msg: `Removed ${deleted.name}.`, tone: "success" });
    await Promise.all([
      loadData(),
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "property.deleted",
        entityType: "property",
        entityId: deleted.slug,
        summary: `Deleted property ${deleted.name} (${deleted.slug})`,
      }),
    ]);
  };

  const metrics = useMemo(() => {
    const published = rows.filter((r) => r.is_published).length;
    const featured = rows.filter((r) => r.is_featured).length;
    const rfo = rows.filter((r) => r.status === "Ready for Occupancy").length;
    return { total: rows.length, published, featured, rfo };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (typeFilter !== "All" && r.type !== typeFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q)
      );
    });
  }, [rows, typeFilter, search]);

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Catalog Governance"
        title="Property"
        accent="Catalog."
        subtitle="Create, edit, publish, feature, or assign default specialists for every customer-facing Megaworld listing."
        actions={
          <MagneticButton type="button" variant="primary" onClick={openCreate}>
            <span className="inline-flex items-center gap-2">
              <Plus size={15} weight="light" />
              <span>Add Property</span>
            </span>
          </MagneticButton>
        }
      />

      <AdminSummaryStrip
        items={[
          {
            label: "Total Listings",
            value: metrics.total,
            hint: `${metrics.rfo} Ready for Occupancy`,
            tone: "dark",
          },
          {
            label: "Published Live",
            value: metrics.published,
            hint: "Visible on /properties",
            tone: "cream",
          },
          {
            label: "Featured Slots",
            value: metrics.featured,
            hint: "Flagship highlights",
          },
          {
            label: "Displayed Rows",
            value: filtered.length,
            hint: `Category: ${typeFilter}`,
          },
        ]}
      />

      <AdminNoticeBanner
        message={notice.msg}
        tone={notice.tone}
        onDismiss={() => setNotice({ msg: "", tone: "info" })}
      />

      <Reveal delay={80}>
        <BezelCard variant="light" innerClassName="p-5 sm:p-7">
          <AdminFilterToolbar
            filters={TYPE_FILTERS}
            activeFilter={typeFilter}
            onFilterChange={setTypeFilter}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Filter properties or cities..."
            countLabel={`${filtered.length} of ${rows.length}`}
          />

          {filtered.length === 0 ? (
            <AdminEmptyState
              icon={<HouseLine size={22} weight="light" />}
              title="No properties match"
              description="Try clearing the search query or add a new property listing to publish live."
              actionLabel={typeFilter !== "All" || search ? "Reset Filters" : undefined}
              onAction={() => {
                setTypeFilter("All");
                setSearch("");
              }}
            />
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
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
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={row.catalog_image}
                              alt={row.name}
                              className="w-12 h-10 rounded-xl object-cover shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-[#151b26]">{row.name}</p>
                              <p className="text-[11px] text-[#5b6472]">{row.location}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-[#5b6472]">{row.type}</td>
                        <td className="py-4 pr-4 font-price text-[#151b26]">
                          {row.starting_price}
                        </td>
                        <td className="py-4 pr-4">
                          <span className="rounded-full bg-[#f8f4ec] px-2.5 py-1 text-[11px] font-medium text-[#785921]">
                            {row.status}
                          </span>
                        </td>
                        <td className="py-4 pr-4">
                          <button
                            type="button"
                            onClick={() =>
                              void toggleFlag(row.slug, "is_published", !row.is_published)
                            }
                            className={`rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                              row.is_published
                                ? "bg-[#eef4ee] text-[#3f573f]"
                                : "bg-[#efeee9] text-[#5b6472]"
                            }`}
                          >
                            {row.is_published ? "Live" : "Hidden"}
                          </button>
                        </td>
                        <td className="py-4 pr-4">
                          <button
                            type="button"
                            onClick={() =>
                              void toggleFlag(row.slug, "is_featured", !row.is_featured)
                            }
                            className={`rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                              row.is_featured
                                ? "bg-[#151b26] text-[#d4bc8b]"
                                : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                            }`}
                          >
                            {row.is_featured ? "Featured" : "Standard"}
                          </button>
                        </td>
                        <td className="py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            aria-label={`Edit ${row.name}`}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#151b26]/[0.07] text-[#151b26] cursor-pointer mr-1"
                          >
                            <PencilSimple size={16} weight="light" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ slug: row.slug, name: row.name })
                            }
                            aria-label={`Delete ${row.name}`}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#f8e6e4] text-[#9f2f2f] cursor-pointer"
                          >
                            <Trash size={16} weight="light" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden space-y-3.5">
                {filtered.map((row) => (
                  <div
                    key={`mob-${row.slug}`}
                    className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-4 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={row.catalog_image}
                        alt={row.name}
                        className="w-14 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold text-[#151b26] truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-[#5b6472] truncate">
                          {row.location} · {row.type}
                        </p>
                      </div>
                      <span className="font-price text-[14px] text-[#151b26]">
                        {row.starting_price}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#151b26]/[0.06]">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleFlag(row.slug, "is_published", !row.is_published)
                        }
                        className={`rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer ${
                          row.is_published
                            ? "bg-[#eef4ee] text-[#3f573f]"
                            : "bg-[#efeee9] text-[#5b6472]"
                        }`}
                      >
                        {row.is_published ? "Live" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void toggleFlag(row.slug, "is_featured", !row.is_featured)
                        }
                        className={`rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer ${
                          row.is_featured
                            ? "bg-[#151b26] text-[#d4bc8b]"
                            : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472]"
                        }`}
                      >
                        {row.is_featured ? "Featured" : "Standard"}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="h-10 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[12px] font-medium text-[#151b26] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <PencilSimple size={14} weight="light" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ slug: row.slug, name: row.name })
                        }
                        className="h-10 rounded-xl bg-[#f8e6e4] text-[12px] font-medium text-[#9f2f2f] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash size={14} weight="light" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </BezelCard>
      </Reveal>

      <AdminDrawer
        open={drawerOpen}
        title={editingSlug ? "Edit Property" : "New Property"}
        onClose={() => setDrawerOpen(false)}
      >
        <form
          onSubmit={handleSave}
          className="flex-1 overflow-y-auto p-6 space-y-4 text-[13px]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="prop-name"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Property Name *
              </label>
              <input
                id="prop-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              />
            </div>
            <div>
              <label
                htmlFor="prop-slug"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Slug
              </label>
              <input
                id="prop-slug"
                disabled={Boolean(editingSlug)}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated"
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 disabled:opacity-60"
              />
            </div>
            <div>
              <label
                htmlFor="prop-location"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Location *
              </label>
              <input
                id="prop-location"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="McKinley West · Taguig City"
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              />
            </div>
            <div>
              <label
                htmlFor="prop-township"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Township
              </label>
              <select
                id="prop-township"
                value={form.township_slug}
                onChange={(e) => setForm({ ...form, township_slug: e.target.value })}
                className="w-full h-11 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              >
                {townships.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="prop-type"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Property Type
              </label>
              <select
                id="prop-type"
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as PropertyRow["type"],
                  })
                }
                className="w-full h-11 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              >
                <option value="Condominium">Condominium</option>
                <option value="House & Lot">House &amp; Lot</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="prop-status"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Sales Status
              </label>
              <select
                id="prop-status"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as PropertyRow["status"],
                    badge: e.target.value,
                  })
                }
                className="w-full h-11 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              >
                <option value="Pre-selling">Pre-selling</option>
                <option value="Ready for Occupancy">Ready for Occupancy</option>
                <option value="Newly Launched">Newly Launched</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="prop-display-price"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Display Price
              </label>
              <input
                id="prop-display-price"
                value={form.starting_price}
                onChange={(e) =>
                  setForm({ ...form, starting_price: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 font-price"
              />
            </div>
            <div>
              <label
                htmlFor="prop-num-price"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Numeric Price (₱M)
              </label>
              <input
                id="prop-num-price"
                type="number"
                step="0.1"
                value={form.starting_price_value}
                onChange={(e) =>
                  setForm({
                    ...form,
                    starting_price_value: Number(e.target.value),
                  })
                }
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12 font-price"
              />
            </div>
            <div>
              <label
                htmlFor="prop-units-range"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Units Range
              </label>
              <input
                id="prop-units-range"
                value={form.units_range}
                onChange={(e) =>
                  setForm({ ...form, units_range: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              />
            </div>
            <div>
              <label
                htmlFor="prop-area-range"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
              >
                Area Range
              </label>
              <input
                id="prop-area-range"
                value={form.area_range}
                onChange={(e) => setForm({ ...form, area_range: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prop-agent"
              className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
            >
              Default Assigned Specialist
            </label>
            <select
              id="prop-agent"
              value={form.default_agent_id ?? ""}
              onChange={(e) =>
                setForm({ ...form, default_agent_id: e.target.value || null })
              }
              className="w-full h-11 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12"
            >
              <option value="">Shared Unassigned Queue</option>
              {agents
                .filter((a) => a.role === "agent")
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prop-image"
              className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
            >
              Cover Image URL or Upload
            </label>
            <div className="flex gap-2">
              <input
                id="prop-image"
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
                className="flex-1 h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
              />
              <label className="h-11 px-4 rounded-xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#785921] cursor-pointer whitespace-nowrap">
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
            <label
              htmlFor="prop-description"
              className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
            >
              Description
            </label>
            <textarea
              id="prop-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
      </AdminDrawer>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name ?? "Property"}?`}
        description="This permanently removes the listing and its unit inventory if no buyer reservations depend on it."
        confirmLabel="Delete Property"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
