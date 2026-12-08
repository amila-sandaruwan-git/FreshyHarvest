// File: app/for-farmers/page.js
// Purpose: For farmers landing page.
// What this code does: Renders the for-farmers page UI and handles its data/loading/interaction logic.
// app/for-farmers/page.js

import Link from "next/link";
import { CheckIcon, CrossIcon, PlusIcon } from "@/components/Icons";
import VideoSection from "@/components/VideoSection";
import { getLang, getT } from "@/lib/i18n/server";

export const metadata = {
  title: "For Farmers — FreshyHarvest",
  description: "Sell your harvest directly to consumers. No middlemen, better prices, full control.",
};

const getFacts = (t) => [
  { value: "0%", label: t("commissionOnYourSales") },
  { value: t("direct"), label: t("fromYourFarmToTheBuyer") },
  { value: t("you"), label: t("setEveryPrice") },
];

const getTraditional = (t) => [
  t("severalMiddlemenTakeACut"),
  t("youGetFractionOfFinalPrice"),
  t("noControlOverHowProduceSold"),
  t("limitedReachMostlyLocalBuyers"),
  t("paymentDelaysAndUncertainty"),
];

const getFreshyHarvest = (t) => [
  t("noMiddlemenSellDirectToConsumers"),
  t("youKeep100OfPriceYouSet"),
  t("fullControlOverListingsAndPricing"),
  t("reachCustomersAcrossSriLanka"),
  t("fastSecurePaymentOnDelivery"),
];

const getBenefits = (t) => [
  { title: t("easyListings"), desc: t("easyListingsDesc") },
  { title: t("orderDashboard"), desc: t("orderDashboardDesc") },
  { title: t("fairPayments"), desc: t("fairPaymentsDesc") },
  { title: t("customerReviews"), desc: t("customerReviewsDesc") },
  { title: t("salesAnalytics"), desc: t("salesAnalyticsDesc") },
  { title: t("verifiedBadge"), desc: t("verifiedBadgeDesc") },
];

const getSteps = (t) => [
  { title: t("register"), desc: t("registerDesc") },
  { title: t("getVerified"), desc: t("getVerifiedDesc") },
  { title: t("listYourProduce"), desc: t("listYourProduceDescFarmer") },
  { title: t("receiveOrders"), desc: t("receiveOrdersDesc") },
];

const getFaqs = (t) => [
  { q: t("faqFreeToRegisterQ"), a: t("faqFreeToRegisterA") },
  { q: t("faqHowGetPaidQ"), a: t("faqHowGetPaidA") },
  { q: t("faqNeedSmartphoneQ"), a: t("faqNeedSmartphoneA") },
  { q: t("faqWhatCanISellQ"), a: t("faqWhatCanISellA") },
  { q: t("faqHowLongVerificationQ"), a: t("faqHowLongVerificationA") },
  { q: t("faqMinimumQuantityQ"), a: t("faqMinimumQuantityA") },
];

export default async function ForFarmersPage() {
  const lang = await getLang();
  const t = getT(lang);
  const facts = getFacts(t);
  const traditional = getTraditional(t);
  const freshyHarvest = getFreshyHarvest(t);
  const benefits = getBenefits(t);
  const steps = getSteps(t);
  const faqs = getFaqs(t);
  return (
    <>
      {/* ================= HERO ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {t("sellYourHarvestDirect")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {t("forFarmersHeroDesc")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register/farmer"
                className="inline-flex items-center justify-center rounded-lg bg-leaf px-7 py-3.5 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
              >
                {t("registerAsFarmer")}
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-leaf"
              >
                {t("seeHowItWorks")}
              </Link>
            </div>

            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-8">
              {facts.map((f) => (
                <div key={f.value}>
                  <dt className="font-display text-2xl font-bold text-ink sm:text-3xl">
                    {f.value}
                  </dt>
                  <dd className="mt-1 text-sm text-muted">{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <PriceChain t={t} />
        </div>
      </section>

      {/* ================= COMPARISON ================= */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Why sell on FreshyHarvest
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Selling through traders compared with selling directly to
            consumers.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-7">
              <h3 className="font-display text-xl font-semibold text-muted">
                The traditional way
              </h3>
              <ul className="mt-5 space-y-4">
                {traditional.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-muted">
                    <CrossIcon className="mt-0.5 h-5 w-5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border-2 border-leaf bg-tint p-7">
              <h3 className="font-display text-xl font-semibold text-ink">
                The FreshyHarvest way
              </h3>
              <ul className="mt-5 space-y-4">
                {freshyHarvest.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-ink">
                    <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BENEFITS ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            What you get
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Everything you need to sell your produce online, free to start.
          </p>

          {/* Plain divided grid: the words do the work, so no icons or cards. */}
          <dl className="mt-10 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <div
                key={b.title}
                className="border-b border-line py-7 sm:pr-8"
              >
                <dt className="font-display text-lg font-semibold text-ink">
                  {b.title}
                </dt>
                <dd className="mt-2 leading-relaxed text-muted">{b.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ================= HOW TO JOIN ================= */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            How to join
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Four steps from sign-up to your first order.
          </p>

          {/* These really are a sequence, so numbering is meaningful here. */}
          <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf font-display text-lg font-bold text-on-leaf">
                    {i + 1}
                  </span>
                  {i < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden h-px flex-1 bg-line md:block"
                    />
                  )}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                  {s.title}
                </h3>
                <p className="mt-1 text-muted">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t("commonQuestions")}
          </h2>

          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-semibold text-ink">{item.q}</span>
                  <PlusIcon className="h-5 w-5 shrink-0 text-leaf transition-transform group-open:rotate-45" />
                </summary>
                <p className="pb-5 pr-9 leading-relaxed text-muted">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================= VIDEO / FINAL CTA ================= */}
      <VideoSection
        title="Ready to sell your harvest?"
        description="Join farmers across Sri Lanka who sell directly to consumers. No middlemen, no commission, and you set every price. Registration is free — start listing your produce today."
        stats={[
          { value: "0%", label: "commission" },
          { value: "You", label: "set the price" },
          { value: "Direct", label: "to consumers" },
        ]}
        primaryCta={{
          href: "/register?role=farmer",
          label: "Register as a farmer, it's free",
        }}
        secondaryCta={{ href: "/how-it-works", label: "See how it works" }}
        videoId="g-NnEhK6_F0"
      />
    </>
  );
}

/* Hero visual: how many hands your produce passes through, with and without
   FreshyHarvest. Illustrative only, so it carries no invented numbers. */
function PriceChain({ t }) {
  const old = [t("farmer"), t("collector"), t("wholesaler"), t("retailer"), t("buyer")];

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <p className="text-sm font-medium text-muted">
        How your produce reaches the buyer
      </p>

      <div className="mt-6">
        <p className="text-sm text-muted">{t("throughTraders")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-y-2">
          {old.map((label, i) => (
            <span key={label} className="flex items-center">
              <span className="rounded-md border border-line bg-paper px-2.5 py-1.5 text-sm text-muted">
                {label}
              </span>
              {i < old.length - 1 && (
                <span aria-hidden="true" className="h-px w-3 bg-line" />
              )}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-8 border-t border-line pt-8">
        <p className="text-sm font-medium text-ink">{t("onFreshyHarvest")}</p>
        <div className="mt-3 flex items-center">
          <span className="rounded-md bg-leaf px-3 py-2 text-sm font-semibold text-on-leaf">
            Farmer
          </span>
          <span aria-hidden="true" className="h-0.5 flex-1 bg-leaf" />
          <span className="rounded-md bg-leaf px-3 py-2 text-sm font-semibold text-on-leaf">
            Buyer
          </span>
        </div>
        <p className="mt-4 text-sm text-muted">
          You list it, you set the price, and you keep all of it.
        </p>
      </div>
    </div>
  );
}