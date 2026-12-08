"use client";
// File: app/farmer/listings/[id]/edit/page.js
// Purpose: Edit product listing page.
// What this code does: Renders the edit page UI and handles its data/loading/interaction logic.
// app/farmer/listings/[id]/edit/page.js
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

const MAX_IMAGES = 10;
const CATEGORIES = ["Leafy Greens", "Herbs & Spices", "Organic Picks", "Fruits", "Root Vegetables"];

export default function EditListingPage() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const loadedIdRef = useRef(null);

  const [form, setForm] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !id) return;
    if (loadedIdRef.current === id) return;

    let cancelled = false;
    async function load() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("farmer_id", user.id)
        .single();
      if (cancelled) return;
      if (error) {
        setError("Product not found or not yours.");
        return;
      }
      loadedIdRef.current = id;
      setForm({
        ...data,
        category: data.category || "",
        payment_methods:
          data.payment_methods && data.payment_methods.length > 0
            ? data.payment_methods
            : ["cash_on_delivery"],
        organic: Boolean(data.organic ?? data.is_organic),
      });
      setExistingImages(Array.isArray(data.images) ? data.images : []);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id, user, supabase]);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));



  const handleUnitChange = (nextUnit) => {
    setForm((p) => {
      if (!p || p.unit === nextUnit) return p;
      const prevUnit = p.unit;
      const isWeight = (u) => u === "kg" || u === "g";
      let price = p.price;
      let stock = p.stock;
      const priceNum = Number(p.price);
      const stockNum = Number(p.stock);

      if (isWeight(prevUnit) && isWeight(nextUnit) && Number.isFinite(priceNum)) {
        if (prevUnit === "kg" && nextUnit === "g") {
          price = String(Number((priceNum / 1000).toFixed(4)));
          if (Number.isFinite(stockNum)) stock = String(Number((stockNum * 1000).toFixed(2)));
        } else if (prevUnit === "g" && nextUnit === "kg") {
          price = String(Number((priceNum * 1000).toFixed(2)));
          if (Number.isFinite(stockNum)) stock = String(Number((stockNum / 1000).toFixed(4)));
        }
      }

      return { ...p, unit: nextUnit, price, stock };
    });
  };

  const togglePayment = (value) => {
    setForm((p) => {
      const has = p.payment_methods.includes(value);
      return {
        ...p,
        payment_methods: has
          ? p.payment_methods.filter((m) => m !== value)
          : [...p.payment_methods, value],
      };
    });
  };

  const onPickImages = (e) => {
    const picked = Array.from(e.target.files || []);
    const remaining = Math.max(0, MAX_IMAGES - existingImages.length - newFiles.length);
    setNewFiles((prev) => [...prev, ...picked].slice(0, prev.length + remaining));
    e.target.value = "";
  };

  const removeExistingImage = (idx) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeNewFile = (idx) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.price || Number(form.price) <= 0) {
      setError("Price must be greater than 0.");
      return;
    }
    if (form.unit === "g" && Number(form.price) > 10) {
      setError("Price per gram looks unusually high. Please confirm unit and price (Rs. 10/g = Rs. 10,000/kg).");
      return;
    }
    if (existingImages.length + newFiles.length === 0) {
      setError("Please keep or add at least one image.");
      return;
    }
    if (!form.category) {
      setError("Please select a category.");
      return;
    }
    if (!form.payment_methods || form.payment_methods.length === 0) {
      setError("Please select at least one payment method.");
      return;
    }

    setSaving(true);
    try {
      const uploadedUrls = [];
      for (let i = 0; i < newFiles.length; i++) {
        const f = newFiles[i];
        const safeName = f.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${user.id}/${Date.now()}-${i}-${safeName}`;
        const { error: upErr } = await supabase.storage
          .from("product-images")
          .upload(path, f, { upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("product-images").getPublicUrl(path);
        uploadedUrls.push(pub.publicUrl);
      }

      const images = [...existingImages, ...uploadedUrls];

      const { error: upErr } = await supabase
        .from("products")
        .update({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          unit: form.unit,
          stock: Number(form.stock) || 0,
          status: form.status,
          payment_methods: form.payment_methods,
          organic: Boolean(form.organic),
          is_organic: Boolean(form.organic),
          images,
        })
        .eq("id", id)
        .eq("farmer_id", user.id);
      if (upErr) throw upErr;

      router.push("/farmer/listings");
    } catch (err) {
      setError(err.message || "Failed to save product.");
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="p-10 text-center text-muted">{error || "Loading..."}</div>;
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/farmer/listings" className="text-sm text-muted hover:text-leaf">
          ← Back to listings
        </Link>
        <h1 className="text-3xl font-display font-bold text-ink mt-2 mb-6">Edit Product</h1>

        <form onSubmit={submit} className="bg-surface border border-line rounded-2xl p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">Product Name</label>
            <input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">Description</label>
            <textarea
              value={form.description || ""}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-ink mb-2">Price per {form.unit} (Rs.)</label>
              <input
                type="number"
                min="0"
                step={form.unit === "g" ? "0.0001" : "0.01"}
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
              />
              {form.unit === "g" && (
                <p className="mt-1 text-xs text-muted">
                  Per gram. Example: Rs. 0.20/g = Rs. 200/kg.
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-2">Unit</label>
              <select
                value={form.unit}
                onChange={(e) => handleUnitChange(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
              >
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="piece">piece</option>
                <option value="bundle">bundle</option>
                <option value="pack">pack</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-ink mb-2">Stock ({form.unit})</label>
              <input
                type="number"
                min="0"
                step={form.unit === "kg" ? "0.25" : form.unit === "g" ? "50" : "1"}
                value={form.stock}
                onChange={(e) => update("stock", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-2">Status</label>
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
              >
                <option value="active">Active</option>
                <option value="sold_out">Sold out</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Accepted Payment Methods *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((pm) => {
                const checked = (form.payment_methods || []).includes(pm.value);
                return (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => togglePayment(pm.value)}
                    className={`text-left px-4 py-3 rounded-xl border transition-all ${
                      checked
                        ? "border-leaf bg-leaf/10"
                        : "border-line bg-paper hover:border-leaf/60"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink text-sm">
                        {pm.icon} {pm.label}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs font-bold ${
                          checked
                            ? "bg-leaf text-on-leaf border-leaf"
                            : "border-line text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1">{pm.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-leaf/30 bg-leaf/5 p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.organic)}
                onChange={(e) => update("organic", e.target.checked)}
                className="mt-1 h-5 w-5 accent-leaf"
              />
              <div>
                <span className="font-semibold text-ink">🌿 This product is organic</span>
                <p className="text-sm text-muted mt-1">
                  Tick this only if your produce is grown without synthetic pesticides or chemical fertilizers.
                  Organic products get a badge and appear in the marketplace organic filter.
                </p>
              </div>
            </label>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Product Images <span className="text-muted font-normal">({existingImages.length + newFiles.length}/{MAX_IMAGES})</span>
            </label>

            {(existingImages.length > 0 || newFiles.length > 0) && (
              <div className="mb-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                {existingImages.map((src, i) => (
                  <div key={`existing-${i}`} className="relative aspect-square rounded-lg overflow-hidden border border-line bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Product image ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center hover:bg-red-700"
                      aria-label={`Remove image ${i + 1}`}
                    >
                      ×
                    </button>
                    {i === 0 && newFiles.length === 0 && (
                      <span className="absolute bottom-1 left-1 bg-leaf text-on-leaf text-[10px] font-bold px-1.5 py-0.5 rounded">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
                {newFiles.map((f, i) => (
                  <div key={`new-${i}`} className="relative aspect-square rounded-lg overflow-hidden border border-line bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={URL.createObjectURL(f)} alt={f.name} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewFile(i)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center hover:bg-red-700"
                      aria-label={`Remove new image ${i + 1}`}
                    >
                      ×
                    </button>
                    <span className="absolute bottom-1 left-1 bg-ink/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      New
                    </span>
                  </div>
                ))}
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onPickImages}
              disabled={existingImages.length + newFiles.length >= MAX_IMAGES}
              className="w-full text-sm file:mr-3 file:px-4 file:py-2.5 file:rounded-lg file:border-0 file:bg-leaf file:text-on-leaf file:font-semibold file:cursor-pointer border border-line rounded-xl bg-paper px-2 py-2 disabled:opacity-50"
            />
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={saving}
            className="w-full px-6 py-3 rounded-xl font-bold text-on-leaf bg-leaf hover:bg-leaf-strong disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}