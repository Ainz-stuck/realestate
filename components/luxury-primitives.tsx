"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@/components/portal-icons";

export const SPRING_EASE =
  "transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]";

export function BezelCard({
  children,
  variant = "light",
  className = "",
  innerClassName = "",
}: {
  children: React.ReactNode;
  variant?: "light" | "dark" | "cream";
  className?: string;
  innerClassName?: string;
}) {
  const outerTone =
    variant === "dark"
      ? "bg-white/[0.04] ring-1 ring-white/[0.09]"
      : "bg-[#151b26]/[0.03] ring-1 ring-[#151b26]/[0.06]";

  const innerTone =
    variant === "dark"
      ? "bg-[#151b26] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.14),0_24px_60px_-20px_rgba(14,19,27,0.5)]"
      : variant === "cream"
      ? "bg-[#f8f4ec] text-[#151b26] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_24px_60px_-20px_rgba(21,27,38,0.05)]"
      : "bg-white text-[#151b26] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_24px_60px_-20px_rgba(21,27,38,0.06)]";

  return (
    <div className={`p-1.5 rounded-[2rem] ${outerTone} ${className}`}>
      <div
        className={`rounded-[calc(2rem-0.375rem)] overflow-hidden ${innerTone} ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

export function EyebrowPill({
  children,
  tone = "light",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const colors =
    tone === "dark"
      ? "bg-white/[0.07] ring-1 ring-white/[0.14] text-[#d4bc8b]"
      : "bg-[#151b26]/[0.04] ring-1 ring-[#151b26]/[0.08] text-[#785921]";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3.5 py-1 text-[10px] uppercase tracking-[0.22em] font-medium ${colors} ${className}`}
    >
      {children}
    </span>
  );
}

export function ArrowGlyph({ className = "" }: { className?: string }) {
  return (
    <ArrowUpRight
      size={14}
      weight="light"
      className={className}
      aria-hidden="true"
    />
  );
}

const MAGNETIC_STYLES = {
  primary:
    "bg-[#151b26] text-white hover:bg-[#1e2636] shadow-[0_18px_40px_-15px_rgba(21,27,38,0.35)]",
  gold:
    "bg-[#b5945b] text-white hover:bg-[#a3834c] shadow-[0_18px_40px_-15px_rgba(181,148,91,0.4)]",
  outline:
    "bg-white/80 text-[#151b26] ring-1 ring-[#151b26]/15 hover:bg-white",
  "ghost-dark":
    "bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/15",
} as const;

const MAGNETIC_CIRCLE_STYLES = {
  primary: "bg-white/12 text-white",
  gold: "bg-white/18 text-white",
  outline: "bg-[#151b26]/[0.06] text-[#151b26]",
  "ghost-dark": "bg-white/15 text-white",
} as const;

export function MagneticLink({
  href,
  children,
  variant = "primary",
  className = "",
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "gold" | "outline" | "ghost-dark";
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group inline-flex items-center justify-between gap-4 whitespace-nowrap rounded-full pl-6 pr-2 py-2 text-[13px] font-medium tracking-[0.02em] active:scale-[0.98] ${SPRING_EASE} ${MAGNETIC_STYLES[variant]} ${className}`}
    >
      <span>{children}</span>
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 ${MAGNETIC_CIRCLE_STYLES[variant]}`}
      >
        <ArrowGlyph />
      </span>
    </Link>
  );
}

export function MagneticButton({
  children,
  variant = "primary",
  type = "button",
  disabled = false,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  variant?: "primary" | "gold" | "outline";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`group inline-flex items-center justify-between gap-4 whitespace-nowrap rounded-full pl-6 pr-2 py-2 text-[13px] font-medium tracking-[0.02em] active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${SPRING_EASE} ${MAGNETIC_STYLES[variant]} ${className}`}
    >
      <span>{children}</span>
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 ${MAGNETIC_CIRCLE_STYLES[variant]}`}
      >
        <ArrowGlyph />
      </span>
    </button>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{
        duration: 0.7,
        delay: delay / 1000,
        ease: [0.32, 0.72, 0, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
