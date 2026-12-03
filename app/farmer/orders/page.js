// app/farmer/orders/page.js

"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export default function FarmerOrdersPage() {
  const { profile } = useAuth();
  const isVerified = profile?.status === "active";

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0f0d] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
          Incoming Orders 📦
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Manage customer orders for your produce.
        </p>

        {!isVerified ? (
          <div className="bg-white dark:bg-[#0d1210] rounded-3xl border border-amber-200 dark:border-amber-900/40 p-8 text-center">
            <div className="text-5xl mb-3">🔒</div>
            <p className="font-semibold text-gray-900 dark:text-white">
              Orders unlock after approval
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
              Once an admin verifies your farm, you ll be able to receive and
              manage orders here.
            </p>
            <Link
              href="/farmer/dashboard"
              className="inline-block px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-5xl mb-3">📦</div>
            <p className="font-semibold text-gray-900 dark:text-white">
              No orders yet
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              New orders will appear here as customers buy your produce.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}