"use client";

import { useEffect, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapPortalSettingsRow } from "@/lib/catalog-helpers";
import { writeClientAuditLog } from "@/lib/admin-client";
import { BezelCard, MagneticButton, SPRING_EASE } from "@/components/luxury-primitives";

export default function AdminSettingsPage() {
  const {
    authUser,
    userName,
    userRole,
    properties,
    townships,
    portalSettings,
    refreshCatalog,
  } = usePortal();

  const [loading, setLoading] = useState(true);
  const [announcementEnabled, setAnnouncementEnabled] = useState(
    portalSettings.announcementEnabled
  );
  const [announcementText, setAnnouncementText] = useState(
    portalSettings.announcementText
  );
  const [reservationFee, setReservationFee] = useState(
    String(portalSettings.reservationFee)
  );
  const [defaultDp, setDefaultDp] = useState(
    String(portalSettings.defaultDownpaymentPct)
  );
  const [defaultTerm, setDefaultTerm] = useState(
    String(portalSettings.defaultTermYears)
  );
  const [defaultRate, setDefaultRate] = useState(
    String(portalSettings.defaultAnnualRatePct)
  );
  const [featuredProps, setFeaturedProps] = useState<string[]>(
    portalSettings.featuredPropertySlugs
  );
  const [featuredTowns, setFeaturedTowns] = useState<string[]>(
    portalSettings.featuredTownshipSlugs
  );
  const [greetingText, setGreetingText] = useState(
    portalSettings.supportGreetingText
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      void Promise.resolve().then(() => setLoading(false));
      return;
    }
    let cancelled = false;
    supabase
      .from("portal_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        if (data) {
          const mapped = mapPortalSettingsRow(data);
          setAnnouncementEnabled(mapped.announcementEnabled);
          setAnnouncementText(mapped.announcementText);
          setReservationFee(String(mapped.reservationFee));
          setDefaultDp(String(mapped.defaultDownpaymentPct));
          setDefaultTerm(String(mapped.defaultTermYears));
          setDefaultRate(String(mapped.defaultAnnualRatePct));
          setFeaturedProps(mapped.featuredPropertySlugs);
          setFeaturedTowns(mapped.featuredTownshipSlugs);
          setGreetingText(mapped.supportGreetingText);
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleSlug = (
    list: string[],
    setList: (next: string[]) => void,
    slug: string
  ) => {
    if (list.includes(slug)) {
      setList(list.filter((s) => s !== slug));
    } else if (list.length < 3) {
      setList([...list, slug]);
    } else {
      setList([...list.slice(1), slug]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSaving(true);
    setNotice("");

    const { error } = await supabase.from("portal_settings").upsert({
      id: "default",
      announcement_enabled: announcementEnabled,
      announcement_text: announcementText.trim(),
      reservation_fee: Number(reservationFee) || 100000,
      default_downpayment_pct: Number(defaultDp) || 20,
      default_term_years: Number(defaultTerm) || 20,
      default_annual_rate_pct: Number(defaultRate) || 5,
      featured_property_slugs: featuredProps,
      featured_township_slugs: featuredTowns,
      support_greeting_text: greetingText.trim(),
      updated_at: new Date().toISOString(),
    });

    setSaving(false);
    if (error) {
      setNotice(error.message);
      return;
    }

    await Promise.all([
      refreshCatalog(),
      writeClientAuditLog({
        actorId: authUser?.id,
        actorName: userName,
        actorRole: userRole,
        action: "settings.updated",
        entityType: "portal_settings",
        entityId: "default",
        summary: `Updated portal settings (banner=${announcementEnabled ? "on" : "off"}, fee=₱${reservationFee})`,
      }),
    ]);
    setNotice("Portal settings saved and synced live to the customer site.");
  };

  return (
    <div className="space-y-6 max-w-[920px]">
      <div>
        <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
          Portal <span className="italic text-[#785921]">Settings</span>
        </h1>
        <p className="text-[13px] text-[#5b6472]">
          Configure global banners, homepage featured slots, financing defaults, and concierge greetings.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <BezelCard variant="light" innerClassName="p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[24px] text-[#151b26]">
                Site Announcement Banner
              </h2>
              <p className="text-[12px] text-[#5b6472]">
                Displays at the top of the public site and buyer portal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementEnabled((prev) => !prev)}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                announcementEnabled
                  ? "bg-[#151b26] text-white"
                  : "bg-[#efeee9] text-[#5b6472]"
              }`}
            >
              {announcementEnabled ? "Enabled" : "Disabled"}
            </button>
          </div>
          <input
            type="text"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            className="w-full h-11 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px]"
          />
        </BezelCard>

        <BezelCard variant="light" innerClassName="p-6 sm:p-7 space-y-5">
          <h2 className="font-display text-[24px] text-[#151b26]">
            Financial &amp; Reservation Defaults
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5">
                Reservation Fee (₱)
              </label>
              <input
                type="number"
                value={reservationFee}
                onChange={(e) => setReservationFee(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 font-price text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5">
                Default Downpayment %
              </label>
              <input
                type="number"
                min={10}
                max={50}
                value={defaultDp}
                onChange={(e) => setDefaultDp(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 font-price text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5">
                Default Term (Years)
              </label>
              <input
                type="number"
                min={5}
                max={25}
                value={defaultTerm}
                onChange={(e) => setDefaultTerm(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 font-price text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5">
                Annual Interest Rate %
              </label>
              <input
                type="number"
                step="0.5"
                min={1}
                max={15}
                value={defaultRate}
                onChange={(e) => setDefaultRate(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 font-price text-[14px]"
              />
            </div>
          </div>
        </BezelCard>

        <BezelCard variant="light" innerClassName="p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display text-[24px] text-[#151b26] mb-1">
              Homepage Featured Slots (Pick 3)
            </h2>
            <p className="text-[12px] text-[#5b6472] mb-3">
              Featured Residences ({featuredProps.length}/3 selected)
            </p>
            <div className="flex flex-wrap gap-2">
              {properties.map((p) => {
                const active = featuredProps.includes(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() =>
                      toggleSlug(featuredProps, setFeaturedProps, p.slug)
                    }
                    className={`rounded-full px-3.5 py-1.5 text-[12px] cursor-pointer ${SPRING_EASE} ${
                      active
                        ? "bg-[#151b26] text-white font-medium"
                        : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#151b26]/[0.07]">
            <p className="text-[12px] text-[#5b6472] mb-3">
              Featured Townships ({featuredTowns.length}/3 selected)
            </p>
            <div className="flex flex-wrap gap-2">
              {townships.map((t) => {
                const active = featuredTowns.includes(t.slug);
                return (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() =>
                      toggleSlug(featuredTowns, setFeaturedTowns, t.slug)
                    }
                    className={`rounded-full px-3.5 py-1.5 text-[12px] cursor-pointer ${SPRING_EASE} ${
                      active
                        ? "bg-[#151b26] text-white font-medium"
                        : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        </BezelCard>

        <BezelCard variant="light" innerClassName="p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-[24px] text-[#151b26]">
            Inquiry Auto-Greeting
          </h2>
          <p className="text-[12px] text-[#5b6472]">
            Sent once when a buyer opens a brand-new inquiry before an agent claims the thread.
          </p>
          <textarea
            rows={3}
            value={greetingText}
            onChange={(e) => setGreetingText(e.target.value)}
            className="w-full p-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px]"
          />
        </BezelCard>

        <div className="flex justify-end">
          <MagneticButton type="submit" variant="primary" disabled={saving || loading}>
            {loading
              ? "Loading Settings..."
              : saving
              ? "Saving Settings..."
              : "Save Global Settings"}
          </MagneticButton>
        </div>
      </form>
    </div>
  );
}
