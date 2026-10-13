// app/for-farmers/page.js

import Link from "next/link";
<<<<<<< HEAD
import { CheckIcon, CrossIcon, PlusIcon } from "@/components/Icons";
import VideoSection from "@/components/VideoSection";
=======
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411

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
<<<<<<< HEAD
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
=======
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-[#0a0f0d] dark:via-[#0d1712] dark:to-[#0a0f0d]">
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-20 -left-20 w-72 h-72 bg-green-200/40 dark:bg-green-500/20 rounded-full blur-3xl pointer-events-none animate-glow" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-emerald-200/40 dark:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-glow animation-delay-300" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-800 dark:text-green-300 text-sm font-medium rounded-full mb-4 shadow-sm backdrop-blur-sm">
                🌾 Grow More. Earn More.
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-[1.1] tracking-tight mb-6">
                Sell Your Harvest{" "}
                <span className="bg-gradient-to-r from-green-600 to-emerald-500 dark:from-green-400 dark:to-emerald-300 dark:text-glow bg-clip-text text-transparent">
                  Directly to Consumers
                </span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                No middlemen. No unfair prices. Just you and the people who love
                your fresh produce. Set your own prices and keep more of what
                you earn.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Link
                  href="/register?role=farmer"
                  className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-600/25 dark:shadow-green-500/30 transition-all active:scale-[0.98]"
                >
                  <span>🚜</span>
                  <span>Register as a Farmer</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-white/5 text-green-700 dark:text-green-300 font-semibold rounded-xl border-2 border-green-600 dark:border-green-500/40 hover:bg-green-50 dark:hover:bg-green-500/10 dark:backdrop-blur-sm transition-all active:scale-[0.98]"
                >
                  Learn How It Works
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200 dark:border-green-500/10">
                {[
                  { value: "0%", label: "Commission" },
                  { value: "Direct", label: "To Consumer" },
                  { value: "You", label: "Set Prices" },
                ].map((stat, i) => (
                  <div key={i}>
                    <p className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-500 dark:from-green-400 dark:to-emerald-300 bg-clip-text text-transparent">
                      {stat.value}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-fade-up animation-delay-200">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-green-900/10 dark:shadow-green-500/20 aspect-square">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-600 dark:from-green-600 dark:via-emerald-700 dark:to-green-800 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-[10rem] leading-none drop-shadow-2xl">🧑‍🌾</div>
                    <p className="text-2xl font-bold mt-2 drop-shadow-lg">
                      Your Farm, Your Rules
                    </p>
                  </div>
                </div>
                <div className="absolute inset-0 dark:bg-gradient-to-br dark:from-white/10 dark:via-transparent dark:to-transparent rounded-3xl" />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 dark:ring-green-400/20 rounded-3xl" />
              </div>

              <div className="absolute -top-4 -left-4 bg-white dark:bg-gray-800/90 dark:backdrop-blur-md rounded-2xl shadow-lg dark:shadow-green-500/10 p-4 flex items-center gap-3 border border-gray-100 dark:border-green-500/20 animate-float">
                <span className="text-3xl">💰</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    Better Income
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Keep 100% of the price
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-4 -right-4 bg-white dark:bg-gray-800/90 dark:backdrop-blur-md rounded-2xl shadow-lg dark:shadow-blue-500/10 p-4 flex items-center gap-3 border border-gray-100 dark:border-blue-500/20 animate-float animation-delay-300">
                <span className="text-3xl">📱</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    Easy to Use
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Manage from your phone
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PROBLEM VS SOLUTION ================= */}
      <section className="relative py-20 bg-white dark:bg-[#0d1210]">
        <div className="hidden dark:block absolute inset-x-0 top-0 h-96 glow-green pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              Why Sell With Us
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4">
              Why Sell on FreshyHarvest?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Traditional selling vs. selling directly to consumers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Traditional */}
            <div className="bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-900/40 rounded-2xl p-8 dark:backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-4xl">😔</span>
                <h3 className="text-2xl font-bold text-red-800 dark:text-red-300">
                  The Traditional Way
                </h3>
              </div>
              <ul className="space-y-4">
                {[
                  "Multiple middlemen take a cut",
                  "You get a fraction of the final price",
                  "No control over how your produce is sold",
                  "Limited reach — only local buyers",
                  "Payment delays and uncertainty",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-red-900 dark:text-red-200">
                    <span className="text-red-500 dark:text-red-400 text-xl mt-0.5">✕</span>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

<<<<<<< HEAD
            <div className="rounded-xl border-2 border-leaf bg-tint p-7">
              <h3 className="font-display text-xl font-semibold text-ink">
                The FreshyHarvest way
              </h3>
              <ul className="mt-5 space-y-4">
                {freshyHarvest.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-ink">
                    <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
=======
            {/* FreshyHarvest */}
            <div className="bg-green-50 dark:bg-green-950/30 border-2 border-green-300 dark:border-green-700/40 rounded-2xl p-8 dark:backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-4xl">😄</span>
                <h3 className="text-2xl font-bold text-green-800 dark:text-green-300">
                  The FreshyHarvest Way
                </h3>
              </div>
              <ul className="space-y-4">
                {[
                  "Zero middlemen — direct to consumer",
                  "You keep 100% of the price you set",
                  "Full control over listings and pricing",
                  "Reach customers across Sri Lanka",
                  "Fast, secure payments on delivery",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-green-900 dark:text-green-200">
                    <span className="text-green-600 dark:text-green-400 text-xl mt-0.5">✓</span>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BENEFITS ================= */}
<<<<<<< HEAD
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
=======
      <section className="relative py-20 bg-gray-50 dark:bg-[#0a0f0d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              What You Get
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4">
              What You Get
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to sell your produce online — free to start.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: "📸", title: "Easy Listings", desc: "Add produce with photos, prices, and quantities in seconds." },
              { icon: "📊", title: "Order Dashboard", desc: "See all incoming orders in one place. Update status with a single tap." },
              { icon: "💰", title: "Fair Payments", desc: "Get paid directly. No commissions, no hidden fees." },
              { icon: "⭐", title: "Customer Reviews", desc: "Build trust with ratings and reviews from happy customers." },
              { icon: "📈", title: "Sales Analytics", desc: "Track your best-selling produce and grow your income." },
              { icon: "🛡️", title: "Verified Badge", desc: "Get verified by our admin team to earn customer trust." },
            ].map((item, i) => (
              <div
                key={i}
                className="group bg-white dark:bg-transparent card-premium rounded-2xl p-6 border border-gray-100 dark:border-transparent hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-green-50 dark:bg-green-500/10 flex items-center justify-center text-3xl mb-4 border border-green-100 dark:border-green-500/20 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {item.desc}
                </p>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ================= HOW TO JOIN ================= */}
<<<<<<< HEAD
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
=======
      <section className="relative py-20 bg-white dark:bg-[#0d1210]">
        <div className="hidden dark:block absolute inset-x-0 top-0 h-96 glow-green pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              Get Started
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4">
              How to Join
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Get started in four simple steps.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: 1, icon: "📝", title: "Register", desc: "Create your farmer account with basic details." },
              { step: 2, icon: "🛡️", title: "Get Verified", desc: "Our admin team verifies your account." },
              { step: 3, icon: "📸", title: "List Produce", desc: "Add your vegetables with photos and prices." },
              { step: 4, icon: "💵", title: "Start Earning", desc: "Receive orders and get paid on delivery." },
            ].map((item, i) => (
              <div key={i} className="relative text-center group">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl flex items-center justify-center text-4xl shadow-lg shadow-green-600/30 dark:shadow-green-500/40 mb-4 group-hover:scale-105 transition-transform">
                  {item.icon}
                </div>
                <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-500/15 text-green-800 dark:text-green-300 text-xs font-bold rounded-full mb-2 border border-green-200 dark:border-green-500/20">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
                </h3>
                <p className="mt-1 text-muted">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= FAQ ================= */}
<<<<<<< HEAD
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
=======
      <section className="relative py-20 bg-gray-50 dark:bg-[#0a0f0d]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4">
              Common Questions
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Everything you need to know before you join.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { q: "Is it free to register as a farmer?", a: "Yes! Registration is completely free. No listing fees, no monthly charges, no commission on your sales." },
              { q: "How do I get paid?", a: "Payments are handled securely through our platform. You receive payment when your order is delivered — via bank transfer or COD settlement." },
              { q: "Do I need a smartphone?", a: "A basic smartphone with internet access is enough. Our interface is mobile-first and easy to use." },
              { q: "What can I sell?", a: "Fresh vegetables, fruits, herbs, and other farm produce. Each listing can include photos, price, and quantity." },
              { q: "How long does verification take?", a: "Verification typically takes 1–2 business days. Once verified, you can start listing immediately." },
              { q: "Is there a minimum quantity?", a: "No minimum. Whether you grow on 1 acre or 10, you can sell exactly what you have." },
            ].map((item, i) => (
              <details
                key={i}
                className="group bg-white dark:bg-transparent card-premium rounded-xl border border-gray-100 dark:border-transparent overflow-hidden"
              >
                <summary className="cursor-pointer list-none p-5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-white/5 transition">
                  <span className="font-semibold text-gray-900 dark:text-white pr-4">
                    {item.q}
                  </span>
                  <span className="text-green-600 dark:text-green-400 text-xl group-open:rotate-45 transition-transform flex-shrink-0">
                    ＋
                  </span>
                </summary>
                <div className="px-5 pb-5 text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

<<<<<<< HEAD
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
=======
      {/* ================= FINAL CTA ================= */}
      <section className="relative py-20 bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-800 dark:via-emerald-900 dark:to-green-900 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-400/30 dark:bg-emerald-400/20 rounded-full blur-3xl pointer-events-none animate-glow" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-green-400/20 dark:bg-green-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="text-6xl mb-6">🧑‍🌾</div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Grow with FreshyHarvest?
          </h2>
          <p className="text-lg text-green-50 dark:text-green-100/90 mb-8 max-w-2xl mx-auto">
            Join farmers across Sri Lanka who are earning more by selling
            directly to consumers.
          </p>
          <Link
            href="/register?role=farmer"
            className="inline-block px-10 py-5 bg-white text-green-700 font-bold rounded-xl hover:bg-green-50 dark:bg-green-400 dark:text-green-950 dark:hover:bg-green-300 transition shadow-2xl text-lg"
          >
            🚜 Register as a Farmer — Its Free
          </Link>
          <p className="text-sm text-green-100 mt-6">
            Questions? Email us at{" "}
            <span className="font-semibold">farmers@freshyharvest.lk</span>
          </p>
        </div>
      </section>
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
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

