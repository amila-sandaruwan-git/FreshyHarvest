"use client";
// File: components/WishlistButton.js
// Purpose: UI component: WishlistButton.
// What this code does: Reusable UI component used by pages/layouts for WishlistButton functionality.
// components/WishlistButton.js

import { useWishlist } from "@/lib/wishlist-context";
import { useAuth } from "@/lib/auth-context";
import { requireAuth } from "@/lib/require-auth";

export default function WishlistButton({ productId, className = "" }) {
  const { user } = useAuth();
  const { isWishlisted, toggle } = useWishlist();
  const active = isWishlisted(productId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireAuth(user)) return;
    await toggle(productId);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`w-9 h-9 rounded-full bg-surface/90 backdrop-blur border border-line flex items-center justify-center transition-all hover:scale-110 active:scale-95 ${
        active ? "text-red-600 border-red-200" : "text-ink"
      } ${className}`}
    >
      <span className="text-base">{active ? "❤️" : "🤍"}</span>
    </button>
  );
}