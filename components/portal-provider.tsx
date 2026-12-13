"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import {
  FLOOR_08_UNITS,
  PROPERTIES,
  calculateFinancing,
  getUnitsForFloor,
  type PropertyItem,
  type UnitItem,
} from "@/lib/portal-data";

const STORAGE_KEY = "mw-portal-state-v1";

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
  paymentRecord: PaymentRecord;
  setPaymentRecord: (record: PaymentRecord) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (text: string) => void;
}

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
    text: "Good morning, Juan! Welcome to your consultation channel for The Florence at McKinley Hill, Unit 08-03. I'm here to help with any questions about indicative payment schedules, site viewings, or unit reservations.",
    timestamp: "Sep 3, 2026 · 9:15 AM",
  },
  {
    id: "m2",
    sender: "buyer",
    senderName: "Juan Dela Cruz",
    roleLabel: "Buyer (You)",
    text: "Hi Maria! Thank you. I wanted to ask about the payment schedule options for the 2 Bedroom unit. Could you send me the breakdown?",
    timestamp: "Sep 3, 2026 · 9:22 AM",
  },
  {
    id: "m3",
    sender: "agent",
    senderName: "Maria Santos",
    roleLabel: "Property Specialist",
    text: "Of course! I've prepared a detailed payment breakdown for you. You can choose between Cash, Bank Financing, or Installment options. I'll attach the document shortly.",
    timestamp: "Sep 3, 2026 · 9:25 AM",
  },
  {
    id: "m4",
    sender: "agent",
    senderName: "Maria Santos",
    roleLabel: "Property Specialist",
    text: "Here's the payment schedule document for your review.",
    timestamp: "Sep 3, 2026 · 9:26 AM",
    attachment: {
      filename: "Florence_Unit0803_PaymentSchedule.pdf",
      size: "245 KB",
    },
  },
  {
    id: "m5",
    sender: "buyer",
    senderName: "Juan Dela Cruz",
    roleLabel: "Buyer (You)",
    text: "Perfect, thank you! I'll review this and get back to you. One more question — is it possible to schedule a site visit this week?",
    timestamp: "Sep 3, 2026 · 9:30 AM",
  },
];

interface PortalStoreState {
  userName: string;
  savedSlugs: string[];
  selectedPropertySlug: string;
  selectedUnit: UnitItem;
  reservationForm: ReservationDetailsForm;
  paymentRecord: PaymentRecord;
  chatMessages: ChatMessage[];
}

const DEFAULT_STATE: PortalStoreState = {
  userName: "Juan Dela Cruz",
  savedSlugs: [],
  selectedPropertySlug: "the-florence",
  selectedUnit: FLOOR_08_UNITS[2],
  reservationForm: DEFAULT_FORM,
  paymentRecord: {
    method: "Bank Transfer",
    amount: calculateFinancing(FLOOR_08_UNITS[2].priceNumeric).monthlyPayment,
    referenceNo: "MW-PAY-20260904-0803",
    submittedDate: "September 4, 2026",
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
        userName: typeof saved.userName === "string" ? saved.userName : DEFAULT_STATE.userName,
        savedSlugs: Array.isArray(saved.savedSlugs) ? saved.savedSlugs : DEFAULT_STATE.savedSlugs,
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
  const state = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const {
    userName,
    savedSlugs,
    selectedPropertySlug,
    selectedUnit,
    reservationForm,
    paymentRecord,
    chatMessages,
  } = state;

  const setUserProfile = (firstName: string, lastName: string) => {
    const full = `${firstName.trim()} ${lastName.trim()}`.trim() || "Juan Dela Cruz";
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
    setPortalState((prev) => ({
      ...prev,
      savedSlugs: prev.savedSlugs.includes(slug)
        ? prev.savedSlugs.filter((item) => item !== slug)
        : [...prev.savedSlugs, slug],
    }));
  };

  const setSelectedPropertySlug = (slug: string) => {
    const nextProperty = PROPERTIES.find((p) => p.slug === slug) ?? PROPERTIES[0];
    const floorUnits = getUnitsForFloor("08", nextProperty);
    const defaultUnit =
      floorUnits[2]?.status === "Available"
        ? floorUnits[2]
        : floorUnits.find((u) => u.status === "Available") ?? floorUnits[0];
    setPortalState((prev) => ({
      ...prev,
      selectedPropertySlug: nextProperty.slug,
      selectedUnit:
        prev.selectedPropertySlug === nextProperty.slug
          ? prev.selectedUnit
          : defaultUnit,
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

  const userInitials = userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "JD";

  return (
    <PortalContext.Provider
      value={{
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
        reservationRef: "MW-2026-08421",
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
