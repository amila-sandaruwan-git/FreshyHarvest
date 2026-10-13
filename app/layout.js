// app/layout.js

import "./globals.css";
<<<<<<< HEAD
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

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
=======
import Script from "next/script";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411

export const metadata = {
  title: "FreshyHarvest — Fresh Vegetables, Straight from the Farm",
  description:
    "FreshyHarvest connects Sri Lankan farmers directly with consumers. Fresh produce, fair prices, no middlemen.",
};

// Runs before paint to apply the saved theme and avoid a light-mode flash.
const themeInit = `
  (function() {
    try {
      var saved = localStorage.getItem('theme');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({ children }) {
  return (
<<<<<<< HEAD
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable}`}
    >
      <head>
        {/* Theme init — must run before paint to avoid a flash of light mode */}
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>

      <body className="antialiased flex flex-col min-h-screen font-sans">
=======
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased flex flex-col min-h-screen">
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var saved = localStorage.getItem('theme');
                if (saved === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();
          `}
        </Script>

>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ScrollToTop />
      </body>
    </html>
  );
}