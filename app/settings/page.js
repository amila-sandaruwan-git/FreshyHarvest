"use client";
// File: app/settings/page.js
// Purpose: Account settings page.
// What this code does: Renders the settings page UI and handles its data/loading/interaction logic.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function SettingsPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  if (loading) return <div className="min-h-screen bg-paper flex items-center justify-center text-muted">Loading...</div>;
  if (!user) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-bold text-ink">Settings</h1>
          <p className="mt-2 text-muted">Please log in to access settings.</p>
          <button onClick={() => router.push("/")} className="mt-5 rounded-xl bg-[#163a24] px-5 py-3 text-sm font-bold text-white">Go home</button>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    if (confirmText !== "DELETE") return;
    if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Failed to delete account.");
      await signOut();
      router.push("/");
    } catch (e) {
      setError(e.message || "Failed to delete account.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper pb-16">
      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Account</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Settings</h1>
        <p className="mt-2 text-muted">Manage your account and learn more about FreshyHarvest.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-ink">About FreshyHarvest</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              FreshyHarvest connects local farmers directly with buyers. Fresh produce, fair prices, and no middlemen.
            </p>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-ink">Address</dt>
                <dd className="mt-1 text-muted">Nawala, Nugegoda 11222</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Phone</dt>
                <dd className="mt-1"><a className="text-leaf hover:underline" href="tel:0761231231">0761231231</a></dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Email</dt>
                <dd className="mt-1"><a className="text-leaf hover:underline" href="mailto:admin@freshyharvest.lk">admin@freshyharvest.lk</a></dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Location</dt>
                <dd className="mt-2">
                  <div className="overflow-hidden rounded-xl border border-line">
                    <iframe
                      title="FreshyHarvest location"
                      src="https://www.google.com/maps?q=6.883248884120028,79.88667119983342&z=15&output=embed"
                      className="h-56 w-full"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                  <a className="mt-2 inline-block text-sm text-leaf hover:underline" href="https://www.google.com/maps?q=6.883248884120028,79.88667119983342" target="_blank" rel="noreferrer">
                    Open in Google Maps
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-red-200 bg-surface p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-red-700">Delete account</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This will permanently remove your account access. This action cannot be undone.
            </p>
            <label className="mt-5 block text-sm font-medium text-ink">
              Type <span className="font-bold">DELETE</span> to confirm
            </label>
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || confirmText !== "DELETE"}
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete my account"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
