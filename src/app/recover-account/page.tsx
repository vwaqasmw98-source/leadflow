"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  LoaderCircle,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type RecoveryStep = "email" | "otp" | "link";

export default function RecoverAccountPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<RecoveryStep>("email");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");

  const handleSendOTP = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const { error } =
        await authClient.emailOtp.sendVerificationOtp({
          email: normalizedEmail,
          type: "sign-in",
        });

      if (error) {
        setError(
          error.message || "Unable to send verification code."
        );
        return;
      }

      setEmail(normalizedEmail);
      setStep("otp");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit code.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signIn.emailOtp({
        email,
        otp,
      });

      if (error) {
        setError(
          error.message || "Invalid or expired verification code."
        );
        return;
      }

      setStep("link");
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
          type: "sign-in",
        });

      if (error) {
        setError(
          error.message || "Unable to resend verification code."
        );
        return;
      }

      setOtp("");
    } catch {
      setError("Unable to resend code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const handleLinkGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      const { error } = await authClient.linkSocial({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        setError(error.message || "Unable to link Google account.");
        setLoading(false);
      }
    } catch {
      setError("Unable to connect Google. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#030712] text-white">
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <div className="mb-10 text-center">
            <Link href="/login">
              <Image
                src="/logo.webp"
                alt="Neeoloft"
                width={230}
                height={54}
                priority
                className="mx-auto h-auto w-[190px] object-contain"
              />
            </Link>

            <p className="mt-3 text-sm text-gray-500">
              LeadFlow by Neeoloft
            </p>
          </div>

          <div className="mb-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
              {step === "email" ? (
                <Mail size={23} />
              ) : step === "otp" ? (
                <ShieldCheck size={23} />
              ) : (
                <Sparkles size={23} />
              )}
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              {step === "email"
                ? "Recover your account"
                : step === "otp"
                  ? "Verify your email"
                  : "Connect your Google account"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              {step === "email"
                ? "Verify ownership of your existing LeadFlow account to restore access."
                : step === "otp"
                  ? "Enter the 6-digit verification code sent to your email."
                  : "Your account is verified. Connect Google for faster sign-in next time."}
            </p>
          </div>

          {step === "email" && (
            <form onSubmit={handleSendOTP} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Registered email address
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

              <p className="text-xs leading-5 text-gray-500">
                Use the email address associated with your existing
                LeadFlow account. This recovery process does not create
                a new account.
              </p>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Sending code...
                  </>
                ) : (
                  <>
                    Send verification code
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div>
                <label
                  htmlFor="otp"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Verification code
                </label>

                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="Enter 6-digit code"
                  required
                  className="h-14 w-full rounded-lg border border-white/10 bg-[#111827] px-4 text-center text-2xl font-bold tracking-[0.5em] text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                />

                <p className="mt-3 text-sm text-gray-400">
                  Verification code sent to:
                </p>

                <p className="break-all text-sm font-medium text-blue-400">
                  {email}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Your code expires in 10 minutes.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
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
                    Verify and recover account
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
                  {resending
                    ? "Sending code..."
                    : "Resend verification code"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setError("");
                }}
                className="w-full text-sm text-gray-400 transition hover:text-white"
              >
                Change email address
              </button>
            </form>
          )}

          {step === "link" && (
            <div className="space-y-5">
              <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-400">
                  <ShieldCheck size={18} />
                  Email successfully verified
                </div>

                <p className="mt-2 text-sm leading-6 text-gray-300">
                  Your existing account has been recovered. Your
                  previous unverified password credential was removed
                  for security. Connect Google to use it for future
                  sign-ins.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleLinkGoogle}
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Connecting Google...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 48 48" className="h-5 w-5">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.27 5.64c4.25-3.92 7.51-9.7 7.51-17.29Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.91-5.81l-7.27-5.64c-2.02 1.35-4.6 2.15-8.64 2.15-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                      />
                    </svg>
                    Connect Google account
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => router.push("/")}
                className="w-full text-sm text-gray-400 transition hover:text-white"
              >
                Continue to LeadFlow without linking
              </button>
            </div>
          )}

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-xs text-gray-500">
              SECURE ACCOUNT RECOVERY
            </span>
            <div className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck size={15} className="text-blue-400" />
            Your account is protected with secure authentication.
          </div>

          <p className="mt-8 text-center text-sm text-gray-400">
            Remember your password?{" "}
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
      </div>
    </main>
  );
}