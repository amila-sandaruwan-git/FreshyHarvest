"use client";
// File: app/checkout/page.js
// Purpose: Checkout page.
// What this code does: Renders the checkout page UI and handles its data/loading/interaction logic.

// Checkout page: collects delivery/payment details and places order(s).


import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import AddressForm, { validateAddress } from "@/components/AddressForm";

function formatRs(n) {
  return `Rs. ${Number(n || 0).toFixed(2)}`;
}

function methodLabel(m) {
  return m === "cod" || m === "cash_on_delivery" ? "Cash on Delivery" : m === "card" ? "Card Payment" : m;
}

function toDbMethod(m) {
  if (m === "cash_on_delivery" || m === "cod") return "cod";
  if (m === "card") return "card";
  return m;
}

function normalizeGroups(items, productsById) {
  const map = new Map();
  for (const it of items) {
    const p = productsById.get(it.id) || {};
    const farmerId = it.farmer_id || p.farmer_id;
    if (!farmerId) continue;
    const paymentMethods = Array.isArray(it.payment_methods) && it.payment_methods.length ? it.payment_methods : (Array.isArray(p.payment_methods) ? p.payment_methods : []);
    const entry = map.get(farmerId) || { farmer_id: farmerId, farmer_name: it.farmer || p.farmer || "Farmer", items: [] };
    entry.items.push({
      id: it.id,
      name: it.name,
      qty: Number(it.qty),
      unit: it.unit || "kg",
      price: Number(it.price),
      image: it.image || null,
      payment_methods: paymentMethods,
      stock: p.stock ?? it.stock ?? null,
    });
    if (!entry.farmer_name || entry.farmer_name === "Farmer") entry.farmer_name = it.farmer || p.farmer || "Farmer";
    map.set(farmerId, entry);
  }
  return [...map.values()].map((g) => {
    const allowed = g.items.reduce((acc, it) => {
      const methods = (it.payment_methods.length ? it.payment_methods : ["cash_on_delivery", "card"]).map(toDbMethod);
      return acc.filter((m) => methods.includes(m));
    }, ["cod", "card"]);
    const subtotal = g.items.reduce((s, it) => s + it.price * it.qty, 0);
    return { ...g, allowed, subtotal };
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const supabase = createClient();
  const { user, loading: authLoading } = useAuth();
  const { items, clearCart } = useCart();
  const [mounted, setMounted] = useState(false);
  const [productsById, setProductsById] = useState(new Map());
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [methods, setMethods] = useState({});
  const [address, setAddress] = useState(null);
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [step, setStep] = useState(1); // 1 payment, 2 address, 3 confirm
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!items.length) { setProductsById(new Map()); setLoadingProducts(false); return; }
      setLoadingProducts(true);
      const ids = [...new Set(items.map((i) => i.id))];
      const { data } = await supabase
        .from("products")
        .select("id, farmer_id, payment_methods, stock, status, price, name, profiles:farmer_id(farm_name, full_name)")
        .in("id", ids);
      if (cancelled) return;
      const map = new Map();
      for (const p of data || []) {
        map.set(p.id, {
          ...p,
          farmer: p.profiles?.farm_name || p.profiles?.full_name || "Farmer",
        });
      }
      setProductsById(map);
      setLoadingProducts(false);
    }
    load();
    return () => { cancelled = true; };
  }, [items, supabase]);

  const groups = useMemo(() => normalizeGroups(items, productsById), [items, productsById]);

  const effectiveMethods = useMemo(() => {
    const next = {};
    for (const g of groups) {
      const selected = methods[g.farmer_id];
      next[g.farmer_id] = selected && g.allowed.includes(selected) ? selected : (g.allowed[0] || "");
    }
    return next;
  }, [groups, methods]);

  const total = groups.reduce((s, g) => s + g.subtotal, 0);
  const missingFarmer = items.some((it) => !(it.farmer_id || productsById.get(it.id)?.farmer_id));
  const hasInvalidGroup = groups.some((g) => !g.allowed.length || !effectiveMethods[g.farmer_id]);

  if (!mounted || authLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading checkout...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="text-4xl mb-3">🔒</p>
        <h1 className="text-2xl font-display font-bold text-ink">Sign in to checkout</h1>
        <p className="text-muted mt-2">You need an account to place an order.</p>
        <Link href="/marketplace" className="mt-5 px-5 py-2.5 rounded-xl bg-leaf text-on-leaf font-semibold">Browse marketplace</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="text-4xl mb-3">🛒</p>
        <h1 className="text-2xl font-display font-bold text-ink">Your cart is empty</h1>
        <Link href="/marketplace" className="mt-5 px-5 py-2.5 rounded-xl bg-leaf text-on-leaf font-semibold">Browse marketplace</Link>
      </div>
    );
  }

  async function placeOrder() {
    setError("");
    if (hasInvalidGroup || missingFarmer) {
      setError("Some items cannot be checked out. Please refresh your cart.");
      return;
    }
    if (!address || !validateAddress(address).ok) {
      setStep(2);
      setError("Please provide a valid delivery address.");
      return;
    }
    if (!addressConfirmed) {
      setError("Please confirm that the delivery address is correct.");
      return;
    }

    const payload = {
      address,
      address_id: address?.id || null,
      addressConfirmed: true,
      groups: groups.map((g) => ({
        farmer_id: g.farmer_id,
        payment_method: effectiveMethods[g.farmer_id],
        items: g.items.map((it) => ({ id: it.id, qty: it.qty })),
      })),
    };

    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to place order.");

      clearCart();
      const orders = data.orders || [];
      const cardOrder = orders.find((o) => o.payment_method === "card");
      if (orders.length === 1) {
        const o = orders[0];
        router.push(o.payment_method === "card" ? `/order/${o.id}?pay=1&placed=1` : `/order/${o.id}?placed=1`);
      } else if (cardOrder) {
        router.push(`/order/${cardOrder.id}?pay=1&placed=1`);
      } else {
        router.push("/my-orders?placed=1");
      }
    } catch (e) {
      setError(e.message || "Failed to place order.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <div>
            <Link href="/cart" className="text-sm text-muted hover:text-leaf">← Back to cart</Link>
            <h1 className="text-3xl font-display font-bold text-ink mt-2">Checkout</h1>
            <p className="text-muted mt-1">Choose payment, confirm your address, and place your order.</p>
          </div>

          <div className="flex gap-2 text-sm">
            {["Payment", "Address", "Confirm"].map((label, i) => {
              const n = i + 1;
              const active = step === n;
              const done = step > n;
              return (
                <div key={label} className={`flex-1 rounded-xl px-3 py-2 text-center font-medium border ${active ? "bg-leaf text-on-leaf border-leaf" : done ? "bg-leaf/10 text-leaf border-leaf/20" : "bg-surface text-muted border-line"}`}>
                  {n}. {label}
                </div>
              );
            })}
          </div>

          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          {missingFarmer && <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">Some cart items are missing seller info. Please remove and re-add them.</div>}

          {step === 1 && (
            <div className="bg-surface border border-line rounded-2xl p-5 space-y-5">
              <h2 className="text-lg font-semibold text-ink">Payment method</h2>
              <p className="text-sm text-muted">Only payment methods accepted by the farmer are available for each order.</p>
              {loadingProducts ? (
                <p className="text-sm text-muted">Loading product details...</p>
              ) : (
                groups.map((g) => (
                  <div key={g.farmer_id} className="border border-line rounded-xl p-4">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div>
                        <p className="font-semibold text-ink">{g.farmer_name}</p>
                        <p className="text-xs text-muted">{g.items.length} item{g.items.length === 1 ? "" : "s"} · {formatRs(g.subtotal)}</p>
                      </div>
                    </div>
                    {g.allowed.length === 0 ? (
                      <p className="text-sm text-red-600">No common payment method for these items. Please split your cart.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {g.allowed.includes("cod") && (
                          <button type="button" onClick={() => setMethods((p) => ({ ...p, [g.farmer_id]: "cod" }))} className={`text-left rounded-xl border p-4 transition ${effectiveMethods[g.farmer_id] === "cod" ? "border-leaf bg-leaf/5 ring-2 ring-leaf/20" : "border-line hover:border-leaf/50"}`}>
                            <p className="font-semibold text-ink">💵 Cash on Delivery</p>
                            <p className="text-xs text-muted mt-1">Pay cash when your order arrives at your door.</p>
                          </button>
                        )}
                        {g.allowed.includes("card") && (
                          <button type="button" onClick={() => setMethods((p) => ({ ...p, [g.farmer_id]: "card" }))} className={`text-left rounded-xl border p-4 transition ${effectiveMethods[g.farmer_id] === "card" ? "border-leaf bg-leaf/5 ring-2 ring-leaf/20" : "border-line hover:border-leaf/50"}`}>
                            <p className="font-semibold text-ink">💳 Card Payment</p>
                            <p className="text-xs text-muted mt-1">Pay online by card before delivery.</p>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
              <button type="button" disabled={loadingProducts || hasInvalidGroup || missingFarmer} onClick={() => setStep(2)} className="w-full rounded-xl bg-leaf px-4 py-3 font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">Continue to address</button>
            </div>
          )}

          {step === 2 && (
            <div className="bg-surface border border-line rounded-2xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-ink">Delivery address</h2>
              <p className="text-sm text-muted">We need a correct delivery address so the farmer can deliver to your door.</p>
              <AddressForm
                userId={user?.id}
                initialValue={address}
                submitLabel="Check address & continue"
                onSubmit={(a) => { setAddress(a); setAddressConfirmed(false); setStep(3); setError(""); }}
              />
              <button type="button" onClick={() => setStep(1)} className="w-full rounded-xl border border-line px-4 py-2.5 font-semibold text-ink hover:border-leaf">Back</button>
            </div>
          )}

          {step === 3 && address && (
            <div className="bg-surface border border-line rounded-2xl p-5 space-y-5">
              <h2 className="text-lg font-semibold text-ink">Confirm order</h2>

              <div className="rounded-xl border border-line p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-ink">Delivery address</p>
                  <button type="button" onClick={() => setStep(2)} className="text-sm text-leaf font-medium hover:underline">Edit</button>
                </div>
                <p className="text-sm text-ink">{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
                <p className="text-sm text-muted">{address.city}, {address.district}{address.postal ? ` ${address.postal}` : ""}</p>
                <p className="text-sm text-muted">{address.phone}</p>
                <label className="mt-3 flex items-start gap-2 text-sm text-ink">
                  <input type="checkbox" checked={addressConfirmed} onChange={(e) => setAddressConfirmed(e.target.checked)} className="mt-1 h-4 w-4 accent-leaf" />
                  <span>I confirm this delivery address is correct.</span>
                </label>
              </div>

              <div className="space-y-3">
                {groups.map((g) => (
                  <div key={g.farmer_id} className="rounded-xl border border-line p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-ink">{g.farmer_name}</p>
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-tint text-ink">{methodLabel(effectiveMethods[g.farmer_id])}</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      {g.items.map((it) => (
                        <div key={it.id} className="flex justify-between text-sm text-muted">
                          <span>{it.name} × {it.qty} {it.unit}</span>
                          <span>{formatRs(it.price * it.qty)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-line flex justify-between text-sm font-semibold text-ink">
                      <span>Subtotal</span><span>{formatRs(g.subtotal)}</span>
                    </div>
                    {effectiveMethods[g.farmer_id] === "cod" && (
                      <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">💵 Cash on Delivery: you will pay {formatRs(g.subtotal)} in cash when the order is delivered to this address.</p>
                    )}
                    {effectiveMethods[g.farmer_id] === "card" && (
                      <p className="mt-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-2">💳 Card payment: you will complete payment after placing the order.</p>
                    )}
                  </div>
                ))}
              </div>

              <button type="button" disabled={placing || !addressConfirmed} onClick={placeOrder} className="w-full rounded-xl bg-leaf px-4 py-3 font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">
                {placing ? "Placing order..." : "Place order"}
              </button>
              <button type="button" onClick={() => setStep(2)} className="w-full rounded-xl border border-line px-4 py-2.5 font-semibold text-ink hover:border-leaf">Back</button>
            </div>
          )}
        </div>

        <aside className="bg-surface border border-line rounded-2xl p-5 h-fit lg:sticky lg:top-24">
          <h2 className="font-semibold text-ink mb-4">Order summary</h2>
          <div className="space-y-2 text-sm">
            {groups.flatMap((g) => g.items).map((it) => (
              <div key={`${it.id}-${it.qty}`} className="flex justify-between gap-3 text-muted">
                <span className="truncate">{it.name} × {it.qty} {it.unit}</span>
                <span className="shrink-0">{formatRs(it.price * it.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-line flex justify-between font-semibold text-ink">
            <span>Total</span><span>{formatRs(total)}</span>
          </div>
          <p className="text-xs text-muted mt-3">Delivery fees may be arranged with the farmer. Current total includes product prices.</p>
        </aside>
      </div>
    </div>
  );
}
