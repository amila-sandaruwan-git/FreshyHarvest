// lib/require-auth.js
"use client";

export function requireAuth(user) {
  if (user) return true;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("freshy:open-auth", { detail: { mode: "login" } }));
  }
  return false;
}