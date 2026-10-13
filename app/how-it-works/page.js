// app/how-it-works/page.js

import Link from "next/link";
<<<<<<< HEAD
import { CheckIcon } from "@/components/Icons";
import VideoSection from "@/components/VideoSection";
=======
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411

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
<<<<<<< HEAD
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            How FreshyHarvest works
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            From the farm to your kitchen: three steps for shoppers and three
            for farmers. No middlemen and no markup.
=======
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-[#0a0f0d] dark:via-[#0d1712] dark:to-[#0a0f0d] py-16 lg:py-24">
        {/* Grid pattern (dark only) */}
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Glowing blobs */}
        <div className="absolute top-0 -left-20 w-72 h-72 bg-green-200/40 dark:bg-green-500/20 rounded-full blur-3xl pointer-events-none animate-glow" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-emerald-200/40 dark:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-glow animation-delay-300" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-800 dark:text-green-300 text-sm font-medium rounded-full mb-4 shadow-sm backdrop-blur-sm">
            📖 Simple • Transparent • Direct
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white mb-6 tracking-tight">
            How{" "}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 dark:from-green-400 dark:to-emerald-300 dark:text-glow bg-clip-text text-transparent">
              FreshyHarvest
            </span>{" "}
            Works
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            From the farm to your kitchen — three simple steps for consumers,
            three simple steps for farmers. No middlemen, no markup.
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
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

<<<<<<< HEAD
      {/* ================= FOR SHOPPERS ================= */}
      <section
        id="shoppers"
        className="scroll-mt-20 border-b border-line bg-surface"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[320px_1fr] lg:gap-16 lg:px-8 lg:py-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              For shoppers
=======
      {/* ================= FOR CONSUMERS ================= */}
      <section className="relative py-20 bg-white dark:bg-[#0d1210]">
        <div className="hidden dark:block absolute inset-x-0 top-0 h-96 glow-green pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              For Consumers
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4">
              For Consumers
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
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

<<<<<<< HEAD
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
=======
          <div className="space-y-12">
            {[
              {
                step: 1,
                icon: "🔍",
                title: "Browse & Choose Fresh Produce",
                desc: "Explore vegetables and fruits listed directly by local farmers. Filter by category, price, or location to find exactly what you need.",
                bullets: [
                  "Search by vegetable name or category",
                  "See real photos and prices from farmers",
                  "Check farmer location and reviews",
                ],
              },
              {
                step: 2,
                icon: "🛒",
                title: "Order & Pay Securely",
                desc: "Add items to your cart and checkout with your preferred payment method — card or cash on delivery.",
                bullets: [
                  "Secure card payment via PayHere",
                  "Or pay cash when your order arrives",
                  "Get instant order confirmation",
                ],
              },
              {
                step: 3,
                icon: "🚚",
                title: "Track & Receive",
                desc: "Follow your order as it's confirmed, packed, and delivered fresh from the farm to your doorstep.",
                bullets: [
                  "Real-time status updates",
                  "Know exactly when to expect delivery",
                  "Rate and review after delivery",
                ],
              },
            ].map((item, i) => (
              <div
                key={i}
                className={`grid md:grid-cols-2 gap-8 items-center ${
                  i % 2 === 1 ? "md:grid-flow-dense" : ""
                }`}
              >
                <div className={i % 2 === 1 ? "md:col-start-2" : ""}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-green-600/30 dark:shadow-green-500/40">
                      {item.step}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                    {item.desc}
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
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
<<<<<<< HEAD
              </li>
=======
                <div
                  className={`relative rounded-3xl p-12 aspect-square flex items-center justify-center overflow-hidden ${
                    i % 2 === 1 ? "md:col-start-1 md:row-start-1" : ""
                  } bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/20 dark:ring-1 dark:ring-green-500/20`}
                >
                  <div className="absolute inset-0 dark:bg-gradient-to-br dark:from-white/5 dark:via-transparent dark:to-transparent" />
                  <span className="relative text-[8rem] drop-shadow-2xl">
                    {item.icon}
                  </span>
                </div>
              </div>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
            ))}
          </ol>
        </div>
      </section>

      {/* ================= FOR FARMERS ================= */}
<<<<<<< HEAD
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
=======
      <section className="relative py-20 bg-gray-50 dark:bg-[#0a0f0d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              For Farmers
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4">
              For Farmers
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Sell directly to consumers and keep more of what you earn.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: 1,
                icon: "📝",
                title: "Register & Get Verified",
                desc: "Create your farmer account and get verified by our admin team. Once approved, you can start listing.",
              },
              {
                step: 2,
                icon: "📸",
                title: "List Your Produce",
                desc: "Add vegetables with photos, prices, and available quantity. Update your listings anytime.",
              },
              {
                step: 3,
                icon: "💰",
                title: "Fulfill Orders & Get Paid",
                desc: "Receive orders, update status from Confirmed → Packed → Delivered, and get paid securely.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="group relative bg-white dark:bg-transparent card-premium rounded-2xl p-8 border border-gray-100 dark:border-transparent shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="absolute -top-4 left-8 w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white flex items-center justify-center font-bold shadow-lg shadow-green-600/30">
                  {item.step}
                </div>
                <div className="w-16 h-16 rounded-2xl bg-gray-50 dark:bg-green-500/10 flex items-center justify-center text-4xl mb-5 mt-2 border border-gray-100 dark:border-green-500/20">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
            ))}
          </ol>
        </div>
      </section>

<<<<<<< HEAD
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
=======
      {/* ================= ORDER LIFECYCLE ================= */}
      <section className="relative py-20 bg-gradient-to-b from-white via-green-50/40 to-white dark:from-[#0d1210] dark:via-[#0a0f0d] dark:to-[#0d1210]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-800 dark:text-green-300 text-sm font-medium rounded-full mb-4 shadow-sm backdrop-blur-sm">
              📍 Live Order Tracking
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Your Order s Journey
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Every order moves through four clear stages — you ll always know
              exactly where it is.
            </p>
          </div>

          <div className="relative">
            {/* Connecting line (desktop) */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-1 bg-gradient-to-r from-green-200 via-green-400 to-emerald-500 dark:from-green-900 dark:via-green-700 dark:to-emerald-700 rounded-full"
            />

            {/* Mobile vertical line */}
            <div
              aria-hidden="true"
              className="md:hidden absolute top-0 bottom-0 left-6 w-1 bg-gradient-to-b from-green-200 via-green-400 to-emerald-500 dark:from-green-900 dark:via-green-700 dark:to-emerald-700 rounded-full"
            />

            <div className="grid md:grid-cols-4 gap-8 md:gap-6 relative">
              {[
                {
                  icon: "✅",
                  emojiBg:
                    "from-green-400 to-green-600 dark:from-green-500 dark:to-green-700",
                  label: "Confirmed",
                  tagline: "Order received",
                  time: "Instantly",
                  desc: "We've got your order and notified the farmer.",
                },
                {
                  icon: "📦",
                  emojiBg:
                    "from-amber-400 to-orange-500 dark:from-amber-500 dark:to-orange-600",
                  label: "Packed",
                  tagline: "Freshly packed",
                  time: "Within 2 hrs",
                  desc: "Your produce is hand-picked and packed with care.",
                },
                {
                  icon: "🚚",
                  emojiBg:
                    "from-blue-400 to-indigo-500 dark:from-blue-500 dark:to-indigo-600",
                  label: "Out for Delivery",
                  tagline: "On the way",
                  time: "Same day",
                  desc: "Your order is heading to your doorstep.",
                },
                {
                  icon: "🎉",
                  emojiBg:
                    "from-emerald-400 to-green-600 dark:from-emerald-500 dark:to-green-700",
                  label: "Delivered",
                  tagline: "Enjoy fresh!",
                  time: "Within 24 hrs",
                  desc: "Fresh from the farm — ready for your kitchen.",
                },
              ].map((stage, i) => (
                <div key={i} className="relative md:text-center group">
                  <div className="flex md:flex-col items-start md:items-center gap-4 md:gap-0">
                    <div className="relative flex-shrink-0 z-10">
                      <div
                        className={`w-24 h-24 rounded-full bg-gradient-to-br ${stage.emojiBg} shadow-lg ring-4 ring-white dark:ring-[#0a0f0d] flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-300`}
                      >
                        {stage.icon}
                      </div>
                      <span className="absolute -top-1 -right-1 w-8 h-8 bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 text-sm font-bold rounded-full border-2 border-green-500 dark:border-green-400 flex items-center justify-center shadow">
                        {i + 1}
                      </span>
                    </div>

                    <div className="md:mt-6 flex-1">
                      <span className="inline-block px-2.5 py-1 bg-green-100 dark:bg-green-500/15 text-green-800 dark:text-green-300 text-xs font-semibold rounded-full mb-2 border border-green-200 dark:border-green-500/20">
                        ⏱ {stage.time}
                      </span>

                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                        {stage.label}
                      </h3>
                      <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">
                        {stage.tagline}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xs md:mx-auto">
                        {stage.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info strip */}
          <div className="mt-16 bg-white dark:bg-transparent card-premium rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm border border-green-100 dark:border-transparent">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-green-100 dark:bg-green-500/15 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 border border-green-200 dark:border-green-500/20">
                🔔
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Real-time notifications
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get updates at every stage — no need to check manually.
                </p>
              </div>
            </div>
            <Link
              href="/register"
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 shadow-sm whitespace-nowrap transition-all"
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
            >
              Create an account
            </Link>
          </div>
        </div>
      </section>

<<<<<<< HEAD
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
=======
      {/* ================= CTA ================= */}
      <section className="relative py-20 bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-800 dark:via-emerald-900 dark:to-green-900 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-400/30 dark:bg-emerald-400/20 rounded-full blur-3xl pointer-events-none animate-glow" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-green-400/20 dark:bg-green-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-green-50 dark:text-green-100/90 mb-8">
            Join FreshyHarvest today — as a consumer or a farmer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/marketplace"
              className="px-8 py-4 bg-white text-green-700 font-semibold rounded-xl hover:bg-green-50 dark:bg-green-400 dark:text-green-950 dark:hover:bg-green-300 transition shadow-lg"
            >
              🛒 Shop Fresh Produce
            </Link>
            <Link
              href="/register?role=farmer"
              className="px-8 py-4 bg-green-700 text-white font-semibold rounded-xl border-2 border-white/40 hover:bg-green-800 dark:bg-transparent dark:border-white/40 dark:hover:bg-white/10 transition"
            >
              🚜 Register as Farmer
            </Link>
          </div>
        </div>
      </section>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
    </>
  );
}