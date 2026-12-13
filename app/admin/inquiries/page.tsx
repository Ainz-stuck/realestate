"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePortal } from "@/components/portal-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchStaffOptions, type StaffOption } from "@/lib/admin-client";
import { BezelCard, MagneticButton, SPRING_EASE } from "@/components/luxury-primitives";
import {
  ChatCircle,
  Check,
  FileText,
  MagnifyingGlass,
  Paperclip,
  X,
} from "@/components/portal-icons";

interface ThreadRecord {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  property_slug: string;
  unit_id: string;
  assigned_agent_id: string | null;
  status: "open" | "pending" | "resolved";
  priority: "normal" | "high";
  subject: string;
  last_message_preview: string;
  last_message_at: string;
}

interface MessageRecord {
  id: string;
  thread_id: string | null;
  user_id: string;
  sender: "buyer" | "agent";
  sender_name: string;
  role_label: string;
  body: string;
  attachment_name: string | null;
  attachment_size: string | null;
  created_at: string;
}

const CANNED_REPLIES = [
  "Thank you for your interest. I can prepare an updated sample computation and payment schedule for this unit.",
  "I have checked our viewing calendar and can confirm a private tour slot for you. Which date works best?",
  "Your reservation fee secures the unit while our team verifies final availability and documentation.",
] as const;

function InquiriesDeskInner() {
  const searchParams = useSearchParams();
  const initialThreadId = searchParams.get("thread");
  const { authUser, userRole, userName, properties } = usePortal();
  const isAdmin = userRole === "admin";

  const [threads, setThreads] = useState<ThreadRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(initialThreadId);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [tab, setTab] = useState<"unassigned" | "mine" | "all" | "resolved">(
    "unassigned"
  );
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<{
    filename: string;
    size: string;
  } | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const appliedDeepLinkRef = useRef(false);

  const loadThreads = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("inquiry_threads")
      .select("*")
      .order("last_message_at", { ascending: false })
      .limit(100);
    if (Array.isArray(data)) {
      const typed = data as ThreadRecord[];
      setThreads(typed);
      if (initialThreadId && !appliedDeepLinkRef.current) {
        const target = typed.find((t) => t.id === initialThreadId);
        if (target) {
          appliedDeepLinkRef.current = true;
          if (target.status === "resolved") setTab("resolved");
          else if (!target.assigned_agent_id) setTab("unassigned");
          else if (target.assigned_agent_id === authUser?.id) setTab("mine");
          else if (isAdmin) setTab("all");
        }
      }
      setSelectedId((prev) =>
        prev && typed.some((t) => t.id === prev) ? prev : null
      );
    }
  }, [initialThreadId, authUser?.id, isAdmin]);

  const loadMessages = useCallback(async (threadId: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("support_messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });
    if (Array.isArray(data)) {
      setMessages(data as MessageRecord[]);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadThreads());
    void fetchStaffOptions().then(setStaffOptions);
  }, [loadThreads]);

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (tab === "unassigned") {
        if (t.status === "resolved" || t.assigned_agent_id) return false;
      } else if (tab === "mine") {
        if (t.status === "resolved" || t.assigned_agent_id !== authUser?.id)
          return false;
      } else if (tab === "all") {
        if (t.status === "resolved") return false;
      } else if (tab === "resolved") {
        if (t.status !== "resolved") return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.customer_name.toLowerCase().includes(q) ||
          t.customer_email.toLowerCase().includes(q) ||
          t.property_slug.toLowerCase().includes(q) ||
          t.last_message_preview.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [threads, tab, authUser?.id, search]);

  const activeThread =
    filteredThreads.find((t) => t.id === selectedId) ??
    filteredThreads[0] ??
    null;
  const activeThreadId = activeThread?.id ?? null;

  useEffect(() => {
    if (!activeThreadId) return;
    void Promise.resolve().then(() => loadMessages(activeThreadId));
  }, [activeThreadId, loadMessages]);

  // Live Realtime listeners for threads & active conversation messages
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel("staff-inquiries-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inquiry_threads" },
        () => {
          void loadThreads();
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "support_messages" },
        (payload) => {
          const row = payload.new as MessageRecord;
          if (row.thread_id && row.thread_id === activeThreadId) {
            setMessages((prev) =>
              prev.some((m) => m.id === row.id) ? prev : [...prev, row]
            );
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadThreads, activeThreadId]);

  const propName = (slug: string) =>
    properties.find((p) => p.slug === slug)?.name ?? slug;

  const updateThread = async (
    threadId: string,
    patch: Partial<ThreadRecord>
  ) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("inquiry_threads").update(patch).eq("id", threadId);
    await loadThreads();
  };

  const handleClaim = async () => {
    if (!activeThread || !authUser) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setNotice("");
    const { data } = await supabase
      .from("inquiry_threads")
      .update({ assigned_agent_id: authUser.id, status: "open" })
      .eq("id", activeThread.id)
      .is("assigned_agent_id", null)
      .select("id");

    if (!data || data.length === 0) {
      setNotice("Already claimed by another specialist.");
    } else {
      setTab("mine");
    }
    await loadThreads();
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !authUser || (!draft.trim() && !attachment)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSending(true);
    setNotice("");
    const bodyText = draft.trim() || `Attached file: ${attachment?.filename}`;
    const nowIso = new Date().toISOString();

    // Atomic auto-claim if replying to an unassigned thread
    if (!activeThread.assigned_agent_id) {
      const { data: claimed } = await supabase
        .from("inquiry_threads")
        .update({
          assigned_agent_id: authUser.id,
          status: "open",
          last_message_preview: bodyText.slice(0, 140),
          last_message_at: nowIso,
        })
        .eq("id", activeThread.id)
        .is("assigned_agent_id", null)
        .select("id");

      if (!claimed || claimed.length === 0) {
        setSending(false);
        setNotice("Already claimed by another specialist. Refreshing queue.");
        await loadThreads();
        return;
      }
      setTab("mine");
    } else {
      await supabase
        .from("inquiry_threads")
        .update({
          status: "open",
          last_message_preview: bodyText.slice(0, 140),
          last_message_at: nowIso,
        })
        .eq("id", activeThread.id);
    }

    await supabase.from("support_messages").insert({
      user_id: activeThread.customer_id,
      sender_id: authUser.id,
      thread_id: activeThread.id,
      property_slug: activeThread.property_slug,
      unit_id: activeThread.unit_id,
      sender: "agent",
      sender_name: userName,
      role_label: isAdmin ? "Megaworld Admin" : "Property Specialist",
      body: bodyText,
      attachment_name: attachment?.filename ?? null,
      attachment_size: attachment?.size ?? null,
    });

    setDraft("");
    setAttachment(null);
    if (fileRef.current) fileRef.current.value = "";
    setSending(false);
    await Promise.all([loadMessages(activeThread.id), loadThreads()]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[36px] leading-[1.08] text-[#151b26]">
          Live Inquiries <span className="italic text-[#785921]">Inbox</span>
        </h1>
        <p className="text-[13px] text-[#5b6472]">
          Claim unassigned buyer inquiries and answer in real time. Replies sync instantly to `/support`.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/35 px-4 py-3 text-[13px] text-[#785921]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr_290px] gap-5 items-start">
        {/* Queue Column */}
        <BezelCard variant="light" innerClassName="p-4 flex flex-col max-h-[76dvh]">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(
              [
                { key: "unassigned", label: "Unassigned" },
                { key: "mine", label: "Mine" },
                ...(isAdmin ? [{ key: "all" as const, label: "All Open" }] : []),
                { key: "resolved", label: "Resolved" },
              ] as { key: "unassigned" | "mine" | "all" | "resolved"; label: string }[]
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer ${SPRING_EASE} ${
                  tab === t.key
                    ? "bg-[#151b26] text-white"
                    : "bg-[#f8f4ec] text-[#5b6472] hover:text-[#151b26]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative mb-3">
            <MagnifyingGlass
              size={14}
              weight="light"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5b6472]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer or property..."
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[12px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredThreads.length === 0 ? (
              <p className="text-[12px] text-[#5b6472] text-center py-10">
                No threads in this queue.
              </p>
            ) : (
              filteredThreads.map((t) => {
                const selected = t.id === activeThread?.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full text-left rounded-2xl p-3.5 cursor-pointer ${SPRING_EASE} ${
                      selected
                        ? "bg-[#151b26] text-white"
                        : "bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] hover:ring-[#b5945b]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-[13px] font-semibold truncate">
                        {t.customer_name || "Buyer"}
                      </p>
                      {t.priority === "high" && (
                        <span className="rounded-full bg-[#b5945b] px-2 py-0.5 text-[9px] font-semibold uppercase text-white">
                          Priority
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] mb-1 truncate ${
                        selected ? "text-[#d4bc8b]" : "text-[#785921]"
                      }`}
                    >
                      {propName(t.property_slug)}
                      {t.unit_id ? ` · ${t.unit_id}` : ""}
                    </p>
                    <p
                      className={`text-[12px] truncate ${
                        selected ? "text-white/70" : "text-[#5b6472]"
                      }`}
                    >
                      {t.last_message_preview || "Consultation opened"}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </BezelCard>

        {/* Live Chat Pane */}
        <BezelCard
          variant="light"
          innerClassName="flex flex-col min-h-[600px] max-h-[76dvh]"
        >
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <ChatCircle size={32} weight="light" className="text-[#b5945b] mb-3" />
              <p className="font-display text-[24px] text-[#151b26] mb-1">
                Select a conversation
              </p>
              <p className="text-[13px] text-[#5b6472] max-w-[320px]">
                Choose a thread on the left to inspect buyer context, claim it, and send real-time replies.
              </p>
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-[#151b26]/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-[22px] leading-tight text-[#151b26]">
                    {activeThread.customer_name || "Buyer"}
                  </h2>
                  <p className="text-[12px] text-[#5b6472]">
                    {propName(activeThread.property_slug)}
                    {activeThread.unit_id ? ` · Unit ${activeThread.unit_id}` : ""}
                  </p>
                </div>
                {!activeThread.assigned_agent_id && (
                  <MagneticButton
                    type="button"
                    variant="gold"
                    onClick={() => void handleClaim()}
                  >
                    Claim Thread
                  </MagneticButton>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
                {messages.map((msg) => {
                  const isStaffMsg = msg.sender === "agent";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col gap-1 ${
                        isStaffMsg ? "items-end" : "items-start"
                      }`}
                    >
                      <span className="text-[11px] text-[#5b6472]">
                        <strong className="text-[#151b26]">{msg.sender_name}</strong> ·{" "}
                        {msg.role_label}
                      </span>
                      <div
                        className={`max-w-[520px] rounded-2xl px-4 py-3 text-[13px] leading-[1.55] ${
                          isStaffMsg
                            ? "bg-[#151b26] text-white"
                            : "bg-[#f8f4ec] text-[#151b26]"
                        }`}
                      >
                        <p>{msg.body}</p>
                        {msg.attachment_name && (
                          <div className="mt-2 rounded-xl bg-white/95 text-[#151b26] px-3 py-2 inline-flex items-center gap-2 text-[12px]">
                            <FileText size={14} weight="light" className="text-[#785921]" />
                            <span>{msg.attachment_name}</span>
                            {msg.attachment_size && (
                              <span className="text-[#5b6472]">
                                ({msg.attachment_size})
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#151b26]/[0.08] bg-[#fdfbf7] p-4 space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {CANNED_REPLIES.map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDraft(tpl)}
                      className="rounded-full bg-white ring-1 ring-[#151b26]/10 hover:ring-[#b5945b] px-3 py-1 text-[11px] text-[#5b6472] hover:text-[#151b26] cursor-pointer"
                    >
                      Template {i + 1}
                    </button>
                  ))}
                </div>

                {attachment && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#f8f4ec] px-3 py-1 text-[11px] text-[#151b26]">
                    <FileText size={13} weight="light" className="text-[#785921]" />
                    <span>{attachment.filename}</span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="cursor-pointer"
                    >
                      <X size={12} weight="light" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendReply} className="flex items-center gap-2.5">
                  <input
                    ref={fileRef}
                    type="file"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setAttachment({
                        filename: f.name,
                        size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                      });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Attach file"
                    className="w-10 h-10 rounded-full bg-white ring-1 ring-[#151b26]/10 flex items-center justify-center text-[#5b6472] hover:text-[#151b26] cursor-pointer shrink-0"
                  >
                    <Paperclip size={16} weight="light" />
                  </button>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Reply to customer..."
                    className="flex-1 min-w-0 h-10 px-4 rounded-full bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] focus:outline-none focus:ring-[#b5945b]"
                  />
                  <MagneticButton type="submit" variant="primary" disabled={sending}>
                    {sending ? "Sending..." : "Send"}
                  </MagneticButton>
                </form>
              </div>
            </>
          )}
        </BezelCard>

        {/* Inspector Column */}
        <BezelCard variant="light" innerClassName="p-5 space-y-5">
          <h3 className="font-display text-[22px] text-[#151b26]">
            Thread Controls
          </h3>
          {!activeThread ? (
            <p className="text-[12px] text-[#5b6472]">
              No thread selected.
            </p>
          ) : (
            <>
              <div className="space-y-2 text-[12px] pb-4 border-b border-[#151b26]/[0.07]">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                    Customer Email
                  </p>
                  <p className="font-medium text-[#151b26] truncate">
                    {activeThread.customer_email || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#5b6472]">
                    Property &amp; Unit
                  </p>
                  <p className="font-medium text-[#151b26]">
                    {propName(activeThread.property_slug)}{" "}
                    {activeThread.unit_id ? `(${activeThread.unit_id})` : ""}
                  </p>
                </div>
              </div>

              {isAdmin && (
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5">
                    Assigned Specialist
                  </label>
                  <select
                    value={activeThread.assigned_agent_id ?? ""}
                    onChange={(e) =>
                      void updateThread(activeThread.id, {
                        assigned_agent_id: e.target.value || null,
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[12px] text-[#151b26]"
                  >
                    <option value="">Unassigned Queue</option>
                    {staffOptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.online ? "Online" : "Away"})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#5b6472] mb-1.5">
                  Priority
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["normal", "high"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => void updateThread(activeThread.id, { priority: p })}
                      className={`h-9 rounded-xl text-[12px] font-medium capitalize cursor-pointer ${
                        activeThread.priority === p
                          ? "bg-[#151b26] text-white"
                          : "bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[#5b6472]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  void updateThread(activeThread.id, {
                    status:
                      activeThread.status === "resolved" ? "open" : "resolved",
                  })
                }
                className="w-full h-10 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 hover:bg-[#151b26] hover:text-white text-[12px] font-medium text-[#785921] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check size={14} weight="bold" />
                <span>
                  {activeThread.status === "resolved"
                    ? "Reopen Thread"
                    : "Mark Resolved"}
                </span>
              </button>
            </>
          )}
        </BezelCard>
      </div>
    </div>
  );
}

export default function AdminInquiriesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-[13px] text-[#5b6472]">
          Loading live inquiries...
        </div>
      }
    >
      <InquiriesDeskInner />
    </Suspense>
  );
}
