import Link from "next/link";

export default function Footer() {
  return (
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
  );
}