import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata = {
  title: "For Farmers — FreshyHarvest",
  description:
    "Sell your harvest directly to consumers. No middlemen, better prices, full control. Register as a FreshyHarvest farmer today.",
};

export default function ForFarmersPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-green-700 dark:text-green-400">
                FreshyHarvest
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link
                href="/marketplace"
                className="text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400 font-medium transition"
              >
                Marketplace
              </Link>
              <Link
                href="/how-it-works"
                className="text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400 font-medium transition"
              >
                How It Works
              </Link>
              <Link
                href="/for-farmers"
                className="text-green-700 dark:text-green-400 font-semibold"
              >
                For Farmers
              </Link>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <Link
                href="/login"
                className="hidden sm:inline-block px-4 py-2 text-green-700 dark:text-green-400 font-medium hover:bg-green-50 dark:hover:bg-gray-800 rounded-lg transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition shadow-sm"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ================= HERO ================= */}
      <section className="relative bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
                Sell Your Harvest{" "}
                <span className="text-green-600 dark:text-green-400">
                  Directly to Consumers
                </span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                No middlemen. No unfair prices. Just you and the people who love
                your fresh produce. Set your own prices and keep more of what you
                earn.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/register?role=farmer"
                  className="px-8 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-600/20 text-center"
                >
                  🚜 Register as a Farmer
                </Link>
                <Link
                  href="/how-it-works"
                  className="px-8 py-4 bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 font-semibold rounded-xl border-2 border-green-600 dark:border-green-500 hover:bg-green-50 dark:hover:bg-gray-700 transition text-center"
                >
                  Learn How It Works
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
                <div>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    0%
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Commission
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    Direct
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    To Consumer
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    You
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Set Prices
                  </p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative bg-gradient-to-br from-green-400 to-emerald-600 rounded-3xl p-8 shadow-2xl aspect-square flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-[10rem] leading-none">🧑‍🌾</div>
                  <p className="text-2xl font-bold mt-2">Your Farm, Your Rules</p>
                </div>
              </div>
              <div className="absolute -top-4 -left-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 flex items-center gap-3 border border-gray-100 dark:border-gray-700">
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
              <div className="absolute -bottom-4 -right-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 flex items-center gap-3 border border-gray-100 dark:border-gray-700">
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
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Sell on FreshyHarvest?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Traditional selling vs. selling directly to consumers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Traditional */}
            <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-900/50 rounded-2xl p-8">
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
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FreshyHarvest */}
            <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-800 rounded-2xl p-8">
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
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BENEFITS ================= */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              What You Get
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to sell your produce online — free to start.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: "📸",
                title: "Easy Listings",
                desc: "Add produce with photos, prices, and quantities in seconds — right from your phone.",
              },
              {
                icon: "📊",
                title: "Order Dashboard",
                desc: "See all incoming orders in one place. Update status with a single tap.",
              },
              {
                icon: "💰",
                title: "Fair Payments",
                desc: "Get paid directly. No commissions, no hidden fees.",
              },
              {
                icon: "⭐",
                title: "Customer Reviews",
                desc: "Build trust with ratings and reviews from happy customers.",
              },
              {
                icon: "📈",
                title: "Sales Analytics",
                desc: "Track your best-selling produce and grow your income.",
              },
              {
                icon: "🛡️",
                title: "Verified Badge",
                desc: "Get verified by our admin team to earn customer trust.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 hover:shadow-lg transition"
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW TO JOIN ================= */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How to Join
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Get started in four simple steps.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                step: 1,
                icon: "📝",
                title: "Register",
                desc: "Create your farmer account with basic details.",
              },
              {
                step: 2,
                icon: "🛡️",
                title: "Get Verified",
                desc: "Our admin team verifies your account.",
              },
              {
                step: 3,
                icon: "📸",
                title: "List Produce",
                desc: "Add your vegetables with photos and prices.",
              },
              {
                step: 4,
                icon: "💵",
                title: "Start Earning",
                desc: "Receive orders and get paid on delivery.",
              },
            ].map((item, i) => (
              <div key={i} className="relative text-center">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl flex items-center justify-center text-4xl shadow-lg mb-4">
                  {item.icon}
                </div>
                <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 text-xs font-bold rounded-full mb-2">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Common Questions
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Everything you need to know before you join.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "Is it free to register as a farmer?",
                a: "Yes! Registration is completely free. There are no listing fees, no monthly charges, and no commission on your sales.",
              },
              {
                q: "How do I get paid?",
                a: "Payments are handled securely through our platform. You receive payment when your order is delivered — either via bank transfer or cash on delivery settlement.",
              },
              {
                q: "Do I need a smartphone?",
                a: "A basic smartphone with internet access is enough. Our interface is mobile-first and designed for ease of use, even for first-time online sellers.",
              },
              {
                q: "What can I sell?",
                a: "Fresh vegetables, fruits, herbs, and other farm produce. Each listing can include photos, price per unit, and available quantity.",
              },
              {
                q: "How long does verification take?",
                a: "Verification typically takes 1–2 business days. Once verified, you can start listing produce immediately.",
              },
              {
                q: "Is there a minimum quantity?",
                a: "No minimum. Whether you grow on 1 acre or 10, you can sell exactly what you have.",
              },
            ].map((item, i) => (
              <details
                key={i}
                className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden"
              >
                <summary className="cursor-pointer list-none p-5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                  <span className="font-semibold text-gray-900 dark:text-white pr-4">
                    {item.q}
                  </span>
                  <span className="text-green-600 dark:text-green-400 text-xl group-open:rotate-45 transition-transform flex-shrink-0">
                    ＋
                  </span>
                </summary>
                <div className="px-5 pb-5 text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-700 pt-4">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-emerald-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="text-6xl mb-6">🧑‍🌾</div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Grow with FreshyHarvest?
          </h2>
          <p className="text-lg text-green-50 mb-8 max-w-2xl mx-auto">
            Join farmers across Sri Lanka who are earning more by selling
            directly to consumers.
          </p>
          <Link
            href="/register?role=farmer"
            className="inline-block px-10 py-5 bg-white text-green-700 font-bold rounded-xl hover:bg-green-50 transition shadow-2xl text-lg"
          >
            🚜 Register as a Farmer - Its Free
          </Link>
          <p className="text-sm text-green-100 mt-6">
            Questions? Email us at{" "}
            <span className="font-semibold">support@freshyharvest.lk</span>
          </p>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-gray-900 dark:bg-black text-gray-300 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                
                <span className="text-xl font-bold text-white">FreshyHarvest</span>
              </div>
              <p className="text-gray-400 max-w-md">
                Connecting Sri Lankan farmers directly with consumers. Fresh
                produce, fair prices, no middlemen.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/marketplace" className="hover:text-green-400">
                    Marketplace
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-green-400">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/for-farmers" className="hover:text-green-400">
                    For Farmers
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-green-400">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>📍 Welikada Prison, Dr Danister De Silva Mawatha, Colombo 08, Sri Lanka</li>
                <li>✉️ support@freshyharvest.lk</li>
                <li>📞 +94 11 222 3333</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
            © 2026 FreshyHarvest
          </div>
        </div>
      </footer>
    </main>
  );
}