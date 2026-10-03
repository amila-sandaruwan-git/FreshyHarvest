import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              
              <span className="text-xl font-bold text-green-700 dark:text-green-400">
                FreshyHarvest
              </span>
            </Link>

            {/* Nav Links (desktop) */}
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
                className="text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400 font-medium transition"
              >
                For Farmers
              </Link>
            </div>

            {/* Auth buttons + theme toggle */}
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

      {/* ================= HERO SECTION ================= */}
      <section className="relative bg-linear-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
                Fresh Vegetables,{" "}
                <span className="text-green-600 dark:text-green-400">
                  Straight from the Farm
                </span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                FreshyHarvest connects you directly with local farmers. No middlemen,
                no markup - just fresh, affordable produce delivered to your door.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/marketplace"
                  className="px-8 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-600/20 text-center"
                >
                  🛒 Shop Fresh Produce
                </Link>
                <Link
                  href="/register?role=farmer"
                  className="px-8 py-4 bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 font-semibold rounded-xl border-2 border-green-600 dark:border-green-500 hover:bg-green-50 dark:hover:bg-gray-700 transition text-center"
                >
                  🚜 Sell as a Farmer
                </Link>
              </div>

              {/* Trust stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
                <div>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    100%
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Farm Fresh
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    0%
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Middlemen
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    24h
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Farm to Door
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Hero visual */}
            <div className="relative">
              <div className="relative bg-linear-to-br from-green-400 to-emerald-600 rounded-3xl p-8 shadow-2xl aspect-square flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-9xl mb-4">🥬</div>
                  <p className="text-2xl font-bold">Fresh Harvest</p>
                  <p className="text-green-100">Delivered Daily</p>
                </div>
              </div>
              {/* Floating cards */}
              <div className="absolute -top-4 -left-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 flex items-center gap-3 border border-gray-100 dark:border-gray-700">
                <span className="text-3xl">🚜</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    Local Farmers
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Verified & trusted
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 flex items-center gap-3 border border-gray-100 dark:border-gray-700">
                <span className="text-3xl">🚚</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    Fast Delivery
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Within 24 hours
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How FreshyHarvest Works
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              From the farm to your kitchen in three simple steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🔍",
                title: "Browse & Choose",
                desc: "Explore fresh produce listed directly by local farmers. Filter by category, price, or location.",
              },
              {
                icon: "🛒",
                title: "Order & Pay",
                desc: "Add to cart and checkout securely with card payment or cash on delivery — your choice.",
              },
              {
                icon: "🚚",
                title: "Receive Fresh",
                desc: "Track your order as it's packed and delivered fresh from the farm to your doorstep.",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="relative p-8 bg-gray-50 dark:bg-gray-800 rounded-2xl hover:bg-green-50 dark:hover:bg-gray-700/70 transition group"
              >
                <div className="absolute -top-4 left-8 w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
                  {i + 1}
                </div>
                <div className="text-5xl mb-4 mt-2">{step.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED CATEGORIES ================= */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Shop by Category
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Everything fresh, everything local.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                name: "Leafy Greens",
                icon: "🥬",
                color: "bg-green-100 dark:bg-green-900/40",
              },
              {
                name: "Root Vegetables",
                icon: "🥕",
                color: "bg-orange-100 dark:bg-orange-900/40",
              },
              {
                name: "Fruits",
                icon: "🍅",
                color: "bg-red-100 dark:bg-red-900/40",
              },
              {
                name: "Herbs & Spices",
                icon: "🌿",
                color: "bg-emerald-100 dark:bg-emerald-900/40",
              },
            ].map((cat, i) => (
              <Link
                key={i}
                href={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                className={`${cat.color} rounded-2xl p-6 text-center hover:shadow-lg transition cursor-pointer`}
              >
                <div className="text-5xl mb-3">{cat.icon}</div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOR FARMERS CTA ================= */}
      <section id="for-farmers" className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-linear-to-r from-green-600 to-emerald-600 rounded-3xl p-12 lg:p-16 text-white">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                  Are You a Farmer?
                </h2>
                <p className="text-lg text-green-50 mb-8 leading-relaxed">
                  Skip the middlemen and sell your harvest directly to consumers.
                  Set your own prices, manage your listings, and grow your income.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    "List your produce with photos & prices",
                    "Manage orders and track deliveries",
                    "Get paid securely and on time",
                    "Reach customers across Sri Lanka",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <span className="text-green-200 text-xl">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register?role=farmer"
                  className="inline-block px-8 py-4 bg-white text-green-700 font-semibold rounded-xl hover:bg-green-50 transition shadow-lg"
                >
                  Register as a Farmer →
                </Link>
              </div>
              <div className="hidden lg:flex justify-center">
                <div className="text-center">
                  <div className="text-[10rem] leading-none">🧑‍🌾</div>
                  <p className="text-2xl font-bold mt-4">Grow with us</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-gray-900 dark:bg-black text-gray-300 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🌿</span>
                <span className="text-xl font-bold text-white">
                  FreshyHarvest
                </span>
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
                  <Link href="/#how-it-works" className="hover:text-green-400">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-green-400">
                    Sign Up
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-green-400">
                    Login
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