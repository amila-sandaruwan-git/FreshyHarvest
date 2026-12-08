// File: lib/payment-methods.js
// Purpose: Payment method constants/helpers.
// What this code does: Shared helper/context/utility code used across the app.
// lib/payment-methods.js

export const PAYMENT_METHODS = [
  {
    value: "cash_on_delivery",
    label: "Cash on Delivery",
    icon: "COD",
    description: "Buyer pays when the order arrives.",
  },
  {
    value: "card",
    label: "Card Payment",
    icon: "CARD",
    description: "Buyer pays online by debit/credit card.",
  },
];

export const PAYMENT_LABELS = {
  cash_on_delivery: "COD",
  card: "CARD",
};

export const PAYMENT_ICONS = {
  cash_on_delivery: "💵",
  card: "💳",
};

export function formatPaymentMethods(methods) {
  if (!methods || methods.length === 0) return [];
  return methods.map((m) => ({
    value: m,
    label: PAYMENT_LABELS[m] || m,
    icon: PAYMENT_ICONS[m] || "•",
  }));
}
