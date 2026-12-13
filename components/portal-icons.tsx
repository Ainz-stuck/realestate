"use client";

import {
  Armchair,
  ArrowLeft,
  ArrowUpRight,
  ArrowsClockwise,
  Bank,
  Barbell,
  Buildings,
  CalendarBlank,
  CalendarCheck,
  ChartBar,
  ChatCircle,
  Check,
  CheckCircle,
  ClipboardText,
  Clock,
  CreditCard,
  CurrencyCircleDollar,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  GearSix,
  GraduationCap,
  GridFour,
  Heart,
  HouseLine,
  Info,
  List,
  MagnifyingGlass,
  Megaphone,
  NotePencil,
  Paperclip,
  PencilSimple,
  Phone,
  Plus,
  Scales,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  Storefront,
  SwimmingPool,
  Trash,
  Tree,
  TrendDown,
  TrendUp,
  UploadSimple,
  UserCircle,
  UsersThree,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import type { AmenityIconKey } from "@/lib/portal-data";

export {
  ArrowLeft,
  ArrowUpRight,
  ArrowsClockwise,
  Buildings,
  CalendarBlank,
  ChartBar,
  ChatCircle,
  Check,
  CheckCircle,
  ClipboardText,
  Clock,
  CreditCard,
  CurrencyCircleDollar,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  GearSix,
  GridFour,
  Heart,
  HouseLine,
  Info,
  List,
  MagnifyingGlass,
  Megaphone,
  Paperclip,
  PencilSimple,
  Phone,
  Plus,
  Scales,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  Trash,
  TrendDown,
  TrendUp,
  UploadSimple,
  UserCircle,
  UsersThree,
  WarningCircle,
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
  const props = {
    size,
    weight: "light" as const,
    className,
    "aria-hidden": true as const,
  };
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
  const props = {
    size,
    weight: "light" as const,
    className,
    "aria-hidden": true as const,
  };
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
  const props = {
    size,
    weight: "light" as const,
    className,
    "aria-hidden": true as const,
  };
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
