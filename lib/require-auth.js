"use client";
// File: lib/require-auth.js
// Purpose: Library/helper module: require-auth.js.
// What this code does: Shared helper/context/utility code used across the app.
// lib/require-auth.js

export function requireAuth(user) {
  if (user) return true;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("freshy:open-auth", { detail: { mode: "login" } }));
  }
  return false;
}