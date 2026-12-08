"use client";
// File: app/farmer/dashboard/page.js
// Purpose: Farmer dashboard home.
// What this code does: Renders the dashboard page UI and handles its data/loading/interaction logic.
// app/farmer/dashboard/page.js


import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";

export default function FarmerDashboardPage() {
  const supabase = createClient();
  const { user, profile, loading, signOut, refreshProfile } = useAuth();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [ordersCount, setOrdersCount] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.push("/");
    if (!loading && profile?.role === "consumer") router.push("/marketplace");
  }, [user, profile, loading, router]);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      if (!user || profile?.status !== "active") {
        if (!cancelled) {
          setProducts([]);
          setProductsLoading(false);
        }
        return;
      }

      setProductsLoading(true);
      const [{ data, error }, { count: orderCount }] = await Promise.all([
        supabase
          .from("products")
          .select("id, name, price, unit, stock, status, images, created_at")
          .eq("farmer_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("farmer_id", user.id)
          .in("status", ["placed", "confirmed", "packed", "out_for_delivery"]),
      ]);

      if (cancelled) return;
      if (!error) setProducts(data || []);
      setOrdersCount(orderCount || 0);
      setProductsLoading(false);
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [user, profile?.status, supabase]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.status === "active").length;
    const soldOut = products.filter((p) => p.status === "sold_out").length;
    const draft = products.filter((p) => p.status === "draft").length;
    const inventoryValue = products
      .filter((p) => p.status === "active")
      .reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.stock) || 0), 0);
    return { total, active, soldOut, draft, inventoryValue };
  }, [products]);

  const topProducts = useMemo(() => products.slice(0, 5), [products]);

  if (loading || !user || !profile) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading...</div>;
  }

  const isVerified = profile.status === "active";

  if (!isVerified) {
    return (
      <div className="min-h-screen bg-paper py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <span className="inline-block px-3 py-1 bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-full mb-3">
              Pending Approval
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-ink">
              Welcome, {profile.full_name?.split(" ")[0] || "Farmer"} 
            </h1>
          </div>

          <div className="bg-surface rounded-2xl border border-line p-6 sm:p-8 mb-6">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl flex-shrink-0">
              
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-display font-bold text-ink mb-2">Your account is under review</h2>
                <p className="text-muted mb-4">Our admin team is verifying your farm details. Once approved, you will be able to list produce.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button onClick={refreshProfile} className="px-5 py-2.5 rounded-xl font-semibold text-on-leaf bg-leaf hover:bg-leaf-strong transition-all">
                    🔄 Check status
                  </button>
                  <Link href="/marketplace" className="px-5 py-2.5 rounded-xl font-semibold text-ink border border-line hover:border-leaf transition-all text-center">
                    Browse Marketplace
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["Active Listings", "Pending Orders", "Total Sales", "Rating"].map((label) => (
              <div key={label} className="bg-surface rounded-xl p-5 border border-line opacity-60">
                <p className="text-2xl font-extrabold text-muted">—</p>
                <p className="text-xs text-muted font-medium mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-leaf/10 text-leaf text-xs font-bold rounded-full mb-2">✓ Verified Farmer</span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-ink">
              Welcome back, {profile.full_name?.split(" ")[0] || "Farmer"} 🌾
            </h1>
            <p className="text-muted mt-1">{profile.farm_name} • {profile.farm_location}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/farmer/listings/new" className="px-4 py-2 rounded-xl text-sm font-semibold text-on-leaf bg-leaf hover:bg-leaf-strong transition">
              + Add Product
            </Link>
            <button onClick={signOut} className="px-4 py-2 rounded-xl text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 transition">
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Products" value={productsLoading ? "..." : String(stats.total)} />
          <StatCard label="Active Listings" value={productsLoading ? "..." : String(stats.active)} />
          <StatCard label="Sold Out / Draft" value={productsLoading ? "..." : `${stats.soldOut} / ${stats.draft}`} />
          <StatCard label="Active Stock Value" value={productsLoading ? "..." : `Rs. ${stats.inventoryValue.toFixed(0)}`} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-surface rounded-2xl border border-line p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold text-ink">Recently Added Products</h2>
              <Link href="/farmer/listings" className="text-sm font-semibold text-leaf hover:underline">View all</Link>
            </div>

            {productsLoading ? (
              <p className="text-muted">Loading products...</p>
            ) : topProducts.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-line rounded-xl">
                <p className="text-2xl mb-2"></p>
                <p className="font-semibold text-ink">No products yet</p>
                <p className="text-sm text-muted mt-1">Add your first product to start selling.</p>
                <Link href="/farmer/listings/new" className="inline-block mt-4 px-4 py-2 rounded-xl bg-leaf text-on-leaf font-semibold hover:bg-leaf-strong">
                  Add Product
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl border border-line">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-paper flex-shrink-0">
                      {p.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl">🥬</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink truncate">{p.name}</p>
                      <p className="text-xs text-muted">
                        Rs. {p.price} / {p.unit} • Stock: {p.stock ?? 0} {p.unit}
                      </p>
                    </div>
                    <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${
                      p.status === "active"
                        ? "bg-leaf/10 text-leaf"
                        : p.status === "sold_out"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-surface rounded-2xl border border-line p-6">
            <h2 className="text-xl font-display font-bold text-ink mb-4">Summary</h2>
            <div className="space-y-3 text-sm">
              <SummaryRow label="Active products" value={productsLoading ? "..." : String(stats.active)} />
              <SummaryRow label="Sold out products" value={productsLoading ? "..." : String(stats.soldOut)} />
              <SummaryRow label="Draft products" value={productsLoading ? "..." : String(stats.draft)} />
              <SummaryRow label="Active stock value" value={productsLoading ? "..." : `Rs. ${stats.inventoryValue.toFixed(0)}`} />
            </div>
            <div className="mt-5 pt-4 border-t border-line">
              <p className="text-xs text-muted">
                Tip: keep stock and images up to date so buyers see accurate product availability in the marketplace.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-line p-6 sm:p-8">
          <h2 className="text-xl font-display font-bold text-ink mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "Add New Listing", desc: "List a fresh produce item", href: "/farmer/listings/new" },
              { title: "My Listings", desc: "Manage your produce", href: "/farmer/listings" },
              { title: "Incoming Orders", desc: ordersCount > 0 ? `${ordersCount} active order${ordersCount === 1 ? "" : "s"} to fulfill` : "Fulfill customer orders", href: "/farmer/orders", badge: ordersCount },
              { title: "Analytics", desc: "View product performance", href: "/farmer/dashboard/analytics" },
            ].map((action) => (
              <Link key={action.href} href={action.href} className="group flex flex-col p-4 rounded-xl border border-line hover:border-leaf transition-all">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-ink text-sm">{action.title}</p>
                  {action.badge > 0 && <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-amber-100 text-amber-700 text-[11px] font-bold flex items-center justify-center">{action.badge}</span>}
                </div>
                <p className="text-xs text-muted mt-1">{action.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-surface rounded-xl p-5 border border-line">
      <p className="text-2xl font-extrabold text-ink">{value}</p>
      <p className="text-xs text-muted font-medium mt-1">{label}</p>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className="font-semibold text-ink">{value}</span>
    </div>
  );
}
