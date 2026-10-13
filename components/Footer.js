// components/Footer.js

import Link from "next/link";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-farmers", label: "For farmers" },
  { href: "/register", label: "Sign up" },
];

const contact = [
  { label: "Address", value: "Imaduwa, Galle, Sri Lanka" },
  {
    label: "Email",
    value: "support@freshyharvest.lk",
    href: "mailto:support@freshyharvest.lk",
  },
  { label: "Phone", value: "+94 XX XXX XXXX" },
];

export default function Footer() {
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
              Connecting Sri Lankan farmers directly with consumers. Fresh
              produce, fair prices, no middlemen.
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer">
            <h2 className="font-display text-base font-semibold text-ink">
              Explore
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
              Contact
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
          <p>
            EEY4189 Software Design Project, The Open University of Sri Lanka
          </p>
        </div>
      </div>
    </footer>
  );
}