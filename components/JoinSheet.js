// components/JoinSheet.js
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function JoinSheet({ isOpen, onClose }) {
  const openAuth = (mode) => {
    window.dispatchEvent(new CustomEvent("freshy:open-auth", { detail: { mode } }));
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="md:hidden fixed inset-0 z-[70] flex items-end justify-center">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in" />

      {/* Sheet */}
      <div className="relative w-full max-w-md bg-surface rounded-t-2xl border-t border-line shadow-xl animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 rounded-full bg-line" />
        </div>

        <div className="px-5 py-5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-leaf flex items-center justify-center shadow-sm">
              <span className="text-xl text-on-leaf">🌿</span>
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-ink">Join FreshyHarvest</h2>
              <p className="text-xs text-muted">Pick how you would like to use the platform</p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Buyer */}
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="group w-full flex items-center gap-4 p-4 rounded-xl border border-line hover:border-leaf bg-paper hover:bg-tint transition-all active:scale-[0.98] text-left"
            >
              <div className="w-12 h-12 rounded-lg bg-surface border border-line flex items-center justify-center text-xl text-leaf flex-shrink-0">🛒</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink text-base">I am a Buyer</p>
                <p className="text-sm text-muted mt-0.5">Shop fresh produce from local farmers</p>
              </div>
              <span className="text-2xl text-muted group-hover:text-leaf group-hover:translate-x-1 transition-all">›</span>
            </button>

            {/* Farmer */}
            <Link
              href="/register/farmer"
              onClick={onClose}
              className="group w-full flex items-center gap-4 p-4 rounded-xl border border-line hover:border-leaf bg-paper hover:bg-tint transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-lg bg-leaf flex items-center justify-center text-xl text-on-leaf flex-shrink-0">🌾</div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-bold text-ink text-base">I am a Farmer</p>
                <p className="text-sm text-muted mt-0.5">Sell my harvest directly to consumers</p>
              </div>
              <span className="text-2xl text-muted group-hover:text-leaf group-hover:translate-x-1 transition-all">›</span>
            </Link>

            {/* Login */}
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="group w-full flex items-center gap-4 p-4 rounded-xl border border-line hover:border-leaf bg-paper hover:bg-tint transition-all active:scale-[0.98] text-left"
            >
              <div className="w-12 h-12 rounded-lg bg-surface border border-line flex items-center justify-center text-xl text-ink flex-shrink-0">👤</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink text-base">I already have an account</p>
                <p className="text-sm text-muted mt-0.5">Log back into your FreshyHarvest account</p>
              </div>
              <span className="text-2xl text-muted group-hover:text-leaf group-hover:translate-x-1 transition-all">›</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full px-4 py-3 rounded-xl text-sm font-semibold text-muted hover:bg-paper hover:text-ink transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}