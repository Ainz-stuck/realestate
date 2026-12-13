import "server-only";

import { createClient as createAnonClient } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  PROPERTIES,
  TOWNSHIPS,
  formatPeso,
  getDefaultUnitsForProperty,
  type PropertyItem,
  type TownshipItem,
  type UnitItem,
} from "@/lib/portal-data";

export interface ProfileItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  role: "buyer" | "agent" | "admin";
  preferredLocation: string;
  propertyPurpose: string;
  interests: string[];
  wantsUpdates: boolean;
}

export interface ReservationItem {
  id: string;
  referenceNo: string;
  userId: string;
  propertySlug: string;
  propertyName: string;
  propertyLocation: string;
  unitId: string;
  unitCode: string;
  sectionLabel: string;
  unitType: string;
  areaSqm: number;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  paymentOption: "Cash" | "Bank Financing" | "Installment";
  reservationFee: number;
  unitPrice: number;
  status: "Pending Verification" | "Confirmed" | "Cancelled";
  createdAt: string;
}

export interface PaymentItem {
  id: string;
  referenceNo: string;
  reservationId: string;
  reservationRef: string;
  propertySlug: string;
  propertyName: string;
  propertyLocation: string;
  unitCode: string;
  unitType: string;
  areaSqm: number;
  unitPrice: number;
  buyerName: string;
  userId: string;
  method: "Bank Transfer" | "Cheque" | "Cash";
  amount: number;
  proofPath: string | null;
  proofSignedUrl: string | null;
  status: "Pending Verification" | "Verified" | "Rejected";
  adminNotes: string | null;
  submittedAt: string;
  verifiedAt: string | null;
}

export interface ViewingRequestItem {
  id: string;
  userId: string;
  buyerName: string;
  buyerEmail: string;
  propertySlug: string;
  propertyName: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  createdAt: string;
}

export interface SupportMessageItem {
  id: string;
  threadId: string;
  senderId: string;
  senderRole: "buyer" | "agent";
  senderName: string;
  body: string;
  attachmentPath: string | null;
  attachmentName: string | null;
  attachmentSize: string | null;
  attachmentSignedUrl: string | null;
  createdAt: string;
}

export interface SupportThreadItem {
  id: string;
  userId: string;
  buyerName: string;
  buyerEmail: string;
  reservationId: string | null;
  propertySlug: string | null;
  propertyName: string;
  subject: string;
  status: "Open" | "Resolved";
  updatedAt: string;
  messages: SupportMessageItem[];
}

function getPublicAnonClient() {
  const { url, publishableKey, configured } = getSupabaseConfig();
  if (!configured) return null;
  return createAnonClient(url, publishableKey, {
    auth: { persistSession: false },
  });
}

function mapPropertyRow(row: Record<string, unknown>): PropertyItem {
  const staticMatch = PROPERTIES.find((p) => p.slug === row.slug);
  return {
    slug: String(row.slug),
    name: String(row.name),
    location: String(row.location),
    cityTag: String(row.city_tag),
    townshipSlug: String(row.township_slug),
    developer: String(row.developer),
    type: row.type as PropertyItem["type"],
    status: row.status as PropertyItem["status"],
    badge: String(row.badge),
    unitsRange: String(row.units_range),
    areaRange: String(row.area_range),
    highlight: String(row.highlight),
    startingPrice: String(row.starting_price),
    startingPriceValue: Number(row.starting_price_value),
    description: String(row.description),
    overviewParagraphs: Array.isArray(row.overview_paragraphs)
      ? row.overview_paragraphs.map(String)
      : [],
    locationSummary: String(row.location_summary),
    image: String(row.image),
    catalogImage: String(row.catalog_image),
    heroImage: String(row.hero_image),
    summaryImage: String(row.summary_image),
    reviewImage: staticMatch?.reviewImage ?? "/assets/23860cfa433e4491.png",
    confirmImage: staticMatch?.confirmImage ?? "/assets/2afeedf0971022bd.png",
    amenities: Array.isArray(row.amenities)
      ? (row.amenities as { icon: string; name: string }[])
      : [],
  };
}

function mapTownshipRow(row: Record<string, unknown>): TownshipItem {
  return {
    slug: String(row.slug),
    name: String(row.name),
    location: String(row.location),
    region: row.region as TownshipItem["region"],
    subtitle: String(row.subtitle),
    description: String(row.description),
    address: String(row.address),
    communityType: String(row.community_type),
    lifestyleTag: String(row.lifestyle_tag),
    residencesCount: String(row.residences_count),
    image: String(row.image),
    dashboardImage: String(row.dashboard_image),
    bentoImage: String(row.bento_image),
    heroImage: String(row.hero_image),
    aboutText: String(row.about_text),
    collection: Array.isArray(row.collection)
      ? (row.collection as TownshipItem["collection"])
      : [],
  };
}

export function mapUnitRow(row: Record<string, unknown>): UnitItem {
  const status = String(row.status) as UnitItem["status"];
  const priceNumeric = Number(row.price_numeric);
  return {
    id: String(row.unit_code),
    dbId: String(row.id),
    floor: String(row.section_label),
    type: String(row.unit_type),
    areaSqm: Number(row.area_sqm),
    priceNumeric,
    priceDisplay:
      status === "Sold"
        ? "SOLD"
        : priceNumeric >= 1_000_000
        ? `₱${(priceNumeric / 1_000_000).toFixed(1)}M`
        : formatPeso(priceNumeric),
    orientation: String(row.orientation),
    status,
  };
}

export async function getCatalogProperties(): Promise<PropertyItem[]> {
  const client = getPublicAnonClient();
  if (!client) return PROPERTIES;

  const { data, error } = await client
    .from("properties")
    .select("*")
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) return PROPERTIES;
  return data.map(mapPropertyRow);
}

export async function getCatalogTownships(): Promise<TownshipItem[]> {
  const client = getPublicAnonClient();
  if (!client) return TOWNSHIPS;

  const { data, error } = await client
    .from("townships")
    .select("*")
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) return TOWNSHIPS;
  return data.map(mapTownshipRow);
}

export async function getTownshipBySlug(slug: string): Promise<TownshipItem> {
  const client = getPublicAnonClient();
  if (!client) return TOWNSHIPS.find((t) => t.slug === slug) ?? TOWNSHIPS[0];

  const { data } = await client
    .from("townships")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (data) return mapTownshipRow(data);
  const all = await getCatalogTownships();
  return all[0] ?? TOWNSHIPS[0];
}

export async function getPropertyWithUnits(slug: string): Promise<{
  property: PropertyItem;
  units: UnitItem[];
  fromDatabase: boolean;
}> {
  const client = getPublicAnonClient();
  if (!client) {
    const property = PROPERTIES.find((p) => p.slug === slug) ?? PROPERTIES[0];
    return {
      property,
      units: getDefaultUnitsForProperty(property),
      fromDatabase: false,
    };
  }

  const { data: propRow } = await client
    .from("properties")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  const property = propRow
    ? mapPropertyRow(propRow)
    : (await getCatalogProperties())[0] ?? PROPERTIES[0];

  const { data: unitRows, error } = await client
    .from("units")
    .select("*")
    .eq("property_slug", property.slug)
    .order("section_label", { ascending: true })
    .order("unit_code", { ascending: true });

  if (error || !unitRows || unitRows.length === 0) {
    return {
      property,
      units: getDefaultUnitsForProperty(property),
      fromDatabase: false,
    };
  }

  return {
    property,
    units: unitRows.map(mapUnitRow),
    fromDatabase: true,
  };
}

export async function getSignedStorageUrl(
  bucket: "payment-proofs" | "support-attachments",
  path: string | null
): Promise<string | null> {
  if (!path) return null;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

export async function getCurrentUserContext() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { configured: false as const, user: null, profile: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true as const, user: null, profile: null };
  }

  const { data: pRow } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const profile: ProfileItem = pRow
    ? {
        id: String(pRow.id),
        firstName: String(pRow.first_name || "Valued"),
        lastName: String(pRow.last_name || "Client"),
        email: String(pRow.email || user.email || ""),
        mobile: String(pRow.mobile || ""),
        role: (pRow.role as ProfileItem["role"]) ?? "buyer",
        preferredLocation: String(pRow.preferred_location || ""),
        propertyPurpose: String(pRow.property_purpose || ""),
        interests: Array.isArray(pRow.interests) ? pRow.interests.map(String) : [],
        wantsUpdates: Boolean(pRow.wants_updates),
      }
    : {
        id: user.id,
        firstName: String(user.user_metadata?.first_name ?? "Valued"),
        lastName: String(user.user_metadata?.last_name ?? "Client"),
        email: user.email ?? "",
        mobile: String(user.user_metadata?.mobile ?? ""),
        role: "buyer",
        preferredLocation: "",
        propertyPurpose: "",
        interests: [],
        wantsUpdates: false,
      };

  return { configured: true as const, user, profile };
}

function mapReservationRow(row: Record<string, unknown>): ReservationItem {
  const prop = row.properties as Record<string, unknown> | null;
  const unit = row.units as Record<string, unknown> | null;
  return {
    id: String(row.id),
    referenceNo: String(row.reference_no),
    userId: String(row.user_id),
    propertySlug: String(row.property_slug),
    propertyName: String(prop?.name ?? row.property_slug),
    propertyLocation: String(prop?.location ?? ""),
    unitId: String(row.unit_id),
    unitCode: String(unit?.unit_code ?? "Unit"),
    sectionLabel: String(unit?.section_label ?? "08"),
    unitType: String(unit?.unit_type ?? "Suite"),
    areaSqm: Number(unit?.area_sqm ?? 45),
    firstName: String(row.first_name),
    lastName: String(row.last_name),
    email: String(row.email),
    mobile: String(row.mobile),
    address: String(row.address ?? ""),
    preferredDate: String(row.preferred_date),
    preferredTime: String(row.preferred_time),
    paymentOption: row.payment_option as ReservationItem["paymentOption"],
    reservationFee: Number(row.reservation_fee),
    unitPrice: Number(row.unit_price),
    status: row.status as ReservationItem["status"],
    createdAt: String(row.created_at),
  };
}

export async function getBuyerActivity(userId: string) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      savedSlugs: [] as string[],
      reservations: [] as ReservationItem[],
      payments: [] as PaymentItem[],
      viewings: [] as ViewingRequestItem[],
    };
  }

  const [{ data: savedRows }, { data: resRows }, { data: payRows }, { data: viewRows }] =
    await Promise.all([
      supabase.from("saved_properties").select("property_slug").eq("user_id", userId),
      supabase
        .from("reservations")
        .select("*, properties(name, location), units(unit_code, section_label, unit_type, area_sqm)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("payments")
        .select(
          "*, reservations(reference_no, property_slug, unit_price, properties(name, location), units(unit_code, unit_type, area_sqm))"
        )
        .eq("user_id", userId)
        .order("submitted_at", { ascending: false }),
      supabase
        .from("viewing_requests")
        .select("*, properties(name)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
    ]);

  const payments: PaymentItem[] = await Promise.all(
    (payRows ?? []).map(async (row) => {
      const res = row.reservations as Record<string, unknown> | null;
      const prop = res?.properties as Record<string, unknown> | null;
      const unit = res?.units as Record<string, unknown> | null;
      const proofPath = row.proof_path ? String(row.proof_path) : null;
      return {
        id: String(row.id),
        referenceNo: String(row.reference_no),
        reservationId: String(row.reservation_id),
        reservationRef: String(res?.reference_no ?? "MW-RES"),
        propertySlug: String(res?.property_slug ?? ""),
        propertyName: String(prop?.name ?? "Megaworld Residence"),
        propertyLocation: String(prop?.location ?? ""),
        unitCode: String(unit?.unit_code ?? "Unit"),
        unitType: String(unit?.unit_type ?? "Suite"),
        areaSqm: Number(unit?.area_sqm ?? 0),
        unitPrice: Number(res?.unit_price ?? 0),
        buyerName: "",
        userId: String(row.user_id),
        method: row.method as PaymentItem["method"],
        amount: Number(row.amount),
        proofPath,
        proofSignedUrl: await getSignedStorageUrl("payment-proofs", proofPath),
        status: row.status as PaymentItem["status"],
        adminNotes: row.admin_notes ? String(row.admin_notes) : null,
        submittedAt: String(row.submitted_at),
        verifiedAt: row.verified_at ? String(row.verified_at) : null,
      };
    })
  );

  const viewings: ViewingRequestItem[] = (viewRows ?? []).map((row) => {
    const prop = row.properties as Record<string, unknown> | null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      buyerName: "",
      buyerEmail: "",
      propertySlug: String(row.property_slug),
      propertyName: String(prop?.name ?? row.property_slug),
      preferredDate: String(row.preferred_date),
      preferredTime: String(row.preferred_time),
      notes: String(row.notes ?? ""),
      status: row.status as ViewingRequestItem["status"],
      createdAt: String(row.created_at),
    };
  });

  return {
    savedSlugs: (savedRows ?? []).map((r) => String(r.property_slug)),
    reservations: (resRows ?? []).map(mapReservationRow),
    payments,
    viewings,
  };
}

export async function getBuyerSupportThread(userId: string): Promise<SupportThreadItem | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: threadRow } = await supabase
    .from("support_threads")
    .select("*, properties(name)")
    .eq("user_id", userId)
    .maybeSingle();

  if (!threadRow) return null;

  const { data: msgRows } = await supabase
    .from("support_messages")
    .select("*")
    .eq("thread_id", threadRow.id)
    .order("created_at", { ascending: true });

  const messages: SupportMessageItem[] = await Promise.all(
    (msgRows ?? []).map(async (m) => {
      const path = m.attachment_path ? String(m.attachment_path) : null;
      return {
        id: String(m.id),
        threadId: String(m.thread_id),
        senderId: String(m.sender_id),
        senderRole: m.sender_role as SupportMessageItem["senderRole"],
        senderName: String(m.sender_name),
        body: String(m.body),
        attachmentPath: path,
        attachmentName: m.attachment_name ? String(m.attachment_name) : null,
        attachmentSize: m.attachment_size ? String(m.attachment_size) : null,
        attachmentSignedUrl: await getSignedStorageUrl("support-attachments", path),
        createdAt: String(m.created_at),
      };
    })
  );

  const prop = threadRow.properties as Record<string, unknown> | null;
  return {
    id: String(threadRow.id),
    userId: String(threadRow.user_id),
    buyerName: "",
    buyerEmail: "",
    reservationId: threadRow.reservation_id ? String(threadRow.reservation_id) : null,
    propertySlug: threadRow.property_slug ? String(threadRow.property_slug) : null,
    propertyName: String(prop?.name ?? "Megaworld Residence"),
    subject: String(threadRow.subject),
    status: threadRow.status as SupportThreadItem["status"],
    updatedAt: String(threadRow.updated_at),
    messages,
  };
}

export async function getAdminOverview() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const [
    { data: propRows },
    { data: unitRows },
    { data: resRows },
    { data: payRows },
    { data: viewRows },
    { data: threadRows },
    { data: profileRows },
  ] = await Promise.all([
    supabase.from("properties").select("*").order("created_at", { ascending: true }),
    supabase
      .from("units")
      .select("*")
      .order("property_slug", { ascending: true })
      .order("section_label", { ascending: true })
      .order("unit_code", { ascending: true }),
    supabase
      .from("reservations")
      .select("*, properties(name, location), units(unit_code, section_label, unit_type, area_sqm)")
      .order("created_at", { ascending: false }),
    supabase
      .from("payments")
      .select(
        "*, reservations(reference_no, property_slug, unit_price, first_name, last_name, properties(name, location), units(unit_code, unit_type, area_sqm))"
      )
      .order("submitted_at", { ascending: false }),
    supabase
      .from("viewing_requests")
      .select("*, properties(name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("support_threads")
      .select("*, properties(name)")
      .order("updated_at", { ascending: false }),
    supabase.from("profiles").select("id, first_name, last_name, email"),
  ]);

  const profileMap = new Map<string, { name: string; email: string }>();
  for (const p of profileRows ?? []) {
    profileMap.set(String(p.id), {
      name: `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim() || String(p.email ?? "Client"),
      email: String(p.email ?? ""),
    });
  }

  const payments: PaymentItem[] = await Promise.all(
    (payRows ?? []).map(async (row) => {
      const res = row.reservations as Record<string, unknown> | null;
      const prop = res?.properties as Record<string, unknown> | null;
      const unit = res?.units as Record<string, unknown> | null;
      const buyer = profileMap.get(String(row.user_id));
      const proofPath = row.proof_path ? String(row.proof_path) : null;
      return {
        id: String(row.id),
        referenceNo: String(row.reference_no),
        reservationId: String(row.reservation_id),
        reservationRef: String(res?.reference_no ?? ""),
        propertySlug: String(res?.property_slug ?? ""),
        propertyName: String(prop?.name ?? ""),
        propertyLocation: String(prop?.location ?? ""),
        unitCode: String(unit?.unit_code ?? ""),
        unitType: String(unit?.unit_type ?? ""),
        areaSqm: Number(unit?.area_sqm ?? 0),
        unitPrice: Number(res?.unit_price ?? 0),
        buyerName:
          buyer?.name ??
          `${res?.first_name ?? ""} ${res?.last_name ?? ""}`.trim(),
        userId: String(row.user_id),
        method: row.method as PaymentItem["method"],
        amount: Number(row.amount),
        proofPath,
        proofSignedUrl: await getSignedStorageUrl("payment-proofs", proofPath),
        status: row.status as PaymentItem["status"],
        adminNotes: row.admin_notes ? String(row.admin_notes) : null,
        submittedAt: String(row.submitted_at),
        verifiedAt: row.verified_at ? String(row.verified_at) : null,
      };
    })
  );

  const threads: SupportThreadItem[] = await Promise.all(
    (threadRows ?? []).map(async (t) => {
      const { data: msgRows } = await supabase
        .from("support_messages")
        .select("*")
        .eq("thread_id", t.id)
        .order("created_at", { ascending: true });

      const messages: SupportMessageItem[] = await Promise.all(
        (msgRows ?? []).map(async (m) => {
          const path = m.attachment_path ? String(m.attachment_path) : null;
          return {
            id: String(m.id),
            threadId: String(m.thread_id),
            senderId: String(m.sender_id),
            senderRole: m.sender_role as SupportMessageItem["senderRole"],
            senderName: String(m.sender_name),
            body: String(m.body),
            attachmentPath: path,
            attachmentName: m.attachment_name ? String(m.attachment_name) : null,
            attachmentSize: m.attachment_size ? String(m.attachment_size) : null,
            attachmentSignedUrl: await getSignedStorageUrl("support-attachments", path),
            createdAt: String(m.created_at),
          };
        })
      );

      const buyer = profileMap.get(String(t.user_id));
      const prop = t.properties as Record<string, unknown> | null;
      return {
        id: String(t.id),
        userId: String(t.user_id),
        buyerName: buyer?.name ?? "Buyer",
        buyerEmail: buyer?.email ?? "",
        reservationId: t.reservation_id ? String(t.reservation_id) : null,
        propertySlug: t.property_slug ? String(t.property_slug) : null,
        propertyName: String(prop?.name ?? "General Consultation"),
        subject: String(t.subject),
        status: t.status as SupportThreadItem["status"],
        updatedAt: String(t.updated_at),
        messages,
      };
    })
  );

  return {
    properties: (propRows ?? []).map(mapPropertyRow),
    units: (unitRows ?? []).map((u) => ({
      ...mapUnitRow(u),
      propertySlug: String(u.property_slug),
    })),
    reservations: (resRows ?? []).map(mapReservationRow),
    payments,
    viewings: (viewRows ?? []).map((v) => {
      const prop = v.properties as Record<string, unknown> | null;
      const buyer = profileMap.get(String(v.user_id));
      return {
        id: String(v.id),
        userId: String(v.user_id),
        buyerName: buyer?.name ?? "Buyer",
        buyerEmail: buyer?.email ?? "",
        propertySlug: String(v.property_slug),
        propertyName: String(prop?.name ?? v.property_slug),
        preferredDate: String(v.preferred_date),
        preferredTime: String(v.preferred_time),
        notes: String(v.notes ?? ""),
        status: v.status as ViewingRequestItem["status"],
        createdAt: String(v.created_at),
      };
    }),
    threads,
  };
}
