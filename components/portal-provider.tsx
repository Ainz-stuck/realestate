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
  type FinancingOptions,
  type PropertyItem,
  type TownshipItem,
  type UnitItem,
} from "@/lib/portal-data";
import {
  DEFAULT_AGENT_PROFILE,
  DEFAULT_PORTAL_SETTINGS,
  mapPortalSettingsRow,
  mapPropertyRow,
  mapTownshipRow,
  mergeInventoryWithOverrides,
  resolveThreadAssignee,
  type AgentPublicProfile,
  type InquiryThread,
  type InventoryOverrideRow,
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
}

export interface ChatAttachment {
  filename: string;
  size: string;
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
  inventoryOverrides: InventoryOverrideRow[];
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
  reservationRef: string;
  submitReservation: () => Promise<string>;
  paymentRecord: PaymentRecord;
  setPaymentRecord: (record: PaymentRecord) => void;
  submitPayment: (record: PaymentRecord) => Promise<void>;
  chatMessages: ChatMessage[];
  addChatMessage: (text: string, attachment?: ChatAttachment) => void;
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
  preferredDate: "2026-09-12",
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
  const rawStatus = String(row.status ?? "open");
  const status: InquiryThread["status"] =
    rawStatus === "pending" || rawStatus === "resolved" ? rawStatus : "open";
  return {
    id: String(row.id ?? ""),
    customerId: String(row.customer_id ?? ""),
    customerName: String(row.customer_name ?? ""),
    customerEmail: String(row.customer_email ?? ""),
    propertySlug: String(row.property_slug ?? "the-florence"),
    unitId: String(row.unit_id ?? ""),
    assignedAgentId: row.assigned_agent_id ? String(row.assigned_agent_id) : null,
    status,
    priority: row.priority === "high" ? "high" : "normal",
    subject: String(row.subject ?? "Property Consultation"),
    lastMessagePreview: String(row.last_message_preview ?? ""),
    lastMessageAt: String(row.last_message_at ?? new Date().toISOString()),
    createdAt: String(row.created_at ?? new Date().toISOString()),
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
  const [userRole, setUserRole] = useState<UserRole>("customer");
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [properties, setProperties] = useState<PropertyItem[]>(PROPERTIES);
  const [townships, setTownships] = useState<TownshipItem[]>(TOWNSHIPS);
  const [portalSettings, setPortalSettings] = useState<PortalSettings>(
    DEFAULT_PORTAL_SETTINGS
  );
  const [inventoryOverrides, setInventoryOverrides] = useState<
    InventoryOverrideRow[]
  >([]);
  const [propertyDefaultAgents, setPropertyDefaultAgents] = useState<
    Record<string, string | null>
  >({});
  const [agentsList, setAgentsList] = useState<AgentPublicProfile[]>([]);
  const [activeThread, setActiveThread] = useState<InquiryThread | null>(null);
  const creatingThreadRef = useRef<Promise<InquiryThread | null> | null>(null);

  const refreshCatalog = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    try {
      const [propsRes, townsRes, unitsRes, settingsRes, agentsRes] =
        await Promise.all([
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
          supabase.from("inventory_units").select("*"),
          supabase
            .from("portal_settings")
            .select("*")
            .eq("id", "default")
            .maybeSingle(),
          supabase
            .from("profiles")
            .select(
              "id, first_name, last_name, email, agent_title, agent_phone, agent_office, agent_hours, agent_avatar_url, agent_online, is_active"
            )
            .eq("role", "agent")
            .eq("is_active", true),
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

      if (Array.isArray(unitsRes.data)) {
        setInventoryOverrides(unitsRes.data as InventoryOverrideRow[]);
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

      if (Array.isArray(agentsRes.data)) {
        setAgentsList(agentsRes.data.map((r) => mapAgentProfile(r)));
      }
    } catch {
      // Fall back gracefully to static defaults when migrations are not yet applied
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refreshCatalog());
  }, [refreshCatalog]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      Promise.resolve().then(() => setAuthLoading(false));
      return;
    }

    let cancelled = false;

    const hydrateFromSupabase = async (userId: string, email: string) => {
      try {
        const [
          profileRes,
          savedRes,
          viewingsRes,
          reservationRes,
          paymentRes,
          threadRes,
          messagesRes,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("first_name, last_name, email, mobile, address, role")
            .eq("id", userId)
            .maybeSingle(),
          supabase
            .from("saved_properties")
            .select("property_slug")
            .eq("user_id", userId),
          supabase
            .from("scheduled_viewings")
            .select(
              "id, property_slug, visit_date, visit_time, visit_mode, notes, status, created_at"
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false }),
          supabase
            .from("reservations")
            .select("reference_no, property_slug, payment_option")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("payments")
            .select("method, amount, reference_no, submitted_date, status")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("inquiry_threads")
            .select("*")
            .eq("customer_id", userId)
            .order("last_message_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("support_messages")
            .select(
              "id, sender, sender_name, role_label, body, attachment_name, attachment_size, created_at, thread_id"
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: true }),
        ]);

        if (cancelled) return;

        const nextRole =
          profileRes.data?.role === "admin" || profileRes.data?.role === "agent"
            ? (profileRes.data.role as UserRole)
            : "customer";
        setUserRole(nextRole);

        if (threadRes.data) {
          setActiveThread(mapThreadRow(threadRes.data));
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
            const dbSlugs = savedRes.data.map((row) => row.property_slug);
            next.savedSlugs = Array.from(new Set([...dbSlugs, ...prev.savedSlugs]));
          }

          if (Array.isArray(viewingsRes.data)) {
            next.scheduledViewings = viewingsRes.data.map((row) => {
              const prop = PROPERTIES.find((p) => p.slug === row.property_slug);
              return {
                id: row.id,
                propertySlug: row.property_slug,
                propertyName: prop?.name ?? row.property_slug,
                visitDate: row.visit_date,
                visitTime: row.visit_time,
                visitMode:
                  row.visit_mode === "Virtual Tour"
                    ? "Virtual Tour"
                    : "In-Person",
                notes: row.notes ?? "",
                status: row.status ?? "Scheduled",
                createdAt: row.created_at,
              };
            });
          }

          if (reservationRes.data?.reference_no) {
            next.reservationRef = reservationRes.data.reference_no;
          }

          if (paymentRes.data) {
            next.paymentRecord = {
              method:
                paymentRes.data.method === "Cheque" ||
                paymentRes.data.method === "Cash"
                  ? paymentRes.data.method
                  : "Bank Transfer",
              amount: Number(paymentRes.data.amount) || prev.paymentRecord.amount,
              referenceNo: paymentRes.data.reference_no,
              submittedDate: paymentRes.data.submitted_date,
              status: paymentRes.data.status || "Pending Verification",
            };
          }

          if (Array.isArray(messagesRes.data) && messagesRes.data.length > 0) {
            next.chatMessages = messagesRes.data.map((row) => ({
              id: row.id,
              sender: row.sender === "buyer" ? "buyer" : "agent",
              senderName: row.sender_name,
              roleLabel: row.role_label,
              text: row.body,
              timestamp: new Date(row.created_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              }),
              attachment: row.attachment_name
                ? {
                    filename: row.attachment_name,
                    size: row.attachment_size || "",
                  }
                : undefined,
            }));
          }

          return next;
        });
      } catch {
        // Ignore if schema migration has not yet been applied
      }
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
          setUserRole("customer");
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
          setUserRole("customer");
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
  }, []);

  // Realtime subscription for live customer support replies & thread assignment updates
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) return;

    const channel = supabase
      .channel(`buyer-support-${authUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages",
          filter: `user_id=eq.${authUser.id}`,
        },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          const incoming: ChatMessage = {
            id: String(row.id ?? `rt-${Date.now()}`),
            sender: row.sender === "buyer" ? "buyer" : "agent",
            senderName: String(row.sender_name ?? "Megaworld Specialist"),
            roleLabel: String(row.role_label ?? "Property Specialist"),
            text: String(row.body ?? ""),
            timestamp: new Date(
              String(row.created_at ?? new Date().toISOString())
            ).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            }),
            attachment: row.attachment_name
              ? {
                  filename: String(row.attachment_name),
                  size: String(row.attachment_size ?? ""),
                }
              : undefined,
          };
          setPortalState((prev) => {
            if (prev.chatMessages.some((m) => m.id === incoming.id)) return prev;
            // Avoid duplicating optimistic buyer message just sent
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
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "inquiry_threads",
          filter: `customer_id=eq.${authUser.id}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new === "object") {
            setActiveThread(mapThreadRow(payload.new as Record<string, unknown>));
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [authUser]);

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    setAuthUser(null);
    setUserRole("customer");
    setActiveThread(null);
    resetPortalSession();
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
      void supabase.from("profiles").upsert({
        id: authUser.id,
        first_name: trimmedFirst,
        last_name: trimmedLast,
        email: authUser.email,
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
      if (wasSaved) {
        void supabase
          .from("saved_properties")
          .delete()
          .eq("user_id", authUser.id)
          .eq("property_slug", slug);
      } else {
        void supabase.from("saved_properties").upsert({
          user_id: authUser.id,
          property_slug: slug,
        });
      }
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
    (property: PropertyItem, groupId: string): UnitItem[] =>
      mergeInventoryWithOverrides(
        getInventoryItems(groupId, property),
        property.slug,
        groupId,
        inventoryOverrides
      ),
    [inventoryOverrides]
  );

  const addScheduledViewing = async (input: {
    propertySlug: string;
    visitDate: string;
    visitTime: string;
    visitMode: "In-Person" | "Virtual Tour";
    notes: string;
  }): Promise<ScheduledViewing> => {
    const prop = properties.find((p) => p.slug === input.propertySlug);
    const created: ScheduledViewing = {
      id: `v-${Date.now()}`,
      propertySlug: input.propertySlug,
      propertyName: prop?.name ?? input.propertySlug,
      visitDate: input.visitDate,
      visitTime: input.visitTime,
      visitMode: input.visitMode,
      notes: input.notes.trim(),
      status: "Scheduled",
      createdAt: new Date().toISOString(),
    };

    setPortalState((prev) => ({
      ...prev,
      scheduledViewings: [created, ...prev.scheduledViewings],
    }));

    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      const assignedAgentId = propertyDefaultAgents[input.propertySlug] ?? null;
      try {
        await supabase.from("scheduled_viewings").insert({
          user_id: authUser.id,
          property_slug: input.propertySlug,
          visit_date: input.visitDate,
          visit_time: input.visitTime,
          visit_mode: input.visitMode,
          notes: input.notes.trim(),
          status: "Scheduled",
          assigned_agent_id: assignedAgentId,
        });
      } catch {
        // Keep optimistic state if DB insert fails
      }
    }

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

  const submitReservation = async (): Promise<string> => {
    const refNo = `MW-2026-${String(Math.floor(10000 + Math.random() * 89999))}`;
    setPortalState((prev) => ({ ...prev, reservationRef: refNo }));

    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      const assignedAgentId = propertyDefaultAgents[selectedProperty.slug] ?? null;
      try {
        await supabase.from("reservations").insert({
          user_id: authUser.id,
          reference_no: refNo,
          property_slug: selectedProperty.slug,
          unit_id: selectedUnit.id,
          unit_label: `${selectedUnit.type} · ${selectedUnit.areaSqm} sqm`,
          area_sqm: selectedUnit.areaSqm,
          unit_price: selectedUnit.priceNumeric,
          reservation_fee: portalSettings.reservationFee,
          payment_option: reservationForm.paymentOption,
          financing_config: financingConfig as FinancingOptions,
          buyer_snapshot: reservationForm,
          preferred_date: reservationForm.preferredDate,
          preferred_time: reservationForm.preferredTime,
          status: "Pending Verification",
          assigned_agent_id: assignedAgentId,
        });
      } catch {
        // Keep optimistic confirmation reference
      }
    }

    return refNo;
  };

  const setPaymentRecord = (record: PaymentRecord) => {
    setPortalState((prev) => ({ ...prev, paymentRecord: record }));
  };

  const submitPayment = async (record: PaymentRecord): Promise<void> => {
    const normalizedRecord = {
      ...record,
      status: record.status ?? "Pending Verification",
    };
    setPortalState((prev) => ({ ...prev, paymentRecord: normalizedRecord }));

    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      try {
        await supabase.from("payments").insert({
          user_id: authUser.id,
          reservation_ref: reservationRef,
          reference_no: record.referenceNo,
          property_slug: selectedProperty.slug,
          unit_id: selectedUnit.id,
          method: record.method,
          amount: record.amount,
          financing_snapshot: financingConfig,
          status: "Pending Verification",
          submitted_date: record.submittedDate,
        });
      } catch {
        // Keep optimistic receipt record
      }
    }
  };

  const addChatMessage = (text: string, attachment?: ChatAttachment) => {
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
      try {
        let thread = activeThread;

        if (!thread) {
          if (!creatingThreadRef.current) {
            const routedAgentId = resolveThreadAssignee(
              propertyDefaultAgents[selectedProperty.slug],
              agentsList
            );
            creatingThreadRef.current = (async () => {
              const { data: createdThread } = await supabase
                .from("inquiry_threads")
                .insert({
                  customer_id: authUser.id,
                  customer_name: userName,
                  customer_email: authUser.email,
                  property_slug: selectedProperty.slug,
                  unit_id: selectedUnit.id,
                  assigned_agent_id: routedAgentId,
                  status: "open",
                  priority: "normal",
                  subject: `${selectedProperty.name} · ${selectedUnit.id}`,
                  last_message_preview: bodyText.slice(0, 140),
                  last_message_at: now.toISOString(),
                })
                .select("*")
                .single();
              if (!createdThread) return null;
              const mapped = mapThreadRow(createdThread);
              setActiveThread(mapped);
              return mapped;
            })().finally(() => {
              creatingThreadRef.current = null;
            });
          }
          thread = await creatingThreadRef.current;
        } else {
          await supabase
            .from("inquiry_threads")
            .update({
              status: thread.status === "resolved" ? "open" : thread.status,
              last_message_preview: bodyText.slice(0, 140),
              last_message_at: now.toISOString(),
            })
            .eq("id", thread.id);
        }

        // One-time concierge greeting is inserted automatically by Postgres trigger trg_inquiry_thread_greeting
        await supabase.from("support_messages").insert({
          user_id: authUser.id,
          sender_id: authUser.id,
          thread_id: thread?.id ?? null,
          property_slug: selectedProperty.slug,
          unit_id: selectedUnit.id,
          sender: "buyer",
          sender_name: userName,
          role_label: "Buyer (You)",
          body: bodyText,
          attachment_name: attachment?.filename ?? null,
          attachment_size: attachment?.size ?? null,
        });
      } catch {
        // Optimistic message remains visible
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
        reservationRef,
        submitReservation,
        paymentRecord,
        setPaymentRecord,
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
