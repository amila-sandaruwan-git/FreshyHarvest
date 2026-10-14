// app/how-it-works/page.js

import Link from "next/link";
import { CheckIcon } from "@/components/Icons";
import VideoSection from "@/components/VideoSection";

export const metadata = {
  title: "How It Works — FreshyHarvest",
  description:
    "Learn how FreshyHarvest connects farmers directly with consumers in three simple steps.",
};

const consumerSteps = [
  {
    title: "Browse and choose fresh produce",
    desc: "Explore vegetables and fruit listed directly by local farmers. Filter by category or price to find exactly what you need.",
    bullets: [
      "Search by vegetable name or category",
      "See real photos and prices from farmers",
      "Check the farmer's location and reviews",
    ],
  },
  {
    title: "Order and pay securely",
    desc: "Add items to your cart and check out with the payment method you prefer: card or cash on delivery.",
    bullets: [
      "Pay by card securely through PayHere",
      "Or pay cash when your order arrives",
      "Get an order confirmation straight away",
    ],
  },
  {
    title: "Track and receive",
    desc: "Follow your order as it is confirmed, packed and delivered from the farm to your door.",
    bullets: [
      "Live status updates",
      "Know when to expect delivery",
      "Rate and review after delivery",
    ],
  },
];

const farmerSteps = [
  {
    title: "Register and get verified",
    desc: "Create your farmer account. Our team verifies it, and once approved you can start listing.",
  },
  {
    title: "List your produce",
    desc: "Add vegetables with photos, prices and available quantity. Update your listings any time.",
  },
  {
    title: "Fulfil orders and get paid",
    desc: "Receive orders, move each one from Confirmed to Packed to Delivered, and get paid securely.",
  },
];

const stages = [
  {
    label: "Confirmed",
    time: "Instantly",
    desc: "We have your order and have told the farmer.",
  },
  {
    label: "Packed",
    time: "Within 2 hours",
    desc: "Your produce is picked and packed with care.",
  },
  {
    label: "Out for delivery",
    time: "Same day",
    desc: "Your order is on its way to your door.",
  },
  {
    label: "Delivered",
    time: "Within 24 hours",
    desc: "Fresh from the farm and ready for your kitchen.",
  },
];

const jumpLinks = [
  { href: "#shoppers", label: "For shoppers" },
  { href: "#farmers", label: "For farmers" },
  { href: "#tracking", label: "Order tracking" },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* ================= HERO ================= */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            How FreshyHarvest works
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            From the farm to your kitchen: three steps for shoppers and three
            for farmers. No middlemen and no markup.
          </p>

          <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-3">
            {jumpLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-leaf"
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
              For shoppers
            </h2>
            <p className="mt-3 text-lg text-muted">
              Fresh produce delivered to your door in three steps.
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
        className="scroll-mt-20 border-b border-line bg-paper"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                For farmers
              </h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">
                Sell directly to shoppers and keep more of what you earn.
              </p>
            </div>
            <Link
              href="/for-farmers"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line bg-surface px-6 py-3 text-base font-semibold text-ink transition-colors hover:border-leaf"
            >
              Why sell with us
            </Link>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {farmerSteps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-xl border border-line bg-surface p-7"
              >
                <span className="font-display text-4xl font-bold text-leaf">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                  {s.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted">{s.desc}</p>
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
            Your order&apos;s journey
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

          <div className="mt-12 flex flex-col gap-4 rounded-xl border border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="font-semibold text-ink">
                Notifications at every stage
              </p>
              <p className="mt-1 text-muted">
                You get an update when your order changes, so there is no need
                to keep checking.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-leaf px-6 py-3 text-base font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
            >
              Create an account
            </Link>
          </div>
        </div>
      </section>

      {/* ================= VIDEO / FINAL CTA ================= */}
      <VideoSection
        title="Ready to get started?"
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
        }}
        videoId="g-NnEhK6_F0"
      />
    </>
  );
}