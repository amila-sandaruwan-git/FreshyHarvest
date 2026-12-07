"use client";
// File: lib/require-auth.js
// Purpose: Library/helper module: require-auth.js.
// lib/require-auth.js

export function requireAuth(user) {
  if (user) return true;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("freshy:open-auth", { detail: { mode: "login" } }));
  }
  return false;
}