"use client";
// File: app/wishlist/page.js
// Purpose: Wishlist page.
// What this code does: Renders the wishlist page UI and handles its data/loading/interaction logic.
// app/wishlist/page.js

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const supabase = createClient();
  const { user, loading: authLoading } = useAuth();
  const { ids, loading: wishLoading } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user || ids.length === 0) {
        if (!cancelled) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      const { data } = await supabase
        .from("products")
        .select("id, name, price, unit, stock, images, status, payment_methods, organic, is_organic, farmer_id, profiles:farmer_id(full_name, farm_name, farm_location, status)")
        .in("id", ids);
      if (cancelled) return;
      const visible = (data || [])
        .filter((p) => p.profiles?.status === "active")
        .map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
          unit: p.unit,
          image: p.images?.[0] || null,
          farmer: p.profiles?.farm_name || p.profiles?.full_name || "Farmer",
          farmer_id: p.farmer_id,
          location: p.profiles?.farm_location || "",
          stock: p.stock == null || p.stock === "" ? null : Number(p.stock),
          payment_methods: p.payment_methods || [],
          organic: Boolean(p.organic ?? p.is_organic),
        }));
      setProducts(visible);
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [user, ids, supabase]);

  if (authLoading || wishLoading || loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <p className="text-4xl mb-3">🤍</p>
        <p className="font-semibold text-ink">Sign in to see your wishlist</p>
        <Link href="/marketplace" className="mt-4 text-leaf hover:underline">Browse marketplace</Link>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <p className="text-4xl mb-3">🤍</p>
        <p className="font-semibold text-ink">Your wishlist is empty</p>
        <p className="text-muted text-sm mt-1">Tap the heart on any product to save it here.</p>
        <Link href="/marketplace" className="mt-4 px-5 py-2.5 rounded-xl bg-leaf text-on-leaf font-semibold hover:bg-leaf-strong">
          Browse marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-display font-bold text-ink mb-6">My Wishlist</h1>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}