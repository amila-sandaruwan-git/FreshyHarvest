"use client";
// File: app/farmer/listings/new/page.js
// Purpose: Create new product listing page.
// What this code does: Renders the new page UI and handles its data/loading/interaction logic.
// app/farmer/listings/new/page.js
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

const MAX_IMAGES = 10;
const CATEGORIES = ["Leafy Greens", "Herbs & Spices", "Organic Picks", "Fruits", "Root Vegetables"];

export default function NewListingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { user, profile } = useAuth();

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    unit: "kg",
    stock: "",
    status: "active",
    payment_methods: ["cash_on_delivery"],
    organic: false,
  });
  const [imageFiles, setImageFiles] = useState([]); // File[]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [paymentNote, setPaymentNote] = useState("");

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleUnitChange = (nextUnit) => {
    setForm((p) => {
      if (p.unit === nextUnit) return p;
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
    const merged = [...imageFiles, ...picked].slice(0, MAX_IMAGES);
    setImageFiles(merged);
    e.target.value = ""; // reset so the same file can be re-picked
  };

  const removeImage = (idx) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!user || profile?.status !== "active") {
      setError("Only approved farmers can create listings.");
      return;
    }
    if (!form.name.trim()) return setError("Product name is required.");
    if (!form.category) return setError("Please select a category.");
    if (!form.price || Number(form.price) <= 0) return setError("Price must be greater than 0.");
    if (form.unit === "g" && Number(form.price) > 10) {
      return setError("Price per gram looks unusually high. Please confirm unit and price (Rs. 10/g = Rs. 10,000/kg).");
    }
    if (imageFiles.length === 0) return setError("Please add at least one image.");
    if (form.payment_methods.length === 0) return setError("Please select at least one payment method.");

    setSaving(true);
    try {
      const uploadedUrls = [];
      for (let i = 0; i < imageFiles.length; i++) {
        const f = imageFiles[i];
        const safeName = f.name.replace(/[^a-z×Z0-9._-]/g, "_");
        const path = `${user.id}/${Date.now()}-${i}-${safeName}`;
        const { error: upErr } = await supabase.storage
          .from("product-images")
          .upload(path, f, { upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("product-images").getPublicUrl(path);
        uploadedUrls.push(pub.publicUrl);
      }

      const { error: insErr } = await supabase.from("products").insert({
        farmer_id: user.id,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        unit: form.unit,
        stock: Number(form.stock) || 0,
        images: uploadedUrls,
        status: form.status,
        payment_methods: form.payment_methods,
        organic: Boolean(form.organic),
        is_organic: Boolean(form.organic),
      });
      if (insErr) throw insErr;

      router.push("/farmer/listings");
    } catch (err) {
      setError(err.message || "Failed to save product.");
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/farmer/listings" className="text-sm text-muted hover:text-leaf">
          ← Back to listings
        </Link>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-ink mt-2">Add New Product</h1>
        <p className="text-muted">List a fresh produce item. You can upload up to {MAX_IMAGES} images.</p>
      </div>

      <form onSubmit={submit} className="bg-surface border border-line rounded-2xl p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Product Name *</label>
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Organic Tomatoes"
            className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Category *</label>
          <select
            value={form.category}
            onChange={(e) => update("category", e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf"
            required
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={3}
            placeholder="How was it grown? When was it harvested?"
            className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">Price per {form.unit} (Rs.) *</label>
            <input
              type="number" min="0" step={form.unit === "g" ? "0.0001" : "0.01"}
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
              type="number" min="0" step={form.unit === "kg" ? "0.25" : form.unit === "g" ? "50" : "1"}
              value={form.stock}
              onChange={(e) => update("stock", e.target.value)}
              placeholder={form.unit === "g" ? "e.g. 1000" : form.unit === "kg" ? "e.g. 10" : "0"}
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
              <option value="draft">Draft (hidden)</option>
            </select>
          </div>
        </div>

        {/* Payment methods */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">
            Accepted Payment Methods *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PAYMENT_METHODS.map((pm) => {
              const checked = form.payment_methods.includes(pm.value);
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
                      {pm.label}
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

        {/* Organic */}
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

        {/* Images */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">
            Product Images * <span className="text-muted font-normal">({imageFiles.length}/{MAX_IMAGES})</span>
          </label>
          <input
            type="file" accept="image/*" multiple
            onChange={onPickImages}
            disabled={imageFiles.length >= MAX_IMAGES}
            className="w-full text-sm file:mr-3 file:px-4 file:py-2.5 file:rounded-lg file:border-0 file:bg-leaf file:text-on-leaf file:font-semibold file:cursor-pointer border border-line rounded-xl bg-paper px-2 py-2 disabled:opacity-50"
          />
          {imageFiles.length > 0 && (
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
              {imageFiles.map((f, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-line bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={URL.createObjectURL(f)} alt={f.name} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center hover:bg-red-700"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    ×
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 bg-leaf text-on-leaf text-[10px] font-bold px-1.5 py-0.5 rounded">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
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
          {saving ? "Saving..." : "Save Product"}
        </button>
      </form>
    </div>
  );
}