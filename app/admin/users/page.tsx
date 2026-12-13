"use client";

import { useCallback, useEffect, useState } from "react";
import { BezelCard, MagneticButton, SPRING_EASE } from "@/components/luxury-primitives";
import { Plus, X } from "@/components/portal-icons";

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
  role: "customer" | "agent" | "admin";
  is_active: boolean;
}

export default function AdminUsersPage() {
  const [tab, setTab] = useState<"agents" | "users">("agents");
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
            Agents &amp; <span className="italic text-[#785921]">Customers</span>
          </h1>
          <p className="text-[13px] text-[#5b6472]">
            Onboard property specialists who answer live customer inquiries, and manage user roles.
          </p>
        </div>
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
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-[#f8e6e4] px-4 py-3 text-[13px] text-[#9f2f2f]">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("agents")}
          className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
            tab === "agents"
              ? "bg-[#151b26] text-white"
              : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472]"
          }`}
        >
          Property Agents ({agents.filter((a) => a.role === "agent").length})
        </button>
        <button
          type="button"
          onClick={() => setTab("users")}
          className={`rounded-full px-4 py-2 text-[12px] font-medium cursor-pointer ${SPRING_EASE} ${
            tab === "users"
              ? "bg-[#151b26] text-white"
              : "bg-white ring-1 ring-[#151b26]/10 text-[#5b6472]"
          }`}
        >
          All Accounts &amp; Roles ({users.length})
        </button>
      </div>

      {tab === "agents" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {agents
            .filter((a) => a.role === "agent")
            .map((agent) => (
              <BezelCard key={agent.id} variant="light" innerClassName="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[24px] leading-tight text-[#151b26]">
                      {`${agent.first_name} ${agent.last_name}`.trim() || agent.email}
                    </h2>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#785921]">
                      {agent.agent_title}
                    </p>
                    <p className="text-[12px] text-[#5b6472] mt-1">{agent.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleToggleAgentOnline(agent)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      agent.agent_online
                        ? "bg-[#eef4ee] text-[#5b6d5b]"
                        : "bg-[#efeee9] text-[#5b6472]"
                    }`}
                  >
                    {agent.agent_online ? "Online" : "Away"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#151b26]/[0.07] text-[12px]">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#5b6472]">
                      Open Inquiries
                    </p>
                    <p className="font-price text-[18px] text-[#151b26]">
                      {agent.openThreadsCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#5b6472]">
                      Active Viewings
                    </p>
                    <p className="font-price text-[18px] text-[#151b26]">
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
          {agents.filter((a) => a.role === "agent").length === 0 && (
            <BezelCard variant="light" className="md:col-span-2 xl:col-span-3" innerClassName="p-10 text-center">
              <p className="text-[14px] text-[#5b6472]">
                No Property Agents created yet. Click &ldquo;Create Property Agent&rdquo; above to add your first specialist.
              </p>
            </BezelCard>
          )}
        </div>
      ) : (
        <BezelCard variant="light" innerClassName="p-5 sm:p-6 overflow-x-auto">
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
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#fdfbf7]">
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold text-[#151b26]">
                      {`${u.first_name} ${u.last_name}`.trim() || "Unnamed"}
                    </p>
                    <p className="text-[11px] text-[#5b6472]">{u.email}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-[#5b6472]">{u.mobile || "-"}</td>
                  <td className="py-3.5 pr-4">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        void handleUpdateUser(u.id, { role: e.target.value })
                      }
                      className="h-9 px-3 rounded-xl bg-white ring-1 ring-[#151b26]/12 text-[12px] font-medium capitalize"
                    >
                      <option value="customer">Customer</option>
                      <option value="agent">Agent</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        void handleUpdateUser(u.id, { isActive: !u.is_active })
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${
                        u.is_active
                          ? "bg-[#eef4ee] text-[#5b6d5b]"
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
        </BezelCard>
      )}

      {/* Create Agent Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#0e131b]/70 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-[540px] rounded-[2rem] bg-[#fdfbf7] p-7 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-[28px] text-[#151b26]">
                Create Property <span className="italic text-[#785921]">Agent</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#151b26]/[0.06] flex items-center justify-center cursor-pointer"
              >
                <X size={16} weight="light" />
              </button>
            </div>
            <form onSubmit={handleCreateAgent} className="space-y-3.5 text-[13px]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    First Name *
                  </label>
                  <input
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Last Name *
                  </label>
                  <input
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Temporary Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ characters"
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Specialist Title
                  </label>
                  <input
                    value={agentTitle}
                    onChange={(e) => setAgentTitle(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                    Phone Number
                  </label>
                  <input
                    value={agentPhone}
                    onChange={(e) => setAgentPhone(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Office Address
                </label>
                <input
                  value={agentOffice}
                  onChange={(e) => setAgentOffice(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1">
                  Desk Hours
                </label>
                <input
                  value={agentHours}
                  onChange={(e) => setAgentHours(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white ring-1 ring-[#151b26]/12"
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
      )}
    </div>
  );
}
