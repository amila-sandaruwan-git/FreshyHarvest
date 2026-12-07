"use client";
// File: app/farmer/listings/page.js
// Purpose: Farmer listings page.
// app/farmer/listings/page.js
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";

export default function MyListingsPage() {
  const supabase = createClient();
  const { user, profile, loading } = useAuth();
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    if (profile?.status !== "active") return;

    async function load() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("farmer_id", user.id)
        .order("created_at", { ascending: false });
      if (!error) setProducts((data || []).filter((p) => p.status !== "deleted"));
      setFetching(false);
    }
    load();
  }, [user, profile, loading, supabase]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;

    // Try hard delete first.
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      return;
    }

    // If product is referenced by orders/cart/etc., hard delete is blocked by DB.
    const msg = String(error.message || "").toLowerCase();
    const fkBlocked =
      msg.includes("foreign key") ||
      msg.includes("violates") ||
      msg.includes("referenced") ||
      msg.includes("constraint");

    if (fkBlocked) {
      const makeDraft = confirm(
        "This product cannot be fully deleted because it is linked to orders or other records.\n\nPress OK to hide it by changing status to Draft (removed from marketplace). Press Cancel to keep it."
      );
      if (!makeDraft) return;

      const { error: softErr } = await supabase
        .from("products")
        .update({ status: "draft", stock: 0 })
        .eq("id", id)
        .eq("farmer_id", user.id);

      if (!softErr) {
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status: "draft", stock: 0 } : p)));
        alert("Product was hidden (set to Draft) because it has related records.");
        return;
      }
      alert(softErr.message || "Failed to hide product.");
      return;
    }

    alert(error.message || "Failed to delete product.");
  };

  const toggleStatus = async (p) => {
    const next = p.status === "active" ? "sold_out" : "active";
    const { error } = await supabase.from("products").update({ status: next }).eq("id", p.id);
    if (!error) setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: next } : x)));
  };

  if (loading || fetching) {
    return <div className="p-10 text-center text-muted">Loading listings...</div>;
  }

  if (profile?.status !== "active") {
    return (
      <div className="p-10 text-center text-muted">
        Your account is not approved yet.{" "}
        <Link href="/farmer/pending" className="text-leaf underline">
          Check status
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-ink">My Listings</h1>
            <p className="text-muted mt-1">Manage the produce you sell.</p>
          </div>
          <Link
            href="/farmer/listings/new"
            className="px-5 py-3 rounded-xl font-bold text-on-leaf bg-leaf hover:bg-leaf-strong shadow-sm"
          >
            + Add New Product
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-10 text-center">
            <p className="text-2xl mb-2">🌱</p>
            <p className="text-ink font-semibold mb-1">No products yet</p>
            <p className="text-muted text-sm mb-4">Create your first product card to start selling.</p>
            <Link
              href="/farmer/listings/new"
              className="inline-block px-5 py-2.5 rounded-xl font-semibold text-on-leaf bg-leaf hover:bg-leaf-strong"
            >
              Create Product
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="bg-surface border border-line rounded-2xl overflow-hidden">
                <div className="aspect-video bg-paper flex items-center justify-center text-4xl">
                  {p.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    "🥬"
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-ink">{p.name}</h3>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {Boolean(p.organic ?? p.is_organic) && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-leaf/10 text-leaf">
                          🌿 Organic
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.status === "active"
                            ? "bg-leaf/10 text-leaf"
                            : p.status === "sold_out"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted mt-1">
                    Rs. {p.price} / {p.unit} • stock {p.stock}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <Link
                      href={`/farmer/listings/${p.id}/edit`}
                      className="flex-1 text-center px-3 py-2 rounded-lg text-xs font-semibold border border-line hover:border-leaf"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => toggleStatus(p)}
                      className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold bg-paper border border-line hover:border-leaf"
                    >
                      {p.status === "active" ? "Mark Sold Out" : "Mark Active"}
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}