// app/marketplace/page.js

"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/client";
import { SearchIcon, CloseIcon, SlidersIcon } from "@/components/Icons";

const PRICE_SLIDER_MAX = 2000;
const DEFAULT_MAX_PRICE = Infinity;
const PRICE_PRESETS = [
  { value: 200, label: "Under Rs. 200/kg eq." },
  { value: 500, label: "Under Rs. 500/kg eq." },
  { value: 1000, label: "Under Rs. 1000/kg eq." },
  { value: DEFAULT_MAX_PRICE, label: "Any price" },
];

function comparablePricePerKg(product) {
  const price = Number(product?.price) || 0;
  if (product?.unit === "g") return price * 1000;
  if (product?.unit === "kg") return price;
  return price;
}

const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Highest rated" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

// useSearchParams needs a Suspense boundary in the Next.js app router
export default function MarketplacePage() {
  return (
    <Suspense fallback={null}>
      <Marketplace />
    </Suspense>
  );
}

function Marketplace() {
  const params = useSearchParams();
  const urlCategory = params.get("category");
  const supabase = createClient();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(urlCategory || "All");
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [organicOnly, setOrganicOnly] = useState(params.get("organic") === "true");
  const [sortBy, setSortBy] = useState("popular");
  const [sheetOpen, setSheetOpen] = useState(false); // mobile filters panel

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("products")
        .select(
          "*, profiles:farmer_id(full_name, farm_name)"
        )
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (!mounted) return;

      if (error) {
        setLoadError(error.message || "Failed to load products.");
        setProducts([]);
        setLoading(false);
        return;
      }

      const mapped = (data || []).map((p) => ({
        id: p.id,
        name: p.name || "Unnamed product",
        category: p.category || "Other",
        price: Number(p.price) || 0,
        rating: Number(p.rating) || 0,
        reviews: Number(p.reviews) || 0,
        organic: Boolean(p.organic ?? p.is_organic),
        image: p.images?.[0] || null,
        unit: p.unit || "",
        stock: p.stock == null || p.stock === "" ? null : Number(p.stock),
        farmer: p.profiles?.farm_name || p.profiles?.full_name || "Farmer",
        payment_methods: p.payment_methods || [],
      }));

      setProducts(mapped);
      setLoading(false);
    }

    loadProducts();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  const categoryOptions = useMemo(() => {
    const cats = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    ).sort();
    return ["All", ...cats];
  }, [products]);

  // If the URL category is not present in loaded data, fall back to All.
  const activeCategory =
    category === "All" || categoryOptions.includes(category) ? category : "All";

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === "All" || p.category === activeCategory;
      const matchesPrice = maxPrice === Infinity || comparablePricePerKg(p) <= maxPrice;
      const matchesOrganic = !organicOnly || p.organic;
      return matchesSearch && matchesCategory && matchesPrice && matchesOrganic;
    });

    switch (sortBy) {
      case "price-low":
        list = [...list].sort((a, b) => comparablePricePerKg(a) - comparablePricePerKg(b));
        break;
      case "price-high":
        list = [...list].sort((a, b) => comparablePricePerKg(b) - comparablePricePerKg(a));
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      default:
        list = [...list].sort((a, b) => b.reviews - a.reviews);
    }
    return list;
  }, [products, search, activeCategory, maxPrice, organicOnly, sortBy]);

  const counts = useMemo(() => {
    const map = { All: products.length };
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  // Filters that live in the panel (not search or category)
  const panelFilterCount =
    (maxPrice !== DEFAULT_MAX_PRICE ? 1 : 0) +
    (organicOnly ? 1 : 0) +
    (sortBy !== "popular" ? 1 : 0);

  const hasActiveFilters =
    search !== "" ||
    activeCategory !== "All" ||
    maxPrice !== DEFAULT_MAX_PRICE ||
    organicOnly ||
    sortBy !== "popular";

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setMaxPrice(DEFAULT_MAX_PRICE);
    setOrganicOnly(false);
    setSortBy("popular");
  };

  // Mobile panel: close on Escape and lock page scroll while open
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e) => e.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  const filterProps = {
    maxPrice,
    setMaxPrice,
    organicOnly,
    setOrganicOnly,
    sortBy,
    setSortBy,
  };

  return (
    <>
      {/* ================= HEADER ================= */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Fresh from the farm
          </h1>
          <p className="mt-2 max-w-lg text-base text-muted sm:text-lg">
            Buy vegetables and fruit straight from Sri Lankan farmers, at the
            price they set.
          </p>
        </div>
      </section>

      {/* ================= STICKY BAR: search + categories =================
          Stays under the navbar (h-14 / sm:h-16) while the page scrolls. */}
      <section className="sticky top-14 z-30 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85 sm:top-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 py-3">
            <div className="relative flex-1 lg:max-w-xl">
              <label htmlFor="product-search" className="sr-only">
                Search products
              </label>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="product-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for tomatoes, beans, mangoes"
                className="w-full rounded-lg border border-line bg-surface py-2.5 pl-11 pr-10 text-base text-ink placeholder:text-muted/70 transition focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/30"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted transition hover:bg-tint hover:text-ink"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Mobile / tablet: opens the filters panel */}
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="relative flex shrink-0 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-leaf lg:hidden"
            >
              <SlidersIcon className="h-4 w-4" />
              Filters
              {panelFilterCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf px-1 text-[11px] font-bold text-on-leaf">
                  {panelFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Category tabs: underline marks the current one */}
          <div
            role="group"
            aria-label="Product category"
            className="no-scrollbar -mx-4 flex gap-6 overflow-x-auto px-4 sm:mx-0 sm:px-0"
          >
            {categoryOptions.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`-mb-px shrink-0 border-b-2 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-leaf text-ink"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {cat}
                  <span className="ml-1.5 text-xs text-muted">
                    {counts[cat] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FILTERS + PRODUCTS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          {/* Desktop sidebar: always visible, stays in view while scrolling */}
          <aside
            aria-label="Filters"
            className="hidden lg:sticky lg:top-48 lg:block lg:self-start"
          >
            <div className="rounded-xl border border-line bg-surface p-5">
              <h2 className="mb-5 font-display text-lg font-semibold text-ink">
                Filters
              </h2>
              <FilterControls idPrefix="side" {...filterProps} />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 w-full rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-leaf"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0">
            <p className="text-sm text-muted" aria-live="polite">
              {loading ? (
                "Loading products..."
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold text-ink">{filtered.length}</span>{" "}
                  of {products.length}{" "}
                  {products.length === 1 ? "product" : "products"}
                </>
              )}
            </p>

            {/* What is currently applied, each removable with one tap */}
            {!loading && hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {search && (
                  <Chip onRemove={() => setSearch("")}>
                    Search: {search}
                  </Chip>
                )}
                {activeCategory !== "All" && (
                  <Chip onRemove={() => setCategory("All")}>{activeCategory}</Chip>
                )}
                {maxPrice !== DEFAULT_MAX_PRICE && (
                  <Chip onRemove={() => setMaxPrice(DEFAULT_MAX_PRICE)}>
                    Up to Rs. {maxPrice}/kg eq.
                  </Chip>
                )}
                {organicOnly && (
                  <Chip onRemove={() => setOrganicOnly(false)}>Organic only</Chip>
                )}
                {sortBy !== "popular" && (
                  <Chip onRemove={() => setSortBy("popular")}>
                    {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
                  </Chip>
                )}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-leaf transition-colors hover:bg-tint"
                >
                  Clear all
                </button>
              </div>
            )}

            <div className="mt-6">
              {loading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="overflow-hidden rounded-xl border border-line bg-surface">
                      <div className="aspect-square w-full animate-pulse bg-tint" />
                      <div className="space-y-2 p-4">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-tint" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-tint" />
                        <div className="h-4 w-1/3 animate-pulse rounded bg-tint" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadError ? (
                <div className="mx-auto max-w-md rounded-2xl border border-dashed border-line px-6 py-16 text-center">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Could not load products
                  </h2>
                  <p className="mt-2 text-muted">{loadError}</p>
                </div>
              ) : filtered.length > 0 ? (
                <div className="animate-grid-in grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {filtered.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="mx-auto max-w-md rounded-2xl border border-dashed border-line px-6 py-16 text-center">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    No products available yet
                  </h2>
                  <p className="mt-2 text-muted">
                    When farmers add products, they will appear here.
                  </p>
                </div>
              ) : (
                <div className="mx-auto max-w-md rounded-2xl border border-dashed border-line px-6 py-16 text-center">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Nothing matches those filters
                  </h2>
                  <p className="mt-2 text-muted">
                    Try a different search word, a higher price limit, or
                    another category.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-6 rounded-lg bg-leaf px-5 py-2.5 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= MOBILE FILTERS PANEL ================= */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            onClick={() => setSheetOpen(false)}
            aria-hidden="true"
            className="absolute inset-0 bg-ink/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-line bg-surface p-5 pb-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-2 text-ink transition-colors hover:bg-tint"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <FilterControls idPrefix="sheet" {...filterProps} />

            <div className="mt-7 grid grid-cols-[auto_1fr] gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-line px-5 py-3 font-semibold text-ink transition-colors hover:border-leaf"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="rounded-lg bg-leaf px-5 py-3 font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
              >
                Show {filtered.length}{" "}
                {filtered.length === 1 ? "product" : "products"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* Price, organic and sort controls. Used in the sidebar and the mobile panel,
   so idPrefix keeps element ids and radio names unique per copy. */
function FilterControls({
  idPrefix,
  maxPrice,
  setMaxPrice,
  organicOnly,
  setOrganicOnly,
  sortBy,
  setSortBy,
}) {
  return (
    <div className="space-y-7">
      {/* Price */}
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <label
            htmlFor={`${idPrefix}-price`}
            className="text-sm font-semibold text-ink"
          >
            Maximum price (kg equiv.)
          </label>
          <span className="text-sm font-semibold text-leaf">
            {maxPrice === Infinity ? "Any price" : `Rs. ${maxPrice}`}
          </span>
        </div>
        <input
          id={`${idPrefix}-price`}
          type="range"
          min="50"
          max={PRICE_SLIDER_MAX}
          step="10"
          value={maxPrice === Infinity ? PRICE_SLIDER_MAX : Math.min(maxPrice, PRICE_SLIDER_MAX)}
          onChange={(e) => {
            const v = Number(e.target.value);
            setMaxPrice(v >= PRICE_SLIDER_MAX ? Infinity : v);
          }}
          className="range-leaf w-full"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_PRESETS.map((p) => {
            const active = maxPrice === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setMaxPrice(p.value)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-leaf bg-leaf text-on-leaf"
                    : "border-line bg-paper text-ink hover:border-leaf/60"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Organic */}
      <label
        htmlFor={`${idPrefix}-organic`}
        className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-ink"
      >
        <input
          id={`${idPrefix}-organic`}
          type="checkbox"
          checked={organicOnly}
          onChange={(e) => setOrganicOnly(e.target.checked)}
          className="h-4 w-4 accent-leaf"
        />
        Organic only
      </label>

      {/* Sort: every option visible, so nothing is hidden in a dropdown */}
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-ink">Sort by</legend>
        <div className="space-y-2.5">
          {SORT_OPTIONS.map((o) => (
            <label
              key={o.value}
              htmlFor={`${idPrefix}-sort-${o.value}`}
              className="flex cursor-pointer items-center gap-3 text-sm text-ink"
            >
              <input
                id={`${idPrefix}-sort-${o.value}`}
                type="radio"
                name={`${idPrefix}-sort`}
                value={o.value}
                checked={sortBy === o.value}
                onChange={() => setSortBy(o.value)}
                className="h-4 w-4 accent-leaf"
              />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function Chip({ children, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-1 pl-3 pr-1.5 text-sm text-ink">
      <span className="max-w-[12rem] truncate">{children}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove this filter"
        className="rounded-full p-1 text-muted transition-colors hover:bg-tint hover:text-ink"
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}