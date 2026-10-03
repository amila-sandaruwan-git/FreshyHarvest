import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata = {
  title: "How It Works — FreshyHarvest",
  description:
    "Learn how FreshyHarvest connects farmers directly with consumers in three simple steps.",
};

export default function HowItWorksPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🌿</span>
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
                className="text-green-700 dark:text-green-400 font-semibold"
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
      <section className="bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white mb-6">
            How <span className="text-green-600 dark:text-green-400">FreshyHarvest</span> Works
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
            From the farm to your kitchen — three simple steps for consumers,
            three simple steps for farmers. No middlemen, no markup.
          </p>
        </div>
      </section>

      {/* ================= FOR CONSUMERS ================= */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-6xl">🛒</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-4 mb-4">
              For Consumers
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Fresh produce delivered to your door in three easy steps.
            </p>
          </div>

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
                    <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-lg">
                      {item.step}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                    {item.desc}
                  </p>
                  <ul className="space-y-3">
                    {item.bullets.map((b, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
                      >
                        <span className="text-green-600 dark:text-green-400 text-xl mt-0.5">
                          ✓
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className={`bg-gradient-to-br from-green-100 to-emerald-100 dark:from-gray-800 dark:to-gray-700 rounded-3xl p-12 aspect-square flex items-center justify-center ${
                    i % 2 === 1 ? "md:col-start-1 md:row-start-1" : ""
                  }`}
                >
                  <span className="text-[8rem]">{item.icon}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOR FARMERS ================= */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-6xl">🧑‍🌾</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-4 mb-4">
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
                className="relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-lg transition border border-gray-100 dark:border-gray-700"
              >
                <div className="absolute -top-4 left-8 w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
                  {item.step}
                </div>
                <div className="text-5xl mb-4 mt-2">{item.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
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

      {/* ================= ORDER LIFECYCLE (REDESIGNED) ================= */}
      <section className="py-20 bg-gradient-to-b from-white via-green-50/40 to-white dark:from-gray-900 dark:via-gray-800/40 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="text-center mb-16">
            
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Your Order's Journey
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Every order moves through four clear stages — you'll always know
              exactly where it is.
            </p>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Connecting line (desktop) */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-1 bg-gradient-to-r from-green-200 via-green-400 to-emerald-500 dark:from-gray-700 dark:via-green-800 dark:to-emerald-800 rounded-full"
            />

            {/* Mobile vertical line */}
            <div
              aria-hidden="true"
              className="md:hidden absolute top-0 bottom-0 left-6 w-1 bg-gradient-to-b from-green-200 via-green-400 to-emerald-500 dark:from-gray-700 dark:via-green-800 dark:to-emerald-800 rounded-full"
            />

            <div className="grid md:grid-cols-4 gap-8 md:gap-6 relative">
              {[
                {
                  icon: "✅",
                  emojiBg: "from-green-400 to-green-600",
                  label: "Confirmed",
                  tagline: "Order received",
                  desc: "We've got your order and notified the farmer.",
                },
                {
                  icon: "📦",
                  emojiBg: "from-amber-400 to-orange-500",
                  label: "Packed",
                  tagline: "Freshly packed",
                  time: "Within 2 hrs",
                  desc: "Your produce is hand-picked and packed with care.",
                },
                {
                  icon: "🚚",
                  emojiBg: "from-blue-400 to-indigo-500",
                  label: "Out for Delivery",
                  tagline: "On the way",
                  time: "Same day",
                  desc: "Your order is heading to your doorstep.",
                },
                {
                  icon: "🎉",
                  emojiBg: "from-emerald-400 to-green-600",
                  label: "Delivered",
                  tagline: "Enjoy fresh!",
                  time: "Within 24 hrs",
                  desc: "Fresh from the farm — ready for your kitchen.",
                },
              ].map((stage, i) => (
                <div
                  key={i}
                  className="relative md:text-center group"
                >
                  {/* Mobile: horizontal layout */}
                  <div className="flex md:flex-col items-start md:items-center gap-4 md:gap-0">
                    {/* Icon circle */}
                    <div className="relative flex-shrink-0 z-10">
                      <div
                        className={`w-24 h-24 rounded-full bg-gradient-to-br ${stage.emojiBg} shadow-lg ring-4 ring-white dark:ring-gray-900 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-300`}
                      >
                        {stage.icon}
                      </div>
                      {/* Step badge */}
                      <span className="absolute -top-1 -right-1 w-8 h-8 bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 text-sm font-bold rounded-full border-2 border-green-500 flex items-center justify-center shadow">
                        {i + 1}
                      </span>
                    </div>

                    {/* Text content */}
                    <div className="md:mt-6 flex-1">
                      {/* Time pill */}
                      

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
          <div className="mt-16 bg-white dark:bg-gray-800 border border-green-100 dark:border-gray-700 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-green-100 dark:bg-green-900/40 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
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
              className="px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition shadow-sm whitespace-nowrap"
            >
              Start Shopping →
            </Link>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-emerald-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-green-50 mb-8">
            Join FreshyHarvest today — as a consumer or a farmer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/marketplace"
              className="px-8 py-4 bg-white text-green-700 font-semibold rounded-xl hover:bg-green-50 transition shadow-lg"
            >
              🛒 Shop Fresh Produce
            </Link>
            <Link
              href="/register?role=farmer"
              className="px-8 py-4 bg-green-700 text-white font-semibold rounded-xl border-2 border-white/40 hover:bg-green-800 transition"
            >
              🚜 Register as Farmer
            </Link>
          </div>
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
                <li>📍 Imaduwa, Galle, Sri Lanka</li>
                <li>✉️ support@freshyharvest.lk</li>
                <li>📞 +94 XX XXX XXXX</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
            © 2026 FreshyHarvest · EEY4189 Software Design Project · The Open
            University of Sri Lanka
          </div>
        </div>
      </footer>
    </main>
  );
}