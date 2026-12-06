// app/order/[id]/page.js
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import OrderRoadmap from "@/components/OrderRoadmap";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import {
  ArrowLeftIcon,
  AlertIcon,
  BasketIcon,
  CheckCircleIcon,
} from "@/components/Icons";

function formatRs(n) {
  return Rs. ${Number(n || 0).toFixed(2)};
}

const formatDateTime = (d) =>
  new Date(d).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function Shell({ children, narrow = false }) {
  return (
    <div className="min-h-screen bg-paper">
      <div
        className={`mx-auto px-4 py-10 sm:px-6 ${
          narrow ? "max-w-xl" : "max-w-6xl"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function Card({ title, children, className = "" }) {
  return (
    <section
      className={rounded-2xl border border-line bg-surface p-5 sm:p-6 ${className}}
    >
      {title && (
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

/* A notice with an icon. tone: "info" (neutral/green) or "error" (red). */
function Notice({ tone = "info", icon: IconComp, children }) {
  const look =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
      : "border-line bg-surface text-ink";
  const iconLook = tone === "error" ? "" : "text-leaf";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={flex items-start gap-3 rounded-xl border px-4 py-3.5 ${look}}
    >
      {IconComp && (
        <IconComp className={mt-0.5 h-5 w-5 shrink-0 ${iconLook}} />
      )}
      <div className="min-w-0 flex-1 text-sm">{children}</div>
    </div>
  );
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
      const res = await fetch(/api/orders/${id}/payment, {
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

  /* ---------- loading ---------- */
  if (authLoading || loading) {
    return (
      <Shell>
        <div className="h-4 w-24 animate-pulse rounded bg-tint" />
        <div className="mt-4 h-9 w-72 animate-pulse rounded bg-tint" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <div className="h-64 animate-pulse rounded-2xl bg-tint" />
            <div className="h-48 animate-pulse rounded-2xl bg-tint" />
          </div>
          <div className="space-y-6">
            <div className="h-40 animate-pulse rounded-2xl bg-tint" />
            <div className="h-40 animate-pulse rounded-2xl bg-tint" />
          </div>
        </div>
        <p className="sr-only">Loading order...</p>
      </Shell>
    );
  }

  /* ---------- signed out ---------- */
  if (!user) {
    return (
      <Shell narrow>
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-tint text-leaf">
            <BasketIcon className="h-7 w-7" />
          </span>
          <h1 className="font-display text-xl font-semibold text-ink">
            Sign in to view this order
          </h1>
          <p className="mt-2 text-muted">
            Orders are only visible to the shopper who placed them.
          </p>
          <Link
            href="/marketplace"
            className="mt-6 inline-flex rounded-lg bg-leaf px-6 py-3 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
          >
            Go to marketplace
          </Link>
        </div>
      </Shell>
    );
  }

  /* ---------- not found ---------- */
  if (!order) {
    return (
      <Shell narrow>
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-tint text-leaf">
            <BasketIcon className="h-7 w-7" />
          </span>
          <h1 className="font-display text-xl font-semibold text-ink">
            Order not found
          </h1>
          <p className="mt-2 text-muted">
            This order does not exist, or it belongs to another account.
          </p>
          <Link
            href="/my-orders"
            className="mt-6 inline-flex rounded-lg bg-leaf px-6 py-3 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
          >
            Back to my orders
          </Link>
        </div>
      </Shell>
    );
  }

  const placed = search.get("placed") === "1";
  const addr = order.delivery_address || {};
  const farmerName = order.profiles?.farm_name || order.profiles?.full_name || "Farmer";
  const isCod = order.payment_method === "cod" || order.payment_method === "cash_on_delivery";
  const unpaid = order.payment_status !== "paid" && order.status !== "cancelled";

  return (
    <Shell>
      {/* Header */}
      <Link
        href="/my-orders"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-leaf"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        My orders
      </Link>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Order #{String(order.id).slice(0, 8)}
          </h1>
          <p className="mt-2 text-muted">
            From <span className="font-medium text-ink">{farmerName}</span>
            <span aria-hidden="true"> &middot; </span>
            Placed {formatDateTime(order.created_at)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="self-start" />
      </div>

      {/* Notices */}
      <div className="mt-6 space-y-3">
        {placed && (
          <Notice icon={CheckCircleIcon}>
            <p className="font-medium">Order placed successfully.</p>
            <p className="mt-0.5 text-muted">
              You can track its progress on this page.
            </p>
          </Notice>
        )}

        {error && (
          <Notice tone="error" icon={AlertIcon}>
            {error}
          </Notice>
        )}

        {isCod && unpaid && (
          <Notice icon={AlertIcon}>
            <p className="font-medium">Cash on delivery</p>
            <p className="mt-0.5 text-muted">
              Pay {formatRs(order.total)} in cash when your order is delivered.
              The seller marks payment as collected after delivery.
            </p>
          </Notice>
        )}

        {order.payment_method === "card" && unpaid && (
          <Notice icon={AlertIcon}>
            <p className="font-medium">Card payment pending</p>
            <p className="mt-0.5 text-muted">
              Complete payment to confirm your card order.
            </p>
            <button
              type="button"
              onClick={payCard}
              disabled={paying}
              className="mt-3 rounded-lg bg-leaf px-5 py-2.5 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paying ? "Processing..." : Pay ${formatRs(order.total)} now}
            </button>
            <p className="mt-3 text-xs text-muted">
              Demo payment flow: this marks the card order as paid in the app.
              Integrate a real payment gateway for production.
            </p>
          </Notice>
        )}

        {order.payment_status === "paid" && (
          <Notice icon={CheckCircleIcon}>
            <p className="font-medium">
              Payment received
              {order.paid_at ? ` on ${formatDateTime(order.paid_at)}` : ""}
            </p>
            {order.payment_reference && (
              <p className="mt-0.5 text-muted">
                Reference: {order.payment_reference}
              </p>
            )}
          </Notice>
        )}
      </div>

      {/* Body */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        {/* Left: progress + items */}
        <div className="space-y-6">
          <Card title="Delivery progress">
            <OrderRoadmap
              history={history}
              currentStatus={order.status}
              currentLocation={order.current_location}
            />
          </Card>

          <Card title={Items (${items.length})}>
            <ul className="divide-y divide-line">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-4 py-4 first:pt-0">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-tint">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={it.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-leaf/40"
                      >
                        {String(it.name || "?").charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{it.name}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {Number(it.quantity)} {it.unit} &times; {formatRs(it.unit_price)}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-ink">
                    {formatRs(it.line_total)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t border-line pt-4">
              <span className="font-medium text-ink">Total</span>
              <span className="font-display text-2xl font-bold text-ink">
                {formatRs(order.total)}
              </span>
            </div>
          </Card>
        </div>

        {/* Right: address + payment */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <Card title="Delivery address">
            <address className="space-y-1 text-sm not-italic">
              <p className="text-ink">
                {addr.line1}
                {addr.line2 ? , ${addr.line2} : ""}
              </p>
              <p className="text-muted">
                {addr.city}
                {addr.district ? , ${addr.district} : ""}
                {addr.postal ? ` ${addr.postal}` : ""}
              </p>
              {addr.phone && (
                <p className="pt-2 text-muted">
                  <span className="font-medium text-ink">Phone:</span>{" "}
                  {addr.phone}
                </p>
              )}
            </address>
          </Card>

          <Card title="Payment">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Method</dt>
                <dd className="font-medium text-ink">
                  {isCod ? "Cash on delivery" : "Card payment"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Status</dt>
                <dd className="font-medium capitalize text-ink">
                  {order.payment_status}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-line pt-3">
                <dt className="font-medium text-ink">Total</dt>
                <dd className="font-display text-lg font-bold text-ink">
                  {formatRs(order.total)}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </Shell>
  );
}