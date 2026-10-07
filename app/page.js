import Link from "next/link";

export default function Home() {
  return (
    <>
      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-[#0a0f0d] dark:via-[#0d1712] dark:to-[#0a0f0d]">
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

        {/* Glowing blobs — brighter in dark */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-green-200/40 dark:bg-green-500/20 rounded-full blur-3xl pointer-events-none animate-glow" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-emerald-200/40 dark:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-glow animation-delay-300" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Text */}
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-800 dark:text-green-300 text-sm font-medium rounded-full mb-6 shadow-sm backdrop-blur-sm">
                <span>🌱</span>
                <span>Farm-Fresh • Direct from Growers</span>
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-[1.1] tracking-tight mb-6">
                Fresh Vegetables,{" "}
                <span className="bg-gradient-to-r from-green-600 to-emerald-500 dark:from-green-400 dark:to-emerald-300 dark:text-glow bg-clip-text text-transparent">
                  Straight from the Farm
                </span>
              </h1>

              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed max-w-xl">
                FreshyHarvest connects you directly with local farmers. No
                middlemen, no markup — just fresh, affordable produce delivered
                to your door.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-10">
                <Link
                  href="/marketplace"
                  className="group inline-flex items-center justify-center gap-2 px-7 py-4 bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 dark:hover:from-green-400 dark:hover:to-emerald-400 shadow-lg shadow-green-600/25 dark:shadow-green-500/30 hover:shadow-xl transition-all active:scale-[0.98]"
                >
                  <span>🛒</span>
                  <span>Shop Fresh Produce</span>
                  <span className="group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
                <Link
                  href="/for-farmers"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white dark:bg-white/5 text-green-700 dark:text-green-300 font-semibold rounded-xl border-2 border-green-600 dark:border-green-500/40 hover:bg-green-50 dark:hover:bg-green-500/10 dark:backdrop-blur-sm transition-all active:scale-[0.98]"
                >
                  <span>🚜</span>
                  <span>Sell as a Farmer</span>
                </Link>
              </div>

              {/* Trust stats */}
              <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-6 border-t border-gray-200 dark:border-green-500/10">
                {[
                  { value: "100%", label: "Farm Fresh" },
                  { value: "0%", label: "Middlemen" },
                  { value: "24h", label: "Farm to Door" },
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

            {/* Right: Visual */}
            <div className="relative animate-fade-up animation-delay-200">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-green-900/10 dark:shadow-green-500/20 aspect-square">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 via-emerald-500 to-green-600 dark:from-green-600 dark:via-emerald-700 dark:to-green-800 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-[10rem] sm:text-[12rem] leading-none drop-shadow-2xl">
                      🥬
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold mt-2 drop-shadow-lg">
                      Fresh Harvest
                    </p>
                    <p className="text-green-50 text-sm sm:text-base">
                      Delivered Daily
                    </p>
                  </div>
                </div>
                {/* Inner shine (dark mode) */}
                <div className="absolute inset-0 dark:bg-gradient-to-br dark:from-white/10 dark:via-transparent dark:to-transparent rounded-3xl" />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 dark:ring-green-400/20 rounded-3xl" />
              </div>

              {/* Floating card — top left */}
              <div className="absolute -top-4 -left-2 sm:-left-6 bg-white dark:bg-gray-800/90 dark:backdrop-blur-md rounded-2xl shadow-xl dark:shadow-green-500/10 p-3 sm:p-4 flex items-center gap-3 border border-gray-100 dark:border-green-500/20 animate-float">
                <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-500/20 flex items-center justify-center text-xl">
                  🚜
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    Local Farmers
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Verified & trusted
                  </p>
                </div>
              </div>

              {/* Floating card — bottom right */}
              <div className="absolute -bottom-4 -right-2 sm:-right-6 bg-white dark:bg-gray-800/90 dark:backdrop-blur-md rounded-2xl shadow-xl dark:shadow-blue-500/10 p-3 sm:p-4 flex items-center gap-3 border border-gray-100 dark:border-blue-500/20 animate-float animation-delay-300">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-xl">
                  🚚
                </div>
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
      <section
        id="how-it-works"
        className="relative py-20 lg:py-24 bg-white dark:bg-[#0d1210]"
      >
        {/* Section glow (dark only) */}
        <div className="hidden dark:block absolute inset-x-0 top-0 h-96 glow-green pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              Simple & Transparent
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
              How FreshyHarvest Works
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              From the farm to your kitchen in three simple steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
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
                className="group relative bg-gray-50 dark:bg-transparent card-premium rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-transparent shadow-sm hover:shadow-xl hover:border-green-200 dark:hover:border-green-500/30 hover:-translate-y-1 transition-all duration-300"
              >
                {/* Number badge */}
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white flex items-center justify-center font-bold shadow-lg shadow-green-600/30 dark:shadow-green-500/40 mb-6 group-hover:scale-110 transition-transform">
                  {i + 1}
                </div>

                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-green-500/10 flex items-center justify-center text-3xl mb-5 group-hover:bg-green-50 dark:group-hover:bg-green-500/20 transition-colors border border-gray-100 dark:border-green-500/20">
                  {step.icon}
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED CATEGORIES ================= */}
      <section className="relative py-20 lg:py-24 bg-gray-50 dark:bg-[#0a0f0d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold tracking-widest text-green-700 dark:text-green-400 uppercase mb-3">
              Picked For You
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
              Everything fresh, everything local.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                name: "Leafy Greens",
                icon: "🥬",
                color:
                  "from-green-100 to-emerald-100 dark:from-green-500/20 dark:to-emerald-500/20",
                iconBg:
                  "bg-green-100 dark:bg-green-500/15 text-green-700 dark:text-green-300",
                border: "dark:border-green-500/15 dark:hover:border-green-500/40",
              },
              {
                name: "Root Vegetables",
                icon: "🥕",
                color:
                  "from-orange-100 to-amber-100 dark:from-orange-500/20 dark:to-amber-500/20",
                iconBg:
                  "bg-orange-100 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300",
                border: "dark:border-orange-500/15 dark:hover:border-orange-500/40",
              },
              {
                name: "Fruits",
                icon: "🍅",
                color:
                  "from-red-100 to-rose-100 dark:from-red-500/20 dark:to-rose-500/20",
                iconBg:
                  "bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-300",
                border: "dark:border-red-500/15 dark:hover:border-red-500/40",
              },
              {
                name: "Herbs & Spices",
                icon: "🌿",
                color:
                  "from-teal-100 to-green-100 dark:from-teal-500/20 dark:to-green-500/20",
                iconBg:
                  "bg-teal-100 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300",
                border: "dark:border-teal-500/15 dark:hover:border-teal-500/40",
              },
            ].map((cat, i) => (
              <Link
                key={i}
                href={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                className={`group relative bg-white dark:bg-gray-900/40 dark:backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-gray-100 ${cat.border} hover:border-green-300 hover:shadow-xl dark:hover:shadow-green-500/5 hover:-translate-y-1 transition-all duration-300 text-center overflow-hidden`}
              >
                {/* Gradient tint on hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />

                <div className="relative">
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl ${cat.iconBg} flex items-center justify-center text-4xl sm:text-5xl mb-4 group-hover:scale-110 transition-transform duration-300`}
                  >
                    {cat.icon}
                  </div>
                  <p className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                    {cat.name}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center justify-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity font-medium">
                    Explore <span>→</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOR FARMERS CTA ================= */}
      <section
        id="for-farmers"
        className="py-20 lg:py-24 bg-white dark:bg-[#0d1210]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-br from-green-600 via-green-700 to-emerald-700 dark:from-green-800 dark:via-emerald-900 dark:to-green-900 rounded-3xl overflow-hidden shadow-2xl shadow-green-900/20 dark:shadow-green-500/10 dark:ring-1 dark:ring-green-500/20">
            {/* Decorative circles */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-400/30 dark:bg-emerald-400/20 rounded-full blur-3xl pointer-events-none animate-glow" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-green-400/20 dark:bg-green-400/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative grid lg:grid-cols-2">
              {/* Left: Text */}
              <div className="p-8 sm:p-12 lg:p-16 text-white">
                <span className="inline-block text-xs font-bold tracking-widest text-green-200 dark:text-green-300 uppercase mb-4">
                  Grow Your Business
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-5 tracking-tight">
                  Are You a Farmer? 🌾
                </h2>
                <p className="text-base sm:text-lg text-green-50 dark:text-green-100/90 mb-8 leading-relaxed max-w-lg">
                  Skip the middlemen and sell your harvest directly to
                  consumers. Set your own prices, manage your listings, and grow
                  your income.
                </p>

                <ul className="space-y-3 mb-8">
                  {[
                    "List your produce with photos & prices",
                    "Manage orders and track deliveries",
                    "Get paid securely and on time",
                    "Reach customers across Sri Lanka",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white/20 dark:bg-white/10 flex items-center justify-center text-sm">
                        ✓
                      </span>
                      <span className="text-green-50 dark:text-green-100/90">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/for-farmers"
                  className="group inline-flex items-center gap-2 px-7 py-4 bg-white text-green-700 font-bold rounded-xl hover:bg-green-50 dark:bg-green-400 dark:text-green-950 dark:hover:bg-green-300 transition-all shadow-lg active:scale-[0.98]"
                >
                  <span>Register as a Farmer</span>
                  <span className="group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
              </div>

              {/* Right: Image placeholder */}
              <div className="relative min-h-[280px] lg:min-h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-green-600 dark:from-emerald-600 dark:to-green-800 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-[8rem] sm:text-[10rem] leading-none drop-shadow-2xl">
                      🧑‍🌾
                    </div>
                    <p className="text-2xl font-bold drop-shadow-lg">
                      Grow with us
                    </p>
                    <p className="text-green-50 dark:text-green-100/80 text-sm">
                      Join our farmer community
                    </p>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-l from-transparent to-green-700/40 lg:to-green-700/60 dark:to-green-950/70" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}