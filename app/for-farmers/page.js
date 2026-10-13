// app/for-farmers/page.js

import Link from "next/link";
import { CheckIcon, CrossIcon, PlusIcon } from "@/components/Icons";
import VideoSection from "@/components/VideoSection";

export const metadata = {
  title: "For Farmers — FreshyHarvest",
  description:
    "Sell your harvest directly to consumers. No middlemen, better prices, full control.",
};

const facts = [
  { value: "0%", label: "commission on your sales" },
  { value: "Direct", label: "from your farm to the buyer" },
  { value: "You", label: "set every price" },
];

const traditional = [
  "Several middlemen take a cut",
  "You get a fraction of the final price",
  "No control over how your produce is sold",
  "Limited reach, mostly local buyers",
  "Payment delays and uncertainty",
];

const freshyHarvest = [
  "No middlemen, you sell direct to consumers",
  "You keep 100% of the price you set",
  "Full control over listings and pricing",
  "Reach customers across Sri Lanka",
  "Fast, secure payment on delivery",
];

const benefits = [
  {
    title: "Easy listings",
    desc: "Add produce with photos, prices and quantities in seconds.",
  },
  {
    title: "Order dashboard",
    desc: "See every incoming order in one place and update its status with a single tap.",
  },
  {
    title: "Fair payments",
    desc: "Get paid directly. No commissions and no hidden fees.",
  },
  {
    title: "Customer reviews",
    desc: "Build trust with ratings and reviews from your customers.",
  },
  {
    title: "Sales analytics",
    desc: "See your best-selling produce and plan what to grow next.",
  },
  {
    title: "Verified badge",
    desc: "Our team verifies your account, so buyers know they can trust you.",
  },
];

const steps = [
  { title: "Register", desc: "Create your farmer account with basic details." },
  { title: "Get verified", desc: "Our team checks and verifies your account." },
  { title: "List your produce", desc: "Add vegetables with photos and prices." },
  { title: "Receive orders", desc: "Get orders and be paid on delivery." },
];

const faqs = [
  {
    q: "Is it free to register as a farmer?",
    a: "Yes. Registration is free. There are no listing fees, no monthly charges and no commission on your sales.",
  },
  {
    q: "How do I get paid?",
    a: "Payments are handled securely through our platform. You are paid when your order is delivered, by bank transfer or COD settlement.",
  },
  {
    q: "Do I need a smartphone?",
    a: "A basic smartphone with internet access is enough. The site is designed for mobile first.",
  },
  {
    q: "What can I sell?",
    a: "Fresh vegetables, fruits, herbs and other farm produce. Each listing can include photos, a price and a quantity.",
  },
  {
    q: "How long does verification take?",
    a: "Usually 1 to 2 business days. Once you are verified, you can start listing straight away.",
  },
  {
    q: "Is there a minimum quantity?",
    a: "No. Whether you grow on 1 acre or 10, you can sell exactly what you have.",
  },
];

export default function ForFarmersPage() {
  return (
    <>
      {/* ================= HERO ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Sell your harvest directly to the people who eat it
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              No middlemen and no unfair prices. Set your own prices and keep
              more of what you earn.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register?role=farmer"
                className="inline-flex items-center justify-center rounded-lg bg-leaf px-7 py-3.5 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
              >
                Register as a farmer
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-leaf"
              >
                See how it works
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

          <PriceChain />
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
            Common questions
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
function PriceChain() {
  const old = ["Farmer", "Collector", "Wholesaler", "Retailer", "Buyer"];

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <p className="text-sm font-medium text-muted">
        How your produce reaches the buyer
      </p>

      <div className="mt-6">
        <p className="text-sm text-muted">Through traders</p>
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
        <p className="text-sm font-medium text-ink">On FreshyHarvest</p>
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

