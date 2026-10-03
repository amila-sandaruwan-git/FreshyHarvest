import "./globals.css";
import Script from "next/script";

export const metadata = {
  title: "FreshyHarvest — Fresh Vegetables, Straight from the Farm",
  description:
    "FreshyHarvest connects Sri Lankan farmers directly with consumers. Fresh produce, fair prices, no middlemen.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        {/* Apply theme before the page paints — prevents white flash */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var saved = localStorage.getItem('theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (saved === 'dark' || (!saved && prefersDark)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();
          `}
        </Script>

        {children}
      </body>
    </html>
  );
}