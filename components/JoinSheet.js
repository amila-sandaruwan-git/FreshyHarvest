"use client";
// File: components/JoinSheet.js
// Purpose: UI component: JoinSheet.
// What this code does: Reusable UI component used by pages/layouts for JoinSheet functionality.
// components/JoinSheet.js

import { useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function JoinSheet({ isOpen, onClose }) {
  const { t } = useI18n();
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
      <div onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in" />

      <div className="relative w-full max-w-md bg-surface rounded-t-2xl border-t border-line shadow-xl animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 rounded-full bg-line" />
        </div>

        <div className="px-5 py-5">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{t("getStarted")}</p>
            <h2 className="text-2xl font-display font-bold text-ink mt-1">{t("joinFreshyHarvest")}</h2>
            <p className="text-sm text-muted mt-1">{t("chooseHowToGetStarted")}</p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="group w-full flex items-center gap-4 p-4 rounded-xl border border-line hover:border-leaf/50 bg-paper transition-all active:scale-[0.98] text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-tint border border-line flex items-center justify-center text-xl flex-shrink-0">🛒</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink text-base">{t("iAmBuyer")}</p>
                <p className="text-sm text-muted mt-0.5">{t("buyerDesc")}</p>
              </div>
              <span className="text-xl text-muted group-hover:text-leaf transition-all">›</span>
            </button>

            <Link
              href="/register/farmer"
              onClick={onClose}
              className="group w-full flex items-center gap-4 p-4 rounded-xl border border-line hover:border-leaf/50 bg-paper transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-leaf flex items-center justify-center text-xl text-white flex-shrink-0">🌾</div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-bold text-ink text-base">{t("iAmFarmer")}</p>
                <p className="text-sm text-muted mt-0.5">{t("farmerDesc")}</p>
              </div>
              <span className="text-xl text-muted group-hover:text-leaf transition-all">›</span>
            </Link>

            <button
              type="button"
              onClick={() => openAuth("login")}
              className="w-full flex items-center justify-between gap-4 p-4 rounded-xl border border-line hover:border-leaf/50 bg-paper transition-all active:scale-[0.98] text-left"
            >
              <div>
                <p className="font-semibold text-ink text-sm">{t("alreadyHaveAccount")}</p>
                <p className="text-sm text-muted mt-0.5">{t("logBackIn")}</p>
              </div>
              <span className="font-semibold text-leaf text-sm shrink-0">{t("login")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full px-4 py-3 rounded-xl text-sm font-semibold text-muted hover:bg-paper hover:text-ink transition"
          >
            {t("cancel")}
          </button>
        </div>
      </div>
    </div>
  );
}
