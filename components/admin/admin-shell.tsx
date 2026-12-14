"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { SPRING_EASE, ArrowGlyph } from "@/components/luxury-primitives";
import {
  Buildings,
  CalendarBlank,
  ChartBar,
  ChatCircle,
  ClipboardText,
  CreditCard,
  GearSix,
  GridFour,
  HouseLine,
  SignOut,
  UsersThree,
  X,
} from "@/components/portal-icons";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authUser, authLoading, userRole, userName, userInitials, signOut } =
    usePortal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [agentOnline, setAgentOnline] = useState(true);
  const [togglingOnline, setTogglingOnline] = useState(false);
  const [unassignedCount, setUnassignedCount] = useState(0);

  const isAdmin = userRole === "admin";

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) return;

    let cancelled = false;

    const loadHeaderMeta = async () => {
      try {
        const [profileRes, unassignedRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("agent_online")
            .eq("id", authUser.id)
            .maybeSingle(),
          supabase
            .from("support_threads")
            .select("id", { count: "exact", head: true })
            .is("assigned_agent_id", null)
            .eq("status", "Open"),
        ]);
        if (cancelled) return;
        if (profileRes.data) {
          setAgentOnline(Boolean(profileRes.data.agent_online));
        }
        setUnassignedCount(unassignedRes.count ?? 0);
      } catch {
        // Ignore if schema not yet applied
      }
    };

    void loadHeaderMeta();

    const channel = supabase
      .channel("admin-shell-badge")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "support_threads" },
        () => {
          void loadHeaderMeta();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [authUser]);

  const handleToggleOnline = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) return;
    const next = !agentOnline;
    setAgentOnline(next);
    setTogglingOnline(true);
    try {
      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ agent_online: next, updated_at: new Date().toISOString() })
        .eq("id", authUser.id);
      if (updateErr) {
        setAgentOnline(!next);
        return;
      }
      if (next) {
        const { error: rpcErr } = await supabase.rpc("auto_assign_waiting_threads");
        if (!rpcErr) {
          const { count } = await supabase
            .from("support_threads")
            .select("id", { count: "exact", head: true })
            .is("assigned_agent_id", null)
            .eq("status", "Open");
          setUnassignedCount(count ?? 0);
        }
      }
    } finally {
      setTogglingOnline(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/sign-in");
  };

  const deskNav: NavItem[] = [
    { label: "Overview", href: "/admin", icon: <ChartBar size={18} weight="light" /> },
    {
      label: "Inquiries Inbox",
      href: "/admin/inquiries",
      icon: <ChatCircle size={18} weight="light" />,
      badge: unassignedCount,
    },
    {
      label: "Scheduled Viewings",
      href: "/admin/viewings",
      icon: <CalendarBlank size={18} weight="light" />,
    },
    {
      label: "Reservations",
      href: "/admin/reservations",
      icon: <ClipboardText size={18} weight="light" />,
    },
  ];

  const controlNav: NavItem[] = [
    {
      label: "Properties",
      href: "/admin/properties",
      icon: <HouseLine size={18} weight="light" />,
    },
    {
      label: "Townships",
      href: "/admin/townships",
      icon: <Buildings size={18} weight="light" />,
    },
    {
      label: "Unit Inventory",
      href: "/admin/inventory",
      icon: <GridFour size={18} weight="light" />,
    },
    {
      label: "Payments",
      href: "/admin/payments",
      icon: <CreditCard size={18} weight="light" />,
    },
    {
      label: "Agents & Customers",
      href: "/admin/users",
      icon: <UsersThree size={18} weight="light" />,
    },
    {
      label: "Portal Settings",
      href: "/admin/settings",
      icon: <GearSix size={18} weight="light" />,
    },
  ];

  const isNavActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const activeNavLabel =
    [...deskNav, ...controlNav].find((item) => isNavActive(item.href))?.label ??
    "Overview";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#151b26] text-white border-r border-white/[0.07]">
      <div className="px-6 py-6 border-b border-white/[0.08] flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div
            className={`h-9 w-9 rounded-full bg-white/[0.08] ring-1 ring-[#d4bc8b]/45 flex items-center justify-center shrink-0 ${SPRING_EASE} group-hover:scale-105`}
          >
            <span className="font-display italic font-semibold text-[18px] text-[#d4bc8b] leading-none">
              M
            </span>
          </div>
          <div className="leading-none">
            <p className="font-display text-[18px] tracking-[0.06em] text-white">
              MEGAWORLD
            </p>
            <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#d4bc8b] mt-0.5">
              {isAdmin ? "Admin Console" : "Agent Desk"}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className={`lg:hidden w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer ${SPRING_EASE}`}
        >
          <X size={16} weight="light" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3.5 py-6 space-y-6">
        <div>
          <p className="px-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45 mb-2.5">
            Operations Desk
          </p>
          <div className="space-y-1">
            {deskNav.map((item, idx) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{ transitionDelay: mobileOpen ? `${idx * 40}ms` : "0ms" }}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-[13px] ${SPRING_EASE} ${
                    active
                      ? "bg-[#b5945b] text-white font-medium ring-1 ring-[#d4bc8b]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                      : "text-white/70 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-white/25 text-white"
                          : "bg-[#b5945b] text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : (
                    active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white/90 shrink-0" />
                    )
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {isAdmin && (
          <div>
            <p className="px-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45 mb-2.5">
              Customer Portal Control
            </p>
            <div className="space-y-1">
              {controlNav.map((item, idx) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    style={{
                      transitionDelay: mobileOpen ? `${(idx + 4) * 35}ms` : "0ms",
                    }}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-[13px] ${SPRING_EASE} ${
                      active
                        ? "bg-[#b5945b] text-white font-medium ring-1 ring-[#d4bc8b]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                        : "text-white/70 hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white/90 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-white/[0.08] space-y-2.5">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-2xl bg-white/[0.03] ring-1 ring-white/[0.06]">
          <div className="h-8 w-8 rounded-full bg-[#e8dcc4] text-[#151b26] flex items-center justify-center text-[11px] font-semibold shrink-0">
            {userInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium text-white truncate">
              {userName}
            </p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#d4bc8b]">
              {userRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className={`w-full flex items-center justify-center gap-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] active:scale-[0.98] py-2 text-[12px] text-white/85 cursor-pointer ${SPRING_EASE}`}
        >
          <SignOut size={15} weight="light" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] flex bg-[#fdfbf7] text-[#151b26]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-[100dvh]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-3xl"
          />
          <aside className="relative z-10 w-[276px] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Detached Fluid Island Command Bar */}
        <header className="sticky top-4 z-30 mx-4 sm:mx-8 mt-4 mb-2">
          <div className="max-w-[1380px] mx-auto rounded-full bg-white/85 backdrop-blur-2xl ring-1 ring-[#151b26]/[0.08] shadow-[0_20px_50px_-24px_rgba(21,27,38,0.12)] px-4 sm:px-5 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close admin navigation" : "Open admin navigation"}
                aria-expanded={mobileOpen}
                className={`lg:hidden relative w-9 h-9 rounded-full bg-[#151b26]/[0.05] hover:bg-[#151b26]/[0.09] flex items-center justify-center text-[#151b26] cursor-pointer shrink-0 ${SPRING_EASE}`}
              >
                <span
                  className={`absolute w-4 h-[1.25px] bg-current ${SPRING_EASE} ${
                    mobileOpen ? "rotate-45 translate-y-0" : "-translate-y-[3px]"
                  }`}
                />
                <span
                  className={`absolute w-4 h-[1.25px] bg-current ${SPRING_EASE} ${
                    mobileOpen ? "-rotate-45 translate-y-0" : "translate-y-[3px]"
                  }`}
                />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <span className="hidden sm:inline text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#785921] shrink-0">
                  Operations
                </span>
                <span className="hidden sm:inline text-[#151b26]/25 text-[11px] shrink-0" aria-hidden="true">
                  /
                </span>
                <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#151b26] truncate">
                  {activeNavLabel}
                </span>
                <span className="hidden md:inline-flex rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#785921] shrink-0">
                  {isAdmin ? "Super Admin" : "Property Agent"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isAdmin && (
                <button
                  type="button"
                  disabled={togglingOnline}
                  onClick={() => void handleToggleOnline()}
                  className={`rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 text-[12px] font-medium ring-1 cursor-pointer whitespace-nowrap active:scale-[0.98] ${SPRING_EASE} ${
                    agentOnline
                      ? "bg-[#eef4ee] ring-[#5b6d5b]/30 text-[#3f573f]"
                      : "bg-[#fdfbf7] ring-[#151b26]/12 text-[#5b6472]"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      agentOnline ? "bg-[#5b6d5b]" : "bg-[#b5945b]"
                    }`}
                  />
                  <span>{agentOnline ? "Desk Online" : "Desk Away"}</span>
                </button>
              )}

              <Link
                href="/"
                className={`group inline-flex items-center gap-2 rounded-full bg-[#151b26]/[0.04] ring-1 ring-[#151b26]/12 hover:ring-[#151b26] pl-3 sm:pl-4 pr-1.5 py-1 text-[12px] font-medium text-[#151b26] whitespace-nowrap active:scale-[0.98] ${SPRING_EASE}`}
              >
                <span className="sm:hidden">Portal</span>
                <span className="hidden sm:inline">Customer Site</span>
                <span
                  className={`w-6 h-6 rounded-full bg-[#151b26] text-white flex items-center justify-center ${SPRING_EASE} group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
                >
                  <ArrowGlyph />
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 pt-6 pb-16 sm:pt-10 sm:pb-24 max-w-[1380px] w-full mx-auto">
          {authLoading ? (
            <div className="py-20 text-center text-[14px] text-[#5b6472]">
              Loading staff workspace...
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
