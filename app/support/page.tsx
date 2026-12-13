"use client";

import { useRef, useState } from "react";
import { DarkFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
  SPRING_EASE,
} from "@/components/luxury-primitives";

export default function AgentSupportPage() {
  const { selectedProperty, selectedUnit, chatMessages, addChatMessage } =
    usePortal();
  const [draft, setDraft] = useState("");
  const [downloadNotice, setDownloadNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addChatMessage(draft);
    setDraft("");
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
            <span className="rounded-full bg-[#eef4ee] ring-1 ring-[#5b6d5b]/30 px-4 py-2 inline-flex items-center gap-2 text-[12px] font-medium text-[#5b6d5b] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#5b6d5b]" />
              Active Reservation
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
              <div className="p-6 sm:p-7 space-y-6 bg-white">
                {chatMessages.map((msg) => {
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
                            <button
                              type="button"
                              onClick={() => {
                                setDownloadNotice(true);
                                setTimeout(() => setDownloadNotice(false), 3000);
                              }}
                              aria-label="Download attachment"
                              className="shrink-0 p-1.5 text-[#785921] hover:opacity-75 cursor-pointer"
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M8 2V11.25M8 11.25L4.25 7.5M8 11.25L11.75 7.5M3 13.75H13"
                                  stroke="currentColor"
                                  strokeWidth="1.25"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                        )}
                      </div>

                      <span className="text-[11px] text-[#5b6472]">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })}

                {downloadNotice && (
                  <p className="text-[12px] font-medium text-[#5b6d5b]">
                    ✓ Florence_Unit0803_PaymentSchedule.pdf prepared for review.
                  </p>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="border-t border-[#151b26]/[0.07] p-5 flex items-center gap-3 bg-[#fdfbf7]"
              >
                <button
                  type="button"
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
                <MagneticButton type="submit" variant="gold">
                  Send
                </MagneticButton>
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
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="text-[#b5945b] shrink-0"
                      aria-hidden="true"
                    >
                      <rect
                        x="1.5"
                        y="2.75"
                        width="13"
                        height="10.5"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M2 4.5L8 8.5L14 4.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="truncate">
                      customerservice@megaworldcorp.com
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[13px] text-[#151b26]">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="text-[#b5945b] shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 2.5H5.5L6.75 5.5L5.25 6.75A9 9 0 0 0 9.25 10.75L10.5 9.25L13.5 10.5V13A1.5 1.5 0 0 1 12 14.5C6.75 14.2 1.8 9.25 1.5 4A1.5 1.5 0 0 1 3 2.5Z"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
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
                  <div className="flex items-center gap-2.5 text-[13px] text-[#5b6472]">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="7"
                        cy="7"
                        r="5.75"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M7 3.75V7L9.25 8.25"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>Mon – Sat · 8:00 AM – 12:00 MN</span>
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
