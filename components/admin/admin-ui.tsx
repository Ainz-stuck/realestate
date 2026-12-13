"use client";

import React, { useEffect } from "react";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
import {
  CheckCircle,
  MagnifyingGlass,
  WarningCircle,
  X,
} from "@/components/portal-icons";

export function AdminPageHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  actions,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <EyebrowPill className="mb-3.5">{eyebrow}</EyebrowPill>
          <h1 className="font-display text-[36px] sm:text-[44px] leading-[1.04] tracking-[-0.01em] text-[#151b26]">
            {title} <span className="italic text-[#785921]">{accent}</span>
          </h1>
          <p className="text-[14px] text-[#5b6472] mt-1.5 max-w-[620px]">
            {subtitle}
          </p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </Reveal>
  );
}

export function AdminSummaryStrip({
  items,
}: {
  items: {
    label: string;
    value: string | number;
    hint?: string;
    tone?: "dark" | "cream" | "light";
  }[];
}) {
  const cols =
    items.length === 3
      ? "sm:grid-cols-3"
      : items.length === 2
      ? "sm:grid-cols-2"
      : "sm:grid-cols-2 xl:grid-cols-4";

  return (
    <Reveal delay={40}>
      <div className={`grid grid-cols-1 ${cols} gap-4`}>
        {items.map((item) => {
          const isDark = item.tone === "dark";
          return (
            <BezelCard
              key={item.label}
              variant={item.tone ?? "light"}
              innerClassName="px-5 py-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p
                  className={`text-[10px] uppercase tracking-[0.2em] mb-1 ${
                    isDark ? "text-[#d4bc8b]" : "text-[#785921]"
                  }`}
                >
                  {item.label}
                </p>
                <p
                  className={`font-price text-[24px] leading-none ${
                    isDark ? "text-white" : "text-[#151b26]"
                  }`}
                >
                  {item.value}
                </p>
                {item.hint && (
                  <p
                    className={`text-[11px] mt-1 truncate ${
                      isDark ? "text-white/60" : "text-[#5b6472]"
                    }`}
                  >
                    {item.hint}
                  </p>
                )}
              </div>
            </BezelCard>
          );
        })}
      </div>
    </Reveal>
  );
}

export function AdminNoticeBanner({
  message,
  tone = "info",
  onDismiss,
}: {
  message: string;
  tone?: "info" | "error" | "success";
  onDismiss?: () => void;
}) {
  if (!message) return null;
  const styles =
    tone === "error"
      ? "bg-[#f8e6e4] ring-[#9f2f2f]/25 text-[#7c2323]"
      : tone === "success"
      ? "bg-[#eef4ee] ring-[#5b6d5b]/30 text-[#3f573f]"
      : "bg-[#f8f4ec] ring-[#b5945b]/35 text-[#785921]";

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`rounded-2xl ring-1 px-4 py-3 text-[13px] flex items-center justify-between gap-3 ${styles}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {tone === "success" ? (
          <CheckCircle size={17} weight="light" className="shrink-0" />
        ) : (
          <WarningCircle size={17} weight="light" className="shrink-0" />
        )}
        <span className="min-w-0 break-words">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="w-7 h-7 rounded-full hover:bg-[#151b26]/10 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <X size={13} weight="light" />
        </button>
      )}
    </div>
  );
}

export function AdminFilterToolbar({
  filters,
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
  searchPlaceholder,
  countLabel,
}: {
  filters?: readonly string[];
  activeFilter?: string;
  onFilterChange?: (val: string) => void;
  search?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  countLabel?: string;
}) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-5">
      {filters && onFilterChange ? (
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFilterChange(f)}
              className={`rounded-full px-3.5 py-2 text-[12px] font-medium cursor-pointer active:scale-[0.98] ${SPRING_EASE} ${
                activeFilter === f
                  ? "bg-[#151b26] text-white"
                  : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472] hover:text-[#151b26]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      ) : (
        <div />
      )}

      <div className="flex flex-wrap items-center gap-3">
        {onSearchChange !== undefined && (
          <div className="relative flex-1 sm:flex-initial sm:w-[270px]">
            <MagnifyingGlass
              size={15}
              weight="light"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5b6472] pointer-events-none"
            />
            <input
              type="search"
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder ?? "Search..."}
              aria-label={searchPlaceholder ?? "Search records"}
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[13px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
            />
          </div>
        )}
        {countLabel && (
          <span className="text-[11px] font-medium text-[#5b6472] whitespace-nowrap">
            {countLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function AdminEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 flex items-center justify-center text-[#785921] mb-3.5">
        {icon}
      </div>
      <p className="font-display text-[22px] text-[#151b26] mb-1">{title}</p>
      <p className="text-[13px] text-[#5b6472] max-w-[380px] mb-4">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`rounded-full bg-[#151b26]/[0.05] hover:bg-[#151b26] hover:text-white px-4 py-2 text-[12px] font-medium text-[#151b26] cursor-pointer ${SPRING_EASE}`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  noteLabel,
  notePlaceholder,
  noteValue,
  onNoteChange,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  noteLabel?: string;
  notePlaceholder?: string;
  noteValue?: string;
  onNoteChange?: (val: string) => void;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div
        onClick={() => {
          if (!busy) onCancel();
        }}
        className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-sm"
      />
      <div className="relative z-10 w-full max-w-[460px] p-1.5 rounded-[2rem] bg-white/10 ring-1 ring-white/20 shadow-2xl">
        <div className="rounded-[calc(2rem-0.375rem)] bg-[#fdfbf7] p-6 sm:p-7 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="admin-confirm-title"
                className="font-display text-[26px] leading-tight text-[#151b26]"
              >
                {title}
              </h2>
              <p className="text-[13px] text-[#5b6472] mt-1 leading-[1.5]">
                {description}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              aria-label="Close confirmation dialog"
              className="w-9 h-9 rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26]/[0.12] flex items-center justify-center text-[#151b26] shrink-0 cursor-pointer"
            >
              <X size={15} weight="light" />
            </button>
          </div>

          {onNoteChange && (
            <div>
              <label
                htmlFor="admin-confirm-note"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
              >
                {noteLabel ?? "Reason / Note (Optional)"}
              </label>
              <textarea
                id="admin-confirm-note"
                rows={3}
                value={noteValue ?? ""}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder={notePlaceholder ?? "Add an explanation for the buyer/audit log..."}
                className="w-full p-3 rounded-2xl bg-white ring-1 ring-[#151b26]/12 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="px-4 py-2 rounded-full text-[13px] font-medium text-[#5b6472] hover:text-[#151b26] cursor-pointer"
            >
              Keep Current
            </button>
            <MagneticButton
              type="button"
              variant="primary"
              disabled={busy}
              onClick={onConfirm}
            >
              {busy ? "Processing..." : confirmLabel}
            </MagneticButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0e131b]/65 backdrop-blur-sm"
      />
      <aside className="relative z-10 w-full max-w-[560px] h-full bg-[#fdfbf7] shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-[#151b26]/[0.08] flex items-center justify-between gap-3">
          <h2 id="admin-drawer-title" className="font-display text-[26px] text-[#151b26]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-9 h-9 rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26]/[0.12] flex items-center justify-center text-[#151b26] cursor-pointer"
          >
            <X size={16} weight="light" />
          </button>
        </div>
        {children}
      </aside>
    </div>
  );
}
