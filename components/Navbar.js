<<<<<<< HEAD
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
=======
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
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

<<<<<<< HEAD
  const links = [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/for-farmers", label: "For Farmers" },
  ];

  const isActive = (href) => pathname === href;

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ================= TOP BAR ================= */}
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={closeMenu}
          >
            
            <span className="text-xl font-bold text-green-700 dark:text-green-400">
              FreshyHarvest
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`font-medium transition ${
                  isActive(link.href)
                    ? "text-green-700 dark:text-green-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side: theme toggle + auth + hamburger */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {/* Auth buttons — hidden on smallest screens, shown on sm+ */}
            <Link
              href="/login"
              className="hidden sm:inline-block px-4 py-2 text-green-700 dark:text-green-400 font-medium hover:bg-green-50 dark:hover:bg-gray-800 rounded-lg transition"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-block px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition shadow-sm"
            >
              Sign Up
            </Link>

            {/* Hamburger button — mobile only */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition"
            >
              {/* Animated hamburger icon */}
              <div className="w-5 h-4 relative flex flex-col justify-between">
                <span
                  className={`block h-0.5 w-full bg-gray-700 dark:bg-gray-200 rounded-full transition-transform duration-300 ${
                    menuOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-0.5 w-full bg-gray-700 dark:bg-gray-200 rounded-full transition-opacity duration-200 ${
                    menuOpen ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`block h-0.5 w-full bg-gray-700 dark:bg-gray-200 rounded-full transition-transform duration-300 ${
                    menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* ================= MOBILE MENU PANEL ================= */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            menuOpen ? "max-h-96 pb-4" : "max-h-0"
          }`}
        >
          <div className="pt-2 space-y-1">
            {/* Nav links */}
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`block px-4 py-3 rounded-lg font-medium transition ${
                  isActive(link.href)
                    ? "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Divider */}
            <div className="border-t border-gray-100 dark:border-gray-800 my-2" />

            {/* Auth buttons */}
            <Link
              href="/login"
              onClick={closeMenu}
              className="block px-4 py-3 rounded-lg font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className="block px-4 py-3 rounded-lg font-medium text-center bg-green-600 text-white hover:bg-green-700 transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
=======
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
>>>>>>> 92fccb9a21609521c713f293b46dbdc402e72411
  );
}