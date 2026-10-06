"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/marketplace", label: "Marketplace", icon: "🛒" },
    { href: "/how-it-works", label: "How It Works", icon: "📖" },
    { href: "/for-farmers", label: "For Farmers", icon: "🧑‍🌾" },
  ];

  const isActive = (href) => pathname === href;

  const showCart =
    pathname === "/marketplace" || pathname.startsWith("/marketplace/");

  const closeMenu = () => setMenuOpen(false);

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 border-b ${
        scrolled || menuOpen
          ? "bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-gray-200 dark:border-gray-800 shadow-sm"
          : "bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* ================= TOP BAR ================= */}
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMenu}
            className="group flex items-center gap-2 rounded-xl py-1 transition-transform hover:scale-[1.02] active:scale-95"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md shadow-green-600/20">
              <span className="text-base sm:text-lg">🌿</span>
            </div>
            <span className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Freshy
              <span className="text-green-600 dark:text-green-400">Harvest</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative px-4 py-2 rounded-lg font-medium text-sm lg:text-[15px] transition-colors ${
                    active
                      ? "text-green-700 dark:text-green-400"
                      : "text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 transition-transform duration-300 origin-center ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Cart — mobile: shown inside menu only; desktop: shown inline on marketplace */}
            {showCart && (
              <Link
                href="/cart"
                aria-label="View cart"
                className="hidden sm:flex relative w-10 h-10 items-center justify-center rounded-xl bg-gray-100 hover:bg-green-100 dark:bg-gray-800 dark:hover:bg-green-900/40 transition-colors group"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">
                  🛒
                </span>
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-green-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900">
                  0
                </span>
              </Link>
            )}

            <ThemeToggle />

            {/* Desktop auth buttons */}
            <Link
              href="/login"
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-green-700 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-sm transition-all"
            >
              Sign Up
            </Link>

            {/* Hamburger — mobile only */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 active:scale-95 transition-all"
            >
              <div className="w-5 h-4 relative flex flex-col justify-between">
                <span
                  className={`block h-0.5 w-full bg-gray-800 dark:bg-gray-100 rounded-full transition-all duration-300 ${
                    menuOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-0.5 w-full bg-gray-800 dark:bg-gray-100 rounded-full transition-opacity duration-200 ${
                    menuOpen ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`block h-0.5 w-full bg-gray-800 dark:bg-gray-100 rounded-full transition-all duration-300 ${
                    menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ================= MOBILE MENU ================= */}

      {/* Backdrop */}
      <div
        onClick={closeMenu}
        className={`md:hidden fixed inset-0 top-14 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={`md:hidden fixed top-14 left-0 right-0 mx-auto max-w-md bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 rounded-b-2xl shadow-2xl transition-all duration-300 ease-out ${
          menuOpen
            ? "translate-y-0 opacity-100"
            : "-translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <div className="px-4 py-4 space-y-1">
          {/* User hint */}
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            Menu
          </p>

          {/* Nav links — big touch targets */}
          {links.map((link, i) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                style={{ transitionDelay: menuOpen ? `${80 + i * 50}ms` : "0ms" }}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium text-[15px] transition-all duration-300 active:scale-[0.98] ${
                  active
                    ? "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                    : "text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 dark:active:bg-gray-700"
                } ${
                  menuOpen
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-2"
                }`}
              >
                <span className="text-xl w-6 text-center">{link.icon}</span>
                <span className="flex-1">{link.label}</span>
                <span className="text-gray-300 dark:text-gray-600 text-lg">›</span>
              </Link>
            );
          })}

          {/* Cart quick link — mobile, only on marketplace */}
          {showCart && (
            <Link
              href="/cart"
              onClick={closeMenu}
              className="flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium text-[15px] text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 active:scale-[0.98] transition-all"
            >
              <span className="text-xl w-6 text-center">🛒</span>
              <span className="flex-1">Cart</span>
              <span className="min-w-[22px] h-[22px] px-1.5 bg-green-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                0
              </span>
            </Link>
          )}

          {/* Divider */}
          <div className="border-t border-gray-100 dark:border-gray-800 my-3" />

          {/* Auth buttons — full-width stacked */}
          <div className="space-y-2 pt-1">
            <Link
              href="/login"
              onClick={closeMenu}
              className="block w-full px-4 py-3.5 rounded-xl font-semibold text-center text-gray-800 dark:text-gray-100 border-2 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 active:scale-[0.98] transition-all"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className="block w-full px-4 py-3.5 rounded-xl font-semibold text-center text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-md shadow-green-600/20 active:scale-[0.98] transition-all"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}