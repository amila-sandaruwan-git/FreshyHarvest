"use client";
// File: components/OrderStatusBadge.js
// Purpose: UI component: OrderStatusBadge.
// What this code does: Reusable UI component used by pages/layouts for OrderStatusBadge functionality.

const STATUS_STYLES = {
  placed: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  confirmed: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  packed: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
  out_for_delivery: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  delivered: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

const LABELS = {
  placed: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrderStatusBadge({ status, className = "" }) {
  const style = STATUS_STYLES[status] || "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300";
  const label = LABELS[status] || status || "Unknown";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${style} ${className}`}>
      {label}
    </span>
  );
}
