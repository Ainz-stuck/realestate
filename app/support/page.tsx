"use client";

import { useRef, useState } from "react";
import { DarkFooter, PortalHeader } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";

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
    <div className="min-h-screen flex flex-col bg-[#f6f6f3]">
      <PortalHeader active="support" showSupportLinks />

      {/* Property Context Strip */}
      <div className="w-full bg-white border-b border-[#e1e2de] py-6">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[14px] font-bold tracking-[2px] uppercase text-[#785921] mb-1">
              Your Property
            </p>
            <h1 className="font-display text-[26px] leading-[1.2] text-[#172033]">
              {selectedProperty.name} | Unit {selectedUnit.id}
            </h1>
          </div>
          <div className="bg-[#eaf2eb] border border-[#607d68] rounded-[100px] px-4 py-2 inline-flex items-center gap-2 self-start sm:self-auto">
            <img
              src="/assets/047d1b04a98b38f4.svg"
              width={8}
              height={8}
              alt=""
            />
            <span className="text-[14px] font-bold text-[#607d68]">
              Active Reservation
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 items-start">
          {/* Chat Card */}
          <section className="bg-white border border-[#e1e2de] rounded-[16px] overflow-hidden">
            <div className="border-b border-[#e1e2de] p-6 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-[20px] text-[#172033]">
                  Property Consultation
                </h2>
                <span className="bg-[#eaf2eb] rounded-[100px] px-2.5 py-1 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#607d68]">
                  <img
                    src="/assets/bdee9656dead84dd.svg"
                    width={6}
                    height={6}
                    alt=""
                  />
                  Specialist Online
                </span>
              </div>
              <img
                src="/assets/5aded194c1a8e08b.svg"
                width={18}
                height={18}
                alt=""
              />
            </div>

            {/* Thread */}
            <div className="p-6 space-y-5 bg-white">
              {chatMessages.map((msg) => {
                const isBuyer = msg.sender === "buyer";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-1.5 ${
                      isBuyer ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[14px]">
                      <span
                        className={`font-bold ${
                          isBuyer ? "text-[#172033]" : "text-[#785921]"
                        }`}
                      >
                        {msg.senderName}
                      </span>
                      <span className="text-[#576375]">{msg.roleLabel}</span>
                    </div>

                    <div
                      className={`max-w-[620px] rounded-[12px] p-4 text-[14px] leading-[1.5] ${
                        isBuyer
                          ? "bg-[#172033] text-white"
                          : "bg-[#f0f1ee] text-[#172033]"
                      }`}
                    >
                      <p>{msg.text}</p>

                      {msg.attachment && (
                        <div className="mt-3 bg-white border border-[#e1e2de] rounded-[8px] px-3 py-2.5 flex items-center gap-3 w-full sm:w-[380px]">
                          <div className="bg-[#fadbd8] rounded-[6px] w-[32px] h-[32px] flex items-center justify-center shrink-0">
                            <img
                              src="/assets/26cbb563962d7b74.svg"
                              width={18}
                              height={18}
                              alt=""
                            />
                          </div>
                          <div className="flex-1 min-w-0 text-[14px]">
                            <p className="font-semibold text-[#172033] truncate">
                              {msg.attachment.filename}
                            </p>
                            <p className="text-[#576375]">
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
                            className="shrink-0 p-1 hover:opacity-75 cursor-pointer"
                          >
                            <img
                              src="/assets/d72f745afd05f52e.svg"
                              width={16}
                              height={16}
                              alt=""
                            />
                          </button>
                        </div>
                      )}
                    </div>

                    <span className="text-[14px] text-[#576375]">
                      {msg.timestamp}
                    </span>
                  </div>
                );
              })}

              {downloadNotice && (
                <p className="text-[12px] font-semibold text-[#607d68]">
                  ✓ Florence_Unit0803_PaymentSchedule.pdf prepared for review.
                </p>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-[#e1e2de] p-5 flex items-center gap-3 sm:gap-4 bg-white"
            >
              <button
                type="button"
                aria-label="Attach file"
                className="bg-[#f6f6f3] hover:bg-[#ecece7] w-[42px] h-[42px] rounded-[8px] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <img
                  src="/assets/b176375001d9dbdb.svg"
                  width={18}
                  height={18}
                  alt=""
                />
              </button>
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 min-w-0 h-[42px] px-4 bg-[#f6f6f3] border border-[#e1e2de] rounded-[8px] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
              />
              <button
                type="submit"
                className="bg-[#c6a355] hover:bg-[#b59244] transition-colors h-[42px] px-4 sm:w-[100px] rounded-[8px] flex items-center justify-center gap-2 text-[14px] font-bold text-white shrink-0 cursor-pointer"
              >
                <span>Send</span>
                <img
                  src="/assets/2d25d51ab89820bb.svg"
                  width={14}
                  height={14}
                  alt=""
                />
              </button>
            </form>
          </section>

          {/* Specialist Profile Card */}
          <aside className="bg-white border border-[#e1e2de] rounded-[16px] overflow-hidden">
            <div className="bg-[#172033] p-7 flex flex-col items-center text-center gap-4">
              <div className="w-[80px] h-[80px] rounded-full overflow-hidden bg-[#f6f1e7]">
                <img
                  src="/assets/5d49efcfedc90095.png"
                  alt="Maria Santos"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <h2 className="font-display font-bold text-[22px] text-white">
                  Maria Santos
                </h2>
                <p className="text-[14px] font-bold tracking-[1px] uppercase text-[#c2ccdb]">
                  Senior Property Specialist
                </p>
                <p className="text-[14px] text-[#c2ccdb]">
                  Megaworld - McKinley West Division
                </p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-3">
                <p className="text-[14px] font-bold tracking-[1.5px] uppercase text-[#785921]">
                  Contact Information
                </p>
                <div className="flex items-center gap-3 text-[14px] font-medium text-[#172033]">
                  <img
                    src="/assets/aa7c54f8990663d4.svg"
                    width={16}
                    height={16}
                    alt=""
                  />
                  <span className="truncate">
                    maria.santos@megaworld.com.ph
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[14px] font-medium text-[#172033]">
                  <img
                    src="/assets/9ccbb032686df58a.svg"
                    width={16}
                    height={16}
                    alt=""
                  />
                  <span>+63 917 555 8901</span>
                </div>
              </div>

              <div className="overflow-hidden">
                <img
                  src="/assets/8cf9db0a881b1722.svg"
                  width={352}
                  height={1}
                  alt=""
                />
              </div>

              <div className="space-y-3">
                <p className="text-[14px] font-bold tracking-[1.5px] uppercase text-[#785921]">
                  Availability
                </p>
                <div className="bg-[#eaf2eb] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[14px] font-bold text-[#607d68]">
                  <img
                    src="/assets/bdee9656dead84dd.svg"
                    width={6}
                    height={6}
                    alt=""
                  />
                  <span>Available Today</span>
                </div>
                <div className="flex items-center gap-2 text-[14px] text-[#4e5767]">
                  <img
                    src="/assets/a48a1f31bad54742.svg"
                    width={14}
                    height={14}
                    alt=""
                  />
                  <span>9:00 AM – 6:00 PM PST</span>
                </div>
              </div>

              <div className="overflow-hidden">
                <img
                  src="/assets/8cf9db0a881b1722.svg"
                  width={352}
                  height={1}
                  alt=""
                />
              </div>

              <button
                type="button"
                onClick={handleFocusComposer}
                className="w-full h-[46px] bg-[#c6a355] hover:bg-[#b59244] transition-colors rounded-[8px] text-[14px] font-bold text-white cursor-pointer"
              >
                Message Agent
              </button>
            </div>
          </aside>
        </div>
      </main>

      <DarkFooter />
    </div>
  );
}
