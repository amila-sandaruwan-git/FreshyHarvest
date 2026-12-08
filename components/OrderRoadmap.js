"use client";
// File: components/OrderRoadmap.js
// Purpose: UI component: OrderRoadmap.
// What this code does: Reusable UI component used by pages/layouts for OrderRoadmap functionality.

import { ORDER_STEPS } from "@/backend/services/orders.service";

function fmtTime(value) {
  if (!value) return null;
  try {
    return new Date(value).toLocaleString();
  } catch {
    return null;
  }
}

export default function OrderRoadmap({ history = [], currentStatus, currentLocation }) {
  const byStatus = new Map();
  for (const h of history) {
    if (h?.status && !byStatus.has(h.status)) byStatus.set(h.status, h);
  }
  const currentIdx = ORDER_STEPS.findIndex((s) => s.key === currentStatus);
  const cancelled = currentStatus === "cancelled";
  const cancelledEntry = byStatus.get("cancelled");

  return (
    <div className="space-y-4">
      <ol className="space-y-0">
        {ORDER_STEPS.map((step, idx) => {
          const entry = byStatus.get(step.key);
          const done = !!entry || (currentIdx > idx && !cancelled);
          const active = currentStatus === step.key && !cancelled;
          const isFuture = !done && !active;
          const location = entry?.location || (active ? currentLocation : null);

          return (
            <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
              {idx < ORDER_STEPS.length - 1 && (
                <span
                  className={`absolute left-[15px] top-8 h-[calc(100%-16px)] w-0.5 ${done ? "bg-leaf" : "bg-line"}`}
                  aria-hidden="true"
                />
              )}
              <span
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  done
                    ? "bg-leaf text-on-leaf"
                    : active
                    ? "bg-leaf/15 text-leaf ring-2 ring-leaf"
                    : "bg-paper text-muted border border-line"
                }`}
              >
                {done ? "✓" : step.icon}
              </span>
              <div className={`min-w-0 pt-0.5 ${isFuture ? "opacity-55" : ""}`}>
                <p className={`font-semibold ${active ? "text-leaf" : "text-ink"}`}>{step.label}</p>
                <p className="text-sm text-muted">{step.description}</p>
                {entry?.created_at && <p className="text-xs text-muted mt-0.5">{fmtTime(entry.created_at)}</p>}
                {location && (
                  <p className="text-xs text-ink mt-1 inline-flex items-center gap-1 bg-tint px-2 py-1 rounded-md">
                    <span>📍</span>
                    <span>{location}</span>
                  </p>
                )}
                {entry?.note && <p className="text-xs text-muted mt-1">{entry.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>

      {cancelled && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40 p-4">
          <p className="font-semibold text-red-700 dark:text-red-300">Order cancelled</p>
          {cancelledEntry?.note && <p className="text-sm text-red-600 dark:text-red-400 mt-1">{cancelledEntry.note}</p>}
          {cancelledEntry?.created_at && <p className="text-xs text-red-500 mt-1">{fmtTime(cancelledEntry.created_at)}</p>}
        </div>
      )}
    </div>
  );
}
