// app/page.js

import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { CheckIcon } from "@/components/Icons";
import { mockProducts } from "@/lib/mockProducts";
import VideoSection from "@/components/VideoSection";

const facts = [
  { value: "0%", label: "middlemen" },
  { value: "24h", label: "from farm to door" },
  { value: "Rs. 0", label: "to join as a farmer" },
];

const categories = [
  { name: "Leafy Greens", note: "Spinach, kale, lettuce and more" },
  { name: "Root Vegetables", note: "Carrots, beetroot, potatoes" },
  { name: "Fruits", note: "Seasonal fruit from local orchards" },
  { name: "Herbs & Spices", note: "Fresh herbs and farm-dried spices" },
  { name: "Organic Picks", note: "Farm-fresh, chemical-free produce", href: "/marketplace?organic=true" },
];

const steps = [
  {
    title: "Browse and choose",
    desc: "Explore produce listed directly by local farmers. Filter by category or price.",
  },
  {
    title: "Order and pay",
    desc: "Add to cart and check out securely by card, or pay cash on delivery.",
  },
  {
    title: "Receive it fresh",
    desc: "Track your order as it is packed and delivered from the farm to your door.",
  },
];

export default function Home() {
  const ranked = [...mockProducts].sort((a, b) => b.reviews - a.reviews);
  const availableNow = ranked.slice(0, 4);
  const popular = ranked.slice(4, 8);

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Fresh vegetables, straight from the farm
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              FreshyHarvest connects you directly with local farmers. No
              middlemen and no markup, just fresh, fairly priced produce
              delivered to your door.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/marketplace"
                className="inline-flex items-center justify-center rounded-lg bg-leaf px-7 py-3.5 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
              >
                Shop fresh produce
              </Link>
              <Link
                href="/for-farmers"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-leaf"
              >
                Sell as a farmer
              </Link>
            </div>

            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-8">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="font-display text-2xl font-bold text-ink sm:text-3xl">
                    {f.value}
                  </dt>
                  <dd className="mt-1 text-sm text-muted">{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Hero visual: a live price list from the real catalogue */}
          {availableNow.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface">
              <div className="flex items-baseline justify-between border-b border-line px-6 py-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Available now
                </h2>
                <Link
                  href="/marketplace"
                  className="text-sm font-medium text-leaf hover:underline"
                >
                  See all produce
                </Link>
              </div>
              <ul className="divide-y divide-line">
                {availableNow.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/marketplace/${p.id}`}
                      className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-tint"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">
                          {p.name}
                        </p>
                        <p className="truncate text-sm text-muted">
                          From {p.farmer}
                        </p>
                      </div>
                      <p className="shrink-0 text-right font-semibold text-ink">
                        Rs. {p.price}
                        <span className="block text-xs font-normal text-muted">
                          per {p.unit}
                        </span>
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Shop by category
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Everything fresh, everything local.
          </p>

          <div className="mt-10 grid border-t border-line sm:grid-cols-2">
            {categories.map((c, i) => (
              <Link
                key={c.name}
                href={c.href || `/marketplace?category=${encodeURIComponent(c.name)}`}
                className={`group flex items-center justify-between gap-6 border-b border-line py-7 transition-colors hover:bg-tint sm:px-6 ${
                  i % 2 === 0 ? "sm:border-r" : ""
                }`}
              >
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">
                    {c.name}
                  </p>
                  <p className="mt-1 text-muted">{c.note}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-leaf">
                  Browse
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= POPULAR ================= */}
      {popular.length > 0 && (
        <section className="border-b border-line bg-paper">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex items-end justify-between gap-6">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Popular right now
                </h2>
                <p className="mt-3 text-lg text-muted">
                  What other shoppers are buying.
                </p>
              </div>
              <Link
                href="/marketplace"
                className="hidden shrink-0 rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf sm:inline-flex"
              >
                View all produce
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-b border-line bg-surface"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                How FreshyHarvest works
              </h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">
                From the farm to your kitchen in three steps.
              </p>
            </div>
            <Link
              href="/how-it-works"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf"
            >
              Read the full guide
            </Link>
          </div>

          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-2 border-leaf pt-5">
                <p className="font-display text-lg font-semibold text-ink">
                  <span className="mr-2 text-leaf">{i + 1}.</span>
                  {s.title}
                </p>
                <p className="mt-2 leading-relaxed text-muted">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= VIDEO / ARE YOU A FARMER ================= */}
      <VideoSection
        title="Are you a farmer?"
        description="Join FreshyHarvest and sell your harvest directly to consumers across Sri Lanka. Set your own prices, manage your listings and keep 100% of what you earn — no middlemen, no commission."
        stats={[
          { value: "0%", label: "commission" },
          { value: "24h", label: "farm to door" },
          { value: "Free", label: "to register" },
        ]}
        primaryCta={{
          href: "/register?role=farmer",
          label: "Register as a farmer",
        }}
        secondaryCta={{ href: "/for-farmers", label: "Learn more" }}
        videoId="g-NnEhK6_F0"
      />
    </>
  );
}