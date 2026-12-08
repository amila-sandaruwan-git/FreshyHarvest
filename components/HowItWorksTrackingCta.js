"use client";
// File: components/HowItWorksTrackingCta.js
// Purpose: UI component: HowItWorksTrackingCta.
// What this code does: Reusable UI component used by pages/layouts for HowItWorksTrackingCta functionality.

import { useAuth } from "@/lib/auth-context";

export default function HowItWorksTrackingCta() {
  const { user, profile, loading } = useAuth();

  // Hide for logged-in buyers (they already have an account / get notifications)
  if (!loading && user && profile?.role !== "farmer") {
    return null;
  }
  // Also hide for logged-in farmers? They don't need "create account" either.
  if (!loading && user && profile?.role === "farmer") {
    return null;
  }

  return (
    <div className="mt-12 flex flex-col gap-4 rounded-xl border border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div>
        <p className="font-semibold text-ink">Notifications at every stage</p>
        <p className="mt-1 text-muted">
          You get an update when your order changes, so there is no need
          to keep checking.
        </p>
      </div>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("freshy:open-auth", { detail: { mode: "register" } }))}
        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-leaf px-6 py-3 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
      >
        Create an account
      </button>
    </div>
  );
}
