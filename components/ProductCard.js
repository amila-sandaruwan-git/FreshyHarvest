"use client";
// File: components/ProductCard.js
// Purpose: Product card component.
// What this code does: Reusable UI component used by pages/layouts for ProductCard functionality.
// components/ProductCard.js

import { useState } from "react";
import Link from "next/link";
import { StarIcon } from "@/components/Icons";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";

/**
 * Expects the product shape used on the home page / marketplace:
 * { id, name, price, unit, stock, image, rating, reviews, organic, farmer, payment_methods }
 *
 * The whole card is clickable through the stretched link on the product name.
 * Interactive controls (wishlist/cart) use relative z-10 so they sit above the link.
 */
export default function ProductCard({ product }) {
  const href = product.href || `/product/${product.id}`;
  const stock = product.stock ?? product.quantity ?? null;
  const image = product.image || product.imageUrl || null;
  const soldOut = stock === 0;
  const lowStock = stock !== null && stock > 0 && stock < 20;
  const hasRating = Number(product.rating) > 0;
  const reviews = Number(product.reviews) || 0;
  const isOrganic = Boolean(product.organic ?? product.is_organic);

  const baseUnit = product.unit || "kg";
  const defaultQty = baseUnit === "g" ? 100 : baseUnit === "kg" ? 0.5 : 1;
  const [pricing, setPricing] = useState({
    total: (Number(product.price) || 0) * defaultQty,
    displayQty: defaultQty,
    buyUnit: baseUnit,
  });

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-leaf focus-within:border-leaf ${
        soldOut ? "opacity-75" : ""
      }`}
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#eef3ea]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div aria-hidden="true" className="flex h-full w-full items-center justify-center">
            <span className="select-none font-display text-8xl font-bold text-leaf/30">
              {(product.name || "P").charAt(0)}
            </span>
          </div>
        )}

        {/* Top-left: quality tag */}
        {isOrganic && (
          <span className="absolute left-3 top-3 rounded-md bg-leaf px-2.5 py-1 text-xs font-semibold text-on-leaf">
            Organic
          </span>
        )}

        {/* Wishlist (clickable above stretched link) */}
        <div className="absolute right-3 top-3 z-10">
          <WishlistButton productId={product.id} />
        </div>

        {/* Bottom-left: stock warning */}
        {(soldOut || lowStock) && (
          <span className="absolute bottom-3 left-3 rounded-md bg-surface px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-line">
            {soldOut ? "Sold out" : `Only ${stock} left`}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 font-display text-lg font-bold text-[#111111]">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-1 flex items-center justify-between gap-3 text-sm">
          <span className="truncate text-[#374151] font-medium">From {product.farmer || "Farmer"}</span>
          <span
            className="flex shrink-0 items-center gap-1 text-[#111111]"
            aria-label={
              hasRating
                ? `Rated ${Number(product.rating).toFixed(1)} out of 5 from ${reviews} reviews`
                : "No reviews yet"
            }
          >
            {hasRating ? (
              <>
                <StarIcon className="h-3.5 w-3.5 text-turmeric" />
                <span className="font-semibold">{Number(product.rating).toFixed(1)}</span>
                <span className="text-[#4b5563]">({reviews})</span>
              </>
            ) : (
              <span className="text-[#4b5563]">New</span>
            )}
          </span>
        </div>

        {/* Price */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <p className="font-display text-2xl font-bold leading-none text-[#111111]">
            <span className="mr-1 text-sm font-semibold text-[#374151]">Rs.</span>
            {Number(pricing.total || 0).toFixed(2)}
            <span className="ml-1 font-sans text-sm font-semibold text-[#374151]">
              / {pricing.displayQty} {pricing.buyUnit}
            </span>
          </p>
        </div>

        {/* Cart controls (kept functional; above stretched link) */}
        <div className="relative z-10 mt-3">
          <AddToCartButton
            product={product}
            disabled={soldOut}
            className="w-full"
            onPricingChange={setPricing}
          />
        </div>
      </div>
    </article>
  );
}
