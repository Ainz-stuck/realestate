"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePortal } from "@/components/portal-provider";
import { formatPeso } from "@/lib/portal-data";
import { BezelCard, MagneticLink, SPRING_EASE } from "@/components/luxury-primitives";
import {
  CalendarBlank,
  ChatCircle,
  ClipboardText,
  CreditCard,
  UsersThree,
} from "@/components/portal-icons";

interface OverviewResponse {
  role: "admin" | "agent";
  kpis: Record<string, number>;
  recentReservations?: {
    id: string;
    reference_no: string;
    property_slug: string;
    unit_id: string;
    unit_price: number;
    status: string;
    created_at: string;
    first_name?: string;
    last_name?: string;
    units?: { unit_code?: string } | { unit_code?: string }[] | null;
  }[];
  recentInquiries?: {
    id: string;
    customer_name: string;
    property_slug: string;
    assigned_agent_id: string | null;
    status: string;
    priority: string;
    last_message_preview: string;
    updated_at: string;
  }[];
  recentViewings?: {
    id: string;
    property_slug: string;
    preferred_date: string;
    preferred_time: string;
    visit_mode: string;
    status: string;
  }[];
  agents?: {
    id: string;
    first_name: string;
    last_name: string;
    agent_title: string;
    agent_online: boolean;
    is_active: boolean;
  }[];
  auditLogs?: {
    id: string;
    actor_name: string;
    action: string;
    summary: string;
    created_at: string;
  }[];
}

export default function AdminOverviewPage() {
  const { userName, userRole, properties } = usePortal();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/overview")
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load dashboard.");
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load overview.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isAdmin = userRole === "admin";
  const firstName = userName.split(/\s+/)[0] || "Team";
  const propName = (slug: string) =>
    properties.find((p) => p.slug === slug)?.name ?? slug;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] sm:text-[44px] leading-[1.06] text-[#151b26]">
            {isAdmin ? "Operations " : "Specialist Desk, "}
            <span className="italic text-[#785921]">
              {isAdmin ? "Overview" : `${firstName}.`}
            </span>
          </h1>
          <p className="text-[14px] text-[#5b6472] mt-1">
            {isAdmin
              ? "Live view across customer reservations, payments, agent inquiries, and catalog inventory."
              : "Your live customer inquiry queue, scheduled viewings, and assigned reservations."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <MagneticLink href="/admin/inquiries" variant="primary">
            Open Live Inbox
          </MagneticLink>
          {isAdmin && (
            <MagneticLink href="/admin/properties" variant="outline">
              Manage Catalog
            </MagneticLink>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/35 p-4 text-[13px] text-[#785921]">
          {error}
        </div>
      )}

      {/* KPI Row */}
      {isAdmin ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <BezelCard variant="dark" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#d4bc8b]">
                Reservation Pipeline
              </span>
              <ClipboardText size={18} weight="light" className="text-[#d4bc8b]" />
            </div>
            <p className="font-price text-[28px] leading-none text-white mb-2">
              {loading ? "..." : formatPeso(data?.kpis.pipelineValue ?? 0)}
            </p>
            <p className="text-[12px] text-white/65">
              {data?.kpis.pendingReservations ?? 0} pending verification
            </p>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Pending Payments
              </span>
              <CreditCard size={18} weight="light" className="text-[#785921]" />
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.pendingPayments ?? 0}
            </p>
            <Link
              href="/admin/payments"
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              Verify payment proofs →
            </Link>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Unassigned Inquiries
              </span>
              <ChatCircle size={18} weight="light" className="text-[#785921]" />
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.unassignedInquiries ?? 0}
            </p>
            <p className="text-[12px] text-[#5b6472]">
              {data?.kpis.openInquiries ?? 0} total open threads
            </p>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Agents Online
              </span>
              <UsersThree size={18} weight="light" className="text-[#785921]" />
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading
                ? "..."
                : `${data?.kpis.onlineAgents ?? 0} / ${data?.kpis.totalAgents ?? 0}`}
            </p>
            <p className="text-[12px] text-[#5b6472]">
              {data?.kpis.upcomingViewings ?? 0} upcoming viewings
            </p>
          </BezelCard>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <BezelCard variant="dark" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#d4bc8b]">
                My Active Threads
              </span>
              <ChatCircle size={18} weight="light" className="text-[#d4bc8b]" />
            </div>
            <p className="font-price text-[30px] leading-none text-white mb-2">
              {loading ? "..." : data?.kpis.myOpenThreads ?? 0}
            </p>
            <Link
              href="/admin/inquiries"
              className="text-[12px] text-[#d4bc8b] hover:underline"
            >
              Reply to customers →
            </Link>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Unassigned Queue
              </span>
              <ChatCircle size={18} weight="light" className="text-[#785921]" />
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.unassignedInquiries ?? 0}
            </p>
            <p className="text-[12px] text-[#5b6472]">Available to claim now</p>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                My Viewings
              </span>
              <CalendarBlank size={18} weight="light" className="text-[#785921]" />
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.myUpcomingViewings ?? 0}
            </p>
            <Link
              href="/admin/viewings"
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              Manage schedule →
            </Link>
          </BezelCard>

          <BezelCard variant="light" innerClassName="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#785921]">
                Assigned Reservations
              </span>
              <ClipboardText size={18} weight="light" className="text-[#785921]" />
            </div>
            <p className="font-price text-[30px] leading-none text-[#151b26] mb-2">
              {loading ? "..." : data?.kpis.myAssignedReservations ?? 0}
            </p>
            <Link
              href="/admin/reservations"
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              View reservations →
            </Link>
          </BezelCard>
        </div>
      )}

      {/* Lower Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <BezelCard
          variant="light"
          className="lg:col-span-7"
          innerClassName="p-6 sm:p-7"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-[26px] text-[#151b26]">
              Latest Customer Inquiries
            </h2>
            <Link
              href="/admin/inquiries"
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              Open Inbox →
            </Link>
          </div>
          {!data?.recentInquiries?.length ? (
            <p className="text-[13px] text-[#5b6472] py-8 text-center">
              No customer inquiries yet. New messages from `/support` will stream here in real time.
            </p>
          ) : (
            <div className="divide-y divide-[#151b26]/[0.07]">
              {data.recentInquiries.map((thread) => (
                <Link
                  key={thread.id}
                  href={`/admin/inquiries?thread=${thread.id}`}
                  className={`py-3.5 flex items-center justify-between gap-4 hover:bg-[#fdfbf7] px-2 rounded-xl ${SPRING_EASE}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-[13px] font-semibold text-[#151b26] truncate">
                        {thread.customer_name || "Buyer"}
                      </p>
                      <span className="rounded-full bg-[#f8f4ec] px-2.5 py-0.5 text-[10px] font-medium text-[#785921]">
                        {propName(thread.property_slug)}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#5b6472] truncate">
                      {thread.last_message_preview || "New consultation thread"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shrink-0 ${
                      !thread.assigned_agent_id
                        ? "bg-[#f8efdc] text-[#785921]"
                        : thread.status === "Resolved"
                        ? "bg-[#efeee9] text-[#5b6472]"
                        : "bg-[#eef4ee] text-[#5b6d5b]"
                    }`}
                  >
                    {!thread.assigned_agent_id ? "Unassigned" : thread.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </BezelCard>

        <BezelCard
          variant="light"
          className="lg:col-span-5"
          innerClassName="p-6 sm:p-7"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-[26px] text-[#151b26]">
              {isAdmin ? "Recent Reservations" : "Upcoming Viewings"}
            </h2>
            <Link
              href={isAdmin ? "/admin/reservations" : "/admin/viewings"}
              className="text-[12px] font-medium text-[#785921] hover:underline"
            >
              View All →
            </Link>
          </div>
          {isAdmin ? (
            !data?.recentReservations?.length ? (
              <p className="text-[13px] text-[#5b6472] py-8 text-center">
                No reservation requests recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[#151b26]/[0.07]">
                {data.recentReservations.map((res) => (
                  <div
                    key={res.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#151b26] truncate">
                        {res.reference_no} · {propName(res.property_slug)}
                      </p>
                      <p className="text-[12px] text-[#5b6472]">
                        Unit{" "}
                        {(Array.isArray(res.units)
                          ? res.units[0]?.unit_code
                          : res.units?.unit_code) ?? res.unit_id}{" "}
                        ·{" "}
                        <span className="font-price text-[#151b26]">
                          {formatPeso(Number(res.unit_price) || 0)}
                        </span>
                      </p>
                    </div>
                    <span className="rounded-full bg-[#f8f4ec] px-2.5 py-1 text-[10px] font-medium text-[#785921] shrink-0">
                      {res.status}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : !data?.recentViewings?.length ? (
            <p className="text-[13px] text-[#5b6472] py-8 text-center">
              No viewings assigned to you yet.
            </p>
          ) : (
            <div className="divide-y divide-[#151b26]/[0.07]">
              {data.recentViewings.map((v) => (
                <div
                  key={v.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-[#151b26]">
                      {propName(v.property_slug)}
                    </p>
                    <p className="text-[12px] text-[#5b6472]">
                      {v.preferred_date} · {v.preferred_time} ({v.visit_mode})
                    </p>
                  </div>
                  <span className="rounded-full bg-[#eef4ee] px-2.5 py-1 text-[10px] font-medium text-[#5b6d5b]">
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </BezelCard>
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <BezelCard
            variant="light"
            className="lg:col-span-5"
            innerClassName="p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[24px] text-[#151b26]">
                Specialist Roster
              </h2>
              <Link
                href="/admin/users"
                className="text-[12px] font-medium text-[#785921] hover:underline"
              >
                Manage Agents →
              </Link>
            </div>
            {!data?.agents?.length ? (
              <p className="text-[13px] text-[#5b6472] py-6">
                No agent accounts yet. Create your first specialist in Agents &amp; Customers.
              </p>
            ) : (
              <div className="space-y-3">
                {data.agents.map((ag) => (
                  <div
                    key={ag.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] px-4 py-3"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#151b26]">
                        {`${ag.first_name} ${ag.last_name}`.trim() || "Agent"}
                      </p>
                      <p className="text-[11px] text-[#5b6472]">{ag.agent_title}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        ag.agent_online
                          ? "bg-[#eef4ee] text-[#5b6d5b]"
                          : "bg-[#efeee9] text-[#5b6472]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          ag.agent_online ? "bg-[#5b6d5b]" : "bg-[#b5945b]"
                        }`}
                      />
                      {ag.agent_online ? "Online" : "Away"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>

          <BezelCard
            variant="light"
            className="lg:col-span-7"
            innerClassName="p-6 sm:p-7"
          >
            <h2 className="font-display text-[24px] text-[#151b26] mb-4">
              Audit Activity
            </h2>
            {!data?.auditLogs?.length ? (
              <p className="text-[13px] text-[#5b6472] py-6">
                Administrative actions will be logged here automatically.
              </p>
            ) : (
              <div className="divide-y divide-[#151b26]/[0.07]">
                {data.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex items-start justify-between gap-4 text-[12px]"
                  >
                    <div>
                      <p className="font-medium text-[#151b26]">{log.summary}</p>
                      <p className="text-[#5b6472]">
                        {log.actor_name} · {log.action}
                      </p>
                    </div>
                    <span className="text-[#5b6472] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </BezelCard>
        </div>
      )}
    </div>
  );
}
