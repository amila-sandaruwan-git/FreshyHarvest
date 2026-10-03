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
        {/* Apply theme BEFORE paint — light by default, dark only if user chose it */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var saved = localStorage.getItem('theme');
                // Only apply dark if the user EXPLICITLY chose it.
                // System preference is ignored — light is always default.
                if (saved === 'dark') {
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