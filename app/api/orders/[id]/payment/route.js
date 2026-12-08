// File: app/api/orders/[id]/payment/route.js
// Purpose: Order payment update API.
// What this code does: Handles a backend API request for this route (reads input, talks to Supabase/DB, returns JSON response).

// Handles payment-related updates for an order (e.g. mark paid / payment method flow).

import { NextResponse } from "next/server";
import { createClient } from "@/backend/db/supabase-server";
import { supabaseAdmin } from "@/backend/db/supabase-admin";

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

export async function POST(req, ctx) {
  try {
    const params = await ctx.params;
    const id = params?.id;
    if (!id) return bad("Missing order id.");

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return bad("Unauthorized", 401);

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");

    const { data: order, error } = await supabase
      .from("orders")
      .select("id, buyer_id, farmer_id, payment_method, payment_status, status, total")
      .eq("id", id)
      .single();
    if (error || !order) return bad("Order not found.", 404);

    if (action === "mark_cod_paid") {
      if (order.farmer_id !== user.id) return bad("Forbidden", 403);
      if (!["cod", "cash_on_delivery"].includes(order.payment_method)) return bad("This order is not cash on delivery.");
      if (order.payment_status === "paid") return NextResponse.json({ ok: true, payment_status: "paid" });
      if (order.status !== "delivered") return bad("Cash can be marked collected after delivery.");

      const { error: upErr } = await supabase
        .from("orders")
        .update({ payment_status: "paid", paid_at: new Date().toISOString() })
        .eq("id", id);
      if (upErr) return bad(upErr.message, 500);

      await insertNotification({
        user_id: order.buyer_id,
        type: "order",
        title: "Payment received",
        message: `Cash payment for order #${String(id).slice(0, 8)} was marked as received.`,
        order_id: id,
        link: `/order/${id}`,
      }, supabase);
      return NextResponse.json({ ok: true, payment_status: "paid" });
    }

    if (action === "pay_card") {
      if (order.buyer_id !== user.id) return bad("Forbidden", 403);
      if (order.payment_method !== "card") return bad("This order is not a card payment.");
      if (order.payment_status === "paid") return NextResponse.json({ ok: true, payment_status: "paid" });
      if (order.status === "cancelled") return bad("Cancelled orders cannot be paid.");

      // Demo card completion. Replace with real gateway verification/webhook in production.
      const ref = `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const { error: upErr } = await supabase
        .from("orders")
        .update({ payment_status: "paid", paid_at: new Date().toISOString(), payment_reference: ref })
        .eq("id", id);
      if (upErr) return bad(upErr.message, 500);

      await insertNotification({
        user_id: order.farmer_id,
        type: "order",
        title: "Order paid",
        message: `Order #${String(id).slice(0, 8)} has been paid by card.`,
        order_id: id,
        link: "/farmer/orders",
      }, supabase);
      return NextResponse.json({ ok: true, payment_status: "paid", payment_reference: ref });
    }

    return bad("Unknown payment action.");
  } catch (e) {
    return bad(e?.message || "Payment action failed.", 500);
  }
}
