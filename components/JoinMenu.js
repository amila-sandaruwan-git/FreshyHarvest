"use client";
// File: components/JoinMenu.js
// Purpose: UI component: JoinMenu.
// What this code does: Reusable UI component used by pages/layouts for JoinMenu functionality.
// components/JoinMenu.js

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function JoinMenu() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const openAuth = (mode) => {
    window.dispatchEvent(new CustomEvent("freshy:open-auth", { detail: { mode } }));
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); window.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Join FreshyHarvest"
        aria-expanded={open}
        className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-extrabold rounded-full border transition-all duration-200 shadow-sm ${
          open
            ? "bg-leaf-strong text-white border-leaf-strong shadow-md"
            : "bg-leaf text-white border-leaf hover:bg-leaf-strong hover:shadow-md"
        }`}
      >
        <span>{t("join")}</span>
        <span className={`flex items-center justify-center w-5 h-5 rounded-full bg-white/15 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      <div className={`absolute right-0 mt-3 w-[320px] origin-top-right transition-all duration-200 ${open ? "opacity-100 scale-100 visible translate-y-0" : "opacity-0 scale-95 invisible -translate-y-1 pointer-events-none"}`}>
        <div className="bg-surface rounded-2xl shadow-xl border border-line overflow-hidden">
          <div className="px-5 py-4 border-b border-line bg-paper/70">
            <p className="text-sm font-bold text-ink">{t("joinFreshyHarvest")}</p>
            <p className="text-xs text-muted mt-1">{t("chooseHowToGetStarted")}</p>
          </div>

          <div className="p-3 space-y-2">
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="group w-full flex items-center gap-4 p-3.5 rounded-xl border border-line hover:border-leaf/50 hover:bg-paper transition text-left"
            >
              <div className="w-11 h-11 rounded-xl bg-tint border border-line flex items-center justify-center text-xl flex-shrink-0">
                🛒
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink text-sm">{t("iAmBuyer")}</p>
                <p className="text-xs text-muted mt-0.5">{t("buyerDesc")}</p>
              </div>
              <span className="text-muted group-hover:text-leaf transition text-lg leading-none">›</span>
            </button>

            <Link
              href="/register/farmer"
              onClick={() => setOpen(false)}
              className="group w-full flex items-center gap-4 p-3.5 rounded-xl border border-line hover:border-leaf/50 hover:bg-paper transition text-left"
            >
              <div className="w-11 h-11 rounded-xl bg-leaf flex items-center justify-center text-xl flex-shrink-0 text-white">
                🌾
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink text-sm">{t("iAmFarmer")}</p>
                <p className="text-xs text-muted mt-0.5">{t("farmerDesc")}</p>
              </div>
              <span className="text-muted group-hover:text-leaf transition text-lg leading-none">›</span>
            </Link>
          </div>

          <div className="px-4 pb-4">
            <div className="border-t border-line pt-3">
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm text-muted hover:bg-paper hover:text-ink transition"
              >
                <span>{t("alreadyHaveAccount")}</span>
                <span className="font-semibold text-leaf">{t("login")}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
