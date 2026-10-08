// components/Navbar.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import AuthModal from "./AuthModal";
import { useAuth } from "@/lib/auth-context";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const pathname = usePathname();
  const { user, profile, loading, signOut } = useAuth();

  const links = [
    { href: "/", label: "Home" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/for-farmers", label: "For Farmers" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href;
  };

  const showCart =
    pathname === "/marketplace" || pathname.startsWith("/marketplace/");

  const closeMenu = () => setMenuOpen(false);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
    closeMenu();
  };

  const closeAuth = () => setAuthOpen(false);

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
    <>
      <nav
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${
          scrolled || menuOpen
            ? "bg-white/95 dark:bg-[#0a0f0d]/90 backdrop-blur-xl border-gray-200 dark:border-green-500/15 shadow-sm dark:shadow-green-500/5"
            : "bg-white/80 dark:bg-[#0a0f0d]/70 backdrop-blur-md border-transparent dark:border-transparent"
        }`}
      >
        {/* Subtle top glow line (dark only) */}
        <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* ================= TOP BAR ================= */}
          <div className="flex justify-between items-center h-14 sm:h-16">
            {/* Logo */}
            <Link
              href="/"
              onClick={closeMenu}
              className="group flex items-center gap-2 rounded-xl py-1 transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
            >
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md shadow-green-600/20 dark:shadow-green-500/30 dark:ring-1 dark:ring-green-400/20">
                <span className="text-base sm:text-lg">🌿</span>
              </div>
              <span className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                Freshy
                <span className="text-green-600 dark:text-green-400">
                  Harvest
                </span>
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
                    className={`group relative px-3 lg:px-4 py-2 rounded-lg font-medium text-sm lg:text-[15px] transition-colors ${
                      active
                        ? "text-green-700 dark:text-green-400"
                        : "text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400"
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute left-2 right-2 lg:left-3 lg:right-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 dark:from-green-400 dark:to-emerald-400 transition-transform duration-300 origin-center ${
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Right-side controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Cart slot */}
              <div className="hidden sm:flex items-center justify-center w-10 h-10">
                {showCart ? (
                  <Link
                    href="/cart"
                    aria-label="View cart"
                    className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-green-100 dark:bg-white/5 dark:hover:bg-green-500/15 dark:ring-1 dark:ring-green-500/20 dark:hover:ring-green-500/40 transition-all group animate-fade-in"
                  >
                    <span className="text-lg group-hover:scale-110 transition-transform">
                      🛒
                    </span>
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-green-600 dark:bg-green-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#0a0f0d]">
                      0
                    </span>
                  </Link>
                ) : null}
              </div>

              <ThemeToggle />

              {/* Desktop auth — logged out */}
              {!loading && !user && (
                <>
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="hidden md:inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-green-700 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 hover:from-green-700 hover:to-emerald-700 dark:hover:from-green-400 dark:hover:to-emerald-400 shadow-sm shadow-green-600/20 dark:shadow-green-500/40 transition-all"
                  >
                    Sign Up
                  </button>
                </>
              )}

              {/* Desktop auth — logged in */}
              {!loading && user && (
                <div className="hidden md:flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Hi,{" "}
                    {profile?.full_name?.split(" ")[0] ||
                      user?.email?.split("@")[0] ||
                      "there"}
                  </span>
                  <button
                    type="button"
                    onClick={signOut}
                    className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
                  >
                    Log out
                  </button>
                </div>
              )}

              {/* Hamburger — mobile only */}
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 dark:ring-1 dark:ring-green-500/20 active:scale-95 transition-all"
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
          className={`md:hidden fixed inset-0 top-14 bg-black/50 dark:bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
            menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
          aria-hidden="true"
        />

        {/* Panel */}
        <div
          className={`md:hidden fixed top-14 left-0 right-0 mx-auto max-w-md bg-white dark:bg-[#0d1210] border-b border-gray-200 dark:border-green-500/15 rounded-b-2xl shadow-2xl dark:shadow-green-500/10 transition-all duration-300 ease-out ${
            menuOpen
              ? "translate-y-0 opacity-100"
              : "-translate-y-4 opacity-0 pointer-events-none"
          }`}
        >
          <div className="hidden dark:block h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

          <div className="px-4 py-4 space-y-1">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-green-400/70">
              Menu
            </p>

            {/* Nav links */}
            {links.map((link, i) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  style={{
                    transitionDelay: menuOpen ? `${80 + i * 50}ms` : "0ms",
                  }}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-[15px] transition-all duration-300 active:scale-[0.98] ${
                    active
                      ? "bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 dark:ring-1 dark:ring-green-500/30"
                      : "text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100 dark:active:bg-white/10"
                  } ${
                    menuOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-2"
                  }`}
                >
                  <span className="flex-1">{link.label}</span>
                  <span
                    className={`text-lg transition-colors ${
                      active
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-300 dark:text-gray-600"
                    }`}
                  >
                    ›
                  </span>
                </Link>
              );
            })}

            {/* Cart quick link */}
            {showCart && (
              <Link
                href="/cart"
                onClick={closeMenu}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-[15px] text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/5 active:scale-[0.98] transition-all"
              >
                <span className="flex-1">Cart</span>
                <span className="min-w-[22px] h-[22px] px-1.5 bg-green-600 dark:bg-green-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                  0
                </span>
              </Link>
            )}

            <div className="border-t border-gray-100 dark:border-green-500/10 my-3" />

            {/* Auth buttons — logged out */}
            {!loading && !user && (
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="block w-full px-4 py-3.5 rounded-xl font-semibold text-center text-gray-800 dark:text-gray-100 border-2 border-gray-200 dark:border-green-500/20 hover:bg-gray-50 dark:hover:bg-white/5 active:scale-[0.98] transition-all"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="block w-full px-4 py-3.5 rounded-xl font-semibold text-center text-white bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-500 dark:to-emerald-500 hover:from-green-700 hover:to-emerald-700 dark:hover:from-green-400 dark:hover:to-emerald-400 shadow-md shadow-green-600/20 dark:shadow-green-500/40 active:scale-[0.98] transition-all"
                >
                  Sign Up Free
                </button>
              </div>
            )}

            {/* Auth buttons — logged in */}
            {!loading && user && (
              <div className="space-y-2 pt-1">
                <div className="px-4 py-3 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20">
                  <p className="text-xs text-green-700 dark:text-green-300 font-medium">
                    Signed in as
                  </p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {profile?.full_name || user?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    closeMenu();
                  }}
                  className="block w-full px-4 py-3.5 rounded-xl font-semibold text-center text-red-600 dark:text-red-400 border-2 border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/30 active:scale-[0.98] transition-all"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Auth Modal — `key` forces remount for fresh state */}
      <AuthModal
        key={authOpen ? `auth-${authMode}-open` : "auth-closed"}
        isOpen={authOpen}
        onClose={closeAuth}
        initialMode={authMode}
      />
    </>
  );
}