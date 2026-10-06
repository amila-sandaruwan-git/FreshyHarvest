"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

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
  );
}