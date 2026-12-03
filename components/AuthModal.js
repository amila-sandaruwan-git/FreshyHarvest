// components/AuthModal.js

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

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
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center
        bg-black/70 dark:bg-black/85 backdrop-blur-md animate-fade-in
        p-0 sm:p-4"
    >
      <div
        className="relative w-full sm:max-w-lg
          bg-white dark:bg-[#0d1210]
          rounded-t-3xl sm:rounded-3xl
          shadow-2xl dark:shadow-green-500/10
          border-t sm:border border-gray-100 dark:border-green-500/20
          max-h-[95vh] sm:max-h-[90vh]
          overflow-y-auto modal-scroll
          animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent" />

        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-700" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-xl
            bg-gray-100 hover:bg-gray-200
            dark:bg-white/5 dark:hover:bg-white/10
            text-gray-600 dark:text-gray-300
            transition active:scale-95 z-10"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-600/30 dark:shadow-green-500/40 dark:ring-1 dark:ring-green-400/20">
              <span className="text-2xl">🌿</span>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white text-base leading-tight">
                Freshy
                <span className="text-green-600 dark:text-green-400">
                  Harvest
                </span>
              </p>
              <p className="text-xs text-gray-500 dark:text-green-400/70 font-medium">
                Farm-fresh marketplace
              </p>
            </div>
          </div>

          {mode !== "forgot" ? (
            <div className="mb-6">
              <div className="relative flex p-1 bg-gray-100 dark:bg-white/5 rounded-2xl">
                <span
                  className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl
                    bg-gradient-to-r from-green-600 to-emerald-600
                    dark:from-green-500 dark:to-emerald-500
                    shadow-md shadow-green-600/30 dark:shadow-green-500/40
                    transition-transform duration-300 ease-out
                    ${mode === "register" ? "translate-x-full" : "translate-x-0"}`}
                />
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`relative z-10 flex-1 py-3 rounded-xl text-sm font-bold transition-colors ${
                    mode === "login"
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className={`relative z-10 flex-1 py-3 rounded-xl text-sm font-bold transition-colors ${
                    mode === "register"
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 transition"
            >
              <span>←</span> Back to login
            </button>
          )}

          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
              {titles[mode].heading}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {titles[mode].sub}
            </p>
          </div>

          {mode !== "forgot" && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3
                  px-4 py-3.5 rounded-2xl
                  border-2 border-gray-200 dark:border-green-500/20
                  bg-white dark:bg-white/5
                  hover:bg-gray-50 dark:hover:bg-white/10
                  hover:border-gray-300 dark:hover:border-green-500/40
                  transition-all active:scale-[0.98]
                  disabled:opacity-50"
              >
                <svg width="20" height="20" viewBox="0 0 48 48">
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
                <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                  Continue with Google
                </span>
              </button>

              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-gray-200 dark:bg-green-500/10" />
                <span className="text-[11px] font-bold text-gray-400 dark:text-green-400/70 uppercase tracking-widest">
                  or
                </span>
                <div className="flex-1 h-px bg-gray-200 dark:bg-green-500/10" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3.5 rounded-2xl
                    border border-gray-200 dark:border-green-500/20
                    bg-gray-50 dark:bg-white/5
                    text-gray-900 dark:text-white
                    placeholder-gray-400 dark:placeholder-gray-500
                    text-base
                    focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400
                    focus:border-transparent
                    transition"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 rounded-2xl
                  border border-gray-200 dark:border-green-500/20
                  bg-gray-50 dark:bg-white/5
                  text-gray-900 dark:text-white
                  placeholder-gray-400 dark:placeholder-gray-500
                  text-base
                  focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400
                  focus:border-transparent
                  transition"
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs font-semibold text-green-600 dark:text-green-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    className="w-full px-4 py-3.5 pr-12 rounded-2xl
                      border border-gray-200 dark:border-green-500/20
                      bg-gray-50 dark:bg-white/5
                      text-gray-900 dark:text-white
                      placeholder-gray-400 dark:placeholder-gray-500
                      text-base
                      focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400
                      focus:border-transparent
                      transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50">
                <span className="text-lg flex-shrink-0">⚠️</span>
                <p className="text-sm text-red-700 dark:text-red-300">
                  {error}
                </p>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800/50">
                <span className="text-lg flex-shrink-0">✅</span>
                <p className="text-sm text-green-700 dark:text-green-300">
                  {success}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-4 rounded-2xl font-bold text-white
                bg-gradient-to-r from-green-600 to-emerald-600
                dark:from-green-500 dark:to-emerald-500
                hover:from-green-700 hover:to-emerald-700
                dark:hover:from-green-400 dark:hover:to-emerald-400
                shadow-lg shadow-green-600/30 dark:shadow-green-500/40
                hover:shadow-xl
                transition-all active:scale-[0.98]
                disabled:opacity-60 disabled:cursor-not-allowed
                text-base"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Log In"
                : mode === "register"
                ? "Create Account"
                : "Send Reset Link"}
            </button>
          </form>

          {mode !== "forgot" && (
            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
              {mode === "login" ? (
                <>
                  New to FreshyHarvest?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="font-bold text-green-600 dark:text-green-400 hover:underline"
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
                    className="font-bold text-green-600 dark:text-green-400 hover:underline"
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
            className="mt-4 w-full px-4 py-3 rounded-2xl font-semibold text-gray-600 dark:text-gray-300
              hover:bg-gray-100 dark:hover:bg-white/5 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}