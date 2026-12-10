"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthHeader } from "@/components/site-chrome";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f5]">
      <AuthHeader mode="sign-in" />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 border-t border-[#e9e9e6]">
        {/* Left Visual Side */}
        <section className="relative min-h-[460px] lg:min-h-[820px] overflow-hidden bg-[#172033] flex flex-col justify-between p-8 sm:p-14 lg:p-[75px]">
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
            className="hidden sm:block absolute bottom-0 right-[12%] h-[62%] w-auto object-contain pointer-events-none opacity-90"
          />
          <img
            src="/assets/37a125b4274e947a.png"
            alt=""
            className="hidden sm:block absolute bottom-0 right-[28%] h-[50%] w-auto object-contain pointer-events-none opacity-90"
          />
          <div className="hidden lg:block absolute right-[-120px] top-[110px] w-[460px] h-[460px] rounded-[50px] border border-[#d5bd8833] pointer-events-none" />

          <div className="relative z-10 max-w-[480px]">
            <div className="flex items-center gap-3.5 mb-5">
              <span className="w-[34px] h-px bg-[#d5bd88]" />
              <p className="text-[12px] font-bold tracking-[2.5px] uppercase text-[#d5bd88]">
                Megaworld Residences
              </p>
            </div>
            <h1 className="font-display text-[38px] sm:text-[46px] leading-[1.12] text-white mb-5">
              Your next
              <br />
              address starts
              <br />
              <span className="text-[#d5bd88]">here.</span>
            </h1>
            <p className="text-[15px] leading-[1.45] text-[#d3d8e0] max-w-[398px]">
              Access your property journey, save your favorite residences, schedule private viewings, and manage your reservations in one place.
            </p>
          </div>

          <blockquote className="relative z-10 border-l-2 border-[#b89a5a] pl-4 max-w-[410px] mt-12">
            <p className="font-display text-[15px] leading-[1.45] text-[#d9dde3]">
              “Building communities that bring together everything you need to live, work, and play.”
            </p>
          </blockquote>
        </section>

        {/* Right Form Side */}
        <section className="bg-white flex flex-col justify-between px-6 sm:px-12 py-12 lg:py-16">
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-[440px]">
              <div className="mb-8">
                <p className="text-[12px] font-bold tracking-[2px] uppercase text-[#785921] mb-2">
                  Customer Portal
                </p>
                <h2 className="font-display text-[36px] leading-[1.2] text-[#172033] mb-2">
                  Welcome back.
                </h2>
                <p className="text-[14px] text-[#576375]">
                  Sign in to continue exploring your next home.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-[14px] font-bold text-[#394355] mb-2"
                  >
                    Email address <span className="text-[#b89a5a]">*</span>
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full h-[55px] px-4 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signin-password"
                    className="block text-[14px] font-bold text-[#394355] mb-2"
                  >
                    Password <span className="text-[#b89a5a]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-[55px] pl-4 pr-11 bg-white border border-[#e2e3df] text-[14px] text-[#172033] placeholder:text-[#576375] focus:outline-none focus:border-[#172033]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[15px] text-[#576375] hover:text-[#172033] cursor-pointer"
                    >
                      {showPassword ? "◎" : "◉"}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[14px] pt-0.5">
                  <label className="flex items-center gap-2.5 text-[#576375] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 accent-[#172033] rounded-[3px] border-[#758296]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => router.push("/register")}
                    className="font-bold text-[#785921] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-[53px] bg-[#172033] hover:bg-[#24314c] transition-colors text-white text-[14px] font-bold tracking-[0.2px] cursor-pointer"
                >
                  Sign In
                </button>
              </form>

              <div className="flex items-center gap-3 my-7">
                <span className="flex-1 h-px bg-[#e2e3df]" />
                <span className="text-[12px] font-semibold tracking-[1px] text-[#576375]">
                  OR
                </span>
                <span className="flex-1 h-px bg-[#e2e3df]" />
              </div>

              <p className="text-center text-[14px] text-[#737b89] mb-6">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#9b7938] hover:underline"
                >
                  Create an account
                </Link>
              </p>

              <div className="flex items-center justify-center gap-2 text-[12px] text-[#576375]">
                <span className="w-[20px] h-[21px] border border-[#aaaeb5] flex items-center justify-center text-[12px]">
                  ✓
                </span>
                <span>Your information is securely protected.</span>
              </div>
            </div>
          </div>

          <p className="text-[12px] text-[#576375] text-right mt-8">
            © 2026 Megaworld Corporation
          </p>
        </section>
      </main>
    </div>
  );
}
