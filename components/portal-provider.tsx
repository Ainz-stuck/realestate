"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  PROPERTIES,
  TOWNSHIPS,
  calculateFinancing,
  getDefaultInventoryItem,
  getInventoryGroups,
  getInventoryItems,
  getSpecialistReply,
  getUpcomingManilaDateIso,
  type PropertyItem,
  type TownshipItem,
  type UnitItem,
} from "@/lib/portal-data";
import {
  DEFAULT_AGENT_PROFILE,
  DEFAULT_PORTAL_SETTINGS,
  mapBuyerPaymentRow,
  mapBuyerReservationRow,
  mapPortalSettingsRow,
  mapPropertyRow,
  mapTownshipRow,
  mergeInventoryWithOverrides,
  resolvePropertyName,
  validateAttachmentMeta,
  type AgentPublicProfile,
  type BuyerPaymentItem,
  type BuyerProfileDetails,
  type BuyerReservationItem,
  type InquiryThread,
  type LiveUnitRow,
  type PortalSettings,
  type UserRole,
} from "@/lib/catalog-helpers";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ShortlistCompareUI } from "@/components/shortlist-compare-ui";

const STORAGE_KEY = "mw-portal-state-v2";

export interface AuthUserSummary {
  id: string;
  email: string;
}

export interface FinancingConfig {
  downpaymentPct: number;
  termYears: number;
  annualRatePct: number;
}

export interface ScheduledViewing {
  id: string;
  propertySlug: string;
  propertyName: string;
  visitDate: string;
  visitTime: string;
  visitMode: "In-Person" | "Virtual Tour";
  notes: string;
  status: string;
  createdAt: string;
}

export interface ReservationDetailsForm {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  paymentOption: "Cash" | "Bank Financing" | "Installment";
  agreedToTerms: boolean;
}

export interface PaymentRecord {
  method: "Bank Transfer" | "Cheque" | "Cash";
  amount: number;
  referenceNo: string;
  submittedDate: string;
  status?: string;
  proofPath?: string;
  proofName?: string;
}

export interface ChatAttachment {
  filename: string;
  size: string;
  path?: string;
}

export interface ChatMessage {
  id: string;
  sender: "agent" | "buyer";
  senderName: string;
  roleLabel: string;
  text: string;
  timestamp: string;
  attachment?: ChatAttachment;
}

interface PortalContextValue {
  authUser: AuthUserSummary | null;
  authLoading: boolean;
  userRole: UserRole;
  signOut: () => Promise<void>;
  properties: PropertyItem[];
  townships: TownshipItem[];
  portalSettings: PortalSettings;
  inventoryOverrides: LiveUnitRow[];
  loadUnitsForProperty: (
    propertySlug: string,
    force?: boolean
  ) => Promise<LiveUnitRow[]>;
  getInventoryForProperty: (property: PropertyItem, groupId: string) => UnitItem[];
  refreshCatalog: () => Promise<void>;
  activeThread: InquiryThread | null;
  assignedAgent: AgentPublicProfile;
  userName: string;
  userInitials: string;
  setUserProfile: (firstName: string, lastName: string) => void;
  savedSlugs: string[];
  toggleSaved: (slug: string) => void;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  shortlistOpen: boolean;
  setShortlistOpen: (open: boolean) => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  financingConfig: FinancingConfig;
  setFinancingConfig: (config: FinancingConfig) => void;
  scheduledViewings: ScheduledViewing[];
  addScheduledViewing: (input: {
    propertySlug: string;
    visitDate: string;
    visitTime: string;
    visitMode: "In-Person" | "Virtual Tour";
    notes: string;
  }) => Promise<ScheduledViewing>;
  selectedPropertySlug: string;
  setSelectedPropertySlug: (slug: string) => void;
  selectedProperty: PropertyItem;
  selectedUnit: UnitItem;
  setSelectedUnit: (unit: UnitItem) => void;
  reservationForm: ReservationDetailsForm;
  updateReservationForm: (patch: Partial<ReservationDetailsForm>) => void;
  reservationId: string | null;
  setSelectedReservationId: (id: string | null) => void;
  reservationsList: BuyerReservationItem[];
  paymentsList: BuyerPaymentItem[];
  profileDetails: BuyerProfileDetails | null;
  refreshPortalData: () => Promise<void>;
  cancelReservation: (
    reservationId: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  cancelViewing: (
    viewingId: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  updateBuyerProfile: (
    patch: Partial<Omit<BuyerProfileDetails, "email">>
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  reservationRef: string;
  submitReservation: () => Promise<
    | { ok: true; referenceNo: string }
    | { ok: false; error: string; requiresAuth?: boolean }
  >;
  paymentRecord: PaymentRecord;
  submitPayment: (
    record: PaymentRecord,
    proofFile?: File | null,
    targetReservationId?: string | null
  ) => Promise<{ ok: true } | { ok: false; error: string; requiresAuth?: boolean }>;
  chatMessages: ChatMessage[];
  addChatMessage: (
    text: string,
    attachment?: ChatAttachment,
    file?: File | null,
    onError?: (errorMsg: string) => void
  ) => void;
}

const DEFAULT_FINANCING: FinancingConfig = {
  downpaymentPct: 20,
  termYears: 20,
  annualRatePct: 5,
};

const DEFAULT_FORM: ReservationDetailsForm = {
  firstName: "Juan",
  lastName: "Dela Cruz",
  email: "juan.delacruz@email.com",
  mobile: "+63 917 123 4567",
  address: "",
  preferredDate: "",
  preferredTime: "10:00 AM",
  paymentOption: "Cash",
  agreedToTerms: true,
};

const DEFAULT_CHAT: ChatMessage[] = [
  {
    id: "m1",
    sender: "agent",
    senderName: "Maria Santos",
    roleLabel: "Megaworld Premier Specialist",
    text: "Good morning! Welcome to your consultation channel. I'm here to help with indicative payment schedules, site viewings, or unit reservations.",
    timestamp: "Sep 3, 2026 · 9:15 AM",
  },
];

interface PortalStoreState {
  userName: string;
  savedSlugs: string[];
  compareSlugs: string[];
  financingConfig: FinancingConfig;
  financingCustomized: boolean;
  scheduledViewings: ScheduledViewing[];
  selectedPropertySlug: string;
  selectedUnit: UnitItem;
  reservationForm: ReservationDetailsForm;
  reservationRef: string;
  paymentRecord: PaymentRecord;
  chatMessages: ChatMessage[];
}

const DEFAULT_PROPERTY = PROPERTIES[0];
const DEFAULT_UNIT = getDefaultInventoryItem(DEFAULT_PROPERTY);

const DEFAULT_STATE: PortalStoreState = {
  userName: "Juan Dela Cruz",
  savedSlugs: [],
  compareSlugs: [],
  financingConfig: DEFAULT_FINANCING,
  financingCustomized: false,
  scheduledViewings: [],
  selectedPropertySlug: DEFAULT_PROPERTY.slug,
  selectedUnit: DEFAULT_UNIT,
  reservationForm: DEFAULT_FORM,
  reservationRef: "MW-2026-08421",
  paymentRecord: {
    method: "Bank Transfer",
    amount: calculateFinancing(DEFAULT_UNIT.priceNumeric, DEFAULT_FINANCING)
      .monthlyPayment,
    referenceNo: "MW-PAY-20260904-0803",
    submittedDate: "September 4, 2026",
    status: "Pending Verification",
  },
  chatMessages: DEFAULT_CHAT,
};

let clientState: PortalStoreState | null = null;
const listeners = new Set<() => void>();

function getServerSnapshot(): PortalStoreState {
  return DEFAULT_STATE;
}

function getClientSnapshot(): PortalStoreState {
  if (clientState) return clientState;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      clientState = {
        userName:
          typeof saved.userName === "string"
            ? saved.userName
            : DEFAULT_STATE.userName,
        savedSlugs: Array.isArray(saved.savedSlugs)
          ? saved.savedSlugs
          : DEFAULT_STATE.savedSlugs,
        compareSlugs: Array.isArray(saved.compareSlugs)
          ? saved.compareSlugs.slice(0, 3)
          : DEFAULT_STATE.compareSlugs,
        financingConfig:
          saved.financingConfig &&
          typeof saved.financingConfig.downpaymentPct === "number"
            ? { ...DEFAULT_FINANCING, ...saved.financingConfig }
            : DEFAULT_STATE.financingConfig,
        financingCustomized: Boolean(saved.financingCustomized),
        scheduledViewings: Array.isArray(saved.scheduledViewings)
          ? saved.scheduledViewings
          : DEFAULT_STATE.scheduledViewings,
        selectedPropertySlug:
          typeof saved.selectedPropertySlug === "string"
            ? saved.selectedPropertySlug
            : DEFAULT_STATE.selectedPropertySlug,
        selectedUnit:
          saved.selectedUnit && typeof saved.selectedUnit.id === "string"
            ? saved.selectedUnit
            : DEFAULT_STATE.selectedUnit,
        reservationForm:
          saved.reservationForm && typeof saved.reservationForm === "object"
            ? { ...DEFAULT_FORM, ...saved.reservationForm }
            : DEFAULT_STATE.reservationForm,
        reservationRef:
          typeof saved.reservationRef === "string"
            ? saved.reservationRef
            : DEFAULT_STATE.reservationRef,
        paymentRecord:
          saved.paymentRecord && typeof saved.paymentRecord.amount === "number"
            ? saved.paymentRecord
            : DEFAULT_STATE.paymentRecord,
        chatMessages:
          Array.isArray(saved.chatMessages) && saved.chatMessages.length > 0
            ? saved.chatMessages
            : DEFAULT_STATE.chatMessages,
      };
      return clientState;
    }
  } catch {
    // Ignore unavailable or malformed sessionStorage
  }
  clientState = DEFAULT_STATE;
  return clientState;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setPortalState(
  updater: (prev: PortalStoreState) => PortalStoreState
) {
  clientState = updater(getClientSnapshot());
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(clientState));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  listeners.forEach((listener) => listener());
}

function resetPortalSession() {
  clientState = DEFAULT_STATE;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore unavailable sessionStorage
  }
  listeners.forEach((listener) => listener());
}

function mapAgentProfile(row: Record<string, unknown>): AgentPublicProfile {
  const fullName =
    `${String(row.first_name ?? "")} ${String(row.last_name ?? "")}`.trim() ||
    String(row.email ?? "Megaworld Specialist");
  return {
    id: String(row.id ?? ""),
    name: fullName,
    email: String(row.email ?? DEFAULT_AGENT_PROFILE.email),
    title: String(row.agent_title ?? DEFAULT_AGENT_PROFILE.title),
    phone: String(row.agent_phone ?? DEFAULT_AGENT_PROFILE.phone),
    office: String(row.agent_office ?? DEFAULT_AGENT_PROFILE.office),
    hours: String(row.agent_hours ?? DEFAULT_AGENT_PROFILE.hours),
    avatarUrl: String(row.agent_avatar_url ?? DEFAULT_AGENT_PROFILE.avatarUrl),
    online: Boolean(row.agent_online),
    isActive: row.is_active !== false,
  };
}

function mapThreadRow(row: Record<string, unknown>): InquiryThread {
  const rawStatus = String(row.status ?? "Open");
  const status: InquiryThread["status"] =
    rawStatus === "Resolved" ? "Resolved" : "Open";
  return {
    id: String(row.id ?? ""),
    userId: String(row.user_id ?? ""),
    customerName: String(row.customer_name ?? ""),
    customerEmail: String(row.customer_email ?? ""),
    propertySlug: String(row.property_slug ?? "the-florence"),
    unitCode: String(row.unit_code ?? ""),
    assignedAgentId: row.assigned_agent_id ? String(row.assigned_agent_id) : null,
    status,
    priority: row.priority === "high" ? "high" : "normal",
    subject: String(row.subject ?? "Property Consultation"),
    lastMessagePreview: String(row.last_message_preview ?? ""),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapSupportMessageRow(row: Record<string, unknown>): ChatMessage {
  const isBuyer = row.sender_role === "buyer";
  return {
    id: String(row.id ?? `rt-${Date.now()}`),
    sender: isBuyer ? "buyer" : "agent",
    senderName: String(row.sender_name ?? "Megaworld Concierge"),
    roleLabel: isBuyer
      ? "Buyer (You)"
      : row.sender_id
      ? "Property Specialist"
      : "Megaworld Concierge",
    text: String(row.body ?? ""),
    timestamp: new Date(
      String(row.created_at ?? new Date().toISOString())
    ).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    attachment: row.attachment_name
      ? {
          filename: String(row.attachment_name),
          size: String(row.attachment_size ?? ""),
          path: row.attachment_path ? String(row.attachment_path) : undefined,
        }
      : undefined,
  };
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const {
    userName,
    savedSlugs,
    compareSlugs,
    financingConfig,
    scheduledViewings,
    selectedPropertySlug,
    selectedUnit,
    reservationForm,
    reservationRef,
    paymentRecord,
    chatMessages,
  } = state;

  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>("buyer");
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [reservationsList, setReservationsList] = useState<BuyerReservationItem[]>([]);
  const [paymentsList, setPaymentsList] = useState<BuyerPaymentItem[]>([]);
  const [profileDetails, setProfileDetails] = useState<BuyerProfileDetails | null>(
    null
  );
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [properties, setProperties] = useState<PropertyItem[]>(PROPERTIES);
  const [townships, setTownships] = useState<TownshipItem[]>(TOWNSHIPS);
  const [portalSettings, setPortalSettings] = useState<PortalSettings>(
    DEFAULT_PORTAL_SETTINGS
  );
  const [inventoryOverrides, setInventoryOverrides] = useState<LiveUnitRow[]>(
    []
  );
  const [propertyDefaultAgents, setPropertyDefaultAgents] = useState<
    Record<string, string | null>
  >({});
  const [agentsList, setAgentsList] = useState<AgentPublicProfile[]>([]);
  const [activeThread, setActiveThread] = useState<InquiryThread | null>(null);
  const creatingThreadRef = useRef<Promise<InquiryThread | null> | null>(null);
  const loadedUnitSlugsRef = useRef<Set<string>>(new Set());
  const propertiesRef = useRef<PropertyItem[]>(PROPERTIES);
  const inFlightHydrateRef = useRef<Promise<void> | null>(null);
  const lastHydratedRef = useRef<{ userId: string; at: number } | null>(null);

  useEffect(() => {
    propertiesRef.current = properties;
  }, [properties]);

  const loadUnitsForProperty = useCallback(
    async (propertySlug: string, force = false): Promise<LiveUnitRow[]> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase || !propertySlug) return [];
      if (!force && loadedUnitSlugsRef.current.has(propertySlug)) return [];
      try {
        const { data } = await supabase
          .from("units")
          .select(
            "id, property_slug, unit_code, section_label, unit_type, area_sqm, price_numeric, orientation, status"
          )
          .eq("property_slug", propertySlug);
        if (Array.isArray(data)) {
          const rows = data as LiveUnitRow[];
          loadedUnitSlugsRef.current.add(propertySlug);
          setInventoryOverrides((prev) => [
            ...prev.filter((u) => u.property_slug !== propertySlug),
            ...rows,
          ]);
          if (rows.length > 0) {
            const toUnitItem = (row: LiveUnitRow, fallbackFloor: string): UnitItem => {
              const priceNumeric = Number(row.price_numeric) || 0;
              const status: UnitItem["status"] =
                row.status === "Available"
                  ? "Available"
                  : row.status === "Reserved"
                  ? "Reserved"
                  : "Sold";
              return {
                uuid: row.id,
                id: row.unit_code,
                floor: row.unit_code.split("-")[0] || fallbackFloor,
                type: row.unit_type,
                areaSqm: Number(row.area_sqm) || 50,
                priceNumeric,
                priceDisplay:
                  status === "Sold"
                    ? "SOLD"
                    : priceNumeric >= 1_000_000
                    ? `₱${(priceNumeric / 1_000_000).toFixed(1)}M`
                    : `₱${Math.round(priceNumeric).toLocaleString("en-US")}`,
                orientation: row.orientation || "City View",
                status,
              };
            };
            setPortalState((prev) => {
              if (prev.selectedPropertySlug !== propertySlug) return prev;
              const matched = rows.find((r) => r.unit_code === prev.selectedUnit.id);
              if (matched && matched.status === "Available") {
                return {
                  ...prev,
                  selectedUnit: toUnitItem(matched, prev.selectedUnit.floor),
                };
              }
              const firstAvailable = rows.find((r) => r.status === "Available");
              if (firstAvailable) {
                return {
                  ...prev,
                  selectedUnit: toUnitItem(firstAvailable, prev.selectedUnit.floor),
                };
              }
              return prev;
            });
          }
          return rows;
        }
      } catch {
        // Fall back gracefully to static baseline inventory
      }
      return [];
    },
    []
  );

  const refreshCatalog = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    try {
      const [propsRes, townsRes, settingsRes] = await Promise.all([
        supabase
          .from("properties")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("townships")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("portal_settings")
          .select("*")
          .eq("id", "default")
          .maybeSingle(),
      ]);

      if (Array.isArray(propsRes.data) && propsRes.data.length > 0) {
        setProperties(propsRes.data.map((r) => mapPropertyRow(r, PROPERTIES)));
        const defaultMap: Record<string, string | null> = {};
        for (const r of propsRes.data) {
          defaultMap[String(r.slug)] = r.default_agent_id
            ? String(r.default_agent_id)
            : null;
        }
        setPropertyDefaultAgents(defaultMap);
      }

      if (Array.isArray(townsRes.data) && townsRes.data.length > 0) {
        setTownships(townsRes.data.map((r) => mapTownshipRow(r, TOWNSHIPS)));
      }

      if (settingsRes.data) {
        const mapped = mapPortalSettingsRow(settingsRes.data);
        setPortalSettings(mapped);
        setPortalState((prev) =>
          prev.financingCustomized
            ? prev
            : {
                ...prev,
                financingConfig: {
                  downpaymentPct: mapped.defaultDownpaymentPct,
                  termYears: mapped.defaultTermYears,
                  annualRatePct: mapped.defaultAnnualRatePct,
                },
              }
        );
      }
    } catch {
      // Fall back gracefully to static defaults when offline
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refreshCatalog());
  }, [refreshCatalog]);

  const loadBuyerAccountData = useCallback(
    async (userId: string, email: string, force = false) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      if (inFlightHydrateRef.current) {
        await inFlightHydrateRef.current;
        if (!force) return;
      }
      const nowMs = Date.now();
      if (
        !force &&
        lastHydratedRef.current &&
        lastHydratedRef.current.userId === userId &&
        nowMs - lastHydratedRef.current.at < 500
      ) {
        return;
      }
      const task = (async () => {
        try {
          const [
          profileRes,
          savedRes,
          viewingsRes,
          reservationsRes,
          paymentsRes,
          threadRes,
          agentsRes,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select(
              "first_name, last_name, email, mobile, address, role, is_active, preferred_location, property_purpose, interests, wants_updates"
            )
            .eq("id", userId)
            .maybeSingle(),
          supabase
            .from("saved_properties")
            .select("property_slug")
            .eq("user_id", userId),
          supabase
            .from("viewing_requests")
            .select(
              "id, property_slug, preferred_date, preferred_time, visit_mode, notes, status, created_at"
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false }),
          supabase
            .from("reservations")
            .select(
              "id, reference_no, property_slug, unit_id, payment_option, reservation_fee, unit_price, status, preferred_date, preferred_time, created_at, units(unit_code, unit_type, area_sqm, orientation)"
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false }),
          supabase
            .from("payments")
            .select(
              "id, reservation_id, reference_no, method, amount, proof_path, status, admin_notes, submitted_at, verified_at"
            )
            .eq("user_id", userId)
            .order("submitted_at", { ascending: false }),
          supabase
            .from("support_threads")
            .select("*")
            .eq("user_id", userId)
            .maybeSingle(),
          supabase
            .from("profiles")
            .select(
              "id, first_name, last_name, email, agent_title, agent_phone, agent_office, agent_hours, agent_avatar_url, agent_online, is_active"
            )
            .eq("role", "agent")
            .eq("is_active", true),
        ]);

        let loadedMessages: Record<string, unknown>[] = [];
        if (threadRes.data?.id) {
          const msgRes = await supabase
            .from("support_messages")
            .select(
              "id, thread_id, sender_id, sender_role, sender_name, body, attachment_path, attachment_name, attachment_size, created_at"
            )
            .eq("thread_id", threadRes.data.id)
            .order("created_at", { ascending: true });
          if (Array.isArray(msgRes.data)) {
            loadedMessages = msgRes.data as Record<string, unknown>[];
          }
        }

        const nextRole =
          profileRes.data?.role === "admin" || profileRes.data?.role === "agent"
            ? (profileRes.data.role as UserRole)
            : "buyer";
        setUserRole(nextRole);

        const mappedReservations = Array.isArray(reservationsRes.data)
          ? reservationsRes.data.map((r) =>
              mapBuyerReservationRow(r as Record<string, unknown>)
            )
          : [];
        const mappedPayments = Array.isArray(paymentsRes.data)
          ? paymentsRes.data.map((p) =>
              mapBuyerPaymentRow(p as Record<string, unknown>)
            )
          : [];
        const activeReservation =
          mappedReservations.find((r) => r.status !== "Cancelled") ?? null;
        const latestPayment = mappedPayments[0] ?? null;

        setReservationsList(mappedReservations);
        setPaymentsList(mappedPayments);
        setReservationId(activeReservation?.id ?? null);
        setActiveThread(
          threadRes.data
            ? mapThreadRow(threadRes.data as Record<string, unknown>)
            : null
        );
        if (profileRes.data) {
          setProfileDetails({
            firstName: String(profileRes.data.first_name ?? ""),
            lastName: String(profileRes.data.last_name ?? ""),
            email: String(profileRes.data.email || email),
            mobile: String(profileRes.data.mobile ?? ""),
            address: String(profileRes.data.address ?? ""),
            preferredLocation: String(profileRes.data.preferred_location ?? ""),
            propertyPurpose: String(profileRes.data.property_purpose ?? ""),
            interests: Array.isArray(profileRes.data.interests)
              ? profileRes.data.interests.map(String)
              : [],
            wantsUpdates: Boolean(profileRes.data.wants_updates),
          });
        } else {
          setProfileDetails(null);
        }

        if (Array.isArray(agentsRes.data)) {
          setAgentsList(agentsRes.data.map((r) => mapAgentProfile(r)));
        }

        setPortalState((prev) => {
          const next = { ...prev };

          if (profileRes.data) {
            const fn = profileRes.data.first_name?.trim() || "";
            const ln = profileRes.data.last_name?.trim() || "";
            const full = `${fn} ${ln}`.trim();
            if (full) next.userName = full;
            next.reservationForm = {
              ...prev.reservationForm,
              firstName: fn || prev.reservationForm.firstName,
              lastName: ln || prev.reservationForm.lastName,
              email: profileRes.data.email || email || prev.reservationForm.email,
              mobile: profileRes.data.mobile || prev.reservationForm.mobile,
              address: profileRes.data.address || prev.reservationForm.address,
            };
          } else if (email) {
            next.reservationForm = { ...prev.reservationForm, email };
          }

          if (Array.isArray(savedRes.data)) {
            next.savedSlugs = savedRes.data.map((row) => row.property_slug);
          }

          if (Array.isArray(viewingsRes.data)) {
            next.scheduledViewings = viewingsRes.data.map((row) => ({
              id: row.id,
              propertySlug: row.property_slug,
              propertyName: resolvePropertyName(
                propertiesRef.current,
                row.property_slug
              ),
              visitDate: row.preferred_date,
              visitTime: row.preferred_time,
              visitMode:
                row.visit_mode === "Virtual Tour"
                  ? "Virtual Tour"
                  : "In-Person",
              notes: row.notes ?? "",
              status: row.status ?? "Pending",
              createdAt: row.created_at,
            }));
          }

          next.reservationRef = activeReservation?.referenceNo ?? "";

          if (latestPayment) {
            next.paymentRecord = {
              method: latestPayment.method,
              amount: latestPayment.amount,
              referenceNo: latestPayment.referenceNo,
              submittedDate: latestPayment.submittedAt
                ? new Date(latestPayment.submittedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "-",
              status: latestPayment.status,
              proofPath: latestPayment.proofPath ?? undefined,
            };
          } else {
            next.paymentRecord = {
              method: "Bank Transfer",
              amount: 0,
              referenceNo: "None submitted",
              submittedDate: "-",
              status: "Not Submitted",
            };
          }

          next.chatMessages = loadedMessages.map(mapSupportMessageRow);
          return next;
        });
          lastHydratedRef.current = { userId, at: Date.now() };
        } catch {
          // Ignore if schema migration has not yet been applied
        } finally {
          inFlightHydrateRef.current = null;
        }
      })();
      inFlightHydrateRef.current = task;
      await task;
    },
    []
  );

  const refreshPortalData = useCallback(async () => {
    if (!authUser) return;
    await loadBuyerAccountData(authUser.id, authUser.email, true);
  }, [authUser, loadBuyerAccountData]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      Promise.resolve().then(() => setAuthLoading(false));
      return;
    }

    let cancelled = false;

    const hydrateFromSupabase = async (userId: string, email: string) => {
      if (cancelled) return;
      await loadBuyerAccountData(userId, email);
    };

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (cancelled) return;
        const user = data.user;
        if (user) {
          setAuthUser({ id: user.id, email: user.email ?? "" });
          void hydrateFromSupabase(user.id, user.email ?? "");
        } else {
          setAuthUser(null);
          setUserRole("buyer");
          setReservationId(null);
          setReservationsList([]);
          setPaymentsList([]);
          setProfileDetails(null);
          setActiveThread(null);
        }
        setAuthLoading(false);
      })
      .catch(() => {
        if (!cancelled) setAuthLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (cancelled) return;
        const user = session?.user;
        if (user) {
          setAuthUser({ id: user.id, email: user.email ?? "" });
          void hydrateFromSupabase(user.id, user.email ?? "");
        } else {
          setAuthUser(null);
          setUserRole("buyer");
          setReservationId(null);
          setReservationsList([]);
          setPaymentsList([]);
          setProfileDetails(null);
          setActiveThread(null);
          if (event === "SIGNED_OUT") {
            resetPortalSession();
          }
        }
        setAuthLoading(false);
      }
    );

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, [loadBuyerAccountData]);

  // Realtime sync for buyer reservations, payments, and scheduled viewings
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const scheduleSync = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void loadBuyerAccountData(authUser.id, authUser.email, true);
      }, 300);
    };

    const channel = supabase
      .channel(`buyer-portal-sync-${authUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reservations",
          filter: `user_id=eq.${authUser.id}`,
        },
        scheduleSync
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "payments",
          filter: `user_id=eq.${authUser.id}`,
        },
        scheduleSync
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "viewing_requests",
          filter: `user_id=eq.${authUser.id}`,
        },
        scheduleSync
      )
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [authUser, loadBuyerAccountData]);

  const refreshAgentsList = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) return;
    const { data } = await supabase
      .from("profiles")
      .select(
        "id, first_name, last_name, email, agent_title, agent_phone, agent_office, agent_hours, agent_avatar_url, agent_online, is_active"
      )
      .eq("role", "agent")
      .eq("is_active", true);
    if (Array.isArray(data)) {
      setAgentsList(data.map((r) => mapAgentProfile(r)));
    }
  }, [authUser]);

  // Realtime subscription for live customer support replies and thread updates
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) return;

    const threadChannel = supabase
      .channel(`buyer-support-${authUser.id}-${activeThread?.id ?? "init"}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "support_threads",
          filter: `user_id=eq.${authUser.id}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new === "object") {
            setActiveThread(mapThreadRow(payload.new as Record<string, unknown>));
            void refreshAgentsList();
          }
        }
      );

    if (activeThread?.id) {
      threadChannel.on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages",
          filter: `thread_id=eq.${activeThread.id}`,
        },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          const incoming = mapSupportMessageRow(row);
          setPortalState((prev) => {
            if (prev.chatMessages.some((m) => m.id === incoming.id)) return prev;
            const last = prev.chatMessages[prev.chatMessages.length - 1];
            if (
              last &&
              last.sender === incoming.sender &&
              last.text === incoming.text &&
              last.id.startsWith("m-")
            ) {
              return {
                ...prev,
                chatMessages: [
                  ...prev.chatMessages.slice(0, -1),
                  incoming,
                ],
              };
            }
            return {
              ...prev,
              chatMessages: [...prev.chatMessages, incoming],
            };
          });
        }
      );
    }

    threadChannel.subscribe();

    return () => {
      void supabase.removeChannel(threadChannel);
    };
  }, [authUser, activeThread?.id, refreshAgentsList]);

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    setAuthUser(null);
    setUserRole("buyer");
    setReservationId(null);
    setReservationsList([]);
    setPaymentsList([]);
    setProfileDetails(null);
    setActiveThread(null);
    resetPortalSession();
  };

  const cancelReservation = async (
    targetId: string
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      return { ok: false, error: "Please sign in to manage reservations." };
    }
    const target = reservationsList.find((r) => r.id === targetId);
    const { error } = await supabase.rpc("cancel_reservation_atomic", {
      p_reservation_id: targetId,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    await refreshPortalData();
    if (target?.propertySlug) {
      void loadUnitsForProperty(target.propertySlug, true);
    }
    return { ok: true };
  };

  const cancelViewing = async (
    viewingId: string
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      return { ok: false, error: "Please sign in to manage viewings." };
    }
    const { error } = await supabase.rpc("cancel_viewing_atomic", {
      p_viewing_id: viewingId,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    await refreshPortalData();
    return { ok: true };
  };

  const updateBuyerProfile = async (
    patch: Partial<Omit<BuyerProfileDetails, "email">>
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      return { ok: false, error: "Please sign in to update your profile." };
    }
    const dbPatch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.firstName !== undefined) dbPatch.first_name = patch.firstName.trim();
    if (patch.lastName !== undefined) dbPatch.last_name = patch.lastName.trim();
    if (patch.mobile !== undefined) dbPatch.mobile = patch.mobile.trim();
    if (patch.address !== undefined) dbPatch.address = patch.address.trim();
    if (patch.preferredLocation !== undefined) {
      dbPatch.preferred_location = patch.preferredLocation;
    }
    if (patch.propertyPurpose !== undefined) {
      dbPatch.property_purpose = patch.propertyPurpose;
    }
    if (patch.interests !== undefined) dbPatch.interests = patch.interests;
    if (patch.wantsUpdates !== undefined) {
      dbPatch.wants_updates = patch.wantsUpdates;
    }

    const { error } = await supabase
      .from("profiles")
      .update(dbPatch)
      .eq("id", authUser.id);
    if (error) {
      return { ok: false, error: error.message };
    }
    await refreshPortalData();
    return { ok: true };
  };

  const setUserProfile = (firstName: string, lastName: string) => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const full = `${trimmedFirst} ${trimmedLast}`.trim() || "Juan Dela Cruz";
    setPortalState((prev) => ({
      ...prev,
      userName: full,
      reservationForm: {
        ...prev.reservationForm,
        firstName: trimmedFirst || prev.reservationForm.firstName,
        lastName: trimmedLast || prev.reservationForm.lastName,
      },
    }));

    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      void supabase
        .from("profiles")
        .update({
          first_name: trimmedFirst,
          last_name: trimmedLast,
          updated_at: new Date().toISOString(),
        })
        .eq("id", authUser.id)
        .then(({ error }) => {
          if (error) console.error("Failed to save profile name:", error.message);
        });
    }
  };

  const toggleSaved = (slug: string) => {
    const wasSaved = savedSlugs.includes(slug);
    setPortalState((prev) => ({
      ...prev,
      savedSlugs: prev.savedSlugs.includes(slug)
        ? prev.savedSlugs.filter((item) => item !== slug)
        : [...prev.savedSlugs, slug],
    }));

    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      const req = wasSaved
        ? supabase
            .from("saved_properties")
            .delete()
            .eq("user_id", authUser.id)
            .eq("property_slug", slug)
        : supabase.from("saved_properties").upsert({
            user_id: authUser.id,
            property_slug: slug,
          });
      void req.then(({ error }) => {
        if (error) {
          // Roll back optimistic toggle so UI stays truthful to Postgres
          setPortalState((prev) => ({
            ...prev,
            savedSlugs: wasSaved
              ? Array.from(new Set([...prev.savedSlugs, slug]))
              : prev.savedSlugs.filter((item) => item !== slug),
          }));
        }
      });
    }
  };

  const toggleCompare = (slug: string) => {
    setPortalState((prev) => {
      if (prev.compareSlugs.includes(slug)) {
        return {
          ...prev,
          compareSlugs: prev.compareSlugs.filter((item) => item !== slug),
        };
      }
      if (prev.compareSlugs.length >= 3) {
        return {
          ...prev,
          compareSlugs: [...prev.compareSlugs.slice(1), slug],
        };
      }
      return {
        ...prev,
        compareSlugs: [...prev.compareSlugs, slug],
      };
    });
  };

  const clearCompare = () => {
    setPortalState((prev) => ({ ...prev, compareSlugs: [] }));
    setCompareOpen(false);
  };

  const setFinancingConfig = (config: FinancingConfig) => {
    setPortalState((prev) => ({
      ...prev,
      financingConfig: config,
      financingCustomized: true,
    }));
  };

  const selectedProperty =
    properties.find((p) => p.slug === selectedPropertySlug) ??
    properties[0] ??
    PROPERTIES[0];

  const getInventoryForProperty = useCallback(
    (property: PropertyItem, groupId: string): UnitItem[] => {
      const group = getInventoryGroups(property).find((g) => g.id === groupId);
      return mergeInventoryWithOverrides(
        getInventoryItems(groupId, property),
        property.slug,
        groupId,
        inventoryOverrides,
        group?.label
      );
    },
    [inventoryOverrides]
  );

  const addScheduledViewing = async (input: {
    propertySlug: string;
    visitDate: string;
    visitTime: string;
    visitMode: "In-Person" | "Virtual Tour";
    notes: string;
  }): Promise<ScheduledViewing> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      throw new Error("AUTH_REQUIRED");
    }

    const prop = properties.find((p) => p.slug === input.propertySlug);
    const defaultAgentId = propertyDefaultAgents[input.propertySlug];
    const assignedAgentId =
      defaultAgentId && agentsList.some((a) => a.id === defaultAgentId)
        ? defaultAgentId
        : null;
    const { data: inserted, error } = await supabase
      .from("viewing_requests")
      .insert({
        user_id: authUser.id,
        property_slug: input.propertySlug,
        preferred_date: input.visitDate,
        preferred_time: input.visitTime,
        visit_mode: input.visitMode,
        notes: input.notes.trim(),
        status: "Pending",
        assigned_agent_id: assignedAgentId,
      })
      .select("id, created_at")
      .single();

    if (error || !inserted) {
      throw new Error(error?.message ?? "Unable to schedule viewing.");
    }

    const created: ScheduledViewing = {
      id: String(inserted.id),
      propertySlug: input.propertySlug,
      propertyName: prop?.name ?? input.propertySlug,
      visitDate: input.visitDate,
      visitTime: input.visitTime,
      visitMode: input.visitMode,
      notes: input.notes.trim(),
      status: "Pending",
      createdAt: String(inserted.created_at ?? new Date().toISOString()),
    };

    setPortalState((prev) => ({
      ...prev,
      scheduledViewings: [created, ...prev.scheduledViewings],
    }));

    return created;
  };

  const setSelectedPropertySlug = (slug: string) => {
    const nextProperty =
      properties.find((p) => p.slug === slug) ?? properties[0] ?? PROPERTIES[0];
    const groups = getInventoryGroups(nextProperty);
    const preferredGroup = groups.find((g) => g.id === "08") ?? groups[0];
    const liveItems = preferredGroup
      ? getInventoryForProperty(nextProperty, preferredGroup.id)
      : [];
    const defaultItem =
      liveItems.find((item) => item.status === "Available") ??
      getDefaultInventoryItem(nextProperty);
    setPortalState((prev) => ({
      ...prev,
      selectedPropertySlug: nextProperty.slug,
      selectedUnit:
        prev.selectedPropertySlug === nextProperty.slug
          ? prev.selectedUnit
          : defaultItem,
    }));
  };

  const setSelectedUnit = (unit: UnitItem) => {
    setPortalState((prev) => ({ ...prev, selectedUnit: unit }));
  };

  const updateReservationForm = (patch: Partial<ReservationDetailsForm>) => {
    setPortalState((prev) => ({
      ...prev,
      reservationForm: { ...prev.reservationForm, ...patch },
    }));
  };

  const submitReservation = async (): Promise<
    | { ok: true; referenceNo: string }
    | { ok: false; error: string; requiresAuth?: boolean }
  > => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      return {
        ok: false,
        requiresAuth: true,
        error: "Please sign in or create an account to hold this unit.",
      };
    }

    let unitUuid =
      selectedUnit.uuid ??
      inventoryOverrides.find(
        (u) =>
          u.property_slug === selectedProperty.slug &&
          u.unit_code === selectedUnit.id
      )?.id;
    if (!unitUuid) {
      const { data: unitRow } = await supabase
        .from("units")
        .select("id")
        .eq("property_slug", selectedProperty.slug)
        .eq("unit_code", selectedUnit.id)
        .maybeSingle();
      unitUuid = unitRow?.id ? String(unitRow.id) : undefined;
    }
    if (!unitUuid) {
      return {
        ok: false,
        error:
          "This unit could not be matched to live inventory. Please re-select an available unit.",
      };
    }

    const { data, error } = await supabase.rpc("create_reservation_atomic", {
      p_property_slug: selectedProperty.slug,
      p_unit_id: unitUuid,
      p_first_name: reservationForm.firstName.trim() || "Buyer",
      p_last_name: reservationForm.lastName.trim() || "Account",
      p_email: reservationForm.email.trim() || authUser.email,
      p_mobile: reservationForm.mobile.trim() || "+63 917 000 0000",
      p_address: reservationForm.address.trim() || "Metro Manila",
      p_preferred_date:
        reservationForm.preferredDate || getUpcomingManilaDateIso(7),
      p_preferred_time: reservationForm.preferredTime,
      p_payment_option: reservationForm.paymentOption,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    const row = Array.isArray(data) ? data[0] : data;
    const refNo = String(row?.reference_no ?? "");
    if (row?.id) {
      setReservationId(String(row.id));
    }
    setPortalState((prev) => ({ ...prev, reservationRef: refNo }));
    await Promise.all([
      loadUnitsForProperty(selectedProperty.slug, true),
      refreshPortalData(),
    ]);
    return { ok: true, referenceNo: refNo };
  };

  const submitPayment = async (
    record: PaymentRecord,
    proofFile?: File | null,
    explicitReservationId?: string | null
  ): Promise<
    { ok: true } | { ok: false; error: string; requiresAuth?: boolean }
  > => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      return {
        ok: false,
        requiresAuth: true,
        error: "Please sign in to submit a verified payment record.",
      };
    }

    let proofPath: string | undefined = record.proofPath;
    let targetResId = explicitReservationId ?? reservationId;
    if (!targetResId) {
      const { data: latestRes } = await supabase
        .from("reservations")
        .select("id")
        .eq("user_id", authUser.id)
        .neq("status", "Cancelled")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      targetResId = latestRes?.id ? String(latestRes.id) : null;
      if (targetResId) setReservationId(targetResId);
    }

    if (!targetResId) {
      return {
        ok: false,
        error:
          "Please complete a unit reservation before submitting a payment.",
      };
    }

    let uploadedProofPath: string | null = null;
    if (proofFile) {
      const metaCheck = validateAttachmentMeta(proofFile.type, proofFile.size);
      if (!metaCheck.ok) {
        return { ok: false, error: metaCheck.error };
      }
      const safeName = proofFile.name
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .slice(0, 60);
      const path = `${authUser.id}/${Date.now()}-${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from("payment-proofs")
        .upload(path, proofFile, {
          contentType: proofFile.type,
          upsert: false,
        });
      if (uploadErr) {
        return {
          ok: false,
          error: `Proof upload failed: ${uploadErr.message}`,
        };
      }
      proofPath = path;
      uploadedProofPath = path;
    }

    const { error: payErr } = await supabase.from("payments").insert({
      reservation_id: targetResId,
      user_id: authUser.id,
      reference_no: record.referenceNo,
      method: record.method,
      amount: record.amount,
      proof_path: proofPath ?? null,
      status: "Pending Verification",
    });

    if (payErr) {
      if (uploadedProofPath) {
        await supabase.storage
          .from("payment-proofs")
          .remove([uploadedProofPath])
          .catch(() => undefined);
      }
      return { ok: false, error: payErr.message };
    }

    const normalizedRecord: PaymentRecord = {
      ...record,
      proofPath,
      proofName: proofFile?.name ?? record.proofName,
      status: record.status ?? "Pending Verification",
    };
    setPortalState((prev) => ({ ...prev, paymentRecord: normalizedRecord }));
    await refreshPortalData();
    return { ok: true };
  };

  const addChatMessage = (
    text: string,
    attachment?: ChatAttachment,
    file?: File | null,
    onError?: (errorMsg: string) => void
  ) => {
    const trimmed = text.trim();
    if (!trimmed && !attachment) return;
    const bodyText = trimmed || `Attached file: ${attachment?.filename ?? ""}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    const buyerMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "buyer",
      senderName: userName,
      roleLabel: "Buyer (You)",
      text: bodyText,
      timestamp: `Today · ${timeStr}`,
      attachment,
    };

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      // Guest demo mode: keep local contextual specialist reply
      const replyText = getSpecialistReply(
        selectedProperty,
        selectedUnit,
        bodyText
      );
      const agentMsg: ChatMessage = {
        id: `m-${Date.now() + 1}`,
        sender: "agent",
        senderName: DEFAULT_AGENT_PROFILE.name,
        roleLabel: "Megaworld Premier Specialist",
        text: replyText,
        timestamp: `Today · ${timeStr}`,
      };
      setPortalState((prev) => ({
        ...prev,
        chatMessages: [...prev.chatMessages, buyerMsg, agentMsg],
      }));
      return;
    }

    // Authenticated real-time inquiry desk path
    setPortalState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, buyerMsg],
    }));

    void (async () => {
      const rollbackOptimistic = (errMsg: string) => {
        setPortalState((prev) => ({
          ...prev,
          chatMessages: prev.chatMessages.filter((m) => m.id !== buyerMsg.id),
        }));
        onError?.(errMsg);
      };
      try {
        let uploadedPath: string | null = null;
        if (file) {
          const check = validateAttachmentMeta(file.type, file.size);
          if (!check.ok) {
            rollbackOptimistic(check.error);
            return;
          }
          const safeName = file.name
            .replace(/[^a-zA-Z0-9._-]/g, "-")
            .slice(0, 60);
          const targetPath = `${authUser.id}/${Date.now()}-${safeName}`;
          const { error: uploadErr } = await supabase.storage
            .from("support-attachments")
            .upload(targetPath, file, {
              contentType: file.type,
              upsert: false,
            });
          if (uploadErr) {
            rollbackOptimistic(`Attachment upload failed: ${uploadErr.message}`);
            return;
          }
          uploadedPath = targetPath;
        }

        let thread = activeThread;

        if (!thread) {
          if (!creatingThreadRef.current) {
            creatingThreadRef.current = (async () => {
              const threadPatch = {
                status: "Open",
                property_slug: selectedProperty.slug,
                unit_code: selectedUnit.id,
                last_message_preview: bodyText.slice(0, 140),
                updated_at: now.toISOString(),
              };

              const { data: existing, error: lookupErr } = await supabase
                .from("support_threads")
                .select("*")
                .eq("user_id", authUser.id)
                .maybeSingle();
              if (lookupErr) throw new Error(lookupErr.message);

              let savedRow: Record<string, unknown> | null = null;
              if (existing) {
                const { data: updated, error: updateErr } = await supabase
                  .from("support_threads")
                  .update(threadPatch)
                  .eq("id", existing.id)
                  .select("*")
                  .single();
                if (updateErr) throw new Error(updateErr.message);
                savedRow = updated as Record<string, unknown> | null;
              } else {
                const { data: inserted, error: insertErr } = await supabase
                  .from("support_threads")
                  .insert({
                    user_id: authUser.id,
                    reservation_id: reservationId,
                    customer_name: userName,
                    customer_email: authUser.email,
                    priority: "normal",
                    subject: `${selectedProperty.name} · ${selectedUnit.id}`,
                    ...threadPatch,
                  })
                  .select("*")
                  .single();

                if (insertErr?.code === "23505") {
                  const { data: raced } = await supabase
                    .from("support_threads")
                    .update(threadPatch)
                    .eq("user_id", authUser.id)
                    .select("*")
                    .single();
                  savedRow = raced as Record<string, unknown> | null;
                } else if (insertErr) {
                  throw new Error(insertErr.message);
                } else {
                  savedRow = inserted as Record<string, unknown> | null;
                }
              }

              if (!savedRow) return null;
              const mapped = mapThreadRow(savedRow);
              setActiveThread(mapped);
              void refreshAgentsList();
              return mapped;
            })().finally(() => {
              creatingThreadRef.current = null;
            });
          }
          thread = await creatingThreadRef.current;
        } else {
          const { data: updatedThread, error: threadErr } = await supabase
            .from("support_threads")
            .update({
              status: "Open",
              property_slug: selectedProperty.slug,
              unit_code: selectedUnit.id,
              last_message_preview: bodyText.slice(0, 140),
              updated_at: now.toISOString(),
            })
            .eq("id", thread.id)
            .select("*")
            .single();
          if (threadErr) {
            rollbackOptimistic(threadErr.message);
            return;
          }
          if (updatedThread) {
            setActiveThread(mapThreadRow(updatedThread as Record<string, unknown>));
            void refreshAgentsList();
          }
        }

        if (!thread?.id) {
          rollbackOptimistic("Unable to open support conversation.");
          return;
        }

        const persistedAttachment = !file || uploadedPath !== null;

        // Automated Concierge greeting is inserted by Postgres trigger trg_support_message_greeting on first message
        const { error: msgErr } = await supabase.from("support_messages").insert({
          thread_id: thread.id,
          sender_id: authUser.id,
          sender_role: "buyer",
          sender_name: userName,
          body: bodyText,
          attachment_path: uploadedPath,
          attachment_name: persistedAttachment ? attachment?.filename ?? null : null,
          attachment_size: persistedAttachment ? attachment?.size ?? null : null,
        });
        if (msgErr) {
          rollbackOptimistic(`Message could not be sent: ${msgErr.message}`);
        }
      } catch (err) {
        rollbackOptimistic(
          err instanceof Error ? err.message : "Message could not be sent."
        );
      }
    })();
  };

  const assignedAgent: AgentPublicProfile =
    (activeThread?.assignedAgentId
      ? agentsList.find((a) => a.id === activeThread.assignedAgentId)
      : undefined) ??
    (propertyDefaultAgents[selectedProperty.slug]
      ? agentsList.find((a) => a.id === propertyDefaultAgents[selectedProperty.slug])
      : undefined) ??
    DEFAULT_AGENT_PROFILE;

  const userInitials =
    userName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "JD";

  return (
    <PortalContext.Provider
      value={{
        authUser,
        authLoading,
        userRole,
        signOut,
        properties,
        townships,
        portalSettings,
        inventoryOverrides,
        loadUnitsForProperty,
        getInventoryForProperty,
        refreshCatalog,
        activeThread,
        assignedAgent,
        userName,
        userInitials,
        setUserProfile,
        savedSlugs,
        toggleSaved,
        compareSlugs,
        toggleCompare,
        clearCompare,
        shortlistOpen,
        setShortlistOpen,
        compareOpen,
        setCompareOpen,
        financingConfig,
        setFinancingConfig,
        scheduledViewings,
        addScheduledViewing,
        selectedPropertySlug,
        setSelectedPropertySlug,
        selectedProperty,
        selectedUnit,
        setSelectedUnit,
        reservationForm,
        updateReservationForm,
        reservationId,
        setSelectedReservationId: setReservationId,
        reservationsList,
        paymentsList,
        profileDetails,
        refreshPortalData,
        cancelReservation,
        cancelViewing,
        updateBuyerProfile,
        reservationRef,
        submitReservation,
        paymentRecord,
        submitPayment,
        chatMessages,
        addChatMessage,
      }}
    >
      {children}
      <ShortlistCompareUI />
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal must be used within PortalProvider");
  }
  return ctx;
}
