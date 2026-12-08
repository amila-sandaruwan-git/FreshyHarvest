// File: app/api/orders/route.js
// Purpose: Orders API (create/list orders).
// What this code does: Handles a backend API request for this route (reads input, talks to Supabase/DB, returns JSON response).

// Handles order creation (checkout) and order listing for buyer/farmer.
// POST: validates cart/items, creates order + order_items, saves address snapshot, notifies farmer.
// GET: returns orders filtered by role (buyer or farmer).

﻿import { NextResponse } from "next/server";
import { createClient } from "@/backend/db/supabase-server";
import { supabaseAdmin } from "@/backend/db/supabase-admin";

function bad(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function normalizeAddress(a) {
  const src = a && typeof a === "object" ? a : {};
  return {
    line1: String(src.line1 || "").trim(),
    line2: String(src.line2 || "").trim(),
    city: String(src.city || "").trim(),
    district: String(src.district || "").trim(),
    postal: String(src.postal || src.postal_code || "").trim(),
    phone: String(src.phone || "").trim(),
  };
}

function isValidAddress(a) {
  if (!a.line1 || !a.city || !a.district) return false;
  if (!/^0\d{9}$/.test(a.phone || "")) return false;
  if (a.postal && !/^\d{5}$/.test(a.postal)) return false;
  return true;
}

const METHOD_MAP = {
  cash_on_delivery: "cod",
  cod: "cod",
  card: "card",
};

export async function POST(req) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return bad("You must be signed in to place an order.", 401);

    const body = await req.json().catch(() => null);
    const groups = Array.isArray(body?.groups) ? body.groups : [];
    const address = normalizeAddress(body?.address);
    const addressId = typeof body?.address_id === "string" ? body.address_id : (body?.address?.id || null);
    const addressConfirmed = body?.addressConfirmed === true;

    if (groups.length === 0) return bad("Your cart is empty.");
    if (!isValidAddress(address)) return bad("Please provide a valid delivery address.");
    if (!addressConfirmed) return bad("Please confirm your delivery address.");

    const allItemIds = [];
    for (const g of groups) {
      if (!g?.farmer_id) return bad("Missing farmer information.");
      const dbMethod = METHOD_MAP[g?.payment_method];
      if (!dbMethod) return bad("Invalid payment method.");
      g._dbMethod = dbMethod;
      if (!Array.isArray(g?.items) || g.items.length === 0) return bad("Each order must have items.");
      for (const it of g.items) {
        if (!it?.id) return bad("Invalid cart item.");
        const qty = Number(it.qty);
        if (!Number.isFinite(qty) || qty <= 0) return bad("Invalid item quantity.");
        allItemIds.push(it.id);
      }
    }

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, unit, stock, images, payment_methods, farmer_id, status")
      .in("id", [...new Set(allItemIds)]);

    if (productsError) return bad(productsError.message, 500);
    const byId = new Map((products || []).map((p) => [p.id, p]));

    const createdOrders = [];

    for (const g of groups) {
      const orderItems = [];
      let subtotal = 0;

      for (const it of g.items) {
        const p = byId.get(it.id);
        if (!p) return bad("One of the products is no longer available.");
        if (p.farmer_id !== g.farmer_id) return bad("Cart item farmer mismatch.");
        if (p.status !== "active") return bad(`${p.name} is not available.`);
        const methods = Array.isArray(p.payment_methods) ? p.payment_methods : [];
        const allowedDb = methods.map((m) => METHOD_MAP[m] || m);
        if (!allowedDb.includes(g._dbMethod)) {
          return bad(`${p.name} does not accept the selected payment method.`);
        }
        const qty = Number(it.qty);
        const stock = p.stock == null ? null : Number(p.stock);
        if (Number.isFinite(stock) && stock >= 0 && qty > stock) {
          return bad(`Not enough stock for ${p.name}.`);
        }
        const unitPrice = Number(p.price) || 0;
        const lineTotal = Math.round(unitPrice * qty * 100) / 100;
        subtotal += lineTotal;
        orderItems.push({
          product_id: p.id,
          name: p.name,
          unit: p.unit || "kg",
          unit_price: unitPrice,
          quantity: qty,
          line_total: lineTotal,
          image: p.images?.[0] || null,
        });
      }

      subtotal = Math.round(subtotal * 100) / 100;
      const total = subtotal;

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          buyer_id: user.id,
          farmer_id: g.farmer_id,
          address_id: addressId || null,
          delivery_address: address,
          address_verified: true,
          payment_method: g._dbMethod,
          payment_status: "pending",
          subtotal,
          delivery_fee: 0,
          total,
          status: "placed",
        })
        .select("id, farmer_id, payment_method, payment_status, status, total")
        .single();

      if (orderError) return bad(orderError.message, 500);

      const itemsPayload = orderItems.map((it) => ({ ...it, order_id: order.id }));
      const { error: itemsError } = await supabase.from("order_items").insert(itemsPayload);
      if (itemsError) return bad(itemsError.message, 500);

      const { error: historyError } = await supabase.from("order_status_history").insert({
        order_id: order.id,
        status: "placed",
        note: "Order placed by buyer.",
        created_by: user.id,
      });
      if (historyError) return bad(historyError.message, 500);

      const notifPayload = {
        user_id: g.farmer_id,
        type: "order",
        title: "New order received",
        message: `You received a new order #${String(order.id).slice(0, 8)}.`,
        order_id: order.id,
        link: "/farmer/orders",
      };
      // Try admin client first, then fallback to authenticated client (RLS allows insert).
      let notifError = null;
      for (const client of [supabaseAdmin, supabase]) {
        let { error } = await client.from("notifications").insert({ ...notifPayload, read: false });
        if (error && /is_read|read|column/i.test(error.message || "")) {
          ({ error } = await client.from("notifications").insert({ ...notifPayload, is_read: false }));
        }
        if (!error) { notifError = null; break; }
        notifError = error;
      }
      if (notifError) {
        // Non-fatal: order is already placed.
        console.error("Notification insert failed:", notifError.message);
      }

      createdOrders.push(order);
    }

    return NextResponse.json({ ok: true, orders: createdOrders });
  } catch (e) {
    return bad(e?.message || "Failed to place order.", 500);
  }
}
