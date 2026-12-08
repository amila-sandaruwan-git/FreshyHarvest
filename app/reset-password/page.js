"use client";
// File: app/reset-password/page.js
// Purpose: Reset password page.
// What this code does: Renders the reset-password page UI and handles its data/loading/interaction logic.
// app/reset-password/page.js


import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasSession, setHasSession] = useState(null);

  const router = useRouter();
  const supabase = createClient();
  const { exitRecovery } = useAuth();

  // Verify the user is in a valid recovery session
  useEffect(() => {
    const check = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      // Recovery sessions have a short lifespan (~1 hour)
      if (!session) {
        setHasSession(false);
        return;
      }
      setHasSession(true);
    };
    check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Success — exit recovery mode, then sign out so user logs in fresh
    setSuccess("Password updated! Redirecting to log in...");

    // 🔐 Sign out so user must log in with new password
    await supabase.auth.signOut();
    await exitRecovery();

    setTimeout(() => router.push("/"), 1500);
  };

  // Invalid or expired link
  if (hasSession === false) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#0d1210] rounded-3xl shadow-xl border border-gray-100 dark:border-green-500/20 p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center text-3xl">
            ⚠️
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Link expired or invalid
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            This password reset link has expired or has already been used.
            Please request a new one.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-2xl hover:from-green-700 hover:to-emerald-700 shadow-lg transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (hasSession === null) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Verifying link...</div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-[#0d1210] rounded-3xl shadow-xl border border-gray-100 dark:border-green-500/20 p-8 relative overflow-hidden">
        <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent" />

        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-3xl shadow-lg shadow-green-600/30">
          🔐
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">
          Set a new password
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
          Choose a strong password. You&apos;ll use it next time you log in.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
              New Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="At least 6 characters"
              className="w-full px-4 py-3.5 rounded-2xl border border-gray-200 dark:border-green-500/20 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={6}
              placeholder="Re-enter your password"
              className="w-full px-4 py-3.5 rounded-2xl border border-gray-200 dark:border-green-500/20 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 transition"
            />
          </div>

          {error && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50">
              <span className="text-lg flex-shrink-0">⚠️</span>
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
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
            className="w-full px-4 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-600/30 transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6">
          After updating, you&apos;ll be redirected to log in with your new
          password.
        </p>
      </div>
    </div>
  );
}