"use client";
// File: lib/i18n/useLanguage.js
// Purpose: Language hook/helper.
// What this code does: Internationalization (language/translation) helper code.

import { useSyncExternalStore } from "react";
import { messages } from "./messages";

const STORAGE_KEY = "freshy:language";
const LANGUAGE_EVENT = "freshy:language-changed";
let sessionLanguage;

function normalize(code) {
  if (code === "tm") return "ta";
  return code === "si" || code === "ta" ? code : "en";
}

function getLanguage() {
  if (sessionLanguage) return sessionLanguage;
  try {
    return normalize(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return "en";
  }
}

function subscribe(onChange) {
  function onStorage(event) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    sessionLanguage = undefined;
    document.documentElement.lang = getLanguage();
    onChange();
  }

  document.documentElement.lang = getLanguage();
  window.addEventListener(LANGUAGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LANGUAGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function setLanguage(code) {
  const language = normalize(code);
  sessionLanguage = language;
  document.documentElement.lang = language;

  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Language selection still works for this page when storage is unavailable.
  }

  window.dispatchEvent(new Event(LANGUAGE_EVENT));
}

function getServerLanguage() {
  return "en";
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, getLanguage, getServerLanguage);

  function t(key) {
    return messages[language]?.[key] ?? messages.en[key] ?? key;
  }

  return { language, setLanguage, t };
}

export function TranslatedText({ id }) {
  const { t } = useLanguage();
  return t(id);
}
