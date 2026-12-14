"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthHeader } from "@/components/site-chrome";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { sanitizeNextPath } from "@/lib/catalog-helpers";
import { Check } from "@/components/portal-icons";
import {
  BezelCard,
  EyebrowPill,
  MagneticButton,
  Reveal,
} from "@/components/luxury-primitives";

function SignInInner() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(() => {
    const errParam = searchParams.get("error");
    if (errParam === "link_expired") {
      return "That verification or password reset link has expired. Please sign in or request a new link.";
    }
    if (errParam === "config_missing") {
      return "Supabase environment variables are not configured on this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in Vercel and redeploy.";
    }
    return "";
  });
  const [resetMessage, setResetMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setFormError("Please enter both your email address and password.");
      return;
    }
    setFormError("");
    setSubmitting(true);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        "Supabase environment variables are not configured on this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in Vercel and redeploy."
      );
      setSubmitting(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setFormError(error.message || "Invalid email or password.");
        setSubmitting(false);
        return;
      }

      let targetPath = "/dashboard";
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, is_active")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profile?.is_active === false) {
          await supabase.auth.signOut().catch(() => undefined);
          setFormError(
            "This account has been suspended. Please contact Megaworld Customer Service."
          );
          setSubmitting(false);
          return;
        }
        const safeNext = nextPath ? sanitizeNextPath(nextPath, "") : "";
        if (safeNext) {
          targetPath = safeNext;
        } else if (profile?.role === "admin" || profile?.role === "agent") {
          targetPath = "/admin";
        }
      } else if (nextPath) {
        const safeNext = sanitizeNextPath(nextPath, "");
        if (safeNext) targetPath = safeNext;
      }

      window.location.assign(targetPath);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to sign in right now. Please try again."
      );
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setFormError("");
    const trimmedEmail = email.trim();
    const supabase = getSupabaseBrowserClient();
    if (supabase && trimmedEmail) {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (!error) {
        setResetMessage(
          `Password reset link sent to ${trimmedEmail}. Check your inbox to restore access.`
        );
        return;
      }
    }
    setResetMessage(
      "Enter your email above and tap Forgot password, or contact Megaworld Customer Service at customerservice@megaworldcorp.com or +63 (02) 8888-6342."
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fdfbf7]">
      <AuthHeader mode="sign-in" />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Editorial Left Visual */}
        <Reveal className="lg:col-span-6">
          <BezelCard
            variant="dark"
            className="h-full"
            innerClassName="relative min-h-[460px] lg:min-h-[760px] h-full flex flex-col justify-between p-8 sm:p-14"
          >
            <img
              src="/assets/949784ad121b0ab0.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <img
              src="/assets/65e25be4b60d26a8.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <img
              src="/assets/ff3ebcbf0fd3bcc1.png"
              alt=""
              className="hidden sm:block absolute bottom-0 right-[8%] h-[60%] w-auto object-contain pointer-events-none opacity-85"
            />
            <img
              src="/assets/37a125b4274e947a.png"
              alt=""
              className="hidden sm:block absolute bottom-0 right-[24%] h-[48%] w-auto object-contain pointer-events-none opacity-85"
            />

            <div className="relative z-10 max-w-[460px]">
              <EyebrowPill tone="dark" className="mb-6">
                Megaworld Residences
              </EyebrowPill>
              <h1 className="font-display text-[42px] sm:text-[56px] leading-[1.04] text-white mb-5">
                Your next
                <br />
                address starts{" "}
                <span className="italic text-[#d4bc8b]">here.</span>
              </h1>
              <p className="text-[15px] leading-[1.6] text-white/75 max-w-[390px]">
                Access your property journey, save your favorite residences, schedule private viewings, and manage your reservations in one place.
              </p>
            </div>

            <blockquote className="relative z-10 border-l border-[#d4bc8b]/60 pl-5 max-w-[400px] mt-12">
              <p className="font-display italic text-[20px] leading-[1.4] text-white/85">
                “Building communities that bring together everything you need to live, work, and play.”
              </p>
            </blockquote>
          </BezelCard>
        </Reveal>

        {/* Right Form Side */}
        <Reveal delay={100} className="lg:col-span-6 flex items-center">
          <BezelCard variant="light" className="w-full" innerClassName="p-8 sm:p-14">
            <div className="max-w-[440px] mx-auto">
              <h2 className="font-display text-[38px] sm:text-[44px] leading-[1.08] text-[#151b26] mb-2">
                Welcome <span className="italic text-[#785921]">back.</span>
              </h2>
              <p className="text-[14px] text-[#5b6472] mb-9">
                Sign in to continue exploring your next home.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                  >
                    Email address <span className="text-[#b5945b]">*</span>
                  </label>
                  <input
                    id="signin-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFormError("");
                    }}
                    placeholder="Enter your email address"
                    className="w-full h-[54px] px-4 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signin-password"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#5b6472] mb-2"
                  >
                    Password <span className="text-[#b5945b]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setFormError("");
                      }}
                      placeholder="Enter your password"
                      className="w-full h-[54px] pl-4 pr-12 rounded-2xl bg-[#fdfbf7] ring-1 ring-[#151b26]/10 text-[14px] text-[#151b26] placeholder:text-[#5b6472]/70 focus:outline-none focus:ring-[#b5945b]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-[#5b6472] hover:text-[#151b26] cursor-pointer"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[13px] pt-1">
                  <label
                    htmlFor="signin-remember"
                    className="flex items-center gap-2.5 text-[#5b6472] cursor-pointer select-none"
                  >
                    <input
                      id="signin-remember"
                      name="rememberMe"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 accent-[#151b26] rounded"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleForgotPassword()}
                    className="font-medium text-[#785921] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                {resetMessage && (
                  <p className="rounded-2xl bg-[#f8f4ec] ring-1 ring-[#b5945b]/25 px-4 py-3 text-[12px] text-[#5b6472]">
                    {resetMessage}
                  </p>
                )}

                {formError && (
                  <p
                    role="alert"
                    className="text-[12px] font-medium text-[#9f2f2f]"
                  >
                    {formError}
                  </p>
                )}

                <div className="pt-2">
                  <MagneticButton
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? "Signing In..." : "Sign In to Portal"}
                  </MagneticButton>
                </div>
              </form>

              <div className="flex items-center gap-3 my-8">
                <span className="flex-1 h-px bg-[#151b26]/10" />
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#5b6472]">
                  Or
                </span>
                <span className="flex-1 h-px bg-[#151b26]/10" />
              </div>

              <p className="text-center text-[13px] text-[#5b6472] mb-6">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#785921] hover:underline"
                >
                  Create an account
                </Link>
              </p>

              <div className="flex items-center justify-center gap-2 text-[12px] text-[#5b6472]">
                <span className="w-5 h-5 rounded-full bg-[#151b26]/[0.05] flex items-center justify-center text-[#151b26]">
                  <Check size={11} weight="bold" />
                </span>
                <span>Your information is securely protected.</span>
              </div>
            </div>
          </BezelCard>
        </Reveal>
      </main>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#fdfbf7] text-[14px] text-[#5b6472]">
          Loading sign in...
        </div>
      }
    >
      <SignInInner />
    </Suspense>
  );
}
