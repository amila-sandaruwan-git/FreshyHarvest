// File: app/api/farmer/analytics/route.js
// Purpose: Farmer analytics API.
// What this code does: Handles a backend API request for this route (reads input, talks to Supabase/DB, returns JSON response).

// Returns farmer analytics data (earnings, orders, views, reviews, top products).

import { NextResponse } from "next/server";
import { createClient } from "@/backend/db/supabase-server";

export async function GET(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const days = Math.min(365, Math.max(7, Number(searchParams.get("days") || 30)));
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const sinceDate = since.slice(0, 10);

  // Farmer products (used for scoping and top products)
  const { data: productRows } = await supabase
    .from("products")
    .select("id, name, images, price, rating, reviews")
    .eq("farmer_id", user.id);
  const products = productRows || [];
  const productIds = products.map((p) => p.id);

  // Earnings: delivered + paid orders for this farmer
  const { data: orderRows } = await supabase
    .from("orders")
    .select("id, total, subtotal, delivered_at, paid_at, created_at, payment_status, status, order_items(line_total, quantity, farmer_earning)")
    .eq("farmer_id", user.id)
    .eq("status", "delivered")
    .eq("payment_status", "paid");

  const earningsByDay = {};
  let totalEarnings = 0;
  let totalOrders = 0;
  let itemsSold = 0;
  for (const o of orderRows || []) {
    const day = String(o.delivered_at || o.paid_at || o.created_at || "").slice(0, 10);
    if (!day || day < sinceDate) continue;
    const revenue = (o.order_items || []).reduce((s, it) => s + Number(it.farmer_earning ?? it.line_total ?? 0), 0);
    earningsByDay[day] = (earningsByDay[day] || 0) + revenue;
    totalEarnings += revenue;
    totalOrders += 1;
    itemsSold += (o.order_items || []).reduce((s, it) => s + Number(it.quantity || 0), 0);
  }

  // Pending earnings (delivered but not paid yet)
  const { data: pendingRows } = await supabase
    .from("orders")
    .select("total, order_items(line_total, farmer_earning)")
    .eq("farmer_id", user.id)
    .eq("status", "delivered")
    .neq("payment_status", "paid");
  const pendingEarnings = (pendingRows || []).reduce((sum, o) => {
    return sum + (o.order_items || []).reduce((s, it) => s + Number(it.farmer_earning ?? it.line_total ?? 0), 0);
  }, 0);

  // Views (scoped by farmer's products)
  let viewRows = [];
  if (productIds.length > 0) {
    const { data } = await supabase
      .from("product_views")
      .select("product_id, created_at")
      .in("product_id", productIds)
      .gte("created_at", since);
    viewRows = data || [];
  }
  const viewsByDay = {};
  const viewsByProduct = {};
  for (const v of viewRows) {
    const day = String(v.created_at || "").slice(0, 10);
    if (day) viewsByDay[day] = (viewsByDay[day] || 0) + 1;
    if (v.product_id) viewsByProduct[v.product_id] = (viewsByProduct[v.product_id] || 0) + 1;
  }

  // Reviews
  let reviewRows = [];
  if (productIds.length > 0) {
    const { data, error } = await supabase
      .from("reviews")
      .select("rating, created_at, product_id")
      .in("product_id", productIds)
      .gte("created_at", since);
    if (!error) reviewRows = data || [];
  }
  const reviewsByDay = {};
  const ratingBuckets = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let ratingSum = 0;
  for (const r of reviewRows) {
    const day = String(r.created_at || "").slice(0, 10);
    if (day) reviewsByDay[day] = (reviewsByDay[day] || 0) + 1;
    const rating = Math.round(Number(r.rating || 0));
    if (ratingBuckets[rating] !== undefined) ratingBuckets[rating] += 1;
    ratingSum += Number(r.rating || 0);
  }

  // Comments
  let commentRows = [];
  if (productIds.length > 0) {
    const { data, error } = await supabase
      .from("comments")
      .select("created_at, product_id")
      .in("product_id", productIds)
      .gte("created_at", since);
    if (!error) commentRows = data || [];
  }
  const commentsByDay = {};
  for (const c of commentRows) {
    const day = String(c.created_at || "").slice(0, 10);
    if (day) commentsByDay[day] = (commentsByDay[day] || 0) + 1;
  }

  // Build day series so charts show a continuous range
  const series = [];
  const start = new Date(sinceDate + "T00:00:00Z");
  const end = new Date();
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    series.push({
      date: key,
      label,
      earnings: Number((earningsByDay[key] || 0).toFixed(2)),
      views: viewsByDay[key] || 0,
      reviews: reviewsByDay[key] || 0,
      comments: commentsByDay[key] || 0,
    });
  }

  const topProducts = products
    .map((p) => ({
      id: p.id,
      name: p.name,
      image: Array.isArray(p.images) ? p.images[0] : null,
      price: p.price,
      views: viewsByProduct[p.id] || 0,
      reviews: Number(p.reviews || 0),
      rating: Number(p.rating || 0),
    }))
    .sort((a, b) => b.views - a.views || b.reviews - a.reviews)
    .slice(0, 5);

  const totalReviews = reviewRows.length;
  const avgRating = totalReviews ? ratingSum / totalReviews : 0;

  return NextResponse.json({
    range: { days, since: sinceDate },
    summary: {
      totalEarnings: Number(totalEarnings.toFixed(2)),
      pendingEarnings: Number(pendingEarnings.toFixed(2)),
      totalOrders,
      itemsSold,
      totalViews: viewRows.length,
      totalReviews,
      avgRating: Number(avgRating.toFixed(2)),
      totalComments: commentRows.length,
    },
    series,
    ratingBuckets: [5, 4, 3, 2, 1].map((r) => ({ name: `${r}★`, rating: r, count: ratingBuckets[r] })),
    topProducts,
  });
}
