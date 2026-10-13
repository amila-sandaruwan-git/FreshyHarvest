// app/marketplace/page.js

"use client";

<<<<<<< HEAD
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
=======
import { useMemo, useState } from "react";
import Link from "next/link";
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
import ProductCard from "@/components/ProductCard";
import { mockProducts, categories } from "@/lib/mockProducts";
import { SearchIcon, CloseIcon, SlidersIcon } from "@/components/Icons";

const DEFAULT_MAX_PRICE = 500;
const PRICE_PRESETS = [
  { value: 100, label: "Under Rs. 100" },
  { value: 200, label: "Under Rs. 200" },
  { value: 300, label: "Under Rs. 300" },
  { value: DEFAULT_MAX_PRICE, label: "Any price" },
];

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

  const [search, setSearch] = useState("");
  // Links such as /marketplace?category=Fruits open with that category selected
  const [category, setCategory] = useState(
    urlCategory && categories.includes(urlCategory) ? urlCategory : "All"
  );
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sortBy, setSortBy] = useState("popular");
  const [sheetOpen, setSheetOpen] = useState(false); // mobile filters panel

  const filtered = useMemo(() => {
    let list = mockProducts.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || p.category === category;
      const matchesPrice = p.price <= maxPrice;
      const matchesOrganic = !organicOnly || p.organic;
      return matchesSearch && matchesCategory && matchesPrice && matchesOrganic;
    });

    switch (sortBy) {
      case "price-low":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      default:
        list = [...list].sort((a, b) => b.reviews - a.reviews);
    }
    return list;
  }, [search, category, maxPrice, organicOnly, sortBy]);

  const counts = useMemo(() => {
    const map = { All: mockProducts.length };
    mockProducts.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, []);

  // Filters that live in the panel (not search or category)
  const panelFilterCount =
    (maxPrice !== DEFAULT_MAX_PRICE ? 1 : 0) +
    (organicOnly ? 1 : 0) +
    (sortBy !== "popular" ? 1 : 0);

  const hasActiveFilters =
    search !== "" ||
    category !== "All" ||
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
<<<<<<< HEAD
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Fresh from the farm
          </h1>
          <p className="mt-2 max-w-lg text-base text-muted sm:text-lg">
            Buy vegetables and fruit straight from Sri Lankan farmers, at the
            price they set.
=======
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 dark:from-[#0a0f0d] dark:via-[#0d1712] dark:to-[#0a0f0d] py-12">
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-0 -left-20 w-72 h-72 bg-green-200/40 dark:bg-green-500/20 rounded-full blur-3xl pointer-events-none animate-glow" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-emerald-200/40 dark:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-glow animation-delay-300" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
            Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
            Fresh Produce{" "}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 dark:from-green-400 dark:to-emerald-300 bg-clip-text text-transparent">
              Marketplace
            </span>
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Browse fresh vegetables and fruits directly from local farmers.
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
          </p>
        </div>
      </section>

<<<<<<< HEAD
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
=======
      {/* ================= MAIN ================= */}
      <section className="py-8 bg-white dark:bg-[#0d1210]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-[280px_1fr] gap-8">
            {/* ============ FILTERS SIDEBAR ============ */}
            <aside
              className={`${
                showFilters ? "block" : "hidden"
              } lg:block space-y-6`}
            >
              <div className="bg-white dark:bg-transparent card-premium rounded-2xl p-6 border border-gray-100 dark:border-transparent lg:sticky lg:top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold text-gray-900 dark:text-white text-lg">
                    Filters
                  </h2>
                  <button
                    onClick={resetFilters}
                    className="text-xs text-green-600 dark:text-green-400 hover:underline font-medium"
                  >
                    Reset
                  </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Search
                  </label>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search vegetables..."
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-green-500/20 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 transition"
                  />
                </div>

                {/* Category */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                          category === cat
                            ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium shadow-sm shadow-green-600/25"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Max Price: Rs. {maxPrice}
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="500"
                    step="10"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-green-600 dark:accent-green-400"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>Rs. 50</span>
                    <span>Rs. 500</span>
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sort by
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-green-500/20 bg-white dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 transition"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </aside>

            {/* ============ PRODUCTS GRID ============ */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {filtered.length}
                  </span>{" "}
                  {filtered.length === 1 ? "product" : "products"}
                </p>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-medium rounded-lg shadow-sm"
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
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
            {categories.map((cat) => {
              const active = category === cat;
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
              Showing{" "}
              <span className="font-semibold text-ink">{filtered.length}</span>{" "}
              of {mockProducts.length}{" "}
              {mockProducts.length === 1 ? "product" : "products"}
            </p>

            {/* What is currently applied, each removable with one tap */}
            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {search && (
                  <Chip onRemove={() => setSearch("")}>
                    Search: {search}
                  </Chip>
                )}
                {category !== "All" && (
                  <Chip onRemove={() => setCategory("All")}>{category}</Chip>
                )}
                {maxPrice !== DEFAULT_MAX_PRICE && (
                  <Chip onRemove={() => setMaxPrice(DEFAULT_MAX_PRICE)}>
                    Up to Rs. {maxPrice}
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

<<<<<<< HEAD
            <div className="mt-6">
=======
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
              {filtered.length > 0 ? (
                <div className="animate-grid-in grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {filtered.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
<<<<<<< HEAD
                <div className="mx-auto max-w-md rounded-2xl border border-dashed border-line px-6 py-16 text-center">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Nothing matches those filters
                  </h2>
                  <p className="mt-2 text-muted">
                    Try a different search word, a higher price limit, or
                    another category.
=======
                <div className="text-center py-20 bg-gray-50 dark:bg-transparent card-premium rounded-2xl border border-gray-100 dark:border-transparent">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    No products found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Try adjusting your search or filters.
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
<<<<<<< HEAD
                    className="mt-6 rounded-lg bg-leaf px-5 py-2.5 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
=======
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-lg shadow-sm"
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
<<<<<<< HEAD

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
            Maximum price
          </label>
          <span className="text-sm font-semibold text-leaf">
            Rs. {maxPrice}
          </span>
        </div>
        <input
          id={`${idPrefix}-price`}
          type="range"
          min="50"
          max={DEFAULT_MAX_PRICE}
          step="10"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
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
=======
    </>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
  );
}