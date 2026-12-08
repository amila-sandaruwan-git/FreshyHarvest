"use client";
// File: app/order/[id]/page.js
// Purpose: Order details page.
// What this code does: Renders the [id] page UI and handles its data/loading/interaction logic.

// Order details page: shows order summary, items, status roadmap, and payment state.


import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import OrderRoadmap from "@/components/OrderRoadmap";
import OrderStatusBadge from "@/components/OrderStatusBadge";

function formatRs(n) {
  return `Rs. ${Number(n || 0).toFixed(2)}`;
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const search = useSearchParams();
  const supabase = createClient();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!id || !user) return;
    setLoading(true);
    const { data: o, error: oErr } = await supabase
      .from("orders")
      .select("*, profiles:farmer_id(full_name, farm_name)")
      .eq("id", id)
      .single();
    if (oErr || !o) {
      setOrder(null);
      setItems([]);
      setHistory([]);
      setLoading(false);
      return;
    }
    const [{ data: it }, { data: hist }] = await Promise.all([
      supabase.from("order_items").select("*").eq("order_id", id).order("name"),
      supabase.from("order_status_history").select("*").eq("order_id", id).order("created_at", { ascending: true }),
    ]);
    setOrder(o);
    setItems(it || []);
    setHistory(hist || []);
    setLoading(false);
  }, [id, user, supabase]);

  useEffect(() => {
    const t = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function payCard() {
    setError("");
    setPaying(true);
    try {
      const res = await fetch(`/api/orders/${id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pay_card" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Payment failed.");
      await load();
    } catch (e) {
      setError(e.message || "Payment failed.");
    } finally {
      setPaying(false);
    }
  }

  if (authLoading || loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading order...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <p className="text-ink font-semibold">Sign in to view this order.</p>
        <Link href="/marketplace" className="mt-3 text-leaf hover:underline">Go to marketplace</Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-semibold text-ink">Order not found</p>
        <Link href="/my-orders" className="mt-3 text-leaf hover:underline">Back to my orders</Link>
      </div>
    );
  }

  const placed = search.get("placed") === "1";
  const addr = order.delivery_address || {};
  const farmerName = order.profiles?.farm_name || order.profiles?.full_name || "Farmer";

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <Link href="/my-orders" className="text-sm text-muted hover:text-leaf">← My orders</Link>
            <h1 className="text-3xl font-display font-bold text-ink mt-2">Order #{String(order.id).slice(0, 8)}</h1>
            <p className="text-muted mt-1">From {farmerName} · Placed {new Date(order.created_at).toLocaleString()}</p>
          </div>
          <OrderStatusBadge status={order.status} className="self-start" />
        </div>

        {placed && <div className="rounded-xl border border-green-200 bg-green-50 text-green-800 px-4 py-3 text-sm">Order placed successfully. You can track its progress here.</div>}
        {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

        {(order.payment_method === "cod" || order.payment_method === "cash_on_delivery") && order.payment_status !== "paid" && order.status !== "cancelled" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">
            <strong>Cash on Delivery:</strong> Pay {formatRs(order.total)} in cash when your order is delivered. The seller will mark payment as collected after delivery.
          </div>
        )}
        {order.payment_method === "card" && order.payment_status !== "paid" && order.status !== "cancelled" && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 text-blue-800 px-4 py-4 text-sm space-y-3">
            <p>💳 <strong>Card payment pending.</strong> Complete payment to confirm your card order.</p>
            <button type="button" onClick={payCard} disabled={paying} className="rounded-xl bg-leaf px-4 py-2.5 font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">
              {paying ? "Processing..." : `Pay ${formatRs(order.total)} now`}
            </button>
            <p className="text-xs text-blue-700/80">Demo payment flow: this marks the card order as paid in the app. Integrate a real payment gateway for production.</p>
          </div>
        )}
        {order.payment_status === "paid" && (
          <div className="rounded-xl border border-green-200 bg-green-50 text-green-800 px-4 py-3 text-sm">
            ✅ Payment received{order.paid_at ? ` on ${new Date(order.paid_at).toLocaleString()}` : ""}.
            {order.payment_reference ? ` Ref: ${order.payment_reference}` : ""}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          <div className="bg-surface border border-line rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-ink mb-4">Delivery progress</h2>
            <OrderRoadmap history={history} currentStatus={order.status} currentLocation={order.current_location} />
          </div>

          <div className="space-y-6">
            <div className="bg-surface border border-line rounded-2xl p-5">
              <h2 className="font-semibold text-ink mb-3">Delivery address</h2>
              <p className="text-sm text-ink">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
              <p className="text-sm text-muted">{addr.city}{addr.district ? `, ${addr.district}` : ""}{addr.postal ? ` ${addr.postal}` : ""}</p>
              {addr.phone && <p className="text-sm text-muted mt-1">📞 {addr.phone}</p>}
            </div>

            <div className="bg-surface border border-line rounded-2xl p-5">
              <h2 className="font-semibold text-ink mb-3">Payment</h2>
              <div className="text-sm space-y-1 text-muted">
                <p><span className="text-ink font-medium">Method:</span> {(order.payment_method === "cod" || order.payment_method === "cash_on_delivery") ? "Cash on Delivery" : "Card Payment"}</p>
                <p><span className="text-ink font-medium">Status:</span> {order.payment_status}</p>
                <p><span className="text-ink font-medium">Total:</span> {formatRs(order.total)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-ink mb-4">Items</h2>
          <div className="space-y-3">
            {items.map((it) => (
              <div key={it.id} className="flex items-center gap-4 border-b border-line last:border-b-0 pb-3 last:pb-0">
                <div className="w-14 h-14 rounded-lg bg-tint overflow-hidden shrink-0">
                  {it.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">🥬</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink truncate">{it.name}</p>
                  <p className="text-sm text-muted">{Number(it.quantity)} {it.unit} × {formatRs(it.unit_price)}</p>
                </div>
                <p className="font-semibold text-ink">{formatRs(it.line_total)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
