// components/ProductCard.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import WishlistButton from "./WishlistButton";
import PaymentBadges from "./PaymentBadges";

export default function ProductCard({ product }) {
  const href = product.href || `/product/${product.id}`;
  const outOfStock = typeof product.stock === "number" && product.stock <= 0;
  const isOrganic = Boolean(product.organic ?? product.is_organic);
  const baseUnit = product.unit || "kg";
  const defaultQty = baseUnit === "g" ? 100 : baseUnit === "kg" ? 0.5 : 1;
  const [pricing, setPricing] = useState({
    total: (Number(product.price) || 0) * defaultQty,
    displayQty: defaultQty,
    buyUnit: baseUnit,
  });

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition hover:border-leaf hover:shadow-md">
      <Link href={href} className="block flex-1">
        <div className="relative aspect-square w-full overflow-hidden bg-tint">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              No image
            </div>
          )}

          {/* Heart icon overlay */}
          <div className="absolute top-2 right-2 z-10">
            <WishlistButton productId={product.id} />
          </div>

          {isOrganic && (
            <span className={`absolute left-2 z-10 rounded-full bg-leaf px-2 py-0.5 text-[11px] font-bold text-on-leaf shadow ${outOfStock ? "top-9" : "top-2"}`}>
              🌿 Organic
            </span>
          )}

          {outOfStock && (
            <span className="absolute top-2 left-2 rounded-full bg-ink/70 px-2 py-0.5 text-[11px] font-bold text-white">
              Out of stock
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-display text-lg font-semibold text-ink">{product.name}</h3>
          {product.farmer && (
            <p className="mt-0.5 text-xs text-muted truncate">{product.farmer}</p>
          )}

          <div className="mt-1 flex items-center gap-2 text-sm text-muted">
            <span>⭐ {product.rating ?? 0}</span>
            <span>·</span>
            <span>{product.reviews ?? 0} reviews</span>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-base font-semibold text-ink">
              Rs. {Number(pricing.total || 0).toFixed(2)}
              <span className="text-xs font-normal text-muted"> / {pricing.displayQty} {pricing.buyUnit}</span>
            </p>
            {isOrganic && (
              <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-xs font-medium text-leaf">Organic</span>
            )}
          </div>

          {product.payment_methods?.length > 0 && (
            <PaymentBadges methods={product.payment_methods} className="mt-2" />
          )}
        </div>
      </Link>

      <div className="px-4 pb-4">
        <AddToCartButton
          product={product}
          disabled={outOfStock}
          className="w-full"
          onPricingChange={setPricing}
        />
      </div>
    </div>
  );
}