// app/farmer/pending/page.js

"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function FarmerPendingPage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  // If already approved, redirect to dashboard
  useEffect(() => {
    if (profile?.role === "farmer" && profile?.status === "active") {
      router.push("/farmer/dashboard");
    }
  }, [profile, router]);

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-[#0a0f0d] dark:via-[#0d1712] dark:to-[#0a0f0d] py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-[#0d1210] rounded-3xl shadow-2xl border border-gray-100 dark:border-green-500/20 p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent" />

          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-xl shadow-amber-500/30 mb-6">
            <span className="text-5xl">⏳</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
            Your account is under review
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
            Thanks for registering as a farmer,{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {profile?.full_name || user?.email?.split("@")[0]}
            </span>
            ! Our admin team is reviewing your details.
          </p>

          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-5 text-left mb-8">
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0">📋</span>
              <div>
                <p className="font-semibold text-amber-900 dark:text-amber-200 text-sm mb-1">
                  What happens next?
                </p>
                <ul className="text-sm text-amber-800 dark:text-amber-300 space-y-1.5">
                  <li>• Admin verifies your farm details (usually 1–2 days)</li>
                  <li>• You ll receive a notification once approved</li>
                  <li>• Then you can list produce and start selling</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={refreshProfile}
              className="px-6 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-600/30 transition-all active:scale-[0.98]"
            >
              🔄 Check status
            </button>
            <Link
              href="/marketplace"
              className="px-6 py-3 rounded-2xl font-semibold text-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-green-500/20 hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
            >
              Browse Marketplace
            </Link>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-6">
            Questions? Contact us at{" "}
            <span className="font-semibold text-green-600 dark:text-green-400">
              support@freshyharvest.lk
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}