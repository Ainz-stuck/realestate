import type {
  AmenityIconKey,
  PropertyItem,
  TownshipItem,
  UnitItem,
} from "./portal-data";

// Local copy of formatPeso to avoid extensionless runtime imports under Node --experimental-strip-types
function formatPesoSimple(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-US")}`;
}

export type UserRole = "buyer" | "agent" | "admin";

export interface PortalSettings {
  announcementEnabled: boolean;
  announcementText: string;
  reservationFee: number;
  defaultDownpaymentPct: number;
  defaultTermYears: number;
  defaultAnnualRatePct: number;
  featuredPropertySlugs: string[];
  featuredTownshipSlugs: string[];
  supportGreetingText: string;
}

export interface AgentPublicProfile {
  id: string;
  name: string;
  email: string;
  title: string;
  phone: string;
  office: string;
  hours: string;
  avatarUrl: string;
  online: boolean;
  isActive: boolean;
}

export interface InquiryThread {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  propertySlug: string;
  unitCode: string;
  assignedAgentId: string | null;
  status: "Open" | "Resolved";
  priority: "normal" | "high";
  subject: string;
  lastMessagePreview: string;
  updatedAt: string;
  createdAt: string;
}

export interface LiveUnitRow {
  id: string;
  property_slug: string;
  unit_code: string;
  section_label: string;
  unit_type: string;
  area_sqm: number;
  price_numeric: number;
  orientation: string;
  status: "Available" | "Reserved" | "Sold";
}

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  announcementEnabled: false,
  announcementText:
    "Schedule a private showroom tour with our Megaworld Premier specialists.",
  reservationFee: 100_000,
  defaultDownpaymentPct: 20,
  defaultTermYears: 20,
  defaultAnnualRatePct: 5,
  featuredPropertySlugs: [
    "the-albany",
    "arcovia-palazzo",
    "arden-botanical-village",
  ],
  featuredTownshipSlugs: [
    "eastwood-city",
    "uptown-bonifacio",
    "iloilo-business-park",
  ],
  supportGreetingText:
    "Thank you for reaching out. Your inquiry is now queued for a Megaworld Property Specialist who will reply here shortly.",
};

export const DEFAULT_AGENT_PROFILE: AgentPublicProfile = {
  id: "default-specialist",
  name: "Maria Santos",
  email: "customerservice@megaworldcorp.com",
  title: "Senior Property Specialist",
  phone: "+63 (02) 8888-6342 · +63 (02) 8894-6300",
  office: "36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City",
  hours: "Mon - Sat · 8:00 AM - 6:00 PM",
  avatarUrl: "/assets/5d49efcfedc90095.png",
  online: true,
  isActive: true,
};

export const ADMIN_ONLY_PREFIXES = [
  "/admin/properties",
  "/admin/townships",
  "/admin/inventory",
  "/admin/payments",
  "/admin/users",
  "/admin/settings",
] as const;

export function isAdminOnlyPath(pathname: string): boolean {
  return ADMIN_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function sanitizeNextPath(
  nextPath: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!nextPath) return fallback;
  if (nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.startsWith("/\\")) {
    return nextPath;
  }
  return fallback;
}

const ALLOWED_UPLOAD_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_ATTACHMENT_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const UPLOAD_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export function getUploadExtension(mimeType: string): string {
  return UPLOAD_MIME_EXT[mimeType] ?? "webp";
}

export function validateUploadMeta(
  mimeType: string,
  sizeBytes: number
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_UPLOAD_MIMES.has(mimeType)) {
    return { ok: false, error: "Only JPG, PNG, and WEBP images are supported." };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Image must be between 1 byte and 5 MB." };
  }
  return { ok: true };
}

export function validateAttachmentMeta(
  mimeType: string,
  sizeBytes: number
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType)) {
    return { ok: false, error: "Only JPG, PNG, WEBP, and PDF files are supported." };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_ATTACHMENT_BYTES) {
    return { ok: false, error: "File must be between 1 byte and 10 MB." };
  }
  return { ok: true };
}

export function evaluateStaffProfile(
  profile: { role?: unknown; is_active?: unknown } | null | undefined,
  allowedRoles: ("admin" | "agent")[]
): { ok: true; role: "admin" | "agent" } | { ok: false } {
  const role = (profile?.role as UserRole | undefined) ?? "buyer";
  const isActive = profile?.is_active !== false;
  if (!profile || !isActive || (role !== "admin" && role !== "agent") || !allowedRoles.includes(role)) {
    return { ok: false };
  }
  return { ok: true, role };
}

export function resolvePropertyName(
  properties: readonly Pick<PropertyItem, "slug" | "name">[],
  slug: string
): string {
  return properties.find((p) => p.slug === slug)?.name ?? slug;
}

export interface BuyerReservationItem {
  id: string;
  referenceNo: string;
  propertySlug: string;
  unitId: string;
  unitCode: string;
  unitType: string;
  areaSqm: number;
  orientation: string;
  paymentOption: "Cash" | "Bank Financing" | "Installment";
  reservationFee: number;
  unitPrice: number;
  status: "Pending Verification" | "Confirmed" | "Cancelled";
  preferredDate: string;
  preferredTime: string;
  createdAt: string;
}

export interface BuyerPaymentItem {
  id: string;
  reservationId: string;
  referenceNo: string;
  method: "Bank Transfer" | "Cheque" | "Cash";
  amount: number;
  proofPath: string | null;
  status: "Pending Verification" | "Verified" | "Rejected";
  adminNotes: string | null;
  submittedAt: string;
  verifiedAt: string | null;
}

export interface BuyerProfileDetails {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  preferredLocation: string;
  propertyPurpose: string;
  interests: string[];
  wantsUpdates: boolean;
}

export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)
  );
}

export function resolveActiveReservation(
  reservations: readonly BuyerReservationItem[],
  queryReservationId?: string | null,
  selectedReservationId?: string | null
): { eligible: BuyerReservationItem[]; active: BuyerReservationItem | null } {
  const eligible = reservations.filter((r) => r.status !== "Cancelled");
  const active =
    (queryReservationId
      ? eligible.find((r) => r.id === queryReservationId)
      : undefined) ??
    (selectedReservationId
      ? eligible.find((r) => r.id === selectedReservationId)
      : undefined) ??
    eligible[0] ??
    null;
  return { eligible, active };
}

export function mapBuyerReservationRow(
  row: Record<string, unknown>
): BuyerReservationItem {
  const rawUnits = Array.isArray(row.units) ? row.units[0] : row.units;
  const unit =
    rawUnits && typeof rawUnits === "object"
      ? (rawUnits as Record<string, unknown>)
      : null;
  const rawStatus = String(row.status ?? "Pending Verification");
  const status: BuyerReservationItem["status"] =
    rawStatus === "Confirmed" || rawStatus === "Cancelled"
      ? rawStatus
      : "Pending Verification";
  const rawMethod = String(row.payment_option ?? "Cash");
  const paymentOption: BuyerReservationItem["paymentOption"] =
    rawMethod === "Bank Financing" || rawMethod === "Installment"
      ? rawMethod
      : "Cash";

  return {
    id: String(row.id ?? ""),
    referenceNo: String(row.reference_no ?? ""),
    propertySlug: String(row.property_slug ?? "the-florence"),
    unitId: String(row.unit_id ?? ""),
    unitCode: String(unit?.unit_code ?? ""),
    unitType: String(unit?.unit_type ?? ""),
    areaSqm: Number(unit?.area_sqm) || 0,
    orientation: String(unit?.orientation ?? ""),
    paymentOption,
    reservationFee: Number(row.reservation_fee) || 100_000,
    unitPrice: Number(row.unit_price) || 0,
    status,
    preferredDate: String(row.preferred_date ?? ""),
    preferredTime: String(row.preferred_time ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
}

export function mapBuyerPaymentRow(
  row: Record<string, unknown>
): BuyerPaymentItem {
  const rawStatus = String(row.status ?? "Pending Verification");
  const status: BuyerPaymentItem["status"] =
    rawStatus === "Verified" || rawStatus === "Rejected"
      ? rawStatus
      : "Pending Verification";
  const rawMethod = String(row.method ?? "Bank Transfer");
  const method: BuyerPaymentItem["method"] =
    rawMethod === "Cheque" || rawMethod === "Cash" ? rawMethod : "Bank Transfer";

  return {
    id: String(row.id ?? ""),
    reservationId: String(row.reservation_id ?? ""),
    referenceNo: String(row.reference_no ?? ""),
    method,
    amount: Number(row.amount) || 0,
    proofPath: row.proof_path ? String(row.proof_path) : null,
    status,
    adminNotes: row.admin_notes ? String(row.admin_notes) : null,
    submittedAt: String(row.submitted_at ?? ""),
    verifiedAt: row.verified_at ? String(row.verified_at) : null,
  };
}

export async function signStorageUrl(
  bucket: "payment-proofs" | "support-attachments",
  path: string
): Promise<{ url: string; error?: never } | { url?: never; error: string }> {
  try {
    const res = await fetch("/api/storage/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucket, path }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.url) {
      return { url: String(json.url) };
    }
    return { error: String(json?.error ?? "Unable to access stored file.") };
  } catch {
    return { error: "Network error while signing storage URL." };
  }
}

export function canModifyAdminAccount(params: {
  targetId: string;
  actorId: string;
  nextRole?: UserRole;
  nextActive?: boolean;
  activeAdminCount: number;
}): { allowed: boolean; error?: string } {
  const demotingSelf =
    params.targetId === params.actorId &&
    ((params.nextRole !== undefined && params.nextRole !== "admin") ||
      params.nextActive === false);
  if (demotingSelf && params.activeAdminCount <= 1) {
    return {
      allowed: false,
      error: "Cannot demote or disable the last active admin account.",
    };
  }
  return { allowed: true };
}

export function canAccessAdminPath(
  role: UserRole | null | undefined,
  isActive: boolean,
  pathname: string
): { allowed: boolean; redirectTo?: string } {
  if (!role) {
    return {
      allowed: false,
      redirectTo: `/sign-in?next=${encodeURIComponent(pathname)}`,
    };
  }
  if (!isActive || role === "buyer") {
    return { allowed: false, redirectTo: "/dashboard" };
  }
  if (role === "agent" && isAdminOnlyPath(pathname)) {
    return { allowed: false, redirectTo: "/admin" };
  }
  return { allowed: true };
}

export function evaluateMissingSupabaseProxy(
  pathname: string
): { action: "next" } | { action: "json_503" } | { action: "redirect"; to: string } {
  if (pathname.startsWith("/api/admin/")) {
    return { action: "json_503" };
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return { action: "redirect", to: "/sign-in?error=config_missing" };
  }
  return { action: "next" };
}

const PRIVATE_STORAGE_BUCKETS = new Set(["payment-proofs", "support-attachments"]);

export function validateStorageAccess(params: {
  bucket: string;
  path: string;
  userId: string;
  role: UserRole;
  isActive: boolean;
}): { allowed: boolean; error?: string } {
  if (!PRIVATE_STORAGE_BUCKETS.has(params.bucket)) {
    return { allowed: false, error: "Invalid storage bucket." };
  }
  if (!params.isActive) {
    return { allowed: false, error: "Account is inactive." };
  }
  const clean = params.path.trim();
  if (!clean || clean.startsWith("/") || clean.includes("..") || clean.includes("\\")) {
    return { allowed: false, error: "Invalid file path." };
  }
  if (params.role === "admin") {
    return { allowed: true };
  }
  if (params.role === "agent" && params.bucket === "support-attachments") {
    return { allowed: true };
  }
  if (clean.startsWith(`${params.userId}/`)) {
    return { allowed: true };
  }
  return { allowed: false, error: "You do not have permission to access this file." };
}

export function resolveThreadAssignee(
  defaultAgentId: string | null | undefined,
  agents: (Pick<AgentPublicProfile, "id" | "online" | "isActive"> & {
    openCount?: number;
  })[]
): string | null {
  const onlineAgents = agents.filter((agent) => agent.isActive && agent.online);
  if (onlineAgents.length === 0) return null;
  if (defaultAgentId) {
    const preferred = onlineAgents.find((agent) => agent.id === defaultAgentId);
    if (preferred) return preferred.id;
  }
  return onlineAgents.reduce((best, candidate) =>
    (candidate.openCount ?? 0) < (best.openCount ?? 0) ? candidate : best
  ).id;
}

const VALID_AMENITY_KEYS = new Set<AmenityIconKey>([
  "pool",
  "fitness",
  "hall",
  "lounge",
  "garden",
  "security",
]);

export function mapPropertyRow(
  row: Record<string, unknown>,
  fallbackList: PropertyItem[]
): PropertyItem {
  const fallback =
    fallbackList.find((p) => p.slug === String(row.slug ?? "")) ?? fallbackList[0];
  const rawAmenities = Array.isArray(row.amenities) ? row.amenities : [];
  const amenities = rawAmenities
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as { icon?: unknown; name?: unknown };
      const iconKey = VALID_AMENITY_KEYS.has(item.icon as AmenityIconKey)
        ? (item.icon as AmenityIconKey)
        : "security";
      return typeof item.name === "string"
        ? { icon: iconKey, name: item.name }
        : null;
    })
    .filter((v): v is { icon: AmenityIconKey; name: string } => v !== null);

  const rawType = String(row.type ?? fallback.type);
  const type: PropertyItem["type"] =
    rawType === "House & Lot" || rawType === "Commercial"
      ? rawType
      : "Condominium";

  const rawStatus = String(row.status ?? fallback.status);
  const status: PropertyItem["status"] =
    rawStatus === "Ready for Occupancy" || rawStatus === "Newly Launched"
      ? rawStatus
      : "Pre-selling";

  return {
    slug: String(row.slug ?? fallback.slug),
    name: String(row.name ?? fallback.name),
    location: String(row.location ?? fallback.location),
    cityTag: String(row.city_tag ?? fallback.cityTag),
    townshipSlug: String(row.township_slug ?? fallback.townshipSlug),
    developer: String(row.developer ?? fallback.developer),
    type,
    status,
    badge: String(row.badge ?? fallback.badge),
    unitsRange: String(row.units_range ?? fallback.unitsRange),
    areaRange: String(row.area_range ?? fallback.areaRange),
    highlight: String(row.highlight ?? fallback.highlight),
    startingPrice: String(row.starting_price ?? fallback.startingPrice),
    startingPriceValue:
      Number(row.starting_price_value) || fallback.startingPriceValue,
    description: String(row.description ?? fallback.description),
    overviewParagraphs: Array.isArray(row.overview_paragraphs)
      ? row.overview_paragraphs.map(String)
      : fallback.overviewParagraphs,
    locationSummary: String(row.location_summary ?? fallback.locationSummary),
    image: String(row.image ?? fallback.image),
    catalogImage: String(row.catalog_image ?? fallback.catalogImage),
    heroImage: String(row.hero_image ?? fallback.heroImage),
    summaryImage: String(row.summary_image ?? fallback.summaryImage),
    amenities: amenities.length > 0 ? amenities : fallback.amenities,
  };
}

export function mapTownshipRow(
  row: Record<string, unknown>,
  fallbackList: TownshipItem[]
): TownshipItem {
  const fallback =
    fallbackList.find((t) => t.slug === String(row.slug ?? "")) ?? fallbackList[0];
  const rawRegion = String(row.region ?? fallback.region);
  const region: TownshipItem["region"] =
    rawRegion === "Luzon" ||
    rawRegion === "Visayas" ||
    rawRegion === "Mindanao"
      ? rawRegion
      : "Metro Manila";

  const rawCollection = Array.isArray(row.collection) ? row.collection : [];
  const collection = rawCollection
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as Record<string, unknown>;
      return {
        tier: String(item.tier ?? "RESIDENCE"),
        name: String(item.name ?? ""),
        description: String(item.description ?? ""),
        propertySlug: String(item.propertySlug ?? "the-florence"),
        image: String(item.image ?? "/assets/mw-the-albany.webp"),
      };
    })
    .filter((v): v is TownshipItem["collection"][number] => Boolean(v?.name));

  return {
    slug: String(row.slug ?? fallback.slug),
    name: String(row.name ?? fallback.name),
    location: String(row.location ?? fallback.location),
    region,
    subtitle: String(row.subtitle ?? fallback.subtitle),
    description: String(row.description ?? fallback.description),
    address: String(row.address ?? fallback.address),
    communityType: String(row.community_type ?? fallback.communityType),
    lifestyleTag: String(row.lifestyle_tag ?? fallback.lifestyleTag),
    residencesCount: String(row.residences_count ?? fallback.residencesCount),
    image: String(row.image ?? fallback.image),
    dashboardImage: String(row.dashboard_image ?? fallback.dashboardImage),
    bentoImage: String(row.bento_image ?? fallback.bentoImage),
    heroImage: String(row.hero_image ?? fallback.heroImage),
    aboutText: String(row.about_text ?? fallback.aboutText),
    collection: collection.length > 0 ? collection : fallback.collection,
  };
}

export function mapPortalSettingsRow(
  row: Record<string, unknown> | null | undefined
): PortalSettings {
  if (!row) return DEFAULT_PORTAL_SETTINGS;
  return {
    announcementEnabled: Boolean(row.announcement_enabled),
    announcementText:
      typeof row.announcement_text === "string" && row.announcement_text.trim()
        ? row.announcement_text
        : DEFAULT_PORTAL_SETTINGS.announcementText,
    reservationFee:
      Number(row.reservation_fee) > 0
        ? Number(row.reservation_fee)
        : DEFAULT_PORTAL_SETTINGS.reservationFee,
    defaultDownpaymentPct:
      Number(row.default_downpayment_pct) >= 10 &&
      Number(row.default_downpayment_pct) <= 50
        ? Number(row.default_downpayment_pct)
        : DEFAULT_PORTAL_SETTINGS.defaultDownpaymentPct,
    defaultTermYears:
      Number(row.default_term_years) >= 5 &&
      Number(row.default_term_years) <= 25
        ? Number(row.default_term_years)
        : DEFAULT_PORTAL_SETTINGS.defaultTermYears,
    defaultAnnualRatePct:
      Number(row.default_annual_rate_pct) >= 1 &&
      Number(row.default_annual_rate_pct) <= 15
        ? Number(row.default_annual_rate_pct)
        : DEFAULT_PORTAL_SETTINGS.defaultAnnualRatePct,
    featuredPropertySlugs:
      Array.isArray(row.featured_property_slugs) &&
      row.featured_property_slugs.length > 0
        ? row.featured_property_slugs.map(String)
        : DEFAULT_PORTAL_SETTINGS.featuredPropertySlugs,
    featuredTownshipSlugs:
      Array.isArray(row.featured_township_slugs) &&
      row.featured_township_slugs.length > 0
        ? row.featured_township_slugs.map(String)
        : DEFAULT_PORTAL_SETTINGS.featuredTownshipSlugs,
    supportGreetingText:
      typeof row.support_greeting_text === "string" &&
      row.support_greeting_text.trim()
        ? row.support_greeting_text
        : DEFAULT_PORTAL_SETTINGS.supportGreetingText,
  };
}

export function mergeInventoryWithOverrides(
  baseItems: UnitItem[],
  propertySlug: string,
  groupId: string,
  overrides: LiveUnitRow[],
  groupLabel?: string
): UnitItem[] {
  const matching = overrides.filter(
    (row) =>
      row.property_slug === propertySlug &&
      (row.section_label === groupId ||
        (groupLabel !== undefined && row.section_label === groupLabel) ||
        row.unit_code.startsWith(`${groupId}-`))
  );
  if (matching.length === 0) return baseItems;

  const byCode = new Map<string, UnitItem>();
  for (const item of baseItems) {
    byCode.set(item.id, item);
  }
  for (const row of matching) {
    const priceNumeric = Number(row.price_numeric) || 0;
    const status: UnitItem["status"] =
      row.status === "Available"
        ? "Available"
        : row.status === "Reserved"
        ? "Reserved"
        : "Sold";
    const priceDisplay =
      status === "Sold"
        ? "SOLD"
        : priceNumeric >= 1_000_000
        ? `₱${(priceNumeric / 1_000_000).toFixed(1)}M`
        : formatPesoSimple(priceNumeric);

    byCode.set(row.unit_code, {
      uuid: row.id,
      id: row.unit_code,
      floor: groupId,
      type: row.unit_type,
      areaSqm: Number(row.area_sqm) || 50,
      priceNumeric,
      priceDisplay,
      orientation: row.orientation || "City View",
      status,
    });
  }
  return Array.from(byCode.values());
}
