"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BezelCard,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";
import { Plus, UsersThree, X } from "@/components/portal-icons";
import {
  AdminEmptyState,
  AdminFilterToolbar,
  AdminNoticeBanner,
  AdminPageHeader,
  AdminSummaryStrip,
} from "@/components/admin/admin-ui";

interface AgentRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: boolean;
  agent_title: string;
  agent_phone: string;
  agent_office: string;
  agent_hours: string;
  agent_online: boolean;
  openThreadsCount: number;
  upcomingViewingsCount: number;
  assignedProperties: { slug: string; name: string }[];
}

interface UserRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  preferred_location: string;
  role: "buyer" | "agent" | "admin";
  is_active: boolean;
}

export default function AdminUsersPage() {
  const [tab, setTab] = useState<"agents" | "users">("agents");
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agentTitle, setAgentTitle] = useState("Senior Property Specialist");
  const [agentPhone, setAgentPhone] = useState("+63 (02) 8888-6342");
  const [agentOffice, setAgentOffice] = useState(
    "36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City"
  );
  const [agentHours, setAgentHours] = useState("Mon - Sat · 8:00 AM - 6:00 PM");

  const loadAll = useCallback(async () => {
    const [agRes, usRes] = await Promise.all([
      fetch("/api/admin/agents"),
      fetch("/api/admin/users"),
    ]);
    if (agRes.ok) {
      const json = await agRes.json();
      setAgents(json.agents ?? []);
    }
    if (usRes.ok) {
      const json = await usRes.json();
      setUsers(json.users ?? []);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCreating(true);
    const res = await fetch("/api/admin/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        agentTitle,
        agentPhone,
        agentOffice,
        agentHours,
      }),
    });
    const json = await res.json().catch(() => null);
    setCreating(false);
    if (!res.ok) {
      setError(json?.error ?? "Unable to create agent account.");
      return;
    }
    setModalOpen(false);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setNotice(
      `Created agent account for ${json.name} (${json.email}). They can now sign in at /sign-in.`
    );
    await loadAll();
  };

  const handleUpdateUser = async (
    id: string,
    patch: { role?: string; isActive?: boolean }
  ) => {
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setError(json?.error ?? "Unable to update account.");
      return;
    }
    setNotice("Account permissions updated.");
    await loadAll();
  };

  const handleToggleAgentOnline = async (agent: AgentRecord) => {
    await fetch("/api/admin/agents", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: agent.id, agentOnline: !agent.agent_online }),
    });
    await loadAll();
  };

  const agentOnly = useMemo(
    () => agents.filter((a) => a.role === "agent"),
    [agents]
  );

  const metrics = useMemo(() => {
    const online = agentOnly.filter((a) => a.is_active && a.agent_online).length;
    const buyers = users.filter((u) => u.role === "buyer").length;
    const disabled = users.filter((u) => !u.is_active).length;
    return {
      agents: agentOnly.length,
      online,
      buyers,
      disabled,
    };
  }, [agentOnly, users]);

  const filteredAgents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return agentOnly;
    return agentOnly.filter(
      (a) =>
        `${a.first_name} ${a.last_name}`.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.agent_title.toLowerCase().includes(q)
    );
  }, [agentOnly, search]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Team & Access Control"
        title="Agents &"
        accent="Customers."
        subtitle="Onboard property specialists who answer live buyer inquiries and manage account roles across the portal."
        actions={
          <MagneticButton
            type="button"
            variant="primary"
            onClick={() => setModalOpen(true)}
          >
            <span className="inline-flex items-center gap-2">
              <Plus size={15} weight="light" />
              <span>Create Property Agent</span>
            </span>
          </MagneticButton>
        }
      />

      <AdminSummaryStrip
        items={[
          {
            label: "Property Agents",
            value: metrics.agents,
            hint: `${metrics.online} currently online`,
            tone: "dark",
          },
          {
            label: "Total Accounts",
            value: users.length,
            hint: "Profiles in Supabase",
            tone: "cream",
          },
          {
            label: "Registered Buyers",
            value: metrics.buyers,
            hint: "Customer role",
          },
          {
            label: "Disabled Accounts",
            value: metrics.disabled,
            hint: "Revoked access",
          },
        ]}
      />

      <AdminNoticeBanner
        message={notice}
        tone="success"
        onDismiss={() => setNotice("")}
      />
      <AdminNoticeBanner
        message={error}
        tone="error"
        onDismiss={() => setError("")}
      />

      <Reveal delay={80}>
        <BezelCard variant="light" innerClassName="p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab("agents")}
                className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                  tab === "agents"
                    ? "bg-[#151b26] text-white"
                    : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                }`}
              >
                Property Agents ({agentOnly.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("users")}
                className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
                  tab === "users"
                    ? "bg-[#151b26] text-white"
                    : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                }`}
              >
                All Accounts &amp; Roles ({users.length})
              </button>
            </div>
            <AdminFilterToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search name, email, or role..."
              countLabel={
                tab === "agents"
                  ? `${filteredAgents.length} agents`
                  : `${filteredUsers.length} accounts`
              }
            />
          </div>

          {tab === "agents" ? (
            filteredAgents.length === 0 ? (
              <AdminEmptyState
                icon={<UsersThree size={22} weight="light" />}
                title="No property agents found"
                description="Create a specialist account so team members can claim customer inquiries and viewings."
                actionLabel={search ? "Clear Search" : "Create Property Agent"}
                onAction={() => (search ? setSearch("") : setModalOpen(true))}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredAgents.map((agent) => (
                  <BezelCard
                    key={agent.id}
                    variant="cream"
                    innerClassName="p-6 space-y-4 h-full flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-[24px] leading-tight text-[#151b26] truncate">
                          {`${agent.first_name} ${agent.last_name}`.trim() || agent.email}
                        </h2>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#785921]">
                          {agent.agent_title}
                        </p>
                        <p className="text-[12px] text-[#5b6472] mt-1 truncate">
                          {agent.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleAgentOnline(agent)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer shrink-0 ${SPRING_EASE} ${
                          agent.agent_online
                            ? "bg-[#eef4ee] text-[#3f573f]"
                            : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472]"
                        }`}
                      >
                        {agent.agent_online ? "Online" : "Away"}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#151b26]/[0.08] text-[12px]">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#5b6472]">
                          Open Inquiries
                        </p>
                        <p className="font-price text-[20px] text-[#151b26]">
                          {agent.openThreadsCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#5b6472]">
                          Active Viewings
                        </p>
                        <p className="font-price text-[20px] text-[#151b26]">
                          {agent.upcomingViewingsCount}
                        </p>
                      </div>
                    </div>

                    <div className="text-[12px] text-[#5b6472]">
                      <p>{agent.agent_phone}</p>
                      <p>{agent.agent_hours}</p>
                    </div>
                  </BezelCard>
                ))}
              </div>
            )
          ) : filteredUsers.length === 0 ? (
            <AdminEmptyState
              icon={<UsersThree size={22} weight="light" />}
              title="No matching accounts"
              description="Try clearing your search filter to inspect all registered portal accounts."
              actionLabel="Clear Search"
              onAction={() => setSearch("")}
            />
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#151b26]/[0.08] text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                      <th className="py-3 pr-4">Account</th>
                      <th className="py-3 pr-4">Mobile</th>
                      <th className="py-3 pr-4">Role</th>
                      <th className="py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#151b26]/[0.06]">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[#fdfbf7]">
                        <td className="py-4 pr-4">
                          <p className="font-semibold text-[#151b26]">
                            {`${u.first_name} ${u.last_name}`.trim() || "Unnamed"}
                          </p>
                          <p className="text-[11px] text-[#5b6472]">{u.email}</p>
                        </td>
                        <td className="py-4 pr-4 text-[#5b6472]">{u.mobile || "-"}</td>
                        <td className="py-4 pr-4">
                          <select
                            aria-label={`Role for ${u.email}`}
                            value={u.role}
                            onChange={(e) =>
                              void handleUpdateUser(u.id, { role: e.target.value })
                            }
                            className="h-9 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[12px] font-medium capitalize"
                          >
                            <option value="buyer">Buyer</option>
                            <option value="agent">Agent</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              void handleUpdateUser(u.id, { isActive: !u.is_active })
                            }
                            className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                              u.is_active
                                ? "bg-[#eef4ee] text-[#3f573f]"
                                : "bg-[#f8e6e4] text-[#9f2f2f]"
                            }`}
                          >
                            {u.is_active ? "Active" : "Disabled"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden space-y-3.5">
                {filteredUsers.map((u) => (
                  <div
                    key={`mob-${u.id}`}
                    className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.08] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#151b26] truncate">
                          {`${u.first_name} ${u.last_name}`.trim() || "Unnamed"}
                        </p>
                        <p className="text-[11px] text-[#5b6472] truncate">{u.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateUser(u.id, { isActive: !u.is_active })
                        }
                        className={`rounded-full px-3 py-1 text-[10px] font-semibold cursor-pointer shrink-0 ${
                          u.is_active
                            ? "bg-[#eef4ee] text-[#3f573f]"
                            : "bg-[#f8e6e4] text-[#9f2f2f]"
                        }`}
                      >
                        {u.is_active ? "Active" : "Disabled"}
                      </button>
                    </div>
                    <select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      onChange={(e) =>
                        void handleUpdateUser(u.id, { role: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[12px] font-medium capitalize"
                    >
                      <option value="buyer">Buyer</option>
                      <option value="agent">Agent</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}
        </BezelCard>
      </Reveal>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-agent-title"
        >
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-[540px] p-1.5 rounded-[2rem] bg-white/10 ring-1 ring-white/20 shadow-2xl">
            <div className="rounded-[calc(2rem-0.375rem)] bg-[#fdfbf7] p-6 sm:p-7">
              <div className="flex items-center justify-between mb-5">
                <h2
                  id="create-agent-title"
                  className="font-display text-[28px] text-[#151b26]"
                >
                  Create Property <span className="italic text-[#785921]">Agent</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="w-9 h-9 rounded-full bg-[#151b26]/[0.06] hover:bg-[#151b26]/[0.12] flex items-center justify-center cursor-pointer"
                >
                  <X size={16} weight="light" />
                </button>
              </div>
              <form onSubmit={handleCreateAgent} className="space-y-3.5 text-[13px]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ag-first"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                    >
                      First Name *
                    </label>
                    <input
                      id="ag-first"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ag-last"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                    >
                      Last Name *
                    </label>
                    <input
                      id="ag-last"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ag-email"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                    >
                      Work Email *
                    </label>
                    <input
                      id="ag-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ag-pass"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                    >
                      Temporary Password *
                    </label>
                    <input
                      id="ag-pass"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="8+ characters"
                      className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ag-title"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                    >
                      Specialist Title
                    </label>
                    <input
                      id="ag-title"
                      value={agentTitle}
                      onChange={(e) => setAgentTitle(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ag-phone"
                      className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                    >
                      Phone Number
                    </label>
                    <input
                      id="ag-phone"
                      value={agentPhone}
                      onChange={(e) => setAgentPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="ag-office"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                  >
                    Office Address
                  </label>
                  <input
                    id="ag-office"
                    value={agentOffice}
                    onChange={(e) => setAgentOffice(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ag-hours"
                    className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1"
                  >
                    Desk Hours
                  </label>
                  <input
                    id="ag-hours"
                    value={agentHours}
                    onChange={(e) => setAgentHours(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div className="pt-3 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 text-[#5b6472] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <MagneticButton type="submit" variant="primary" disabled={creating}>
                    {creating ? "Creating..." : "Create Agent Account"}
                  </MagneticButton>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
