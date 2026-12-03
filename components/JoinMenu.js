// components/JoinMenu.js
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function JoinMenu() {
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
        className="group relative inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-on-leaf rounded-lg bg-leaf hover:bg-leaf-strong shadow-sm transition-all"
      >
        <span>Join</span>
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown */}
      <div className={`absolute right-0 mt-3 w-72 origin-top-right transition-all duration-200 ${open ? "opacity-100 scale-100 visible translate-y-0" : "opacity-0 scale-95 invisible -translate-y-1 pointer-events-none"}`}>
        <div className="bg-surface rounded-xl shadow-lg border border-line overflow-hidden">
          <div className="p-2">
            <p className="px-3 pt-2 pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">
              Get Started
            </p>

            {/* Buyer */}
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="group w-full flex items-start gap-3 px-3 py-3 rounded-lg hover:bg-paper transition text-left active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-lg bg-tint flex items-center justify-center text-lg flex-shrink-0 text-leaf">
                🛒
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink text-sm">I am a Buyer</p>
                <p className="text-xs text-muted mt-0.5">Shop fresh produce</p>
              </div>
              <span className="text-muted group-hover:text-leaf transition mt-1">›</span>
            </button>

            {/* Farmer */}
            <Link
              href="/register/farmer"
              onClick={() => setOpen(false)}
              className="group w-full flex items-start gap-3 px-3 py-3 rounded-lg hover:bg-paper transition text-left active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-lg bg-leaf flex items-center justify-center text-lg flex-shrink-0 text-on-leaf">
                🌾
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink text-sm">I am a Farmer</p>
                <p className="text-xs text-muted mt-0.5">Sell my harvest directly</p>
              </div>
              <span className="text-muted group-hover:text-leaf transition mt-1">›</span>
            </Link>

            <div className="border-t border-line my-2" />

            {/* Log in */}
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-paper transition"
            >
              <span className="w-10 text-center text-base text-muted">→</span>
              <span className="flex-1 text-left">
                Already a member? <span className="font-bold text-leaf">Log in</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}