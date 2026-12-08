"use client";
// File: lib/i18n/index.js
// Purpose: i18n provider/hooks.
// What this code does: Internationalization (language/translation) helper code.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { messages, languages } from "./messages";

const STORAGE_KEY = "freshy-lang";
const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState("en");
  const router = useRouter();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && messages[saved] && saved !== "en") {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync saved language after mount to avoid hydration mismatch
        setLang(saved);
      }
    } catch (e) {}
  }, []);

  const changeLang = useCallback((next) => {
    if (!messages[next]) return;
    setLang((current) => {
      if (current === next) return current;
      try {
        localStorage.setItem(STORAGE_KEY, next);
        document.cookie = `${STORAGE_KEY}=${next}; path=/; max-age=31536000; samesite=lax`;
      } catch (e) {}
      return next;
    });
    // Refresh server components (soft refresh, no full page reload)
    router.refresh();
  }, [router]);

  const value = useMemo(() => {
    const dict = messages[lang] || messages.en;
    const t = (key) => dict[key] ?? messages.en[key] ?? key;
    return { lang, setLang: changeLang, t, languages };
  }, [lang, changeLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within <I18nProvider>");
  return ctx;
}
