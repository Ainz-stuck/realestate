"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortal } from "@/components/portal-provider";
import { ArrowGlyph, SPRING_EASE } from "@/components/luxury-primitives";
import { Heart, Megaphone, SignOut } from "@/components/portal-icons";

function AnnouncementBar() {
  const { portalSettings } = usePortal();
  if (!portalSettings.announcementEnabled || !portalSettings.announcementText.trim()) {
    return null;
  }
  return (
    <div className="w-full bg-[#151b26] text-white px-4 py-2 text-center text-[12px] tracking-[0.02em] border-b border-white/10">
      <div className="max-w-[1320px] mx-auto inline-flex items-center justify-center gap-2">
        <Megaphone size={14} weight="light" className="text-[#d4bc8b] shrink-0" />
        <span>{portalSettings.announcementText}</span>
      </div>
    </div>
  );
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 shrink-0 group">
      <div
        className={`bg-[#151b26] rounded-full flex items-center justify-center shrink-0 ring-1 ring-[#151b26]/10 ${SPRING_EASE} group-hover:scale-105 ${
          compact ? "h-9 w-9" : "h-10 w-10"
        }`}
      >
        <span className="font-display italic font-semibold text-[18px] text-[#d4bc8b] leading-none">
          M
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-medium text-[#151b26] tracking-[0.06em] ${
            compact ? "text-[18px]" : "text-[20px]"
          }`}
        >
          MEGAWORLD
        </span>
        <span className="text-[9px] font-medium text-[#785921] tracking-[0.26em] uppercase mt-0.5">
          RESIDENCES
        </span>
      </div>
    </Link>
  );
}

function HamburgerButton({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={open ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={open}
      className={`relative w-10 h-10 rounded-full flex items-center justify-center ring-1 cursor-pointer ${SPRING_EASE} ${
        open
          ? "bg-white/15 ring-white/25 text-white"
          : "bg-[#151b26]/[0.04] ring-[#151b26]/[0.08] text-[#151b26] hover:bg-[#151b26]/[0.08]"
      }`}
    >
      <span
        className={`absolute w-4 h-[1.25px] bg-current ${SPRING_EASE} ${
          open ? "rotate-45 translate-y-0" : "-translate-y-[3.5px]"
        }`}
      />
      <span
        className={`absolute w-4 h-[1.25px] bg-current ${SPRING_EASE} ${
          open ? "-rotate-45 translate-y-0" : "translate-y-[3.5px]"
        }`}
      />
    </button>
  );
}

function FullscreenNavOverlay({
  open,
  onClose,
  links,
  ctaHref,
  ctaLabel,
}: {
  open: boolean;
  onClose: () => void;
  links: { label: string; href: string; eyebrow: string }[];
  ctaHref: string;
  ctaLabel: string;
}) {
  const delays = [
    "delay-100",
    "delay-150",
    "delay-200",
    "delay-250",
    "delay-300",
    "delay-350",
  ];

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return (
    <div
      inert={!open}
      className={`fixed inset-0 z-40 backdrop-blur-3xl bg-[#151b26]/90 flex flex-col justify-between px-6 sm:px-14 py-8 ${SPRING_EASE} ${
        open
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      <div className="max-w-[1320px] w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-white/10 ring-1 ring-white/20 flex items-center justify-center">
            <span className="font-display italic font-semibold text-[18px] text-[#d4bc8b]">
              M
            </span>
          </div>
          <span className="font-display text-[20px] tracking-[0.06em] text-white">
            MEGAWORLD
          </span>
        </div>
        <HamburgerButton open={open} onToggle={onClose} />
      </div>

      <nav className="max-w-[1320px] w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12 my-auto py-8">
        {links.map((item, idx) => (
          <Link
            key={item.href + item.label}
            href={item.href}
            onClick={onClose}
            className={`group flex items-baseline justify-between border-b border-white/10 pb-4 ${SPRING_EASE} ${
              delays[idx % delays.length]
            } ${
              open ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
            }`}
          >
            <div>
              <span className="block text-[10px] uppercase tracking-[0.24em] text-[#d4bc8b] mb-1">
                {item.eyebrow}
              </span>
              <span
                className={`font-display text-[34px] sm:text-[46px] leading-none text-white group-hover:text-[#d4bc8b] ${SPRING_EASE}`}
              >
                {item.label}
              </span>
            </div>
            <span
              className={`w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white ${SPRING_EASE} group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:bg-[#b5945b]`}
            >
              <ArrowGlyph />
            </span>
          </Link>
        ))}
      </nav>

      <div className="max-w-[1320px] w-full mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-6">
        <p className="text-[12px] text-white/60 tracking-[0.04em]">
          Megaworld Corporation · Pioneering Live-Work-Play-Learn Townships Since 1989
        </p>
        <Link
          href={ctaHref}
          onClick={onClose}
          className={`group inline-flex items-center gap-3 rounded-full bg-[#b5945b] text-white pl-6 pr-2 py-2 text-[13px] font-medium self-start sm:self-auto active:scale-[0.98] ${SPRING_EASE} hover:bg-[#a3834c]`}
        >
          <span>{ctaLabel}</span>
          <span
            className={`w-8 h-8 rounded-full bg-white/20 flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105`}
          >
            <ArrowGlyph />
          </span>
        </Link>
      </div>
    </div>
  );
}

export function PublicHeader() {
  const {
    authUser,
    userRole,
    userName,
    userInitials,
    savedSlugs,
    setShortlistOpen,
    signOut,
  } = usePortal();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isStaff = userRole === "admin" || userRole === "agent";

  const publicLinks = [
    { label: "Properties", href: "/properties" },
    { label: "Townships", href: "/townships" },
    { label: "Residences", href: "/dashboard" },
    { label: "About", href: "/#featured" },
    { label: "Contact", href: "/support" },
  ];

  const overlayLinks = [
    { eyebrow: "Collection", label: "Properties", href: "/properties" },
    { eyebrow: "Estates", label: "Townships", href: "/townships" },
    { eyebrow: "Portal", label: "Residences", href: "/dashboard" },
    { eyebrow: "Portfolio", label: "My Account", href: "/account" },
    { eyebrow: "Concierge", label: "Specialist", href: "/support" },
    { eyebrow: "Finance", label: "Payments", href: "/payment" },
  ];

  return (
    <>
      <AnnouncementBar />
      <div className="sticky top-0 pt-5 z-30 w-full px-4 pointer-events-none">
        <header className="pointer-events-auto mx-auto w-fit max-w-full rounded-full bg-[#fdfbf7]/85 backdrop-blur-2xl ring-1 ring-[#151b26]/[0.08] shadow-[0_20px_50px_-15px_rgba(21,27,38,0.1)] px-3 sm:px-4 py-2 flex items-center gap-3 sm:gap-8">
          <BrandLogo compact />

          <nav className="hidden lg:flex items-center gap-6 text-[13px]">
            {publicLinks.map((item) => {
              const isActive =
                item.href !== "/#featured" && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${SPRING_EASE} ${
                    isActive
                      ? "font-medium text-[#785921]"
                      : "font-normal text-[#5b6472] hover:text-[#151b26]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {savedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => setShortlistOpen(true)}
                aria-label="Open saved shortlist"
                className={`relative rounded-full ring-1 ring-[#151b26]/[0.08] bg-[#151b26]/[0.03] h-9 w-9 flex items-center justify-center text-[#151b26] hover:bg-[#151b26]/[0.07] cursor-pointer ${SPRING_EASE}`}
              >
                <Heart size={15} weight="fill" className="text-[#b5945b]" />
                <span className="absolute -top-1 -right-1 bg-[#b5945b] text-white text-[10px] font-medium rounded-full w-4 h-4 flex items-center justify-center">
                  {savedSlugs.length}
                </span>
              </button>
            )}

            {authUser ? (
              <div className="flex items-center gap-1.5">
                {isStaff && (
                  <Link
                    href="/admin"
                    className={`rounded-full bg-[#b5945b] text-white px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap hover:bg-[#a3834c] ${SPRING_EASE}`}
                  >
                    {userRole === "admin" ? "Admin Console" : "Agent Desk"}
                  </Link>
                )}
                <Link
                  href="/account"
                  aria-label="Open Buyer Account"
                  className={`flex items-center gap-2 rounded-full bg-[#151b26]/[0.04] ring-1 ring-[#151b26]/[0.08] p-1 sm:pl-1.5 sm:pr-3.5 sm:py-1 hover:bg-[#151b26]/[0.08] ${SPRING_EASE}`}
                >
                  <span className="bg-[#e8dcc4] text-[#151b26] h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold">
                    {userInitials}
                  </span>
                  <span className="hidden sm:inline text-[12px] font-medium text-[#151b26] whitespace-nowrap">
                    {userName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                  title="Sign out"
                  className={`h-9 w-9 rounded-full ring-1 ring-[#151b26]/[0.08] bg-[#151b26]/[0.03] flex items-center justify-center text-[#5b6472] hover:text-[#151b26] hover:bg-[#151b26]/[0.08] cursor-pointer ${SPRING_EASE}`}
                >
                  <SignOut size={15} weight="light" />
                </button>
              </div>
            ) : (
              <Link
                href="/sign-in"
                className={`group inline-flex items-center gap-3 whitespace-nowrap shrink-0 rounded-full bg-[#151b26] text-white pl-5 pr-1.5 py-1.5 text-[13px] font-medium active:scale-[0.98] ${SPRING_EASE} hover:bg-[#232c3d]`}
              >
                <span>Sign In</span>
                <span
                  className={`w-7 h-7 rounded-full bg-white/15 flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
                >
                  <ArrowGlyph />
                </span>
              </Link>
            )}

            <HamburgerButton
              open={menuOpen}
              onToggle={() => setMenuOpen((prev) => !prev)}
            />
          </div>
        </header>
      </div>

      <FullscreenNavOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={overlayLinks}
        ctaHref={authUser ? "/dashboard" : "/sign-in"}
        ctaLabel={authUser ? "Open Buyer Dashboard" : "Enter Customer Portal"}
      />
    </>
  );
}

export function AuthHeader({ mode }: { mode: "sign-in" | "register" }) {
  return (
    <div className="sticky top-0 pt-5 z-30 w-full px-4 pointer-events-none">
      <header className="pointer-events-auto mx-auto w-fit max-w-full rounded-full bg-[#fdfbf7]/85 backdrop-blur-2xl ring-1 ring-[#151b26]/[0.08] shadow-[0_20px_50px_-15px_rgba(21,27,38,0.1)] px-3 sm:px-5 py-2 flex items-center gap-3 sm:gap-10">
        <BrandLogo compact />
        <div className="text-[12px] sm:text-[13px] flex items-center gap-2 shrink-0">
          {mode === "sign-in" ? (
            <>
              <span className="hidden sm:inline text-[#5b6472]">
                New to Megaworld?
              </span>
              <Link
                href="/register"
                className={`group inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#151b26]/[0.05] ring-1 ring-[#151b26]/10 pl-3.5 sm:pl-4 pr-1.5 py-1.5 font-medium text-[#151b26] hover:bg-[#151b26] hover:text-white active:scale-[0.98] ${SPRING_EASE}`}
              >
                <span className="sm:hidden">Register</span>
                <span className="hidden sm:inline">Create an account</span>
                <span
                  className={`w-6 h-6 rounded-full bg-black/5 group-hover:bg-white/15 flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105`}
                >
                  <ArrowGlyph />
                </span>
              </Link>
            </>
          ) : (
            <>
              <span className="hidden sm:inline text-[#5b6472]">
                Already have an account?
              </span>
              <Link
                href="/sign-in"
                className={`group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-full bg-[#151b26]/[0.05] ring-1 ring-[#151b26]/10 pl-4 pr-1.5 py-1.5 font-medium text-[#151b26] hover:bg-[#151b26] hover:text-white active:scale-[0.98] ${SPRING_EASE}`}
              >
                <span>Sign in</span>
                <span
                  className={`w-6 h-6 rounded-full bg-black/5 group-hover:bg-white/15 flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105`}
                >
                  <ArrowGlyph />
                </span>
              </Link>
            </>
          )}
        </div>
      </header>
    </div>
  );
}

export type PortalNavKey =
  | "discover"
  | "properties"
  | "townships"
  | "reservations"
  | "account"
  | "support"
  | "payments";

export function PortalHeader({
  active,
  showHeart = true,
  showSupportLinks = false,
}: {
  active: PortalNavKey;
  showHeart?: boolean;
  showSupportLinks?: boolean;
}) {
  const {
    authUser,
    userRole,
    signOut,
    userName,
    userInitials,
    savedSlugs,
    setShortlistOpen,
  } = usePortal();
  const [menuOpen, setMenuOpen] = useState(false);
  const isStaff = userRole === "admin" || userRole === "agent";

  const navItems: { key: PortalNavKey; label: string; href: string }[] = [
    { key: "discover", label: "Discover", href: "/dashboard" },
    { key: "properties", label: "Properties", href: "/properties" },
    { key: "townships", label: "Townships", href: "/townships" },
    { key: "reservations", label: "Reservations", href: "/reservations" },
    { key: "account", label: "Account", href: "/account" },
    ...(showSupportLinks || active === "support" || active === "payments"
      ? [
          { key: "support" as const, label: "Support", href: "/support" },
          { key: "payments" as const, label: "Payments", href: "/payment" },
        ]
      : []),
  ];

  const overlayLinks = [
    { eyebrow: "Overview", label: "Discover", href: "/dashboard" },
    { eyebrow: "Collection", label: "Properties", href: "/properties" },
    { eyebrow: "Estates", label: "Townships", href: "/townships" },
    { eyebrow: "Unit Booking", label: "Reservations", href: "/reservations" },
    { eyebrow: "Portfolio", label: "My Account", href: "/account" },
    { eyebrow: "Finance", label: "Payments", href: "/payment" },
  ];

  return (
    <>
      <AnnouncementBar />
      <div className="sticky top-0 pt-5 z-30 w-full px-4 pointer-events-none">
        <header className="pointer-events-auto mx-auto w-fit max-w-full rounded-full bg-[#fdfbf7]/85 backdrop-blur-2xl ring-1 ring-[#151b26]/[0.08] shadow-[0_20px_50px_-15px_rgba(21,27,38,0.1)] px-3 sm:px-4 py-2 flex items-center gap-3 sm:gap-7">
          <BrandLogo compact />

          <nav className="hidden lg:flex items-center gap-1.5 text-[13px]">
            {navItems.map((item) => {
              const isActive = item.key === active;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-full ${SPRING_EASE} ${
                    isActive
                      ? "bg-[#151b26] text-white font-medium"
                      : "text-[#5b6472] hover:text-[#151b26] hover:bg-[#151b26]/[0.04]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {showHeart && (
              <button
                type="button"
                onClick={() => setShortlistOpen(true)}
                aria-label="Open saved properties shortlist"
                title="Saved shortlist"
                className={`relative rounded-full ring-1 ring-[#151b26]/[0.08] bg-[#151b26]/[0.03] h-9 w-9 flex items-center justify-center text-[#151b26] hover:bg-[#151b26]/[0.07] cursor-pointer ${SPRING_EASE}`}
              >
                <Heart
                  size={15}
                  weight={savedSlugs.length > 0 ? "fill" : "light"}
                  className={savedSlugs.length > 0 ? "text-[#b5945b]" : ""}
                />
                {savedSlugs.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#b5945b] text-white text-[10px] font-medium rounded-full w-4 h-4 flex items-center justify-center">
                    {savedSlugs.length}
                  </span>
                )}
              </button>
            )}

            {authUser ? (
              <div className="flex items-center gap-1.5">
                {isStaff && (
                  <Link
                    href="/admin"
                    className={`rounded-full bg-[#b5945b] text-white px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-[12px] font-medium whitespace-nowrap hover:bg-[#a3834c] ${SPRING_EASE}`}
                  >
                    <span className="sm:hidden">Desk</span>
                    <span className="hidden sm:inline">
                      {userRole === "admin" ? "Admin Console" : "Agent Desk"}
                    </span>
                  </Link>
                )}
                <Link
                  href="/account"
                  aria-label="Open Buyer Account"
                  className={`flex items-center gap-2 rounded-full bg-[#151b26]/[0.03] ring-1 ring-[#151b26]/[0.07] p-1 sm:pl-1.5 sm:pr-3.5 sm:py-1 hover:bg-[#151b26]/[0.07] ${SPRING_EASE}`}
                >
                  <div className="bg-[#e8dcc4] text-[#151b26] h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold">
                    {userInitials}
                  </div>
                  <span className="hidden sm:inline text-[12px] font-medium text-[#151b26] whitespace-nowrap">
                    {userName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                  title="Sign out"
                  className={`hidden sm:flex h-9 w-9 rounded-full ring-1 ring-[#151b26]/[0.08] bg-[#151b26]/[0.03] items-center justify-center text-[#5b6472] hover:text-[#151b26] hover:bg-[#151b26]/[0.08] cursor-pointer ${SPRING_EASE}`}
                >
                  <SignOut size={15} weight="light" />
                </button>
              </div>
            ) : (
              <Link
                href="/sign-in"
                title="Sign in to sync your shortlist and reservations"
                className={`flex items-center gap-2 rounded-full bg-[#151b26]/[0.03] ring-1 ring-[#151b26]/[0.07] pl-1.5 pr-3 py-1 hover:bg-[#151b26]/[0.07] ${SPRING_EASE}`}
              >
                <div className="bg-[#e8dcc4] text-[#151b26] h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold">
                  {userInitials}
                </div>
                <span className="text-[12px] font-medium text-[#151b26] whitespace-nowrap">
                  Sign In
                </span>
              </Link>
            )}

            <HamburgerButton
              open={menuOpen}
              onToggle={() => setMenuOpen((prev) => !prev)}
            />
          </div>
        </header>
      </div>

      <FullscreenNavOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={overlayLinks}
        ctaHref="/reservations"
        ctaLabel="Continue Reservation"
      />
    </>
  );
}

export function DarkFooter() {
  return (
    <footer className="w-full bg-[#0e131b] text-white py-20 mt-auto">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-10">
        <div>
          <span className="inline-block text-[10px] uppercase tracking-[0.26em] text-[#d4bc8b] mb-3">
            36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City
          </span>
          <p className="font-display text-[36px] sm:text-[42px] leading-none text-white">
            MEGAWORLD <span className="italic text-[#d4bc8b]">Residences</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[13px] text-white/65">
          <Link href="/properties" className={`hover:text-white ${SPRING_EASE}`}>
            Properties
          </Link>
          <Link href="/townships" className={`hover:text-white ${SPRING_EASE}`}>
            Townships
          </Link>
          <Link href="/support" className={`hover:text-white ${SPRING_EASE}`}>
            Specialist
          </Link>
          <span className="text-white/55">+63 (02) 8888-6342</span>
          <span className="text-white/55">customerservice@megaworldcorp.com</span>
          <span className="text-white/40">© 2026 Megaworld Corporation</span>
        </div>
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
    <footer className="w-full border-t border-[#151b26]/[0.07] bg-[#fdfbf7] mt-auto">
      <div
        className={`${maxWidthClass} mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#5b6472]`}
      >
        <span className="tracking-[0.18em] uppercase font-medium text-[#151b26]">
          Megaworld Residences
        </span>
        <span>{rightText}</span>
      </div>
    </footer>
  );
}
