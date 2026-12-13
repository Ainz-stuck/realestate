"use client";

import { useRef, useState } from "react";
import { DarkFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal, type ChatAttachment } from "@/components/portal-provider";
import { signStorageUrl, validateAttachmentMeta } from "@/lib/catalog-helpers";
import {
  ChatCircle,
  Check,
  Clock,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  Paperclip,
  Phone,
  X,
} from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

const QUICK_PROMPTS = [
  "Payment schedule",
  "Schedule a site visit",
  "Turnover status",
] as const;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AgentSupportPage() {
  const {
    authUser,
    selectedProperty,
    selectedUnit,
    reservationsList,
    chatMessages,
    addChatMessage,
    activeThread,
    assignedAgent,
  } = usePortal();
  const activeReservation = reservationsList[0];
  const headerStatusText = !authUser
    ? "Guest Inquiry Preview"
    : activeReservation
    ? `${activeReservation.status} · ${activeReservation.referenceNo}`
    : "Concierge Desk Open";
  const headerStatusClass = !authUser
    ? "bg-[#f8efdc] ring-1 ring-[#b5945b]/30 text-[#785921]"
    : activeReservation?.status === "Cancelled"
    ? "bg-[#faeaea] ring-1 ring-[#9f2f2f]/30 text-[#9f2f2f]"
    : "bg-[#eef4ee] ring-1 ring-[#5b6d5b]/30 text-[#5b6d5b]";
  const headerDotClass = !authUser
    ? "bg-[#b5945b]"
    : activeReservation?.status === "Cancelled"
    ? "bg-[#9f2f2f]"
    : "bg-[#5b6d5b]";
  const [draft, setDraft] = useState("");
  const [pendingAttachment, setPendingAttachment] =
    useState<ChatAttachment | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [downloadNotice, setDownloadNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const threadStatusLabel = !authUser
    ? "Live Demo Specialist"
    : activeThread?.status === "Resolved"
    ? "Inquiry Resolved"
    : activeThread?.assignedAgentId
    ? assignedAgent.online
      ? "Specialist Online"
      : "Specialist Assigned"
    : "Queued for Specialist";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && !pendingAttachment) return;
    setUploadError("");
    addChatMessage(draft, pendingAttachment ?? undefined, pendingFile, (err) =>
      setUploadError(err)
    );
    setDraft("");
    setPendingAttachment(null);
    setPendingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAttachmentMeta(file.type, file.size);
    if (!check.ok) {
      setUploadError(check.error);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setUploadError("");
    setPendingFile(file);
    setPendingAttachment({
      filename: file.name,
      size: formatFileSize(file.size),
    });
  };

  const handleDownloadAttachment = async (att: ChatAttachment) => {
    if (att.path) {
      const signed = await signStorageUrl("support-attachments", att.path);
      if (signed.url) {
        window.open(signed.url, "_blank", "noopener,noreferrer");
        return;
      }
    }
    setDownloadNotice(att.filename);
    setTimeout(() => setDownloadNotice(""), 3000);
  };

  const handleFocusComposer = () => {
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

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
                {selectedProperty.name}{" "}
                <span className="italic text-[#785921]">
                  · Unit {selectedUnit.id}
                </span>
              </h1>
            </div>
            <span className={`rounded-full ${headerStatusClass} px-4 py-2 inline-flex items-center gap-2 text-[12px] font-medium self-start sm:self-auto`}>
              <span className={`w-2 h-2 rounded-full ${headerDotClass}`} />
              {headerStatusText}
            </span>
          </div>
          {!authUser && (
            <div className="mb-8 rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
              <p className="text-[#5b6472]">
                <strong className="text-[#151b26]">Previewing Concierge Desk:</strong> Sign in with your buyer account to save conversation history and document attachments.
              </p>
              <MagneticLink href="/sign-in?next=/support" variant="outline">
                Sign In to Save Thread
              </MagneticLink>
            </div>
          )}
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
                    {threadStatusLabel}
                  </span>
                </div>
                <ChatCircle
                  size={20}
                  weight="light"
                  className="text-[#b5945b] shrink-0"
                  aria-hidden="true"
                />
              </div>

              {/* Thread */}
              <div className="p-6 sm:p-7 space-y-6 bg-white">
                {chatMessages.length === 0 ? (
                  <p className="text-[13px] text-[#5b6472] py-6 text-center">
                    Start a conversation below to connect with a Megaworld Property Specialist.
                  </p>
                ) : (
                  chatMessages.map((msg) => {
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
                              <FileText size={18} weight="light" />
                            </div>
                            <div className="flex-1 min-w-0 text-[13px]">
                              <p className="font-medium text-[#151b26] truncate">
                                {msg.attachment.filename}
                              </p>
                              <p className="text-[11px] text-[#5b6472]">
                                {msg.attachment.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (msg.attachment) {
                                  void handleDownloadAttachment(msg.attachment);
                                }
                              }}
                              aria-label="Download attachment"
                              className="shrink-0 p-1.5 text-[#785921] hover:opacity-75 cursor-pointer"
                            >
                              <DownloadSimple size={17} weight="light" />
                            </button>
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

                {downloadNotice && (
                  <p className="flex items-center gap-2 text-[12px] font-medium text-[#5b6d5b]">
                    <Check size={14} weight="bold" />
                    <span>{downloadNotice} prepared for review.</span>
                  </p>
                )}
              </div>

              {/* Quick Prompts + Composer */}
              <div className="border-t border-[#151b26]/[0.07] bg-[#fdfbf7] px-5 pt-4 pb-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        setUploadError("");
                        addChatMessage(prompt, undefined, null, (err) =>
                          setUploadError(err)
                        );
                      }}
                      className={`rounded-full bg-white ring-1 ring-[#151b26]/10 hover:ring-[#b5945b] hover:text-[#785921] px-3.5 py-1.5 text-[12px] text-[#5b6472] cursor-pointer ${SPRING_EASE}`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {uploadError && (
                  <p role="alert" className="text-[12px] font-medium text-[#9f2f2f]">
                    {uploadError}
                  </p>
                )}

                {pendingAttachment && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 pl-3.5 pr-2 py-1.5 text-[12px] text-[#151b26]">
                    <FileText size={14} weight="light" className="text-[#785921]" />
                    <span className="max-w-[240px] truncate font-medium">
                      {pendingAttachment.filename}
                    </span>
                    <span className="text-[11px] text-[#5b6472]">
                      ({pendingAttachment.size})
                    </span>
                    <button
                      type="button"
                      aria-label="Remove attachment"
                      onClick={() => {
                        setPendingAttachment(null);
                        setPendingFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="w-5 h-5 rounded-full hover:bg-[#151b26]/10 flex items-center justify-center cursor-pointer"
                    >
                      <X size={12} weight="light" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSend} className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Choose a file to attach"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Attach file"
                    className={`bg-white ring-1 ring-[#151b26]/10 hover:ring-[#151b26] w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-[#5b6472] cursor-pointer ${SPRING_EASE}`}
                  >
                    <Paperclip size={18} weight="light" />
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
                  <MagneticButton type="submit" variant="gold">
                    Send
                  </MagneticButton>
                </form>
              </div>
            </BezelCard>
          </Reveal>

          {/* Specialist Profile */}
          <Reveal delay={100}>
            <BezelCard variant="light" innerClassName="overflow-hidden">
              <div className="bg-[#151b26] p-8 flex flex-col items-center text-center gap-4">
                <div className="w-[88px] h-[88px] rounded-full p-1 ring-1 ring-[#d4bc8b]/40">
                  <img
                    src={assignedAgent.avatarUrl}
                    alt={assignedAgent.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-[28px] text-white leading-tight">
                    {assignedAgent.name}
                  </h2>
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#d4bc8b]">
                    {assignedAgent.title}
                  </p>
                  <p className="text-[13px] text-white/65">
                    {assignedAgent.office}
                  </p>
                </div>
              </div>

              <div className="p-7 space-y-6">
                <div className="space-y-3">
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921]">
                    Megaworld Official Support
                  </p>
                  <div className="flex items-center gap-3 text-[13px] text-[#151b26]">
                    <EnvelopeSimple
                      size={17}
                      weight="light"
                      className="text-[#b5945b] shrink-0"
                    />
                    <span className="truncate">{assignedAgent.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[13px] text-[#151b26]">
                    <Phone
                      size={17}
                      weight="light"
                      className="text-[#b5945b] shrink-0"
                    />
                    <span>{assignedAgent.phone}</span>
                  </div>
                </div>

                <div className="h-px bg-[#151b26]/[0.07]" />

                <div className="space-y-3">
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#785921]">
                    Availability
                  </p>
                  <div className="bg-[#eef4ee] inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-medium text-[#5b6d5b]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        assignedAgent.online ? "bg-[#5b6d5b]" : "bg-[#b5945b]"
                      }`}
                    />
                    <span>
                      {assignedAgent.online
                        ? "Customer Desk Open"
                        : "Specialist Away"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[13px] text-[#5b6472]">
                    <Clock size={16} weight="light" className="shrink-0" />
                    <span>{assignedAgent.hours}</span>
                  </div>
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
