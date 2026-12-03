// app/product/[id]/page.js
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import PaymentBadges from "@/components/PaymentBadges";
import ProductComments from "@/components/ProductComments";
import ProductReviews from "@/components/ProductReviews";

export default function ProductDetailPage() {
  const { id } = useParams();
  const supabase = createClient();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [pricing, setPricing] = useState(null);

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) setPricing(null);
    });
    async function load() {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id, name, description, price, unit, stock, images, status, payment_methods, organic, is_organic, created_at, farmer_id, profiles:farmer_id(full_name, farm_name, farm_location, district, status, avatar_url)"
        )
        .eq("id", id)
        .single();

      if (!mounted) return;
      if (!error) setProduct(data);
      setLoading(false);
    }
    if (id) load();
    return () => {
      mounted = false;
    };
  }, [id, supabase]);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-semibold text-ink">Product not found</p>
        <Link href="/marketplace" className="mt-4 text-leaf hover:underline">
          Back to marketplace
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const cardProduct = {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    unit: product.unit,
    image: images[0] || null,
    farmer: product.profiles?.farm_name || product.profiles?.full_name || "Farmer",
    stock: product.stock,
    payment_methods: product.payment_methods || [],
  };
  const baseUnit = product.unit || "kg";
  const defaultQty = baseUnit === "g" ? 100 : baseUnit === "kg" ? 0.5 : 1;
  const displayPricing = pricing || {
    total: (Number(product.price) || 0) * defaultQty,
    displayQty: defaultQty,
    buyUnit: baseUnit,
  };

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <Link href="/marketplace" className="text-sm text-muted hover:text-leaf">
          ← Back to marketplace
        </Link>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface border border-line">
              {images[activeImg] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={images[activeImg]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl">🥬</div>
              )}

              {/* Wishlist heart overlay */}
              <div className="absolute top-3 right-3 z-10">
                <WishlistButton productId={product.id} className="!w-11 !h-11" />
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      i === activeImg ? "border-leaf" : "border-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-display font-bold text-ink">{product.name}</h1>
              {(product.organic ?? product.is_organic) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-leaf/15 px-3 py-1 text-sm font-semibold text-leaf">
                  🌿 Organic
                </span>
              )}
            </div>
            <p className="text-muted mt-1">
              by {product.profiles?.farm_name || product.profiles?.full_name || "Farmer"}
              {product.profiles?.farm_location
                ? ` • ${product.profiles.farm_location}`
                : ""}
            </p>

            <p className="mt-6 text-3xl font-bold text-leaf">
              Rs. {Number(displayPricing.total || 0).toFixed(2)}
              <span className="text-base font-normal text-muted"> / {displayPricing.displayQty} {displayPricing.buyUnit}</span>
            </p>
            <p className="text-sm text-muted mt-1">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </p>
            {(product.organic ?? product.is_organic) && (
              <p className="mt-3 text-sm text-leaf bg-leaf/5 border border-leaf/20 rounded-lg px-3 py-2">
                🌿 Grown without synthetic pesticides or chemical fertilizers.
              </p>
            )}

            {product.payment_methods?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-ink mb-1.5">Accepted payment</p>
                <PaymentBadges methods={product.payment_methods} />
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <AddToCartButton
                product={cardProduct}
                disabled={!(product.stock > 0)}
                className="w-full sm:max-w-xs"
                onPricingChange={setPricing}
              />
            </div>

            {product.description && (
              <div className="mt-8 border-t border-line pt-6">
                <h2 className="font-display font-bold text-ink mb-2">About this product</h2>
                <p className="text-muted whitespace-pre-line">{product.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-12 border-t border-line pt-8">
          <ProductReviews productId={product.id} />
        </div>

        {/* Comments */}
        <div className="mt-12 border-t border-line pt-8">
          <ProductComments productId={product.id} farmerId={product.farmer_id} />
        </div>
      </div>
    </div>
  );
}