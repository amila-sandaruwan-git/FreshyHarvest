"use client";
// File: lib/cart-context.js
// Purpose: Cart context/provider.
// What this code does: Shared helper/context/utility code used across the app.

// Cart context: stores cart items in localStorage and exposes cart actions (add/update/remove/clear).

// lib/cart-context.js

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";

const CartContext = createContext(null);

function storageKeyForUser(userId) {
  return userId ? `freshyharvest:cart:${userId}` : "freshyharvest:cart:guest";
}

function readStoredCart(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const storageKey = storageKeyForUser(user?.id);
  const [items, setItems] = useState([]);
  const [hydratedKey, setHydratedKey] = useState(null);

  // Load cart when the active user/storage key changes.
  useEffect(() => {
    let cancelled = false;
    const nextItems = readStoredCart(storageKey);
    queueMicrotask(() => {
      if (cancelled) return;
      setItems(nextItems);
      setHydratedKey(storageKey);
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // Persist only after we've loaded the cart for the current key.
  useEffect(() => {
    if (hydratedKey !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {}
  }, [items, storageKey, hydratedKey]);

  const addToCart = (product, qty = 1) => {
    const rawStock = product.stock;
    const stock = rawStock == null || rawStock === "" ? null : Number(rawStock);
    if (stock === 0) return;
    const maxQty = Number.isFinite(stock) && stock > 0 ? stock : Infinity;
    const safeQty = Math.min(Math.max(Number(qty) || 0, 0), maxQty);
    if (safeQty <= 0) return;

    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        const nextStock = Number.isFinite(stock) && stock > 0 ? stock : existing.stock;
        const nextMax = Number.isFinite(Number(nextStock)) && Number(nextStock) > 0 ? Number(nextStock) : Infinity;
        return prev.map((i) =>
          i.id === product.id
            ? {
                ...i,
                stock: nextStock,
                qty: Math.min(i.qty + safeQty, nextMax),
                farmer_id: i.farmer_id || product.farmer_id || product.farmerId || null,
                payment_methods:
                  Array.isArray(product.payment_methods) && product.payment_methods.length > 0
                    ? product.payment_methods
                    : i.payment_methods || [],
              }
            : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          unit: product.unit || "kg",
          image: product.image || null,
          farmer: product.farmer || "",
          farmer_id: product.farmer_id || product.farmerId || null,
          payment_methods: Array.isArray(product.payment_methods)
            ? product.payment_methods
            : [],
          stock: Number.isFinite(stock) && stock > 0 ? stock : null,
          qty: safeQty,
        },
      ];
    });
  };

  const removeFromCart = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const updateQty = (id, qty) => {
    const nextQty = Number(qty);
    if (!Number.isFinite(nextQty) || nextQty <= 0) return removeFromCart(id);
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const maxQty = Number.isFinite(Number(i.stock)) && Number(i.stock) > 0 ? Number(i.stock) : Infinity;
        return { ...i, qty: Math.min(nextQty, maxQty) };
      })
    );
  };

  const clearCart = () => setItems([]);

  const count = useMemo(() => items.length, [items]);
  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.price * i.qty, 0),
    [items]
  );

  const value = {
    items,
    count,
    subtotal,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
