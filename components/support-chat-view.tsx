"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DarkFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { sendSupportMessageAction } from "@/lib/portal-actions";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  ReservationItem,
  SupportMessageItem,
  SupportThreadItem,
} from "@/lib/portal-queries";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

interface SupportChatViewProps {
  userId: string | null;
  initialThread: SupportThreadItem | null;
  latestReservation: ReservationItem | null;
}

export function SupportChatView({
  userId,
  initialThread,
  latestReservation,
}: SupportChatViewProps) {
  const router = useRouter();
  const { selectedProperty, selectedUnit, chatMessages, addChatMessage } =
    usePortal();
  const configured = isSupabaseConfigured();

  const [createdThreadId, setCreatedThreadId] = useState<string | null>(null);
  const threadId = createdThreadId ?? initialThread?.id ?? null;
  const [realtimeExtras, setRealtimeExtras] = useState<SupportMessageItem[]>([]);
  const liveMessages = useMemo(() => {
    const base = initialThread?.messages ?? [];
    const seen = new Set(base.map((m) => m.id));
    return [...base, ...realtimeExtras.filter((m) => !seen.has(m.id))];
  }, [initialThread?.messages, realtimeExtras]);
  const [draft, setDraft] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Subscribe to Supabase Realtime INSERTs on the buyer's active thread.
  useEffect(() => {
    if (!configured || !threadId) return;
    const supabase = getBrowserSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`support-thread-${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages",
          filter: `thread_id=eq.${threadId}`,
        },
        async (payload) => {
          const row = payload.new as Record<string, unknown>;
          const msgId = String(row.id);
          const attachmentPath = row.attachment_path
            ? String(row.attachment_path)
            : null;
          let signedUrl: string | null = null;
          if (attachmentPath) {
            const { data } = await supabase.storage
              .from("support-attachments")
              .createSignedUrl(attachmentPath, 3600);
            signedUrl = data?.signedUrl ?? null;
          }
          const incoming: SupportMessageItem = {
            id: msgId,
            threadId: String(row.thread_id),
            senderId: String(row.sender_id),
            senderRole: row.sender_role === "agent" ? "agent" : "buyer",
            senderName: String(row.sender_name),
            body: String(row.body),
            attachmentPath,
            attachmentName: row.attachment_name
              ? String(row.attachment_name)
              : null,
            attachmentSize: row.attachment_size
              ? String(row.attachment_size)
              : null,
            attachmentSignedUrl: signedUrl,
            createdAt: String(row.created_at),
          };
          setRealtimeExtras((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [configured, threadId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && !pendingFile) return;

    if (!configured) {
      if (draft.trim()) {
        addChatMessage(draft);
      }
      setDraft("");
      setPendingFile(null);
      return;
    }

    if (!userId) {
      setErrorMsg("Please sign in to send a message.");
      return;
    }

    setErrorMsg("");
    setSending(true);

    let attachmentPath: string | null = null;
    let attachmentName: string | null = null;
    let attachmentSize: string | null = null;

    if (pendingFile) {
      if (pendingFile.size > 10 * 1024 * 1024) {
        setSending(false);
        setErrorMsg("Attachments must be 10 MB or smaller.");
        return;
      }
      const supabase = getBrowserSupabaseClient();
      if (supabase) {
        const safeName = pendingFile.name.replace(/[^A-Za-z0-9._-]/g, "_");
        const path = `${userId}/${Date.now()}-${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from("support-attachments")
          .upload(path, pendingFile, { upsert: false });

        if (uploadError) {
          setSending(false);
          setErrorMsg(`Attachment upload failed: ${uploadError.message}`);
          return;
        }
        attachmentPath = path;
        attachmentName = pendingFile.name;
        attachmentSize = formatFileSize(pendingFile.size);
      }
    }

    const res = await sendSupportMessageAction({
      threadId,
      propertySlug: latestReservation?.propertySlug ?? selectedProperty.slug,
      reservationId: latestReservation?.id ?? null,
      body: draft,
      attachmentPath,
      attachmentName,
      attachmentSize,
    });

    setSending(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setCreatedThreadId(res.data.threadId);
    setDraft("");
    setPendingFile(null);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  };

  const handleFocusComposer = () => {
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const displayPropertyName =
    latestReservation?.propertyName ?? selectedProperty.name;
  const displayUnitCode = latestReservation?.unitCode ?? selectedUnit.id;
  const statusBadge = latestReservation
    ? latestReservation.status
    : "Concierge Desk";

  const renderedMessages = configured
    ? liveMessages.map((msg) => ({
        id: msg.id,
        sender: msg.senderRole,
        senderName: msg.senderName,
        roleLabel:
          msg.senderRole === "agent"
            ? "Megaworld Premier Specialist"
            : "Verified Buyer",
        text: msg.body,
        timestamp: formatMessageTime(msg.createdAt),
        attachment: msg.attachmentName
          ? {
              filename: msg.attachmentName,
              size: msg.attachmentSize ?? "Document",
              signedUrl: msg.attachmentSignedUrl,
            }
          : undefined,
      }))
    : chatMessages.map((m) => ({
        ...m,
        attachment: m.attachment
          ? { ...m.attachment, signedUrl: null as string | null }
          : undefined,
      }));

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <PortalHeader active="support" showSupportLinks />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-24">
        {/* Property Context Strip */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#151b26]/[0.08] mb-12">
            <div>
              <EyebrowPill className="mb-4">Your Property</EyebrowPill>
              <h1 className="font-display text-[36px] sm:text-[46px] leading-[1.06] text-[#151b26]">
                {displayPropertyName}{" "}
                <span className="italic text-[#785921]">
                  · Unit {displayUnitCode}
                </span>
              </h1>
            </div>
            <span className="rounded-full bg-[#eef4ee] ring-1 ring-[#5b6d5b]/30 px-4 py-2 inline-flex items-center gap-2 text-[12px] font-medium text-[#5b6d5b] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#5b6d5b]" />
              {statusBadge}
            </span>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 items-start">
          {/* Chat Card */}
          <Reveal>
            <BezelCard variant="light" innerClassName="flex flex-col">
              <div className="border-b border-[#151b26]/[0.07] p-6 sm:p-7 flex items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-[26px] text-[#151b26]">
                    Property Consultation
                  </h2>
                  <span className="rounded-full bg-[#eef4ee] px-3 py-1 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5b6d5b]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5b6d5b]" />
                    Specialist Online
                  </span>
                </div>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  className="text-[#b5945b]"
                  aria-hidden="true"
                >
                  <path
                    d="M2.25 12.25L1.5 15.6L5 15.72A7.5 7.5 0 1 0 2.25 12.25Z"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Thread */}
              <div className="p-6 sm:p-7 space-y-6 bg-white min-h-[280px]">
                {renderedMessages.length === 0 ? (
                  <div className="rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/[0.06] p-6 text-[13px] text-[#5b6472]">
                    Start a live consultation with your Megaworld specialist.
                    Messages and document uploads sync in real time.
                  </div>
                ) : (
                  renderedMessages.map((msg) => {
                    const isBuyer = msg.sender === "buyer";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col gap-1.5 ${
                          isBuyer ? "items-end" : "items-start"
                        }`}
                      >
                        <div className="flex items-center gap-2 text-[12px]">
                          <span
                            className={`font-semibold ${
                              isBuyer ? "text-[#151b26]" : "text-[#785921]"
                            }`}
                          >
                            {msg.senderName}
                          </span>
                          <span className="text-[#5b6472]">{msg.roleLabel}</span>
                        </div>

                        <div
                          className={`max-w-[600px] rounded-3xl p-4 sm:p-5 text-[14px] leading-[1.6] ${
                            isBuyer
                              ? "bg-[#151b26] text-white"
                              : "bg-[#f8f4ec] text-[#151b26]"
                          }`}
                        >
                          <p>{msg.text}</p>

                          {msg.attachment && (
                            <div className="mt-3.5 bg-white ring-1 ring-[#151b26]/[0.08] rounded-2xl px-4 py-3 flex items-center gap-3 w-full sm:w-[360px]">
                              <div className="bg-[#f8e6e4] rounded-xl w-9 h-9 flex items-center justify-center shrink-0 text-[#a84338]">
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 18 18"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  <path
                                    d="M10.5 1.5H4.5A1.5 1.5 0 0 0 3 3V15A1.5 1.5 0 0 0 4.5 16.5H13.5A1.5 1.5 0 0 0 15 15V6L10.5 1.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.25"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  <path
                                    d="M10.5 1.5V6H15"
                                    stroke="currentColor"
                                    strokeWidth="1.25"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <div className="flex-1 min-w-0 text-[13px]">
                                <p className="font-medium text-[#151b26] truncate">
                                  {msg.attachment.filename}
                                </p>
                                <p className="text-[11px] text-[#5b6472]">
                                  {msg.attachment.size}
                                </p>
                              </div>
                              {msg.attachment.signedUrl ? (
                                <a
                                  href={msg.attachment.signedUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="Download attachment"
                                  className="shrink-0 p-1.5 text-[#785921] hover:opacity-75"
                                >
                                  ↗
                                </a>
                              ) : (
                                <span className="shrink-0 text-[11px] text-[#5b6472]">
                                  Attached
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <span className="text-[11px] text-[#5b6472]">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })
                )}

                {errorMsg && (
                  <p role="alert" className="text-[12px] text-red-700">
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="border-t border-[#151b26]/[0.07] p-5 bg-[#fdfbf7] space-y-2"
              >
                {pendingFile && (
                  <div className="flex items-center justify-between gap-2 rounded-full bg-[#f8f4ec] px-4 py-1.5 text-[12px] text-[#785921]">
                    <span className="truncate">
                      Ready to upload: {pendingFile.name} (
                      {formatFileSize(pendingFile.size)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingFile(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="text-[11px] underline cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*,application/pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setPendingFile(file);
                      setErrorMsg("");
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Attach file"
                    className={`bg-white ring-1 ring-[#151b26]/10 hover:ring-[#151b26] w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-[#5b6472] cursor-pointer ${SPRING_EASE}`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 18 18"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 4.5L5.7 10.9A2.1 2.1 0 0 0 8.7 13.9L15 7.5A3.75 3.75 0 0 0 9.7 2.2L3.4 8.6A5.25 5.25 0 0 0 10.8 16L16.2 10.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                  <input
                    ref={inputRef}
                    id="chat-message"
                    name="message"
                    aria-label="Message"
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 min-w-0 h-11 px-5 rounded-full bg-white ring-1 ring-[#151b26]/10 text-[13px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                  />
                  <MagneticButton type="submit" disabled={sending} variant="gold">
                    {sending ? "Sending..." : "Send"}
                  </MagneticButton>
                </div>
              </form>
            </BezelCard>
          </Reveal>

          {/* Specialist Profile */}
          <Reveal delay={100}>
            <BezelCard variant="light" innerClassName="overflow-hidden">
              <div className="bg-[#151b26] p-8 flex flex-col items-center text-center gap-4">
                <div className="w-[88px] h-[88px] rounded-full p-1 ring-1 ring-[#d4bc8b]/40">
                  <img
                    src="/assets/5d49efcfedc90095.png"
                    alt="Maria Santos"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-[28px] text-white leading-tight">
                    Maria Santos
                  </h2>
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#d4bc8b]">
                    Senior Property Specialist
                  </p>
                  <p className="text-[13px] text-white/65">
                    36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City
                  </p>
                </div>
              </div>

              <div className="p-7 space-y-6">
                <div className="space-y-3">
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921]">
                    Megaworld Official Support
                  </p>
                  <div className="flex items-center gap-3 text-[13px] text-[#151b26]">
                    <span className="truncate">
                      customerservice@megaworldcorp.com
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[13px] text-[#151b26]">
                    <span>+63 (02) 8888-6342 · +63 (02) 8894-6300</span>
                  </div>
                </div>

                <div className="h-px bg-[#151b26]/[0.07]" />

                <div className="space-y-3">
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921]">
                    Availability
                  </p>
                  <div className="bg-[#eef4ee] inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-medium text-[#5b6d5b]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5b6d5b]" />
                    <span>Customer Desk Open</span>
                  </div>
                  <p className="text-[13px] text-[#5b6472]">
                    Mon – Sat · 8:00 AM – 12:00 MN
                  </p>
                </div>

                <div className="h-px bg-[#151b26]/[0.07]" />

                <MagneticButton
                  type="button"
                  onClick={handleFocusComposer}
                  variant="gold"
                  className="w-full"
                >
                  Message Agent
                </MagneticButton>
              </div>
            </BezelCard>
          </Reveal>
        </div>
      </main>

      <DarkFooter />
    </div>
  );
}
