"use client";
// File: app/my-orders/page.js
// Purpose: Buyer orders list page.
// What this code does: Renders the my-orders page UI and handles its data/loading/interaction logic.

// Buyer orders page: lists buyer orders and their statuses.

// app/my-orders/page.js


import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { isActiveOrder } from "@/backend/services/orders.service";
import { BasketIcon, CheckCircleIcon, PinIcon } from "@/components/Icons";

function formatRs(n) {
  return `Rs. ${Number(n || 0).toFixed(2)}`;
}

const TABS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

function PageShell({ children }) {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">{children}</div>
    </div>
  );
}

function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
      <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-tint text-leaf">
        <BasketIcon className="h-7 w-7" />
      </span>
      <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-muted">{text}</p>
      {action}
    </div>
  );
}

function BrowseButton({ children = "Browse marketplace" }) {
  return (
    <Link
      href="/marketplace"
      className="mt-6 inline-flex items-center justify-center rounded-lg bg-leaf px-6 py-3 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
    >
      {children}
    </Link>
  );
}

function MyOrdersContent() {
  const supabase = createClient();
  const search = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user) { setOrders([]); setLoading(false); return; }
      setLoading(true);
      const { data } = await supabase
        .from("orders")
        .select("id, status, payment_method, payment_status, total, created_at, current_location, order_items(id, name, quantity, unit)")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });
      if (cancelled) return;
      setOrders(data || []);
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [user, supabase]);

  /* ---------- loading ---------- */
  if (authLoading || loading) {
    return (
      <PageShell>
        <div className="h-9 w-48 animate-pulse rounded bg-tint" />
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-tint" />
          ))}
        </div>
        <div className="mt-8 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-surface" />
          ))}
        </div>
        <p className="sr-only">Loading orders...</p>
      </PageShell>
    );
  }

  /* ---------- signed out ---------- */
  if (!user) {
    return (
      <PageShell>
        <EmptyState
          title="Sign in to view your orders"
          text="Your orders and their delivery updates appear here once you are signed in."
          action={<BrowseButton />}
        />
      </PageShell>
    );
  }

  const activeCount = orders.filter((o) => isActiveOrder(o.status)).length;
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const cancelledCount = orders.filter((o) => o.status === "cancelled").length;
  const placed = search.get("placed") === "1";

  const tabCounts = {
    all: orders.length,
    active: activeCount,
    delivered: deliveredCount,
    cancelled: cancelledCount,
  };

  const shown = orders.filter((o) => {
    if (tab === "active") return isActiveOrder(o.status);
    if (tab === "delivered") return o.status === "delivered";
    if (tab === "cancelled") return o.status === "cancelled";
    return true;
  });

  return (
    <PageShell>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            My orders
          </h1>
          <p className="mt-2 text-muted">
            Track your orders and see what has been delivered.
          </p>
        </div>
        <Link
          href="/marketplace"
          className="inline-flex shrink-0 items-center justify-center self-start rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf sm:self-auto"
        >
          Continue shopping
        </Link>
      </div>

      {placed && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-xl border border-leaf/40 bg-tint px-4 py-3 text-ink"
        >
          <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
          <p className="text-sm font-medium">Your order was placed successfully.</p>
        </div>
      )}

      {/* Summary */}
      <dl className="mt-6 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-surface">
        {[
          { value: orders.length, label: "Total orders" },
          { value: activeCount, label: "Active" },
          { value: deliveredCount, label: "Delivered" },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-4 text-center">
            <dt className="font-display text-2xl font-bold text-ink sm:text-3xl">
              {stat.value}
            </dt>
            <dd className="mt-0.5 text-sm text-muted">{stat.label}</dd>
          </div>
        ))}
      </dl>

      {orders.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No orders yet"
            text="When you place an order, you can track it here."
            action={<BrowseButton />}
          />
        </div>
      ) : (
        <>
          {/* Status tabs */}
          <div
            role="tablist"
            aria-label="Filter orders by status"
            className="no-scrollbar -mx-4 mt-8 flex gap-6 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0"
          >
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`-mb-px shrink-0 border-b-2 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-leaf text-ink"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                  <span className="ml-1.5 text-xs text-muted">
                    {tabCounts[t.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Orders */}
          {shown.length === 0 ? (
            <p className="py-14 text-center text-muted">
              No {tab} orders to show.
            </p>
          ) : (
            <ul className="mt-6 space-y-3">
              {shown.map((o) => {
                const itemCount = (o.order_items || []).length;
                const first = o.order_items?.[0];
                const summary = first
                  ? `${first.name}${itemCount > 1 ? ` + ${itemCount - 1} more` : ""}`
                  : "Order";
                const isCod =
                  o.payment_method === "cod" ||
                  o.payment_method === "cash_on_delivery";
                const unpaid = o.payment_status !== "paid" && o.status !== "cancelled";

                return (
                  <li key={o.id}>
                    <Link
                      href={`/order/${o.id}`}
                      className="group block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-leaf"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display text-lg font-semibold text-ink">
                              Order #{String(o.id).slice(0, 8)}
                            </p>
                            <OrderStatusBadge status={o.status} />
                            {isCod && unpaid && (
                              <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
                                Cash due on delivery
                              </span>
                            )}
                            {o.payment_method === "card" && unpaid && (
                              <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
                                Payment pending
                              </span>
                            )}
                          </div>

                          <p className="mt-1.5 truncate text-muted">{summary}</p>

                          {o.current_location && isActiveOrder(o.status) && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink">
                              <PinIcon className="h-4 w-4 shrink-0 text-leaf" />
                              <span className="truncate">
                                Now at {o.current_location}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex items-end justify-between gap-4 border-t border-line pt-4 sm:block sm:border-t-0 sm:pt-0 sm:text-right">
                          <div>
                            <p className="font-display text-xl font-bold text-ink">
                              {formatRs(o.total)}
                            </p>
                            <p className="mt-0.5 text-sm text-muted">
                              {new Date(o.created_at).toLocaleDateString(undefined, {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                          <span className="rounded-lg bg-tint px-3.5 py-2 text-sm font-semibold text-ink transition-colors group-hover:bg-leaf group-hover:text-on-leaf sm:mt-3 sm:inline-block">
                            View order
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </PageShell>
  );
}

export default function MyOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-paper text-muted">
          Loading...
        </div>
      }
    >
      <MyOrdersContent />
    </Suspense>
  );
}