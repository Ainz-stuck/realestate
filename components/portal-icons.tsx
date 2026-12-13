"use client";

import {
  Armchair,
  ArrowUpRight,
  Bank,
  Barbell,
  Buildings,
  CalendarBlank,
  CalendarCheck,
  ChatCircle,
  Check,
  Clock,
  CurrencyCircleDollar,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  GraduationCap,
  Heart,
  HouseLine,
  MagnifyingGlass,
  NotePencil,
  Paperclip,
  Phone,
  Scales,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  Storefront,
  SwimmingPool,
  Tree,
  X,
} from "@phosphor-icons/react";
import type { AmenityIconKey } from "@/lib/portal-data";

export {
  ArrowUpRight,
  CalendarBlank,
  ChatCircle,
  Check,
  Clock,
  CurrencyCircleDollar,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  Heart,
  MagnifyingGlass,
  Paperclip,
  Phone,
  Scales,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  X,
};

export function AmenityIcon({
  name,
  size = 18,
  className = "",
}: {
  name: AmenityIconKey;
  size?: number;
  className?: string;
}) {
  const props = { size, weight: "light" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "pool":
      return <SwimmingPool {...props} />;
    case "fitness":
      return <Barbell {...props} />;
    case "hall":
      return <Buildings {...props} />;
    case "lounge":
      return <Armchair {...props} />;
    case "garden":
      return <Tree {...props} />;
    case "security":
    default:
      return <ShieldCheck {...props} />;
  }
}

export function PillarIcon({
  name,
  size = 20,
  className = "",
}: {
  name: "live" | "residences" | "work" | "play" | "learn";
  size?: number;
  className?: string;
}) {
  const props = { size, weight: "light" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "live":
    case "residences":
      return <HouseLine {...props} />;
    case "work":
      return <Buildings {...props} />;
    case "play":
      return <Storefront {...props} />;
    case "learn":
      return <GraduationCap {...props} />;
  }
}

export function PaymentMethodIcon({
  method,
  size = 18,
  className = "",
}: {
  method: "Bank Transfer" | "Cheque" | "Cash" | "Bank Financing" | "Installment";
  size?: number;
  className?: string;
}) {
  const props = { size, weight: "light" as const, className, "aria-hidden": true as const };
  switch (method) {
    case "Bank Transfer":
    case "Bank Financing":
      return <Bank {...props} />;
    case "Cheque":
      return <NotePencil {...props} />;
    case "Installment":
      return <CalendarCheck {...props} />;
    case "Cash":
    default:
      return <CurrencyCircleDollar {...props} />;
  }
}
