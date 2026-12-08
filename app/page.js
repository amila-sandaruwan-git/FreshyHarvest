// File: app/page.js
// Purpose: Home page.
// What this code does: Renders the app page UI and handles its data/loading/interaction logic.
// app/page.js

import Link from "next/link";
import DealsOfTheDay from "@/components/DealsOfTheDay";
import FarmerRegisterVideoSection from "@/components/FarmerRegisterVideoSection";
import CategoryShowcase from "@/components/CategoryShowcase";
import { createClient } from "@/backend/db/supabase-server";
import { getLang, getT } from "@/lib/i18n/server";

const getFacts = (t) => [
  { value: "0%", label: t("middlemen") },
  { value: "24h", label: t("fromFarmToDoor") },
  { value: "Rs. 0", label: t("toJoinAsFarmer") },
];

const getCategories = (t) => [
  { name: t("leafyGreens"), note: t("leafyGreensNote"), image: "/Pic/leafy greens.jpg" },
  { name: t("rootVegetables"), note: t("rootVegetablesNote"), image: "/Pic/root vegetables.jfif" },
  { name: t("fruits"), note: t("fruitsNote"), image: "/Pic/fruits.jfif" },
  { name: t("herbsAndSpices"), note: t("herbsAndSpicesNote"), image: "/Pic/herbs and spices.jfif" },
  { name: t("organicPicks"), note: t("organicPicksNote"), href: "/marketplace?organic=true", image: "/Pic/organic.jfif" },
];

const getSteps = (t) => [
  {
    title: t("browseAndChoose"),
    desc: t("browseChooseDesc"),
    meta: t("searchAndFilters"),
  },
  {
    title: t("orderAndPay"),
    desc: t("orderPayDesc"),
    meta: t("cardOrCashOnDelivery"),
  },
  {
    title: t("receiveItFresh"),
    desc: t("receiveFreshDesc"),
    meta: t("liveStatusUpdates"),
  },
];

export default async function Home() {
  const lang = await getLang();
  const t = getT(lang);
  const facts = getFacts(t);
  const categories = getCategories(t);
  const steps = getSteps(t);
  const supabase = await createClient();
  const { data: dbProducts } = await supabase
    .from("products")
    .select("id, name, price, unit, stock, status, created_at, images, rating, reviews, payment_methods, organic, is_organic, farmer_id, profiles:farmer_id(full_name, farm_name)")
    .eq("status", "active")
    .gt("stock", 0)
    .order("created_at", { ascending: false })
    .limit(12);

  const products = (dbProducts || []).map((p) => ({
    id: p.id,
    name: p.name || "Unnamed product",
    price: Number(p.price) || 0,
    unit: p.unit || "",
    stock: p.stock == null ? null : Number(p.stock),
    image: p.images?.[0] || null,
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    payment_methods: Array.isArray(p.payment_methods) ? p.payment_methods : [],
    organic: Boolean(p.organic ?? p.is_organic),
    farmer: p.profiles?.farm_name || p.profiles?.full_name || "Farmer",
    farmer_id: p.farmer_id,
    created_at: p.created_at,
  }));

  const availableNow = products.slice(0, 4);

  const popular = [...products]
    .sort((a, b) => (b.reviews - a.reviews) || (b.rating - a.rating) || (new Date(b.created_at) - new Date(a.created_at)))
    .slice(0, 4);

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {t("heroDesc")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/marketplace"
                className="inline-flex items-center justify-center rounded-lg bg-leaf px-7 py-3.5 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
              >
                {t("shopFreshProduce")}
              </Link>
              <Link
                href="/for-farmers"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-leaf"
              >
                {t("sellAsFarmer")}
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
                  {t("availableNow")}
                </h2>
                <Link
                  href="/marketplace"
                  className="text-sm font-medium text-leaf hover:underline"
                >
                  {t("seeAllProduce")}
                </Link>
              </div>
              <ul className="divide-y divide-line">
                {availableNow.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/product/${p.id}`}
                      className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-tint"
                    >
                      <p className="truncate font-semibold text-ink">{p.name}</p>
                      <p className="shrink-0 text-right font-semibold text-ink">
                        Rs. {p.price}
                        {p.unit ? <span className="text-xs font-normal text-muted"> / {p.unit}</span> : null}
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {t("shopByCategory")}
              </h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">
                {t("everythingFresh")}
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex shrink-0 items-center justify-center self-start rounded-lg border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf sm:self-auto"
            >
              {t("browseEverything")}
            </Link>
          </div>

          <CategoryShowcase categories={categories} />
        </div>
      </section>

            {/* ================= DEALS / POPULAR ================= */}
      {popular.length > 0 && <DealsOfTheDay products={popular} />}

      {/* ================= HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-b border-line bg-surface"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {t("howFreshyHarvestWorks")}
              </h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">
                {t("howItWorksDesc")}
              </p>
            </div>
            <Link
              href="/how-it-works"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf"
            >
              {t("readFullGuide")}
            </Link>
          </div>

          {/* One panel, three columns split by hairlines */}
          <ol className="mt-10 grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper md:grid-cols-3 md:divide-x md:divide-y-0">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col p-7 lg:p-9">
                <span
                  aria-hidden="true"
                  className="font-display text-6xl font-bold leading-none text-leaf/30"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 font-display text-xl font-semibold text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted">{s.desc}</p>
                <p className="mt-5 inline-flex self-start rounded-full bg-tint px-3 py-1 text-sm font-medium text-ink">
                  {s.meta}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= VIDEO / ARE YOU A FARMER ================= */}
      <FarmerRegisterVideoSection
        title={t("areYouFarmer")}
        description={t("farmerCtaDesc")}
        stats={[
          { value: "0%", label: t("middlemen") },
          { value: "24h", label: t("fromFarmToDoor") },
          { value: t("free"), label: t("toRegister") },
        ]}
        primaryCta={{
          href: "/register?role=farmer",
          label: t("registerAsFarmer"),
          farmerRegister: true,
        }}
        secondaryCta={{ href: "/for-farmers", label: t("learnMore") }}
        videoId="g-NnEhK6_F0"
      />
    </>
  );
}
