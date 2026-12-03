"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

export default function AnalyticsPage() {
  const supabase = createClient();
  const { user, loading } = useAuth();
  const [viewsData, setViewsData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading || !user) return;

    async function load() {
      // 1. Daily views for last 7 days (from product_views)
      const since = new Date();
      since.setDate(since.getDate() - 7);

      const { data: views } = await supabase
        .from("product_views")
        .select("created_at, product_id")
        .gte("created_at", since.toISOString());

      // group by day
      const byDay = {};
      (views || []).forEach((v) => {
        const d = new Date(v.created_at).toLocaleDateString("en", { weekday: "short" });
        byDay[d] = (byDay[d] || 0) + 1;
      });
      setViewsData(Object.entries(byDay).map(([name, views]) => ({ name, views })));

      // 2. Top products by views
      const { data: products } = await supabase
        .from("products")
        .select("id, name")
        .eq("farmer_id", user.id);

      const counts = {};
      (views || []).forEach((v) => {
        counts[v.product_id] = (counts[v.product_id] || 0) + 1;
      });
      const top = (products || [])
        .map((p) => ({ name: p.name, views: counts[p.id] || 0 }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 5);
      setTopProducts(top);

      setFetching(false);
    }
    load();
  }, [user, loading]);

  if (fetching) return <div className="p-10 text-muted">Loading analytics...</div>;

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-3xl font-display font-bold text-ink">Analytics</h1>

        <div className="bg-surface rounded-2xl border border-line p-6">
          <h2 className="font-display font-bold text-ink mb-4">Views — Last 7 days</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={viewsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="views" stroke="#16a34a" fill="#16a34a" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-line p-6">
          <h2 className="font-display font-bold text-ink mb-4">Top 5 Products</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="views" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}