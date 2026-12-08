"use client";
// File: app/cart/page.js
// Purpose: Cart page.
// What this code does: Renders the cart page UI and handles its data/loading/interaction logic.
// app/cart/page.js

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";

function getStep(unit) {
  if (unit === "g") return 100;
  if (unit === "kg") return 0.5;
  return 1;
}

function roundQty(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function formatQty(value) {
  const n = roundQty(value);
  return Number.isInteger(n) ? String(n) : String(n);
}

export default function CartPage() {
  const { items, subtotal, updateQty, removeFromCart, clearCart } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-paper py-10 px-4">
        <div className="max-w-4xl mx-auto text-center py-20 text-muted">
          Loading cart...
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-paper py-16 px-4 text-center">
        <p className="text-5xl mb-3">🛒</p>
        <h1 className="text-2xl font-display font-bold text-ink">Your cart is empty</h1>
        <p className="text-muted mt-1">Add fresh produce from the marketplace.</p>
        <Link
          href="/marketplace"
          className="inline-block mt-6 px-5 py-2.5 rounded-xl font-semibold bg-leaf text-on-leaf hover:bg-leaf-strong"
        >
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-display font-bold text-ink mb-6">Your Cart</h1>

        <div className="space-y-3">
          {items.map((it) => {
            const step = getStep(it.unit);
            const stock = Number(it.stock);
            const maxQty = Number.isFinite(stock) && stock > 0 ? stock : Infinity;
            const atMax = Number.isFinite(maxQty) && it.qty >= maxQty;

            return (
              <div key={it.id} className="flex flex-col sm:flex-row sm:items-center gap-4 bg-surface border border-line rounded-2xl p-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-paper flex-shrink-0">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🥬</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink truncate">{it.name}</p>
                    <p className="text-xs text-muted">
                      Rs. {it.price} / {it.unit}
                      {Number.isFinite(maxQty) ? ` • ${formatQty(maxQty)} ${it.unit} available` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-line bg-paper">
                    <button
                      onClick={() => updateQty(it.id, roundQty(it.qty - step))}
                      className="w-8 h-8 rounded-l-lg text-ink font-bold"
                      aria-label={`Decrease ${it.name} quantity`}
                    >
                      −
                    </button>
                    <span className="min-w-16 px-2 text-center text-sm font-semibold text-ink">
                      {formatQty(it.qty)} {it.unit}
                    </span>
                    <button
                      onClick={() => updateQty(it.id, roundQty(it.qty + step))}
                      disabled={atMax}
                      className="w-8 h-8 rounded-r-lg text-ink font-bold disabled:opacity-40"
                      aria-label={`Increase ${it.name} quantity`}
                    >
                      +
                    </button>
                  </div>
                  <p className="w-24 text-right font-bold text-leaf">Rs. {(it.price * it.qty).toFixed(2)}</p>
                  <button
                    onClick={() => removeFromCart(it.id)}
                    className="text-red-600 text-xs font-semibold hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between bg-surface border border-line rounded-2xl p-4">
          <div>
            <p className="text-sm text-muted">Subtotal</p>
            <p className="text-2xl font-bold text-ink">Rs. {subtotal.toFixed(2)}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={clearCart} className="px-4 py-2 rounded-xl border border-line text-sm font-semibold hover:border-leaf">
              Clear
            </button>
            <Link href="/checkout" className="px-5 py-2 rounded-xl bg-leaf text-on-leaf font-bold hover:bg-leaf-strong inline-flex items-center justify-center">
              Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}