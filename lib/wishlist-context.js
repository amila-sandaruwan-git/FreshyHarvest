"use client";
// File: lib/wishlist-context.js
// Purpose: Wishlist context/provider.
// What this code does: Shared helper/context/utility code used across the app.

// Wishlist context: stores wishlist product IDs and syncs with UI state/actions.

// lib/wishlist-context.js

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const supabase = createClient();
  const { user } = useAuth();
  const [ids, setIds] = useState([]); // array of product ids
  const [loading, setLoading] = useState(false);

  // Load wishlist on user change (setState is inside async callback → no lint error)
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user) {
        if (!cancelled) setIds([]);
        return;
      }
      setLoading(true);
      const { data } = await supabase
        .from("wishlists")
        .select("product_id")
        .eq("user_id", user.id);
      if (cancelled) return;
      setIds((data || []).map((r) => r.product_id));
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  const isWishlisted = useCallback((productId) => ids.includes(productId), [ids]);

  const toggle = async (productId) => {
    if (!user) return false;
    const exists = ids.includes(productId);
    if (exists) {
      setIds((prev) => prev.filter((id) => id !== productId));
      await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", productId);
      return false;
    } else {
      setIds((prev) => [...prev, productId]);
      await supabase.from("wishlists").insert({ user_id: user.id, product_id: productId });
      return true;
    }
  };

  const value = useMemo(
    () => ({ ids, count: ids.length, loading, isWishlisted, toggle }),
    [ids, loading, isWishlisted]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}