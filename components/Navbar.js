// components/Navbar.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { CartIcon, CloseIcon, LeafIcon, MenuIcon } from "./Icons";

const links = [
  { href: "/", label: "Home" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-farmers", label: "For farmers" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // Home is only active on exactly "/"
  const isActive = (href) => pathname === href;

  const showCart =
    pathname === "/marketplace" || pathname.startsWith("/marketplace/");

  const closeMenu = () => setMenuOpen(false);

  // Lock body scroll while the menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:px-8"
      >
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-leaf text-on-leaf">
            <LeafIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
            FreshyHarvest
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative block px-3.5 py-2 text-[15px] font-medium transition-colors ${
                    active ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 -bottom-[13px] h-0.5 bg-leaf"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right side */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {showCart && (
            <Link
              href="/cart"
              aria-label="View cart, 0 items"
              className="relative hidden h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-tint sm:flex"
            >
              <CartIcon className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf px-1 text-[11px] font-bold text-on-leaf">
                0
              </span>
            </Link>
          )}

          <ThemeToggle />

          <Link
            href="/login"
            className="hidden rounded-lg px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:bg-tint md:inline-flex"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="hidden rounded-lg bg-leaf px-4 py-2 text-[15px] font-semibold text-on-leaf transition-colors hover:bg-leaf-strong md:inline-flex"
          >
            Sign up
          </Link>

          {/* Menu button, mobile only */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-tint md:hidden"
          >
            {menuOpen ? (
              <CloseIcon className="h-6 w-6" />
            ) : (
              <MenuIcon className="h-6 w-6" />
            )}
          </button>
        </div>
      </nav>

      {/* ================= MOBILE MENU ================= */}
      {menuOpen && (
        <>
          <div
            onClick={closeMenu}
            aria-hidden="true"
            className="fixed inset-x-0 bottom-0 top-14 bg-ink/40 md:hidden"
          />
          <div
            id="mobile-menu"
            className="fixed inset-x-0 top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-line bg-paper md:hidden"
          >
            <ul className="px-4 py-2">
              {links.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href} className="border-b border-line">
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between py-4 text-lg font-medium ${
                        active ? "text-leaf" : "text-ink"
                      }`}
                    >
                      {link.label}
                      {active && (
                        <span className="text-sm font-normal text-muted">
                          You are here
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
              {showCart && (
                <li className="border-b border-line">
                  <Link
                    href="/cart"
                    onClick={closeMenu}
                    className="flex items-center justify-between py-4 text-lg font-medium text-ink"
                  >
                    Cart
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-leaf px-1.5 text-xs font-bold text-on-leaf">
                      0
                    </span>
                  </Link>
                </li>
              )}
            </ul>

            <div className="grid grid-cols-2 gap-3 px-4 pb-5 pt-3">
              <Link
                href="/login"
                onClick={closeMenu}
                className="rounded-lg border border-line bg-surface px-4 py-3 text-center font-semibold text-ink"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className="rounded-lg bg-leaf px-4 py-3 text-center font-semibold text-on-leaf"
              >
                Sign up
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}