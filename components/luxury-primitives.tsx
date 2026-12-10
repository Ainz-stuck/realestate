"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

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
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[10px] uppercase tracking-[0.22em] font-medium ${colors} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          tone === "dark" ? "bg-[#d4bc8b]" : "bg-[#b5945b]"
        }`}
      />
      {children}
    </span>
  );
}

export function ArrowGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 10.5L10.5 3.5M10.5 3.5H4.75M10.5 3.5V9.25"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
  const styles = {
    primary:
      "bg-[#151b26] text-white hover:bg-[#1e2636] shadow-[0_18px_40px_-15px_rgba(21,27,38,0.35)]",
    gold:
      "bg-[#b5945b] text-white hover:bg-[#a3834c] shadow-[0_18px_40px_-15px_rgba(181,148,91,0.4)]",
    outline:
      "bg-white/80 text-[#151b26] ring-1 ring-[#151b26]/15 hover:bg-white",
    "ghost-dark":
      "bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/15",
  }[variant];

  const circleStyles = {
    primary: "bg-white/12 text-white",
    gold: "bg-white/18 text-white",
    outline: "bg-[#151b26]/[0.06] text-[#151b26]",
    "ghost-dark": "bg-white/15 text-white",
  }[variant];

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group inline-flex items-center justify-between gap-4 rounded-full pl-6 pr-2 py-2 text-[13px] font-medium tracking-[0.02em] active:scale-[0.98] ${SPRING_EASE} ${styles} ${className}`}
    >
      <span>{children}</span>
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 ${circleStyles}`}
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
  const styles = {
    primary:
      "bg-[#151b26] text-white hover:bg-[#1e2636] shadow-[0_18px_40px_-15px_rgba(21,27,38,0.35)]",
    gold:
      "bg-[#b5945b] text-white hover:bg-[#a3834c] shadow-[0_18px_40px_-15px_rgba(181,148,91,0.4)]",
    outline:
      "bg-white text-[#151b26] ring-1 ring-[#151b26]/15 hover:bg-[#f8f4ec]",
  }[variant];

  const circleStyles = {
    primary: "bg-white/12 text-white",
    gold: "bg-white/18 text-white",
    outline: "bg-[#151b26]/[0.06] text-[#151b26]",
  }[variant];

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`group inline-flex items-center justify-between gap-4 rounded-full pl-6 pr-2 py-2 text-[13px] font-medium tracking-[0.02em] active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${SPRING_EASE} ${styles} ${className}`}
    >
      <span>{children}</span>
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 ${circleStyles}`}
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
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[transform,opacity,filter] duration-[850ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
        visible
          ? "opacity-100 translate-y-0 blur-0"
          : "opacity-0 translate-y-12 blur-[6px] will-change-[transform,opacity]"
      } ${className}`}
    >
      {children}
    </div>
  );
}
