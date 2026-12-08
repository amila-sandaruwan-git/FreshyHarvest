"use client";
// File: components/DealsOfTheDay.js
// Purpose: UI component: DealsOfTheDay.
// What this code does: Reusable UI component used by pages/layouts for DealsOfTheDay functionality.
// components/DealsOfTheDay.js
//
// Used on the home page as <DealsOfTheDay products={popular} />.
// Browsing only: each card opens the product page, where quantity and
// add-to-cart live. No prices are invented, everything shown comes from the
// product data (price, unit, stock, rating, reviews, farmer, image).


import Link from "next/link";
import { StarIcon } from "@/components/Icons";
import { useI18n } from "@/lib/i18n";

const LOW_STOCK = 20; // below this, the card shows a "running out" bar

const money = (n) =>
  Number(n).toLocaleString("en-LK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

function Deal({ product, t }) {
  const hasRating = Number(product.rating) > 0;
  const stock = product.stock;
  const low = stock != null && stock > 0 && stock < LOW_STOCK;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-leaf"
    >
      {/* Photo with the price on it, so the card body stays calm */}
      <div className="relative aspect-[5/4] overflow-hidden bg-tint">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center"
          >
            <span className="select-none font-display text-7xl font-bold text-leaf/30">
              {product.name.charAt(0)}
            </span>
          </div>
        )}

        {product.organic && (
          <span className="absolute left-3 top-3 rounded-md bg-leaf px-2.5 py-1 text-xs font-semibold text-on-leaf">
            {t("organic")}
          </span>
        )}

        <p className="absolute bottom-3 left-3 rounded-lg bg-surface px-3 py-1.5 font-display text-lg font-bold leading-none text-ink shadow-sm">
          <span className="mr-1 text-xs font-semibold text-muted">Rs.</span>
          {money(product.price)}
          {product.unit && (
            <span className="ml-1 font-sans text-xs font-normal text-muted">
              / {product.unit}
            </span>
          )}
        </p>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 font-display text-lg font-semibold text-ink">
            {product.name}
          </h3>
          {hasRating ? (
            <span className="flex shrink-0 items-center gap-1 text-sm text-ink">
              <StarIcon className="h-3.5 w-3.5 text-turmeric" />
              <span className="font-medium">
                {Number(product.rating).toFixed(1)}
              </span>
            </span>
          ) : (
            <span className="shrink-0 text-sm text-muted">{t("new") || "New"}</span>
          )}
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted">
          {t("from")} {product.farmer}
        </p>

        {/* Stock: a bar when it is running low, plain text otherwise */}
        <div className="mt-auto pt-4">
          {low ? (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">{t("only")} {stock} {t("left")}</span>
                <span className="text-muted">{t("sellingFast")}</span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-full bg-tint"
                role="presentation"
              >
                <div
                  className="h-full rounded-full bg-turmeric"
                  style={{ width: `${Math.max((stock / LOW_STOCK) * 100, 8)}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">{t("inStock")}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function DealsOfTheDay({ products }) {
  const { t } = useI18n();
  if (!products || products.length === 0) return null;

  return (
    <section className="border-b border-line bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t("dealsOfTheDay")}
            </h2>
            <p className="mt-3 max-w-xl text-lg text-muted">
              {t("popularPicksDesc")}
            </p>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf"
          >
            {t("viewAll")}
          </Link>
        </div>

        {/* Phones: swipe sideways. Larger screens: a grid. */}
        <ul className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {products.map((p) => (
            <li
              key={p.id}
              className="w-[16rem] shrink-0 snap-start sm:w-auto"
            >
              <Deal product={p} t={t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}