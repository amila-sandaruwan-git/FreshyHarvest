// File: components/PaymentBadges.js
// Purpose: UI component: PaymentBadges.
// What this code does: Reusable UI component used by pages/layouts for PaymentBadges functionality.
// components/PaymentBadges.js
import { formatPaymentMethods } from "@/lib/payment-methods";

export default function PaymentBadges({ methods, className = "" }) {
  const list = formatPaymentMethods(methods);
  if (list.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {list.map((m) => (
        <span
          key={m.value}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-medium text-ink"
        >
          <span>{m.icon}</span>
          <span>{m.label}</span>
        </span>
      ))}
    </div>
  );
}
