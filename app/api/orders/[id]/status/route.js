// File: app/api/orders/[id]/status/route.js
// Purpose: Order status update API.
// What this code does: Handles a backend API request for this route (reads input, talks to Supabase/DB, returns JSON response).

// Updates order status (farmer action) and records status history/notification.
// Also validates allowed status transitions.

import { NextResponse } from "next/server";
import { createClient } from "@/backend/db/supabase-server";
import { supabaseAdmin } from "@/backend/db/supabase-admin";

const NEXT = {
  placed: "confirmed",
  confirmed: "packed",
  packed: "out_for_delivery",
  out_for_delivery: "delivered",
};

const LABELS = {
  placed: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function bad(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function insertNotification(payload, supabase) {
  const clients = [supabaseAdmin, supabase].filter(Boolean);
  let lastError = null;
  for (const client of clients) {
    let { error } = await client.from("notifications").insert({ ...payload, read: false });
    if (error && /is_read|read|column/i.test(error.message || "")) {
      ({ error } = await client.from("notifications").insert({ ...payload, is_read: false }));
    }
    if (!error) return;
    lastError = error;
  }
  if (lastError) console.error("Notification insert failed:", lastError.message);
}

async function handler(req, ctx) {
  try {
    const params = await ctx.params;
    const id = params?.id;
    if (!id) return bad("Missing order id.");

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return bad("Unauthorized", 401);

    const body = await req.json().catch(() => null);
    const nextStatus = String(body?.status || "");
    const location = String(body?.location || "").trim();
    const note = String(body?.note || "").trim();

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, buyer_id, farmer_id, status, payment_method, payment_status")
      .eq("id", id)
      .single();

    if (orderError || !order) return bad("Order not found.", 404);
    if (order.farmer_id !== user.id) return bad("Forbidden", 403);

    const allowed = [];
    if (NEXT[order.status]) allowed.push(NEXT[order.status]);
    if (["placed", "confirmed", "packed"].includes(order.status)) allowed.push("cancelled");
    if (!allowed.includes(nextStatus)) {
      return bad(`Cannot change status from ${order.status} to ${nextStatus}.`);
    }

    if (nextStatus === "out_for_delivery" && !location) {
      return bad("Please provide the current location before marking out for delivery.");
    }

    const patch = {
      status: nextStatus,
      updated_at: new Date().toISOString(),
    };
    if (location) patch.current_location = location;
    if (nextStatus === "cancelled") patch.cancelled_reason = note || "Cancelled by farmer";
    if (nextStatus === "delivered") patch.delivered_at = new Date().toISOString();

    const { error: updateError } = await supabase.from("orders").update(patch).eq("id", id);
    if (updateError) return bad(updateError.message, 500);

    const { error: histError } = await supabase.from("order_status_history").insert({
      order_id: id,
      status: nextStatus,
      note: note || null,
      location: location || null,
      created_by: user.id,
    });
    if (histError) return bad(histError.message, 500);

    const label = LABELS[nextStatus] || nextStatus;
    const msgLocation = location ? ` Current location: ${location}.` : "";
    const msgNote = note ? ` Message: ${note}` : "";
    await insertNotification({
      user_id: order.buyer_id,
      type: "order",
      title: `Order ${label.toLowerCase()}`,
      message: `Your order #${String(id).slice(0, 8)} is now ${label.toLowerCase()}.${msgLocation}${msgNote}`,
      order_id: id,
      link: `/order/${id}`,
    }, supabase);

    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (e) {
    return bad(e?.message || "Failed to update order.", 500);
  }
}

export async function POST(req, ctx) { return handler(req, ctx); }
export async function PATCH(req, ctx) { return handler(req, ctx); }
