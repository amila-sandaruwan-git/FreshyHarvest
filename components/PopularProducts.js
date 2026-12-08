"use client";
// File: components/PopularProducts.js
// Purpose: UI component: PopularProducts.
// What this code does: Reusable UI component used by pages/layouts for PopularProducts functionality.
//
// Home page showcase. Browsing only: no quantity or cart controls here, those
// live on the marketplace and product pages. One featured product on the left,
// the rest as a compact list on the right.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { StarIcon } from "@/components/Icons";

const money = (n) =>
  Number(n).toLocaleString("en-LK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

function Photo({ product, className = "" }) {
  return (
    <div className={`overflow-hidden bg-tint ${className}`}>
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div aria-hidden="true" className="flex h-full w-full items-center justify-center">
          <span className="select-none font-display text-6xl font-bold text-leaf/30">
            {(product.name || "P").charAt(0)}
          </span>
        </div>
      )}
    </div>
  );
}

function Rating({ product }) {
  const has = Number(product.rating) > 0;
  if (!has) return <span className="text-sm text-muted">New</span>;
  return (
    <span className="flex items-center gap-1 text-sm text-ink">
      <StarIcon className="h-3.5 w-3.5 text-turmeric" />
      <span className="font-medium">{Number(product.rating).toFixed(1)}</span>
      <span className="text-muted">({product.reviews})</span>
    </span>
  );
}

function Price({ product, big = false }) {
  return (
    <p className={`font-display font-bold text-ink ${big ? "text-3xl" : "text-lg"}`}>
      <span className="mr-1 text-sm font-semibold text-muted">Rs.</span>
      {money(product.price)}
      {product.unit && (
        <span className="ml-1 font-sans text-sm font-normal text-muted">/ {product.unit}</span>
      )}
    </p>
  );
}

function StockNote({ product }) {
  if (product.stock == null || product.stock >= 20) return null;
  return <span className="text-xs font-semibold text-ink">Only {product.stock} left</span>;
}

export default function PopularProducts({ products }) {
  const rootRef = useRef(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // progress: -1 (below viewport) -> 0 (center) -> 1 (above viewport)
      const progress = (vh / 2 - (rect.top + rect.height / 2)) / (vh / 2);
      const clamped = Math.max(-1, Math.min(1, progress));
      setShift(clamped);
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!products || products.length === 0) return null;
  const [featured, ...rest] = products;

  // Cards move right-to-left as you scroll down (positive progress),
  // and come together near center.
  const moveX = (base) => {
    const x = base * shift; // shift down -> moves left; scroll up -> moves right
    return {
      transform: `translate3d(${x}px, 0, 0)`,
      transition: "transform 180ms linear",
      willChange: "transform",
    };
  };

  return (
    <div ref={rootRef} className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:gap-6 overflow-hidden">
      {/* Featured */}
      <Link
        href={`/product/${featured.id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-leaf"
        style={moveX(-90)}
      >
        <Photo product={featured} className="aspect-[4/3] lg:aspect-auto lg:min-h-[18rem] lg:flex-1" />
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="truncate font-display text-2xl font-semibold text-ink">{featured.name}</h3>
              <p className="mt-1 truncate text-muted">From {featured.farmer}</p>
            </div>
            <Rating product={featured} />
          </div>
          <div className="mt-5 flex items-end justify-between gap-4 border-t border-line pt-5">
            <Price product={featured} big />
            <div className="flex items-center gap-3">
              <StockNote product={featured} />
              <span className="rounded-lg bg-tint px-4 py-2 text-sm font-semibold text-ink transition-colors group-hover:bg-leaf group-hover:text-on-leaf">
                View product
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* The rest: compact rows */}
      {rest.length > 0 && (
        <ul className="flex flex-col gap-4">
          {rest.map((p, i) => (
            <li key={p.id} className="flex-1" style={moveX(-140 - i * 35)}>
              <Link
                href={`/product/${p.id}`}
                className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-leaf"
              >
                <Photo product={p} className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28" />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-lg font-semibold text-ink">{p.name}</h3>
                  <p className="truncate text-sm text-muted">From {p.farmer}</p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <Rating product={p} />
                    <StockNote product={p} />
                  </div>
                </div>
                <div className="shrink-0 pr-2 text-right">
                  <Price product={p} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
