// File: app/how-it-works/page.js
// Purpose: How it works page.
// What this code does: Renders the how-it-works page UI and handles its data/loading/interaction logic.
// app/how-it-works/page.js

import Link from "next/link";
import { CheckIcon } from "@/components/Icons";
import VideoSection from "@/components/VideoSection";
import FarmerRegisterVideoSection from "@/components/FarmerRegisterVideoSection";
import HowItWorksTrackingCta from "@/components/HowItWorksTrackingCta";
import { getLang, getT } from "@/lib/i18n/server";

export const metadata = {
  title: "How It Works — FreshyHarvest",
  description:
    "Learn how FreshyHarvest connects farmers directly with consumers in three simple steps.",
};

const getConsumerSteps = (t) => [
  {
    title: t("browseAndChooseFreshProduce"),
    desc: t("browseAndChooseFreshProduceDesc"),
    bullets: [t("searchByVegetableNameOrCategory"), t("seeRealPhotosAndPrices"), t("checkFarmersLocationAndReviews")],
  },
  {
    title: t("orderAndPaySecurely"),
    desc: t("orderAndPaySecurelyDesc"),
    bullets: [t("payByCardSecurelyThroughPayHere"), t("orPayCashWhenOrderArrives"), t("getOrderConfirmationStraightAway")],
  },
  {
    title: t("trackAndReceive"),
    desc: t("trackAndReceiveDesc"),
    bullets: [t("liveStatusUpdates"), t("knowWhenToExpectDelivery"), t("rateAndReviewAfterDelivery")],
  },
];

const getFarmerSteps = (t) => [
  { title: t("registerAndGetVerified"), desc: t("registerAndGetVerifiedDesc") },
  { title: t("listYourProduce"), desc: t("listYourProduceDesc") },
  { title: t("fulfilOrdersAndGetPaid"), desc: t("fulfilOrdersAndGetPaidDesc") },
];

const getStages = (t) => [
  { label: t("confirmed"), time: t("instantly"), desc: t("confirmedDesc") },
  { label: t("packed"), time: t("within2Hours"), desc: t("packedDesc") },
  { label: t("outForDelivery"), time: t("sameDay"), desc: t("outForDeliveryDesc") },
  { label: t("delivered"), time: t("within24Hours"), desc: t("deliveredDesc") },
];

export default async function HowItWorksPage() {
  const lang = await getLang();
  const t = getT(lang);
  const consumerSteps = getConsumerSteps(t);
  const farmerSteps = getFarmerSteps(t);
  const stages = getStages(t);
  const jumpLinks = [
    { href: "#shoppers", label: t("forShoppers") },
    { href: "#farmers", label: t("forFarmers") },
    { href: "#tracking", label: t("orderTracking") },
  ];
  return (
    <>
      {/* ================= HERO ================= */}
      <section
        className="relative border-b border-line overflow-hidden bg-cover bg-center bg-scroll md:bg-fixed"
        style={{ backgroundImage: "url('/Pic/image.jfif')" }}
      >
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/80">FreshyHarvest</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t("howFreshyHarvestWorks")}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
            From the farm to your kitchen: three steps for shoppers and three
            for farmers. No middlemen and no markup.
          </p>

          <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-3">
            {jumpLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* ================= FOR SHOPPERS ================= */}
      <section
        id="shoppers"
        className="scroll-mt-20 border-b border-line bg-surface"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[320px_1fr] lg:gap-16 lg:px-8 lg:py-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t("forShoppers")}
            </h2>
            <p className="mt-3 text-lg text-muted">
              {t("freshProduceDeliveredInThreeSteps")}
            </p>
            <Link
              href="/marketplace"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-leaf px-6 py-3 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
            >
              Shop fresh produce
            </Link>
          </div>

          <ol className="relative space-y-12">
            {/* The vertical line shows these happen in order */}
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-5 top-2 w-px bg-line"
            />
            {consumerSteps.map((s, i) => (
              <li key={s.title} className="relative flex gap-6">
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf font-display text-lg font-bold text-on-leaf ring-8 ring-surface">
                  {i + 1}
                </span>
                <div className="pt-1">
                  <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-xl leading-relaxed text-muted">
                    {s.desc}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-ink">
                        <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= FOR FARMERS ================= */}
      <section
        id="farmers"
        className="relative scroll-mt-20 border-b border-line overflow-hidden bg-cover bg-center bg-scroll md:bg-fixed"
        style={{ backgroundImage: "url('/Pic/farmer.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t("forFarmers")}
              </h2>
              <p className="mt-3 max-w-2xl text-lg text-white/85">
                Sell directly to shoppers and keep more of what you earn.
              </p>
            </div>
            <Link
              href="/for-farmers"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Why sell with us
            </Link>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {farmerSteps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-xl border border-white/20 bg-white/10 p-7 backdrop-blur-sm"
              >
                <span className="font-display text-4xl font-bold text-[#d7f36a]">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">
                  {s.title}
                </h3>
                <p className="mt-2 leading-relaxed text-white/85">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= ORDER TRACKING ================= */}
      <section
        id="tracking"
        className="scroll-mt-20 border-b border-line bg-surface"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t('yourOrdersJourney')}
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Every order moves through four stages, so you always know where it
            is.
          </p>

          <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
            {stages.map((s, i) => (
              <li key={s.label} className="border-t-2 border-leaf pt-5">
                <p className="text-sm font-semibold text-leaf">{s.time}</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                  <span className="mr-2 text-muted">{i + 1}.</span>
                  {s.label}
                </h3>
                <p className="mt-2 leading-relaxed text-muted">{s.desc}</p>
              </li>
            ))}
          </ol>

          <HowItWorksTrackingCta />
        </div>
      </section>

      {/* ================= VIDEO / FINAL CTA ================= */}
      <FarmerRegisterVideoSection
        title={t("readyToGetStarted")}
        description="Whether you're shopping for fresh produce or selling your harvest, FreshyHarvest makes it simple. Join thousands of Sri Lankans buying and selling locally."
        stats={[
          { value: "0%", label: "commission" },
          { value: "24h", label: "farm to door" },
          { value: "Free", label: "to join" },
        ]}
        primaryCta={{ href: "/marketplace", label: "Shop fresh produce" }}
        secondaryCta={{
          href: "/register?role=farmer",
          label: "Register as a farmer",
          farmerRegister: true,
        }}
        videoId="g-NnEhK6_F0"
      />
    </>
  );
}