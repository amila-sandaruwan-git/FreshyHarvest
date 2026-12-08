"use client";
// File: components/Footer.js
// Purpose: Site footer.
// What this code does: Reusable UI component used by pages/layouts for Footer functionality.
// components/Footer.js


import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();

  const links = [
    { href: "/marketplace", label: t("marketplace") },
    { href: "/how-it-works", label: t("howItWorks") },
    { href: "/for-farmers", label: t("forFarmers") },
  ];

  const contact = [
    { label: t("address"), value: "Nawala, Nugegoda 11222" },
    {
      label: t("email"),
      value: "admin@freshyharvest.lk",
      href: "mailto:admin@freshyharvest.lk",
    },
    { label: t("phone"), value: "0761231231", href: "tel:0761231231" },
    {
      label: "Location",
      value: "View on map",
      href: "https://www.google.com/maps?q=6.883248884120028,79.88667119983342",
    },
  ];
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1.2fr] md:gap-12">
          {/* Brand */}
          <div>
            <p className="font-display text-2xl font-bold text-ink">
              FreshyHarvest
            </p>
            <p className="mt-3 max-w-sm leading-relaxed text-muted">
              {t("footerDesc")}
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer">
            <h2 className="font-display text-base font-semibold text-ink">
              {t("explore")}
            </h2>
            <ul className="mt-4 space-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-muted transition-colors hover:text-leaf"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              {t("contact")}
            </h2>
            <dl className="mt-4 space-y-4">
              {contact.map((c) => (
                <div key={c.label}>
                  <dt className="text-sm text-muted">{c.label}</dt>
                  <dd className="mt-0.5 text-ink">
                    {c.href ? (
                      <a
                        href={c.href}
                        className="transition-colors hover:text-leaf"
                      >
                        {c.value}
                      </a>
                    ) : (
                      c.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 FreshyHarvest</p>
          <p>{t("footerProject")}</p>
        </div>
      </div>
    </footer>
  );
}