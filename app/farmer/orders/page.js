"use client";
// File: app/farmer/orders/page.js
// Purpose: Farmer orders management page.
// What this code does: Renders the orders page UI and handles its data/loading/interaction logic.

// Farmer orders page: view incoming orders and update status/payment/delivery.


import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { NEXT_STATUS } from "@/backend/services/orders.service";

function formatRs(n) {
  return `Rs. ${Number(n || 0).toFixed(2)}`;
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "placed", label: "New" },
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

export default function FarmerOrdersPage() {
  const supabase = createClient();
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // { order, nextStatus }
  const [modalNote, setModalNote] = useState("");
  const [modalLocation, setModalLocation] = useState("");

  const isVerified = profile?.status === "active";

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error: qErr } = await supabase
      .from("orders")
      .select("*, profiles:buyer_id(full_name, email), order_items(*)")
      .eq("farmer_id", user.id)
      .order("created_at", { ascending: false });
    if (!qErr) setOrders(data || []);
    setLoading(false);
  }, [user, supabase]);

  useEffect(() => {
    const t = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(t);
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  function openStatusModal(order, nextStatus) {
    setError("");
    setModal({ order, nextStatus });
    setModalNote("");
    setModalLocation(order.current_location || "");
  }

  async function submitStatusModal() {
    if (!modal) return;
    const { order, nextStatus } = modal;
    if (nextStatus === "out_for_delivery" && !String(modalLocation).trim()) {
      setError("Location is required when marking an order out for delivery.");
      return;
    }
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, location: String(modalLocation).trim(), note: String(modalNote).trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to update order.");
      setModal(null);
      await load();
    } catch (e) {
      setError(e.message || "Failed to update order.");
    } finally {
      setBusyId("");
    }
  }

  async function cancelOrder(order) {
    setError("");
    const reason = window.prompt("Reason for cancellation (optional):", "");
    if (reason === null) return;
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled", note: String(reason).trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to cancel order.");
      await load();
    } catch (e) {
      setError(e.message || "Failed to cancel order.");
    } finally {
      setBusyId("");
    }
  }

  async function markCodPaid(order) {
    setError("");
    if (!window.confirm("Mark this cash-on-delivery order as paid?")) return;
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_cod_paid" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to mark payment.");
      await load();
    } catch (e) {
      setError(e.message || "Failed to mark payment.");
    } finally {
      setBusyId("");
    }
  }

  if (!isVerified) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0a0f0d] py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Incoming Orders 📦</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">Manage customer orders for your produce.</p>
          <div className="bg-white dark:bg-[#0d1210] rounded-3xl border border-amber-200 dark:border-amber-900/40 p-8 text-center">
            <div className="text-5xl mb-3">🔒</div>
            <p className="font-semibold text-gray-900 dark:text-white">Orders unlock after approval</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">Once an admin verifies your farm, you&apos;ll be able to receive and manage orders here.</p>
            <Link href="/farmer/dashboard" className="inline-block px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600">Back to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-3xl font-display font-bold text-ink">Incoming Orders</h1>
            <p className="text-muted mt-1">Manage order status, delivery location, and payment collection.</p>
          </div>
          <button type="button" onClick={load} className="px-4 py-2 rounded-xl border border-line text-sm font-semibold hover:border-leaf">Refresh</button>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map((f) => {
            const count = f.key === "all" ? orders.length : orders.filter((o) => o.status === f.key).length;
            return (
              <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={`px-3 py-2 rounded-xl text-sm font-medium border transition ${filter === f.key ? "bg-leaf text-on-leaf border-leaf" : "bg-surface text-ink border-line hover:border-leaf/50"}`}>
                {f.label} <span className={`${filter === f.key ? "text-on-leaf/80" : "text-muted"}`}>({count})</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="text-muted">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-10 text-center">
            <div className="text-5xl mb-3">📦</div>
            <p className="font-semibold text-ink">No orders found</p>
            <p className="text-sm text-muted mt-1">New orders will appear here as customers buy your produce.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((o) => {
              const next = NEXT_STATUS[o.status];
              const busy = busyId === o.id;
              const addr = o.delivery_address || {};
              const buyerName = o.profiles?.full_name || "Buyer";
              return (
                <div key={o.id} className="bg-surface border border-line rounded-2xl p-5">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-ink">Order #{String(o.id).slice(0, 8)}</h3>
                        <OrderStatusBadge status={o.status} />
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${o.payment_status === "paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                          {o.payment_status === "paid" ? "Paid" : "Payment pending"}
                        </span>
                        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-tint text-ink">
                          {(o.payment_method === "cod" || o.payment_method === "cash_on_delivery") ? "Cash on Delivery" : "Card"}
                        </span>
                      </div>
                      <p className="text-sm text-muted mt-1">{buyerName} · {new Date(o.created_at).toLocaleString()}</p>
                      <p className="text-sm text-muted mt-1">📍 {o.current_location || "No location update yet"}</p>

                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="rounded-xl bg-paper border border-line p-3">
                          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">Delivery address</p>
                          <p className="text-sm text-ink">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
                          <p className="text-sm text-muted">{addr.city}{addr.district ? `, ${addr.district}` : ""}{addr.postal ? ` ${addr.postal}` : ""}</p>
                          {addr.phone && <p className="text-sm text-muted">📞 {addr.phone}</p>}
                        </div>
                        <div className="rounded-xl bg-paper border border-line p-3">
                          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">Items</p>
                          <div className="space-y-1">
                            {(o.order_items || []).map((it) => (
                              <div key={it.id} className="flex justify-between gap-3 text-sm">
                                <span className="text-ink truncate">{it.name} × {Number(it.quantity)} {it.unit}</span>
                                <span className="text-muted shrink-0">{formatRs(it.line_total)}</span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-2 pt-2 border-t border-line flex justify-between text-sm font-semibold text-ink">
                            <span>Total</span><span>{formatRs(o.total)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 lg:w-56 shrink-0">
                      {next && (
                        <button type="button" disabled={busy} onClick={() => openStatusModal(o, next)} className="px-4 py-2.5 rounded-xl bg-leaf text-on-leaf font-semibold hover:bg-leaf-strong disabled:opacity-60">
                          {busy ? "Updating..." : `Mark as ${next.replace(/_/g, " ")}`}
                        </button>
                      )}
                      {["placed", "confirmed", "packed"].includes(o.status) && (
                        <button type="button" disabled={busy} onClick={() => openStatusModal(o, "cancelled")} className="px-4 py-2.5 rounded-xl border border-red-200 text-red-700 font-semibold hover:bg-red-50 disabled:opacity-60">
                          Cancel order
                        </button>
                      )}
                      {(o.payment_method === "cod" || o.payment_method === "cash_on_delivery") && o.status === "delivered" && o.payment_status !== "paid" && (
                        <button type="button" disabled={busy} onClick={() => markCodPaid(o)} className="px-4 py-2.5 rounded-xl bg-amber-500 text-white font-semibold hover:bg-amber-600 disabled:opacity-60">
                          Mark cash collected
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {modal && (() => {
          const locationRequired = modal.nextStatus === "out_for_delivery";
          const locationMissing = locationRequired && !String(modalLocation).trim();
          return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 shadow-xl">
              <h2 className="text-lg font-semibold text-ink">
                {modal.nextStatus === "cancelled" ? "Cancel order" : `Mark as ${modal.nextStatus.replace(/_/g, " ")}`}
              </h2>
              <p className="text-sm text-muted mt-1">Order #{String(modal.order.id).slice(0, 8)}</p>

              {modal.nextStatus !== "cancelled" && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-ink mb-1">
                    Current location {locationRequired ? <span className="text-red-600">*</span> : <span className="text-muted font-normal">(optional)</span>}
                  </label>
                  <input
                    value={modalLocation}
                    onChange={(e) => setModalLocation(e.target.value)}
                    className={`w-full rounded-xl border bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-leaf ${locationMissing ? "border-amber-400" : "border-line"}`}
                    placeholder={locationRequired ? "Required — e.g. Colombo Fort" : "e.g. Farm gate, Colombo Fort"}
                  />
                  {locationRequired && (
                    <p className={`mt-1 text-xs ${locationMissing ? "text-amber-700" : "text-muted"}`}>
                      {locationMissing ? "Add the current location name so the buyer can track where the order is." : "This location will be shown to the buyer."}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-4">
                <label className="block text-sm font-medium text-ink mb-1">
                  {modal.nextStatus === "cancelled" ? "Reason (optional)" : "Note for buyer (optional)"}
                </label>
                <textarea
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-leaf"
                  placeholder={modal.nextStatus === "cancelled" ? "Reason for cancellation..." : "e.g. Your order is confirmed and will be packed soon."}
                />
                <p className="text-xs text-muted mt-1">This note will be sent to the buyer as a notification.</p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setModal(null)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper">
                  Back
                </button>
                <button type="button" onClick={submitStatusModal} disabled={busyId === modal.order.id || locationMissing} className="rounded-xl bg-leaf px-4 py-2.5 text-sm font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">
                  {busyId === modal.order.id ? "Saving..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
          );
        })()}
      </div>
    </div>
  );
}
