// components/ProductCard.jsx
"use client";

import Link from "next/link";

export default function ProductCard({ product }) {
  return (
    <Link
      href={product.href || `/product/${product.id}`}
      className="group block overflow-hidden rounded-xl border border-line bg-surface transition hover:border-leaf hover:shadow-md"
    >
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-tint">
        {product.image ? (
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
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          {product.name}
        </h3>

        <div className="mt-1 flex items-center gap-2 text-sm text-muted">
          <span>⭐ {product.rating}</span>
          <span>·</span>
          <span>{product.reviews} reviews</span>
        </div>

        <div className="mt-3 flex items-baseline justify-between">
          <p className="text-base font-semibold text-ink">Rs. {product.price}</p>
          {product.organic && (
            <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-xs font-medium text-leaf">
              Organic
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}