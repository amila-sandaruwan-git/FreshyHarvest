"use client";
// File: lib/auth-context.js
// Purpose: Auth context/provider.
// What this code does: Shared helper/context/utility code used across the app.

// Auth context: tracks Supabase session/profile and exposes auth actions (sign in/out, refresh profile).

// lib/auth-context.js


import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const AuthContext = createContext(null);
const RECOVERY_FLAG = "freshy-recovery-mode";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    let mounted = true;

    // 🚨 If a previous session left recovery flag set, keep user logged out
    const staleRecovery =
      typeof window !== "undefined" &&
      localStorage.getItem(RECOVERY_FLAG) === "1";

    const loadProfile = async (userId) => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (error && error.code !== "PGRST116") {
          console.error("Profile load error:", error);
        }
        if (mounted) setProfile(data ?? null);
      } catch (err) {
        console.error("Profile error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;

      if (staleRecovery) {
        // Force user to complete the reset
        setRecoveryMode(true);
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(session?.user ?? null);
      if (session?.user) {
        await loadProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY") {
        if (typeof window !== "undefined") {
          localStorage.setItem(RECOVERY_FLAG, "1");
        }
        setRecoveryMode(true);
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      // Still in recovery? Don't log them in.
      if (localStorage.getItem(RECOVERY_FLAG) === "1") {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(session?.user ?? null);
      if (session?.user) {
        await loadProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refreshProfile() {
    if (!user) return null;
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    setProfile(data ?? null);
    return data;
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setRecoveryMode(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem(RECOVERY_FLAG);
      // Hard redirect ensures all client state is cleared after logout.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/";
    }
  }

  // Called by /reset-password after successful password update
  async function exitRecovery() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(RECOVERY_FLAG);
    }
    setRecoveryMode(false);
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        recoveryMode,
        signOut,
        refreshProfile,
        exitRecovery,
        supabase,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}