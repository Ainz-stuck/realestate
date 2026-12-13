"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthHeader, PortalFooter } from "@/components/site-chrome";
import { usePortal } from "@/components/portal-provider";
import { isStrongPassword } from "@/lib/catalog-helpers";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { CheckCircle, ShieldCheck } from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  MagneticLink,
  Reveal,
} from "@/components/luxury-primitives";

export default function ResetPasswordPage() {
  const { authUser, authLoading } = usePortal();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isStrongPassword(password)) {
      setError(
        "Password must be at least 8 characters with a number and special character."
      );
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !authUser) {
      setError(
        "Recovery session not active. Please request a fresh password reset link from Sign In."
      );
      return;
    }
    setSaving(true);
    const { error: updateErr } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateErr) {
      setError(updateErr.message);
      return;
    }
    setDone(true);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <AuthHeader mode="sign-in" />

      <main className="flex-1 max-w-[540px] w-full mx-auto px-4 sm:px-8 py-20 lg:py-28 flex items-center">
        <Reveal className="w-full">
          <BezelCard variant="light" innerClassName="p-8 sm:p-11">
            <EyebrowPill className="mb-4">Account Security</EyebrowPill>
            <h1 className="font-display text-[38px] leading-[1.06] text-[#151b26] mb-2">
              Set a new{" "}
              <span className="italic text-[#785921]">password.</span>
            </h1>
            <p className="text-[13px] text-[#5b6472] mb-7">
              Choose an 8+ character password with a number and special character.
            </p>

            {done ? (
              <div className="space-y-5">
                <div className="rounded-2xl bg-[#eef4ee] ring-1 ring-[#5b6d5b]/30 p-4 flex items-center gap-3 text-[13px] text-[#3f573f]">
                  <CheckCircle size={20} weight="light" className="shrink-0" />
                  <span>Password updated cleanly. You can continue to your account.</span>
                </div>
                <MagneticLink href="/account" variant="primary" className="w-full">
                  Open Buyer Account
                </MagneticLink>
              </div>
            ) : !authLoading && !authUser ? (
              <div className="space-y-5">
                <div className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/30 p-4 flex items-start gap-3 text-[13px] text-[#785921]">
                  <ShieldCheck size={20} weight="light" className="shrink-0 mt-0.5" />
                  <span>
                    Open the password recovery link sent to your email or sign in first before setting a new password.
                  </span>
                </div>
                <MagneticLink href="/sign-in" variant="primary" className="w-full">
                  Return to Sign In
                </MagneticLink>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-pw"
                    className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-1.5"
                  >
                    New Password
                  </label>
                  <input
                    id="reset-pw"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ chars, number, symbol"
                    className="w-full h-12 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[14px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reset-confirm"
                    className="block text-[10px] uppercase tracking-[0.18em] font-medium text-[#5b6472] mb-1.5"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="reset-confirm"
                    type="password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full h-12 px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/12 text-[14px]"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-[12px] font-medium text-[#9f2f2f]">
                    {error}
                  </p>
                )}

                <MagneticButton
                  type="submit"
                  variant="primary"
                  disabled={saving || authLoading}
                  className="w-full"
                >
                  {saving ? "Updating..." : "Update Password"}
                </MagneticButton>
                <div className="text-center pt-1">
                  <Link
                    href="/account"
                    className="text-[12px] text-[#5b6472] hover:text-[#151b26] underline"
                  >
                    Back to Account Hub
                  </Link>
                </div>
              </form>
            )}
          </BezelCard>
        </Reveal>
      </main>

      <PortalFooter maxWidthClass="max-w-[540px]" />
    </div>
  );
}
