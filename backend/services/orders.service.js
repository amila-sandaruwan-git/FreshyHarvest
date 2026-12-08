// Allowed status transitions for order workflow (prevents invalid jumps).


// Order lifecycle status labels and allowed values used by buyer/farmer order UIs.

// File: lib/orders.js
// Purpose: Order helpers/constants.
// What this code does: Service/helper module containing backend business logic and reusable rules.
﻿export const ORDER_STEPS = [
  { key: "placed", label: "Order placed", icon: "📝", description: "We received your order." },
  { key: "confirmed", label: "Confirmed", icon: "✅", description: "Farmer confirmed your order." },
  { key: "packed", label: "Packed", icon: "📦", description: "Your items are packed." },
  { key: "out_for_delivery", label: "Out for delivery", icon: "🚚", description: "Your order is on the way." },
  { key: "delivered", label: "Delivered", icon: "🏠", description: "Order delivered." },
];

export const ORDER_STATUS_LABELS = {
  placed: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const NEXT_STATUS = {
  placed: "confirmed",
  confirmed: "packed",
  packed: "out_for_delivery",
  out_for_delivery: "delivered",
};

export function statusLabel(status) {
  return ORDER_STATUS_LABELS[status] || status || "Unknown";
}

export function paymentLabel(status) {
  return PAYMENT_STATUS_LABELS[status] || status || "Unknown";
}

export function isActiveOrder(status) {
  return ["placed", "confirmed", "packed", "out_for_delivery"].includes(status);
}
