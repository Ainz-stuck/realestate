"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import { toggleSavedPropertyAction } from "@/lib/portal-actions";
import {
  FLOOR_08_UNITS,
  PROPERTIES,
  RESERVATION_FEE,
  getDefaultUnitsForProperty,
  type PropertyItem,
  type UnitItem,
} from "@/lib/portal-data";

const STORAGE_KEY = "mw-portal-state-v2";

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
  id?: string;
  method: "Bank Transfer" | "Cheque" | "Cash";
  amount: number;
  referenceNo: string;
  submittedDate: string;
}

export interface ChatMessage {
  id: string;
  sender: "agent" | "buyer";
  senderName: string;
  roleLabel: string;
  text: string;
  timestamp: string;
  attachment?: {
    filename: string;
    size: string;
  };
}

interface PortalContextValue {
  userId: string | null;
  userRole: "buyer" | "agent" | "admin";
  isStaff: boolean;
  userName: string;
  userInitials: string;
  setUserProfile: (firstName: string, lastName: string) => void;
  savedSlugs: string[];
  toggleSaved: (slug: string) => void;
  selectedPropertySlug: string;
  setSelectedPropertySlug: (slug: string) => void;
  selectedProperty: PropertyItem;
  selectedUnit: UnitItem;
  setSelectedUnit: (unit: UnitItem) => void;
  reservationForm: ReservationDetailsForm;
  updateReservationForm: (patch: Partial<ReservationDetailsForm>) => void;
  reservationRef: string;
  setReservationRef: (ref: string) => void;
  paymentRecord: PaymentRecord;
  setPaymentRecord: (record: PaymentRecord) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (text: string) => void;
}

const DEFAULT_FORM: ReservationDetailsForm = {
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  address: "",
  preferredDate: new Date(Date.now() + 86_400_000 * 3).toISOString().slice(0, 10),
  preferredTime: "10:00 AM",
  paymentOption: "Cash",
  agreedToTerms: false,
};

const DEFAULT_CHAT: ChatMessage[] = [
  {
    id: "m1",
    sender: "agent",
    senderName: "Maria Santos",
    roleLabel: "Megaworld Premier Specialist",
    text: "Welcome to your consultation channel. Share your preferred residence, floor level, or payment schedule questions and our concierge desk will reply promptly.",
    timestamp: "Live Desk",
  },
];

interface PortalStoreState {
  userId: string | null;
  userRole: "buyer" | "agent" | "admin";
  userName: string;
  savedSlugs: string[];
  selectedPropertySlug: string;
  selectedUnit: UnitItem;
  reservationRef: string;
  reservationForm: ReservationDetailsForm;
  paymentRecord: PaymentRecord;
  chatMessages: ChatMessage[];
}

const DEFAULT_STATE: PortalStoreState = {
  userId: null,
  userRole: "buyer",
  userName: "Guest Client",
  savedSlugs: [],
  selectedPropertySlug: "the-florence",
  selectedUnit: FLOOR_08_UNITS[2],
  reservationRef: "MW-2026-PENDING",
  reservationForm: DEFAULT_FORM,
  paymentRecord: {
    method: "Bank Transfer",
    amount: RESERVATION_FEE,
    referenceNo: "MW-PAY-PENDING",
    submittedDate: new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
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
        ...DEFAULT_STATE,
        userName:
          typeof saved.userName === "string"
            ? saved.userName
            : DEFAULT_STATE.userName,
        savedSlugs: Array.isArray(saved.savedSlugs) ? saved.savedSlugs : [],
        selectedPropertySlug:
          typeof saved.selectedPropertySlug === "string"
            ? saved.selectedPropertySlug
            : DEFAULT_STATE.selectedPropertySlug,
        selectedUnit:
          saved.selectedUnit && typeof saved.selectedUnit.id === "string"
            ? saved.selectedUnit
            : DEFAULT_STATE.selectedUnit,
        reservationRef:
          typeof saved.reservationRef === "string"
            ? saved.reservationRef
            : DEFAULT_STATE.reservationRef,
        reservationForm:
          saved.reservationForm && typeof saved.reservationForm === "object"
            ? { ...DEFAULT_FORM, ...saved.reservationForm }
            : DEFAULT_FORM,
        paymentRecord:
          saved.paymentRecord && typeof saved.paymentRecord.amount === "number"
            ? saved.paymentRecord
            : DEFAULT_STATE.paymentRecord,
        chatMessages:
          Array.isArray(saved.chatMessages) && saved.chatMessages.length > 0
            ? saved.chatMessages
            : DEFAULT_CHAT,
      };
      return clientState;
    }
  } catch {
    // Ignore storage unavailability
  }
  clientState = DEFAULT_STATE;
  return clientState;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setPortalState(updater: (prev: PortalStoreState) => PortalStoreState) {
  clientState = updater(getClientSnapshot());
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(clientState));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  listeners.forEach((listener) => listener());
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    const supabase = getBrowserSupabaseClient();
    if (!supabase) return;

    let cancelled = false;
    async function syncSession() {
      if (!supabase) return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;

      if (!user) {
        setPortalState((prev) => ({
          ...prev,
          userId: null,
          userRole: "buyer",
          userName: "Guest Client",
          savedSlugs: [],
        }));
        return;
      }

      const [{ data: profile }, { data: saved }] = await Promise.all([
        supabase
          .from("profiles")
          .select("first_name, last_name, email, mobile, role")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("saved_properties")
          .select("property_slug")
          .eq("user_id", user.id),
      ]);
      if (cancelled) return;

      const firstName = String(
        profile?.first_name ?? user.user_metadata?.first_name ?? "Valued"
      );
      const lastName = String(
        profile?.last_name ?? user.user_metadata?.last_name ?? "Client"
      );
      const fullName = `${firstName} ${lastName}`.trim() || user.email || "Client";
      const role = (profile?.role as PortalStoreState["userRole"]) ?? "buyer";

      setPortalState((prev) => ({
        ...prev,
        userId: user.id,
        userRole: role,
        userName: fullName,
        savedSlugs: (saved ?? []).map((row) => String(row.property_slug)),
        reservationForm: {
          ...prev.reservationForm,
          firstName: prev.reservationForm.firstName || firstName,
          lastName: prev.reservationForm.lastName || lastName,
          email: prev.reservationForm.email || String(profile?.email ?? user.email ?? ""),
          mobile:
            prev.reservationForm.mobile ||
            String(profile?.mobile ?? user.user_metadata?.mobile ?? ""),
        },
      }));
    }

    syncSession();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncSession();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const {
    userId,
    userRole,
    userName,
    savedSlugs,
    selectedPropertySlug,
    selectedUnit,
    reservationRef,
    reservationForm,
    paymentRecord,
    chatMessages,
  } = state;

  const setUserProfile = (firstName: string, lastName: string) => {
    const full = `${firstName.trim()} ${lastName.trim()}`.trim() || "Valued Client";
    setPortalState((prev) => ({
      ...prev,
      userName: full,
      reservationForm: {
        ...prev.reservationForm,
        firstName: firstName.trim() || prev.reservationForm.firstName,
        lastName: lastName.trim() || prev.reservationForm.lastName,
      },
    }));
  };

  const toggleSaved = (slug: string) => {
    const supabase = getBrowserSupabaseClient();
    if (supabase && !userId) {
      router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    setPortalState((prev) => ({
      ...prev,
      savedSlugs: prev.savedSlugs.includes(slug)
        ? prev.savedSlugs.filter((item) => item !== slug)
        : [...prev.savedSlugs, slug],
    }));

    if (userId) {
      void toggleSavedPropertyAction(slug);
    }
  };

  const setSelectedPropertySlug = (slug: string) => {
    setPortalState((prev) => {
      if (prev.selectedPropertySlug === slug) return prev;
      const targetProp = PROPERTIES.find((p) => p.slug === slug) ?? PROPERTIES[0];
      const defaultUnits = getDefaultUnitsForProperty(targetProp);
      const firstAvail =
        defaultUnits.find((u) => u.status === "Available") ?? defaultUnits[0];
      return {
        ...prev,
        selectedPropertySlug: slug,
        selectedUnit: firstAvail ?? prev.selectedUnit,
      };
    });
  };

  const setSelectedUnit = (unit: UnitItem) => {
    setPortalState((prev) => ({ ...prev, selectedUnit: unit }));
  };

  const setReservationRef = (ref: string) => {
    setPortalState((prev) => ({ ...prev, reservationRef: ref }));
  };

  const updateReservationForm = (patch: Partial<ReservationDetailsForm>) => {
    setPortalState((prev) => ({
      ...prev,
      reservationForm: { ...prev.reservationForm, ...patch },
    }));
  };

  const setPaymentRecord = (record: PaymentRecord) => {
    setPortalState((prev) => ({ ...prev, paymentRecord: record }));
  };

  const addChatMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "buyer",
      senderName: userName,
      roleLabel: "Buyer (You)",
      text: trimmed,
      timestamp: `Today · ${timeStr}`,
    };
    setPortalState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, newMsg],
    }));
  };

  const selectedProperty =
    PROPERTIES.find((p) => p.slug === selectedPropertySlug) ?? PROPERTIES[0];

  const userInitials =
    userName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MW";

  return (
    <PortalContext.Provider
      value={{
        userId,
        userRole,
        isStaff: userRole === "admin" || userRole === "agent",
        userName,
        userInitials,
        setUserProfile,
        savedSlugs,
        toggleSaved,
        selectedPropertySlug,
        setSelectedPropertySlug,
        selectedProperty,
        selectedUnit,
        setSelectedUnit,
        reservationForm,
        updateReservationForm,
        reservationRef,
        setReservationRef,
        paymentRecord,
        setPaymentRecord,
        chatMessages,
        addChatMessage,
      }}
    >
      {children}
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
