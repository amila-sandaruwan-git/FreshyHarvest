"use client";
// File: app/marketplace/page.js
// Purpose: Marketplace page (search, filters, product listing).
// What this code does: Renders the marketplace page UI and handles its data/loading/interaction logic.

// Main marketplace page: loads products and applies search/category/filters/sort.

// app/marketplace/page.js


import { Fragment, Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import {
  SearchIcon,
  CloseIcon,
  SlidersIcon,
  StarIcon,
} from "@/components/Icons";

const PRICE_SLIDER_MAX = 2000;
const DEFAULT_MAX_PRICE = Infinity;
const PAGE_SIZE = 12;

const PRICE_PRESETS = [
  { value: 200, label: "Under Rs. 200" },
  { value: 500, label: "Under Rs. 500" },
  { value: 1000, label: "Under Rs. 1000" },
  { value: DEFAULT_MAX_PRICE, label: "Any price" },
];

const RATING_OPTIONS = [
  { value: 0, label: "Any rating" },
  { value: 4, label: "4.0 and up" },
  { value: 3, label: "3.0 and up" },
];

const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Highest rated" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

// Photos for the category tiles. Categories without a photo get a plain tile.
const CATEGORY_IMAGES = {
  "Leafy Greens": "/Pic/leafy greens.jpg",
  "Root Vegetables": "/Pic/root vegetables.jfif",
  Fruits: "/Pic/fruits.jfif",
  "Herbs & Spices": "/Pic/herbs and spices.jfif",
};
const ORGANIC_IMAGE = "/Pic/organic.jfif";

const getWhyShop = (t) => [
  {
    title: t("straightFromFarmer"),
    desc: t("straightFromFarmerDesc"),
  },
  {
    title: t("verifiedFarmers"),
    desc: t("verifiedFarmersDesc"),
  },
  {
    title: t("payYourWay"),
    desc: t("payYourWayDesc"),
  },
  {
    title: t("freshWithin24Hours"),
    desc: t("freshWithin24HoursDesc"),
  },
];

const getShopFaq = (t) => [
  {
    q: t("howIsMyOrderDelivered"),
    a: t("howIsMyOrderDeliveredAns"),
  },
  {
    q: t("whatPaymentMethodsCanIUse"),
    a: t("whatPaymentMethodsCanIUseAns"),
  },
  {
    q: t("whyPricesPerKgOrGram"),
    a: t("whyPricesPerKgOrGramAns"),
  },
  {
    q: t("howDoIKnowFarmerTrusted"),
    a: t("howDoIKnowFarmerTrustedAns"),
  },
];

// Prices are compared per kg, so 100 g and 1 kg listings line up fairly.
function comparablePricePerKg(product) {
  const price = Number(product?.price) || 0;
  if (product?.unit === "g") return price * 1000;
  if (product?.unit === "kg") return price;
  return price;
}

// useSearchParams needs a Suspense boundary in the Next.js app router
export default function MarketplacePage() {
  return (
    <Suspense fallback={null}>
      <Marketplace />
    </Suspense>
  );
}

function Marketplace() {
  const { t } = useI18n();
  const params = useSearchParams();
  const whyShop = getWhyShop(t);
  const shopFaq = getShopFaq(t);
  const urlCategory = params.get("category");
  const supabase = useMemo(() => createClient(), []);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(urlCategory || "All");
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [minRating, setMinRating] = useState(0);
  const [organicOnly, setOrganicOnly] = useState(params.get("organic") === "true");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("popular");
  // How many products are shown, tied to the filter set it was chosen for
  const [pageState, setPageState] = useState({ key: "", count: PAGE_SIZE });
  const [sheetOpen, setSheetOpen] = useState(false); // mobile filters panel

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*, profiles:farmer_id(full_name, farm_name)")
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
        farmer_id: p.farmer_id,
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
      const matchesCategory =
        activeCategory === "All" || p.category === activeCategory;
      const matchesPrice =
        maxPrice === Infinity || comparablePricePerKg(p) <= maxPrice;
      const matchesOrganic = !organicOnly || p.organic;
      const matchesRating = p.rating >= minRating;
      // Unknown stock counts as available
      const matchesStock = !inStockOnly || p.stock == null || p.stock > 0;
      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesOrganic &&
        matchesRating &&
        matchesStock
      );
    });

    switch (sortBy) {
      case "price-low":
        list = [...list].sort(
          (a, b) => comparablePricePerKg(a) - comparablePricePerKg(b)
        );
        break;
      case "price-high":
        list = [...list].sort(
          (a, b) => comparablePricePerKg(b) - comparablePricePerKg(a)
        );
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      default:
        list = [...list].sort((a, b) => b.reviews - a.reviews);
    }
    return list;
  }, [
    products,
    search,
    activeCategory,
    maxPrice,
    organicOnly,
    minRating,
    inStockOnly,
    sortBy,
  ]);

  // Back to the first page whenever a filter, search or sort changes. This is
  // worked out during render instead of in an effect: if the saved key no
  // longer matches the current filters, the saved count is simply ignored.
  const filterKey = JSON.stringify([
    search,
    activeCategory,
    maxPrice,
    organicOnly,
    minRating,
    inStockOnly,
    sortBy,
  ]);
  const visibleCount =
    pageState.key === filterKey ? pageState.count : PAGE_SIZE;

  const visible = filtered.slice(0, visibleCount);

  const counts = useMemo(() => {
    const map = { All: products.length };
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  // Real numbers for the header panel
  const farmerCount = useMemo(
    () => new Set(products.map((p) => p.farmer_id).filter(Boolean)).size,
    [products]
  );
  const categoryCount = Math.max(categoryOptions.length - 1, 0);

  // Filters that live in the panel (not search, category or sort)
  const panelFilterCount =
    (maxPrice !== DEFAULT_MAX_PRICE ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (organicOnly ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const hasActiveFilters =
    search !== "" || activeCategory !== "All" || panelFilterCount > 0;

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setMaxPrice(DEFAULT_MAX_PRICE);
    setMinRating(0);
    setOrganicOnly(false);
    setInStockOnly(false);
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
    minRating,
    setMinRating,
    organicOnly,
    setOrganicOnly,
    inStockOnly,
    setInStockOnly,
  };

  const gridClass =
    "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4";

  return (
    <>
      {/* ================= HEADER ================= */}
      <section className="relative isolate overflow-hidden border-b border-leaf-strong text-on-leaf">
        {/* Paddy field GIF background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/videos/paddy-field.gif"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:px-8 lg:py-12">
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-on-leaf/75">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="transition-colors hover:text-on-leaf">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  {activeCategory === "All" ? (
                    <span aria-current="page" className="font-medium text-on-leaf">
                      Marketplace
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCategory("All")}
                      className="transition-colors hover:text-on-leaf"
                    >
                      Marketplace
                    </button>
                  )}
                </li>
                {activeCategory !== "All" && (
                  <>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page" className="font-medium text-on-leaf">
                      {activeCategory}
                    </li>
                  </>
                )}
              </ol>
            </nav>

            <p className="inline-flex items-center gap-2 rounded-full border border-on-leaf/25 bg-on-leaf/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-on-leaf/90">
              <span className="inline-block h-2 w-2 rounded-full bg-[#d7f36a]" />
              Fresh vegetable market
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-on-leaf sm:text-4xl lg:text-5xl">
              {activeCategory === "All" ? t("freshFromTheFarm") : activeCategory}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-on-leaf/85 sm:text-lg">
              {t("marketplaceHeroDesc")}
            </p>
          </div>

          {/* Live numbers from the catalogue */}
          {!loading && products.length > 0 && (
            <dl className="grid grid-cols-3 divide-x divide-on-leaf/20 rounded-xl border border-on-leaf/25 bg-on-leaf/10 lg:w-[22rem]">
              {[
                { value: products.length, label: "products" },
                { value: farmerCount, label: "farmers" },
                { value: categoryCount, label: "categories" },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-4 text-center">
                  <dt className="font-display text-2xl font-bold text-on-leaf">
                    {stat.value}
                  </dt>
                  <dd className="mt-0.5 text-sm text-on-leaf/80">{stat.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

              </section>

      {/* ================= STICKY BAR: search (+ categories on mobile) =================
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
                placeholder={t("searchMarketplacePlaceholder")}
                className="w-full rounded-lg border border-line bg-surface py-2.5 pl-11 pr-10 text-base text-ink placeholder:text-muted/70 transition focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/30"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label={t("clearSearch")}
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

          {/* Mobile / tablet: category chips. Desktop uses the sidebar list. */}
          <div
            role="group"
            aria-label="Product category"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 lg:hidden"
          >
            {categoryOptions.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-leaf bg-leaf text-on-leaf"
                      : "border-line bg-surface text-ink hover:border-leaf/60"
                  }`}
                >
                  {cat}
                  <span
                    className={`text-xs ${
                      active ? "text-on-leaf/80" : "text-muted"
                    }`}
                  >
                    {counts[cat] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= SIDEBAR + RESULTS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
          {/* Desktop sidebar: categories and filters, stays in view */}
          <aside
            aria-label="Categories and filters"
            className="hidden lg:sticky lg:top-36 lg:block lg:max-h-[calc(100vh-10rem)] lg:self-start lg:overflow-y-auto"
          >
            <div className="rounded-xl border border-line bg-surface p-5">
              <CategoryList
                options={categoryOptions}
                counts={counts}
                active={activeCategory}
                onSelect={setCategory}
              />

              <div className="mt-6 border-t border-line pt-6">
                <h2 className="mb-5 font-display text-base font-semibold text-ink">
                  Filters
                </h2>
                <FilterControls idPrefix="side" {...filterProps} />
              </div>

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
            {/* Toolbar: count on the left, sort on the right, as in most shops */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted" aria-live="polite">
                {loading ? (
                  "Loading products..."
                ) : (
                  <>
                    <span className="font-semibold text-ink">
                      {filtered.length}
                    </span>{" "}
                    {filtered.length === 1 ? "product" : "products"}
                    {filtered.length !== products.length &&
                      ` of ${products.length}`}
                  </>
                )}
              </p>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-by" className="text-sm text-muted">
                  Sort by
                </label>
                <select
                  id="sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink transition focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/30"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* What is currently applied, each removable with one tap */}
            {!loading && hasActiveFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {search && (
                  <Chip onRemove={() => setSearch("")}>Search: {search}</Chip>
                )}
                {activeCategory !== "All" && (
                  <Chip onRemove={() => setCategory("All")}>
                    {activeCategory}
                  </Chip>
                )}
                {maxPrice !== DEFAULT_MAX_PRICE && (
                  <Chip onRemove={() => setMaxPrice(DEFAULT_MAX_PRICE)}>
                    Up to Rs. {maxPrice} / kg
                  </Chip>
                )}
                {minRating > 0 && (
                  <Chip onRemove={() => setMinRating(0)}>
                    Rating {minRating.toFixed(1)}+
                  </Chip>
                )}
                {organicOnly && (
                  <Chip onRemove={() => setOrganicOnly(false)}>
                    Organic only
                  </Chip>
                )}
                {inStockOnly && (
                  <Chip onRemove={() => setInStockOnly(false)}>In stock</Chip>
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
                <div className={gridClass}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="overflow-hidden rounded-xl border border-line bg-surface"
                    >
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
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-6 rounded-lg bg-leaf px-5 py-2.5 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
                  >
                    Try again
                  </button>
                </div>
              ) : filtered.length > 0 ? (
                <>
                  <div className={`animate-grid-in ${gridClass}`}>
                    {visible.map((product, i) => (
                      <Fragment key={product.id}>
                        <ProductCard product={product} />
                        {/* Full-width promo, only when more products follow */}
                        {i === 7 && visible.length > 8 && (
                          <div className="col-span-full flex flex-col gap-4 rounded-2xl border border-line bg-tint p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                            <div className="max-w-xl">
                              <p className="font-display text-xl font-semibold text-ink sm:text-2xl">
                                Know someone who grows fresh produce?
                              </p>
                              <p className="mt-1 text-muted">
                                Farmers can list their harvest for free and set
                                their own prices.
                              </p>
                            </div>
                            <Link
                              href="/for-farmers"
                              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-leaf px-6 py-3 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
                            >
                              Learn how to sell
                            </Link>
                          </div>
                        )}
                      </Fragment>
                    ))}
                  </div>

                  {/* Load more, with a progress bar */}
                  <div className="mt-10 text-center">
                    <p className="text-sm text-muted">
                      Showing {visible.length} of {filtered.length}{" "}
                      {filtered.length === 1 ? "product" : "products"}
                    </p>
                    <div
                      className="mx-auto mt-3 h-1 w-48 overflow-hidden rounded-full bg-tint"
                      role="presentation"
                    >
                      <div
                        className="h-full rounded-full bg-leaf"
                        style={{
                          width: `${(visible.length / filtered.length) * 100}%`,
                        }}
                      />
                    </div>
                    {visible.length < filtered.length && (
                      <button
                        type="button"
                        onClick={() =>
                          setPageState({
                            key: filterKey,
                            count: visibleCount + PAGE_SIZE,
                          })
                        }
                        className="mt-5 rounded-lg border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-leaf"
                      >
                        Show more products
                      </button>
                    )}
                  </div>
                </>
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

      {/* ================= BOTTOM: WHY SHOP, FAQ, FARMER CTA ================= */}
      {!loading && !loadError && (
        <>
          <section className="border-t border-line bg-surface">
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Why shop on FreshyHarvest
              </h2>
              <dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {whyShop.map((item) => (
                  <div key={item.title} className="border-t-2 border-leaf pt-4">
                    <dt className="font-display text-lg font-semibold text-ink">
                      {item.title}
                    </dt>
                    <dd className="mt-2 leading-relaxed text-muted">
                      {item.desc}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="border-t border-line bg-paper">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-8 lg:py-16">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Shopping questions
                </h2>
                <p className="mt-3 text-muted">
                  Quick answers about ordering, payment and delivery.{" "}
                  <Link
                    href="/how-it-works"
                    className="font-medium text-leaf hover:underline"
                  >
                    See how it works
                  </Link>
                </p>
              </div>

              <div className="divide-y divide-line border-y border-line">
                {shopFaq.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                      <span className="font-semibold text-ink">{item.q}</span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xl leading-none text-leaf transition-transform group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="pb-5 pr-8 leading-relaxed text-muted">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-leaf">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold tracking-tight text-on-leaf sm:text-3xl">
                  Grow your farm business
                </h2>
                <p className="mt-2 text-on-leaf/85">
                  List your produce, set your own prices and reach shoppers
                  across Sri Lanka. Free to join, no commission.
                </p>
              </div>
              <Link
                href="/for-farmers"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-on-leaf px-7 py-3.5 text-base font-semibold text-leaf transition-opacity hover:opacity-90"
              >
                Sell on FreshyHarvest
              </Link>
            </div>
          </section>
        </>
      )}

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
            className="modal-scroll absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-line bg-surface p-5 pb-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label={t("closeFilters")}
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

/* Desktop category list with counts */
function CategoryList({ options, counts, active, onSelect }) {
  return (
    <nav aria-label="Categories">
      <h2 className="mb-3 font-display text-base font-semibold text-ink">
        Categories
      </h2>
      <ul className="space-y-0.5">
        {options.map((cat) => {
          const isActive = active === cat;
          return (
            <li key={cat}>
              <button
                type="button"
                onClick={() => onSelect(cat)}
                aria-current={isActive ? "true" : undefined}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  isActive
                    ? "bg-tint font-semibold text-ink"
                    : "text-muted hover:bg-tint/60 hover:text-ink"
                }`}
              >
                <span className="truncate">{cat}</span>
                <span className="shrink-0 text-xs">{counts[cat] ?? 0}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Price, rating, organic and stock controls. Used in the sidebar and the
   mobile panel, so idPrefix keeps ids and radio names unique per copy. */
function FilterControls({
  idPrefix,
  maxPrice,
  setMaxPrice,
  minRating,
  setMinRating,
  organicOnly,
  setOrganicOnly,
  inStockOnly,
  setInStockOnly,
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
            Price per kg
          </label>
          <span className="text-sm font-semibold text-leaf">
            {maxPrice === Infinity ? "Any price" : `Up to Rs. ${maxPrice}`}
          </span>
        </div>
        <input
          id={`${idPrefix}-price`}
          type="range"
          min="50"
          max={PRICE_SLIDER_MAX}
          step="10"
          value={
            maxPrice === Infinity
              ? PRICE_SLIDER_MAX
              : Math.min(maxPrice, PRICE_SLIDER_MAX)
          }
          onChange={(e) => {
            const v = Number(e.target.value);
            setMaxPrice(v >= PRICE_SLIDER_MAX ? Infinity : v);
          }}
          className="range-leaf w-full"
        />
        <p className="mt-2 text-xs text-muted">
          Grams and kilograms are compared per kg.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_PRESETS.map((p) => {
            const active = maxPrice === p.value;
            return (
              <button
                key={p.label}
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

      {/* Rating */}
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-ink">
          Customer rating
        </legend>
        <div className="space-y-2.5">
          {RATING_OPTIONS.map((o) => (
            <label
              key={o.value}
              htmlFor={`${idPrefix}-rating-${o.value}`}
              className="flex cursor-pointer items-center gap-3 text-sm text-ink"
            >
              <input
                id={`${idPrefix}-rating-${o.value}`}
                type="radio"
                name={`${idPrefix}-rating`}
                checked={minRating === o.value}
                onChange={() => setMinRating(o.value)}
                className="h-4 w-4 accent-leaf"
              />
              {o.value > 0 && (
                <StarIcon className="-mr-1 h-3.5 w-3.5 text-turmeric" />
              )}
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Availability and quality */}
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-ink">
          Availability
        </legend>
        <div className="space-y-2.5">
          <label
            htmlFor={`${idPrefix}-instock`}
            className="flex cursor-pointer items-center gap-3 text-sm text-ink"
          >
            <input
              id={`${idPrefix}-instock`}
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 accent-leaf"
            />
            In stock only
          </label>
          <label
            htmlFor={`${idPrefix}-organic`}
            className="flex cursor-pointer items-center gap-3 text-sm text-ink"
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
        aria-label="Remove filter"
        className="rounded-full p-1 text-muted transition-colors hover:bg-tint hover:text-ink"
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

function QuickPick({ active, onClick, onDark = false, children }) {
  const look = onDark
    ? active
      ? "border-on-leaf bg-on-leaf text-leaf"
      : "border-on-leaf/40 text-on-leaf hover:bg-on-leaf/10"
    : active
    ? "border-leaf bg-leaf text-on-leaf"
    : "border-line bg-paper text-ink hover:border-leaf/60";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${look}`}
    >
      {children}
    </button>
  );
}
function CategoryTile({ label, note, image, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative isolate flex h-28 w-40 shrink-0 snap-start overflow-hidden rounded-xl border text-left transition sm:h-32 sm:w-48 ${
        active
          ? "border-on-leaf ring-2 ring-on-leaf ring-offset-2 ring-offset-leaf"
          : "border-on-leaf/30 hover:border-on-leaf/70"
      } ${image ? "bg-tint" : "bg-paper"}`}
    >
      {image && (
        <>
          {/* Decorative: the label already names the category */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt=""
            loading="lazy"
            className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          />
        </>
      )}
      <span className="mt-auto block w-full p-3">
        <span
          className={`block text-sm font-semibold ${
            image ? "text-white" : "text-ink"
          }`}
        >
          {label}
        </span>
        <span
          className={`block text-xs ${image ? "text-white/80" : "text-muted"}`}
        >
          {note}
        </span>
      </span>
    </button>
  );
}