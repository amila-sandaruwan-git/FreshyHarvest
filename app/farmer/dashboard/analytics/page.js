"use client";
// File: app/farmer/dashboard/analytics/page.js
// Purpose: Farmer analytics page.
// What this code does: Renders the analytics page UI and handles its data/loading/interaction logic.

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const COLORS = ["#16a34a", "#22c55e", "#84cc16", "#f59e0b", "#ef4444"];

function StatCard({ label, value, sub, tone = "text-ink" }) {
  return (
    <div className="bg-surface rounded-2xl border border-line p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-extrabold ${tone}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-surface rounded-2xl border border-line p-6">
      <div className="mb-4">
        <h2 className="font-display font-bold text-ink">{title}</h2>
        {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function Empty({ text }) {
  return <div className="h-[260px] flex items-center justify-center text-sm text-muted border border-dashed border-line rounded-xl">{text}</div>;
}

export default function AnalyticsPage() {
  const { user, loading } = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    async function load() {
      setFetching(true);
      setError("");
      try {
        const res = await fetch(`/api/farmer/analytics?days=${days}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load analytics.");
        if (!cancelled) setData(json);
      } catch (e) {
        if (!cancelled) setError(e.message || "Failed to load analytics.");
      } finally {
        if (!cancelled) setFetching(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [user, loading, days]);

  if (loading || fetching) return <div className="min-h-screen bg-paper p-10 text-muted">Loading analytics...</div>;
  if (error) return <div className="min-h-screen bg-paper p-10"><div className="max-w-3xl mx-auto rounded-xl border border-red-200 bg-red-50 text-red-700 p-4">{error}</div></div>;
  if (!data) return null;

  const { summary, series, ratingBuckets, topProducts } = data;
  const hasEarnings = series.some((d) => d.earnings > 0);
  const hasViews = series.some((d) => d.views > 0);
  const hasReviews = series.some((d) => d.reviews > 0);
  const hasComments = series.some((d) => d.comments > 0);
  const hasRatings = ratingBuckets.some((r) => r.count > 0);

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-ink">Analytics</h1>
            <p className="text-muted mt-1">Track earnings, product views, reviews, and comments.</p>
          </div>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-leaf"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Earnings" value={`Rs. ${Number(summary.totalEarnings).toLocaleString()}`} sub={summary.pendingEarnings > 0 ? `Rs. ${Number(summary.pendingEarnings).toLocaleString()} pending collection` : "Delivered & paid orders"} tone="text-green-700" />
          <StatCard label="Delivered Orders" value={summary.totalOrders} sub={`${summary.itemsSold} items sold`} />
          <StatCard label="Product Views" value={summary.totalViews} sub={`Last ${days} days`} />
          <StatCard label="Reviews / Rating" value={summary.totalReviews} sub={summary.totalReviews ? `Avg ${summary.avgRating} ★` : "No reviews yet"} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Earnings" subtitle="Money counted from delivered & paid orders.">
            {hasEarnings ? (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series}>
                    <defs>
                      <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#16a34a" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#16a34a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} minTickGap={20} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => [`Rs. ${Number(v).toLocaleString()}`, "Earnings"]} />
                    <Area type="monotone" dataKey="earnings" stroke="#16a34a" fill="url(#earnGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text="No delivered & paid earnings in this period yet." />}
          </ChartCard>

          <ChartCard title="Product Views" subtitle="How many times your products were viewed.">
            {hasViews ? (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} minTickGap={20} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="views" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Views" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text="No product views recorded in this period." />}
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Reviews" subtitle="New reviews received over time.">
            {hasReviews ? (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} minTickGap={20} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="reviews" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Reviews" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text="No reviews in this period." />}
          </ChartCard>

          <ChartCard title="Comments" subtitle="Comments on your products over time.">
            {hasComments ? (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} minTickGap={20} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="comments" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Comments" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text="No comments in this period." />}
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Rating Distribution" subtitle="How buyers rated your products.">
            {hasRatings ? (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={ratingBuckets} dataKey="count" nameKey="name" outerRadius={95} label={(e) => e.count > 0 ? `${e.name}: ${e.count}` : ""}>
                      {ratingBuckets.map((entry, i) => <Cell key={entry.rating} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text="No rating data yet." />}
          </ChartCard>

          <ChartCard title="Top Products by Views" subtitle="Your most viewed products in the selected period.">
            {topProducts.length > 0 ? (
              <div className="space-y-3">
                {topProducts.map((p, idx) => (
                  <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-line">
                    <span className="w-6 text-xs font-bold text-muted">#{idx + 1}</span>
                    <div className="w-10 h-10 rounded-lg bg-paper overflow-hidden flex-shrink-0">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">🥬</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink truncate">{p.name}</p>
                      <p className="text-xs text-muted">Rs. {p.price} · {p.views} views · {p.reviews} reviews · {Number(p.rating || 0).toFixed(1)}★</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <Empty text="No product data yet." />}
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
