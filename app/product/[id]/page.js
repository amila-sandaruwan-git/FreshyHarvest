"use client";
// File: app/product/[id]/page.js
// Purpose: Product details page.
// What this code does: Renders the [id] page UI and handles its data/loading/interaction logic.

// Product details page: gallery, price/qty selection, cart, and product info.

// app/product/[id]/page.js

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import PaymentBadges from "@/components/PaymentBadges";
import ProductComments from "@/components/ProductComments";
import ProductReviews from "@/components/ProductReviews";
import { BasketIcon, CheckIcon, LeafIcon, PinIcon } from "@/components/Icons";

const TRUST_POINTS = [
  "Straight from the farmer, no middlemen",
  "Delivered fresh within 24 hours",
  "Pay by card or cash on delivery",
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const supabase = createClient();
  const { user } = useAuth();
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

  useEffect(() => {
    if (!id) return;
    // Record a product view for analytics (ignore errors e.g. RLS/missing table).
    supabase.from("product_views").insert({ product_id: id, viewer_id: user?.id || null }).then(({ error }) => {
      if (error) console.warn("product_views insert failed:", error.message);
    });
  }, [id, user?.id, supabase]);

  /* ---------- loading ---------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="h-4 w-56 animate-pulse rounded bg-tint" />
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div className="aspect-square animate-pulse rounded-2xl bg-tint" />
            <div className="space-y-4">
              <div className="h-10 w-3/4 animate-pulse rounded bg-tint" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-tint" />
              <div className="h-12 w-1/3 animate-pulse rounded bg-tint" />
              <div className="h-40 animate-pulse rounded-2xl bg-tint" />
            </div>
          </div>
          <p className="sr-only">Loading...</p>
        </div>
      </div>
    );
  }

  /* ---------- not found ---------- */
  if (!product) {
    return (
      <div className="min-h-screen bg-paper">
        <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
            <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-tint text-leaf">
              <BasketIcon className="h-7 w-7" />
            </span>
            <h1 className="font-display text-xl font-semibold text-ink">
              Product not found
            </h1>
            <p className="mt-2 text-muted">
              It may have been removed, or the link is wrong.
            </p>
            <Link
              href="/marketplace"
              className="mt-6 inline-flex rounded-lg bg-leaf px-6 py-3 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
            >
              Back to marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images = product.images || [];
  const farmerName =
    product.profiles?.farm_name || product.profiles?.full_name || "Farmer";
  const cardProduct = {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    unit: product.unit,
    image: images[0] || null,
    farmer: farmerName,
    farmer_id: product.farmer_id,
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

  const isOrganic = Boolean(product.organic ?? product.is_organic);
  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock < 20;
  const location = [product.profiles?.farm_location, product.profiles?.district]
    .filter(Boolean)
    .join(", ");
  // Pending farmers are not shown as verified
  const verified = product.profiles?.status === "active";

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-leaf">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/marketplace" className="transition-colors hover:text-leaf">
                Marketplace
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="max-w-[16rem] truncate font-medium text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-12">
          {/* ================= LEFT: gallery + description ================= */}
          <div>
            <div className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-tint">
              {images[activeImg] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={activeImg}
                  src={images[activeImg]}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] animate-[fadeIn_.35s_ease-out]"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-full w-full items-center justify-center"
                >
                  <span className="select-none font-display text-9xl font-bold text-leaf/30">
                    {product.name.charAt(0)}
                  </span>
                </div>
              )}

              {isOrganic && (
                <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-md bg-leaf px-3 py-1.5 text-sm font-semibold text-on-leaf">
                  <LeafIcon className="h-4 w-4" />
                  Organic
                </span>
              )}

              {/* Wishlist heart overlay */}
              <div className="absolute right-3 top-3 z-10">
                <WishlistButton productId={product.id} className="!w-11 !h-11" />
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 border border-line text-ink shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImg((i) => (i + 1) % images.length)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 border border-line text-ink shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
                  </button>
                  <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 flex items-center gap-1.5">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImg(i)}
                        aria-label={`Go to image ${i + 1}`}
                        className={`h-2 rounded-full transition-all ${i === activeImg ? "w-5 bg-leaf" : "w-2 bg-white/80 hover:bg-white"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
                {images.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    aria-label={`Show photo ${i + 1} of ${images.length}`}
                    aria-current={i === activeImg ? "true" : undefined}
                    className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                      i === activeImg
                        ? "border-leaf"
                        : "border-line hover:border-leaf/50"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {product.description && (
              <section className="mt-10 border-t border-line pt-8">
                <h2 className="font-display text-xl font-semibold text-ink">
                  About this product
                </h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">
                  {product.description}
                </p>
              </section>
            )}
          </div>

          {/* ================= RIGHT: buy panel ================= */}
          <div className="lg:sticky lg:top-24">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
              <span>
                by <span className="font-medium text-ink">{farmerName}</span>
              </span>
              {location && (
                <span className="inline-flex items-center gap-1">
                  <PinIcon className="h-4 w-4 text-leaf" />
                  {location}
                </span>
              )}
            </p>

            {/* Price + stock */}
            <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-y border-line py-5">
              <p className="font-display text-4xl font-bold text-ink">
                <span className="mr-1.5 text-lg font-semibold text-muted">Rs.</span>
                {Number(displayPricing.total || 0).toFixed(2)}
                <span className="ml-2 font-sans text-lg font-bold text-muted">
                  / {displayPricing.displayQty} {displayPricing.buyUnit}
                </span>
              </p>
              <span
                className={`rounded-full border px-3 py-1 text-sm font-medium ${
                  inStock
                    ? "border-leaf/40 bg-tint text-ink"
                    : "border-line bg-paper text-muted"
                }`}
              >
                {inStock
                  ? lowStock
                    ? `Only ${product.stock} left`
                    : `${product.stock} in stock`
                  : "Out of stock"}
              </span>
            </div>

            {isOrganic && (
              <p className="mt-5 flex items-start gap-2.5 rounded-xl border border-leaf/30 bg-tint px-4 py-3 text-sm text-ink">
                <LeafIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
                Grown without synthetic pesticides or chemical fertilizers.
              </p>
            )}

            {product.payment_methods?.length > 0 && (
              <div className="mt-5">
                <p className="mb-1.5 text-sm font-semibold text-ink">
                  Accepted payment
                </p>
                <PaymentBadges methods={product.payment_methods} />
              </div>
            )}

            {/* Purchase controls (quantity, unit and add to cart live in this component) */}
            <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
              <AddToCartButton
                product={cardProduct}
                disabled={!(product.stock > 0)}
                className="w-full"
                onPricingChange={setPricing}
              />
            </div>

            <ul className="mt-5 space-y-2.5">
              {TRUST_POINTS.map((t) => (
                <li key={t} className="flex items-center gap-3 text-sm text-ink">
                  <CheckIcon className="h-5 w-5 shrink-0 text-leaf" />
                  {t}
                </li>
              ))}
            </ul>

            {/* Farmer */}
            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-tint">
                {product.profiles?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.profiles.avatar_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-leaf"
                  >
                    {farmerName.charAt(0)}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted">Sold by</p>
                <p className="truncate font-display text-lg font-semibold text-ink">
                  {farmerName}
                </p>
                {verified && (
                  <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-leaf">
                    <CheckIcon className="h-4 w-4" />
                    Verified farmer
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section id="reviews" className="mt-14 scroll-mt-24 border-t border-line pt-10">
          <ProductReviews productId={product.id} />
        </section>

        {/* Comments */}
        <section id="questions" className="mt-14 scroll-mt-24 border-t border-line pt-10">
          <ProductComments productId={product.id} farmerId={product.farmer_id} />
        </section>
      </div>
    </div>
  );
}