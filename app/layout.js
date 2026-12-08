// File: app/layout.js
// Purpose: Root app layout (global providers, navbar/footer, metadata).
// What this code does: Defines the layout/wrapper UI for the app section.
// app/layout.js

import "./globals.css";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import { WishlistProvider } from "@/lib/wishlist-context";
import { I18nProvider } from "@/lib/i18n";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = {
  title: "FreshyHarvest | Fresh Vegetables, Straight from the Farm",
  description: "FreshyHarvest connects Sri Lankan farmers directly with consumers. Fresh produce, fair prices, no middlemen.",
  icons: {
    icon: "/FreshyHarvest_LOGO.ico",
    shortcut: "/FreshyHarvest_LOGO.ico",
    apple: "/FreshyHarvest_LOGO.png",
  },
};

const themeInitScript = `(function(){try{var s=localStorage.getItem('theme');if(s==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased flex flex-col min-h-screen font-sans bg-paper text-ink">
        <AuthProvider>
          <I18nProvider>
            <CartProvider>
              <WishlistProvider>
                <Navbar />
                <main className="flex-1 pb-20 md:pb-0">{children}</main>
                <Footer />
                <ScrollToTop />
              </WishlistProvider>
            </CartProvider>
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
