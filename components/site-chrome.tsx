"use client";

import Link from "next/link";
import { usePortal } from "@/components/portal-provider";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-[11px] shrink-0 group">
      <div
        className={`bg-[#172033] flex items-center justify-center shrink-0 ${
          compact ? "h-[42px] w-[40px]" : "h-[44px] w-[42px]"
        }`}
      >
        <span className="font-bold text-[16px] leading-[1.45] text-white tracking-[-1px]">
          M
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-normal text-[#172033] tracking-[1px] ${
            compact ? "text-[20px] leading-[1.1]" : "text-[22px] leading-[1.14]"
          }`}
        >
          MEGAWORLD
        </span>
        <span className="font-bold text-[10px] leading-[1.45] text-[#785921] tracking-[2px] uppercase mt-[2px]">
          RESIDENCES
        </span>
      </div>
    </Link>
  );
}

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#fffffffa] border-b border-[#eeeeeb] backdrop-blur-sm">
      <div className="max-w-[1280px] mx-auto px-6 h-[82px] flex items-center justify-between gap-6">
        <BrandLogo />
        <div className="flex items-center gap-7 lg:gap-10">
          <nav className="hidden md:flex items-center gap-7 text-[14px]">
            <Link
              href="/properties"
              className="font-semibold text-[#172033] hover:text-[#785921] transition-colors"
            >
              Properties
            </Link>
            <Link
              href="/townships"
              className="font-medium text-[#4e5767] hover:text-[#172033] transition-colors"
            >
              Townships
            </Link>
            <Link
              href="/dashboard"
              className="font-medium text-[#4e5767] hover:text-[#172033] transition-colors"
            >
              Residences
            </Link>
            <Link
              href="/#featured"
              className="font-medium text-[#4e5767] hover:text-[#172033] transition-colors"
            >
              About
            </Link>
            <Link
              href="/support"
              className="font-medium text-[#4e5767] hover:text-[#172033] transition-colors"
            >
              Contact
            </Link>
          </nav>
          <Link
            href="/sign-in"
            className="border border-[#172033] px-5 h-[45px] flex items-center justify-center text-[14px] font-semibold text-[#172033] hover:bg-[#172033] hover:text-white transition-colors shrink-0"
          >
            Sign In
          </Link>
        </div>
      </div>
    </header>
  );
}

export function AuthHeader({ mode }: { mode: "sign-in" | "register" }) {
  return (
    <header className="w-full bg-white border-b border-[#e9e9e6]">
      <div className="max-w-[1280px] mx-auto px-6 h-[84px] flex items-center justify-between gap-4">
        <BrandLogo />
        <div className="text-[14px]">
          {mode === "sign-in" ? (
            <p className="text-[#737b89]">
              New to Megaworld?{" "}
              <Link
                href="/register"
                className="font-bold text-[#172033] hover:text-[#785921] transition-colors"
              >
                Create an account
              </Link>
            </p>
          ) : (
            <p className="text-[#737b89]">
              Already have an account?{" "}
                <Link
                href="/sign-in"
                className="font-bold text-[#172033] hover:text-[#785921] transition-colors"
              >
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </header>
  );
}

export type PortalNavKey =
  | "discover"
  | "properties"
  | "townships"
  | "reservations"
  | "support"
  | "payments";

export function PortalHeader({
  active,
  showHeart = false,
  showSupportLinks = false,
}: {
  active: PortalNavKey;
  showHeart?: boolean;
  showSupportLinks?: boolean;
}) {
  const { userName, userInitials, savedSlugs } = usePortal();

  const navItems: { key: PortalNavKey; label: string; href: string }[] = [
    { key: "discover", label: "Discover", href: "/dashboard" },
    { key: "properties", label: "Properties", href: "/properties" },
    { key: "townships", label: "Townships", href: "/townships" },
    { key: "reservations", label: "Reservations", href: "/reservations" },
    ...(showSupportLinks || active === "support" || active === "payments"
      ? [
          { key: "support" as const, label: "Support", href: "/support" },
          { key: "payments" as const, label: "Payments", href: "/payment" },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#e1e2de]">
      <div className="max-w-[1320px] mx-auto px-6 h-[82px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-10 lg:gap-16">
          <BrandLogo compact />
          <nav className="hidden md:flex items-center gap-7 h-[82px] text-[14px]">
            {navItems.map((item) => {
              const isActive = item.key === active;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`h-full flex items-center transition-colors ${
                    isActive
                      ? "font-bold text-[#172033] border-b-[3px] border-[#172033]"
                      : "font-medium text-[#576375] hover:text-[#172033]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {showHeart && (
            <Link
              href="/properties"
              title="Saved properties"
              className="relative border border-[#e5e5e1] h-[37px] w-[41px] flex items-center justify-center text-[#172033] hover:border-[#b89a5a] transition-colors"
            >
              <span className="text-[14px]">
                {savedSlugs.length > 0 ? "♥" : "♡"}
              </span>
              {savedSlugs.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#b89a5a] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {savedSlugs.length}
                </span>
              )}
            </Link>
          )}
          <div className="bg-[#d8c8a7] h-[41px] w-[41px] flex items-center justify-center font-bold text-[14px] text-[#172033]">
            {userInitials}
          </div>
          <span className="hidden sm:inline font-semibold text-[14px] text-[#172033]">
            {userName}
          </span>
        </div>
      </div>
    </header>
  );
}

export function DarkFooter() {
  return (
    <footer className="w-full bg-[#101827] py-10 mt-auto">
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-display text-[18px] text-white">MEGAWORLD</span>
        <p className="text-[14px] text-[#c2ccdb] text-center sm:text-right">
          © 2026 Megaworld Corporation. UI concept for Figma.
        </p>
      </div>
    </footer>
  );
}

export function PortalFooter({
  maxWidthClass = "max-w-[1320px]",
  rightText = "Property Discovery Portal · 2026",
}: {
  maxWidthClass?: string;
  rightText?: string;
}) {
  return (
    <footer className="w-full bg-white border-t border-[#e1e2de] mt-auto">
      <div
        className={`${maxWidthClass} mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#576375]`}
      >
        <span>MEGAWORLD RESIDENCES</span>
        <span>{rightText}</span>
      </div>
    </footer>
  );
}
