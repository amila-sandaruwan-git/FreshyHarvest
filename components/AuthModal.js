"use client";
// File: components/AuthModal.js
// Purpose: Authentication modal (login/signup).
// What this code does: Reusable UI component used by pages/layouts for AuthModal functionality.
// components/AuthModal.js


import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  AlertIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
} from "@/components/Icons";

const inputClass =
  "w-full rounded-lg border border-line bg-paper px-4 py-3 text-base text-ink placeholder:text-muted/70 transition focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/30";

export default function AuthModal({ isOpen, onClose, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // FORGOT
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password`,
        });
        if (error) throw error;
        setSuccess(
          "Password reset link sent! Check your email inbox and click the link."
        );
        setLoading(false);
        return;
      }

      // REGISTER (buyer)
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role: "consumer" },
            emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/marketplace`,
          },
        });
        if (error) throw error;

        // Detect duplicate email
        if (
          data.user &&
          data.user.identities &&
          data.user.identities.length === 0
        ) {
          setError(
            "This email is already registered. Please log in instead."
          );
          setLoading(false);
          return;
        }

        if (data.user && !data.session) {
          setSuccess(
            "Account created! Check your email to confirm, then log in."
          );
          setLoading(false);
          return;
        }
        onClose();
        router.push("/marketplace");
        return;
      }

      // LOGIN
      const { data: loginData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      // Fetch the user's role to redirect them correctly
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", loginData.user.id)
        .single();

      onClose();

      // Redirect based on role
      if (profile?.role === "admin") {
        router.push("/admin");
      } else if (profile?.role === "farmer") {
        router.push("/farmer/dashboard"); // Adjust if your farmer dashboard is elsewhere
      } else {
        router.push("/marketplace");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    try {
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "/";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=${currentPath}`,
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(err.message || "Google sign-in failed");
    }
  };

  const titles = {
    login: {
      heading: "Welcome back",
      sub: "Log in to continue shopping fresh produce",
    },
    register: {
      heading: "Create your account",
      sub: "Join FreshyHarvest and shop straight from local farms",
    },
    forgot: {
      heading: "Reset your password",
      sub: "We'll send you a link to reset it",
    },
  };

  return (
    <div className="animate-overlay-in fixed inset-0 z-[100] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-heading"
        className="modal-scroll animate-modal-in relative max-h-[95vh] w-full overflow-y-auto rounded-t-2xl border-t border-line bg-surface sm:max-h-[90vh] sm:max-w-md sm:rounded-2xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pb-1 pt-3 sm:hidden">
          <div className="h-1.5 w-12 rounded-full bg-line" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-tint hover:text-ink"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <div className="p-6 sm:p-8">
          {/* Brand */}
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/FreshyHarvest_LOGO.png" alt="FreshyHarvest logo" className="h-8 w-8 object-contain" />
            </span>
            <div>
              <p className="font-display text-lg font-bold leading-tight text-ink">
                FreshyHarvest
              </p>
              <p className="text-xs text-muted">Farm-fresh marketplace</p>
            </div>
          </div>

          {mode !== "forgot" ? (
            <div
              role="tablist"
              aria-label="Log in or sign up"
              className="mb-6 flex rounded-lg border border-line bg-paper p-1"
            >
              {[
                { id: "login", label: "Log in" },
                { id: "register", label: "Sign up" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => switchMode(tab.id)}
                  className={`flex-1 rounded-md py-2.5 text-sm font-semibold transition-colors ${
                    mode === tab.id
                      ? "bg-leaf text-on-leaf"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-leaf"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to login
            </button>
          )}

          <div className="mb-6">
            <h2
              id="auth-heading"
              className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              {titles[mode].heading}
            </h2>
            <p className="mt-1.5 text-sm text-muted">{titles[mode].sub}</p>
          </div>

          {mode !== "forgot" && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-leaf disabled:opacity-50"
              >
                <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#FFC107"
                    d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-line" />
                <span className="text-xs text-muted">or use your email</span>
                <div className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="text-sm font-semibold text-ink"
                  >
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-sm font-medium text-leaf hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-tint hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
              >
                <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-lg border border-leaf/40 bg-tint px-4 py-3 text-ink"
              >
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
                <p className="text-sm">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-leaf px-4 py-3.5 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Log in"
                : mode === "register"
                ? "Create account"
                : "Send reset link"}
            </button>
          </form>

          {mode !== "forgot" && (
            <p className="mt-6 text-center text-sm text-muted">
              {mode === "login" ? (
                <>
                  New to FreshyHarvest?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="font-semibold text-leaf hover:underline"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="font-semibold text-leaf hover:underline"
                  >
                    Log in
                  </button>
                </>
              )}
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full rounded-lg px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-tint hover:text-ink"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
