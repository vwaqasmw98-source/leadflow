"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"signup" | "otp">("signup");
const [otp, setOtp] = useState("");
const [resending, setResending] = useState(false);

const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setError("");

  if (password.length < 8) {
    setError("Password must be at least 8 characters.");
    return;
  }

  setLoading(true);

  try {
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    console.log("Signup request:", email);
console.log("Signup response error:", error);

    if (error) {
      setError(error.message || "Unable to create your account.");
      return;
    }

    setStep("otp");
  } catch {
    setError("Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};


const handleVerifyOTP = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();
  setError("");

  if (!/^\d{6}$/.test(otp)) {
    setError("Please enter a valid 6-digit code.");
    return;
  }

  setLoading(true);

  try {
    const { error: verifyError } =
      await authClient.emailOtp.verifyEmail({
        email,
        otp,
      });

    if (verifyError) {
      setError(verifyError.message || "Invalid verification code.");
      return;
    }

    const { error: loginError } = await authClient.signIn.email({
      email,
      password,
    });

    if (loginError) {
      setError(
        "Email verified, but automatic sign-in failed. Please sign in manually."
      );
      return;
    }

    router.push("/");
    router.refresh();
  } catch {
    setError("Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};

const handleResendOTP = async () => {
  setError("");
  setResending(true);

  try {
    const { error } =
      await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });

    if (error) {
      setError(error.message || "Unable to resend verification code.");
      return;
    }

    setOtp("");
    setError("");
  } catch {
    setError("Unable to resend code. Please try again.");
  } finally {
    setResending(false);
  }
};
  return (
    <main className="min-h-screen bg-[#080c17] text-white">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left Branding Section */}
        <section className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
          <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
          <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />

          <div className="relative z-10">
            <Image
              src="/logo.webp"
              alt="Neeoloft"
              width={260}
              height={60}
              priority
              className="h-auto w-[230px] object-contain"
            />
          </div>

          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
              <Sparkles size={16} />
              LeadFlow by Neeoloft
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
              Find better leads.
              <span
  className="mt-2 block bg-clip-text text-transparent"
  style={{
    backgroundImage:
      "linear-gradient(135deg, #3366fd, #2b57f6 50%, #2045e6)",
  }}
>
  Grow your business.
</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-gray-400">
              Discover potential customers, understand your market, and
              manage your leads with one intelligent platform.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "Discover relevant business opportunities",
                "Analyze websites and qualify potential leads",
                "Organize and manage your sales pipeline",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-400">
                    <ArrowRight size={14} />
                  </div>
                  <span className="text-sm text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 text-sm text-gray-500">
          © 2026 Neeoloft. All rights reserved.
          </div>
        </section>

        {/* Signup Form Section */}
        <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">

            <div className="mb-10 lg:hidden">
              <Image
                src="/logo.webp"
                alt="Neeoloft"
                width={230}
                height={54}
                priority
                className="h-auto w-[190px] object-contain"
              />
              <p className="mt-3 text-sm text-gray-500">
                LeadFlow by Neeoloft
              </p>
            </div>

            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                <Sparkles size={23} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight">
  {step === "signup" ? "Create your account" : "Verify your email"}
</h2>

<p className="mt-2 text-sm text-gray-400">
  {step === "signup"
    ? "Get started with LeadFlow today."
    : "Enter the 6-digit code sent to your email address."}
</p>
            </div>

            {step === "signup" ? (
  <form onSubmit={handleSignup} className="space-y-5">
    <div>
      <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-300">
        Full name
      </label>
      <input
        id="name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter your full name"
        required
        autoComplete="name"
        className="h-12 w-full rounded-lg border border-white/10 bg-[#111827] px-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
      />
    </div>

    <div>
      <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-300">
        Email address
      </label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
        autoComplete="email"
        className="h-12 w-full rounded-lg border border-white/10 bg-[#111827] px-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
      />
    </div>

    <div>
      <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-300">
        Password
      </label>

      <div className="relative">
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a strong password"
          required
          minLength={8}
          autoComplete="new-password"
          className="h-12 w-full rounded-lg border border-white/10 bg-[#111827] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Use at least 8 characters.
      </p>
    </div>

    {error && (
      <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
        {error}
      </div>
    )}

    <button
      type="submit"
      disabled={loading}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <>
          <LoaderCircle size={18} className="animate-spin" />
          Creating account...
        </>
      ) : (
        <>
          Create account
          <ArrowRight size={17} />
        </>
      )}
    </button>
  </form>

  
) : (
  <form onSubmit={handleVerifyOTP} className="space-y-5">
    <div>
      <label htmlFor="otp" className="mb-2 block text-sm font-medium text-gray-300">
        Verification code
      </label>

      <input
        id="otp"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
        placeholder="Enter 6-digit code"
        required
        className="h-14 w-full rounded-lg border border-white/10 bg-[#111827] px-4 text-center text-2xl font-bold tracking-[0.5em] text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
      />

      <p className="mt-3 text-sm text-gray-400">
        We sent a verification code to:
      </p>
      <p className="text-sm font-medium text-blue-400 break-all">
        {email}
      </p>
      <p className="mt-2 text-xs text-gray-500">
        Your code expires in 10 minutes.
      </p>
    </div>

    {error && (
      <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
        {error}
      </div>
    )}

    <button
      type="submit"
      disabled={loading || otp.length !== 6}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <>
          <LoaderCircle size={18} className="animate-spin" />
          Verifying...
        </>
      ) : (
        <>
          Verify email
          <ShieldCheck size={17} />
        </>
      )}
    </button>

    <div className="text-center">
      <button
        type="button"
        onClick={handleResendOTP}
        disabled={resending}
        className="text-sm font-semibold text-blue-400 transition hover:text-blue-300 disabled:opacity-50"
      >
        {resending ? "Sending code..." : "Resend verification code"}
      </button>
    </div>

    <button
      type="button"
      onClick={() => {
        setStep("signup");
        setOtp("");
        setError("");
      }}
      className="w-full text-sm text-gray-400 transition hover:text-white"
    >
      Back to signup
    </button>
  </form>
)}

<div className="mt-5">
  <button
    type="button"
    onClick={async () => {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
    }}
    className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-white/10 bg-[#111827] text-sm font-semibold text-white transition hover:bg-white/[0.06]"
  >
    <svg viewBox="0 0 48 48" className="h-5 w-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.27 5.64c4.25-3.92 7.51-9.7 7.51-17.29Z"/>
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.81l-7.27-5.64c-2.02 1.35-4.6 2.15-8.64 2.15-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
    </svg>
    Continue with Google
  </button>
</div>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-xs text-gray-500">SECURE ACCOUNT ACCESS</span>
              <div className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
              <ShieldCheck size={15} className="text-green-500" />
              Your account is protected with secure authentication.
            </div>

            <p className="mt-8 text-center text-sm text-gray-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-10 text-center text-xs text-gray-600">
              Powered by Neeoloft
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}