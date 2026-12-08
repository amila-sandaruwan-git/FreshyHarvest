"use client";
// File: components/LanguageSwitcher.js
// Purpose: Language switcher component.
// What this code does: Reusable UI component used by pages/layouts for LanguageSwitcher functionality.

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

export default function LanguageSwitcher() {
  const { lang, setLang, languages } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const current = languages.find((l) => l.code === lang) || languages[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Change language"
        className="inline-flex items-center gap-1.5 h-10 px-2.5 rounded-lg text-sm font-bold text-[#111111] hover:bg-black/10 transition-colors"
      >
        <span className="text-base leading-none">🌐</span>
        <span>{current.short}</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-36 rounded-xl border border-line bg-surface shadow-lg overflow-hidden z-50">
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => { setLang(l.code); setOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors ${lang === l.code ? "bg-tint text-leaf font-semibold" : "text-ink hover:bg-paper"}`}
            >
              <span>{l.label}</span>
              <span className="text-xs text-muted">{l.short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
