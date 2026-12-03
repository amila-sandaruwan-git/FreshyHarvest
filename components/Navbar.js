// components/Navbar.js
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import AuthModal from "./AuthModal";
import UserMenu from "./UserMenu";
import NotificationBell from "./NotificationBell";
import JoinMenu from "./JoinMenu";
import JoinSheet from "./JoinSheet";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [joinSheetOpen, setJoinSheetOpen] = useState(false);
  const pathname = usePathname();
  const [cartOpenPath, setCartOpenPath] = useState(null);
  const cartOpen = cartOpenPath === pathname;
  const cartRef = useRef(null);
  const { user, profile, loading, signOut } = useAuth();
  const { count: cartCount, items: cartItems, subtotal: cartSubtotal, removeFromCart } = useCart();

  const desktopLinks = [
    { href: "/", label: "Home" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/for-farmers", label: "For Farmers" },
  ];

  const mobileLinks = [
    { href: "/how-it-works", label: "How It Works" },
    { href: "/for-farmers", label: "For Farmers" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href;
  };

  const isSeller = profile?.role === "farmer";
  const isAdmin = profile?.role === "admin";
  const isLoggedIn = !loading && !!user;
  const showCart = isLoggedIn && !isAdmin;

  // ✅ Farmer dashboard state
  const isFarmerPending = isSeller && profile?.status === "pending";
  const isFarmerActive = isSeller && profile?.status === "active";
  const farmerDashboardHref = isFarmerPending ? "/farmer/pending" : "/farmer/dashboard";
  const farmerDashboardActive = pathname.startsWith("/farmer");

  const closeMenu = () => setMenuOpen(false);
  const openAuth = (mode) => { setAuthMode(mode); setAuthOpen(true); closeMenu(); };
  const closeAuth = () => setAuthOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    const handler = (e) => { setAuthMode(e.detail?.mode || "login"); setAuthOpen(true); };
    window.addEventListener("freshy:open-auth", handler);
    return () => window.removeEventListener("freshy:open-auth", handler);
  }, []);

  useEffect(() => {
    const handler = () => setJoinSheetOpen(true);
    window.addEventListener("freshy:open-join", handler);
    return () => window.removeEventListener("freshy:open-join", handler);
  }, []);

  useEffect(() => {
    if (!cartOpen) return;
    const onDown = (e) => {
      if (cartRef.current && !cartRef.current.contains(e.target)) setCartOpenPath(null);
    };
    const onKey = (e) => e.key === "Escape" && setCartOpenPath(null);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen]);

  return (
    <>
      <nav
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${
          scrolled || menuOpen ? "bg-paper/95 backdrop-blur-xl border-line shadow-sm" : "bg-paper/80 backdrop-blur-md border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            
            {/* LOGO */}
            <Link href="/" onClick={closeMenu} className="group flex items-center gap-2 rounded-xl py-1 transition-transform hover:scale-[1.02] active:scale-95 shrink-0">
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-leaf flex items-center justify-center shadow-sm">
                <span className="text-base sm:text-lg text-on-leaf">🌿</span>
              </div>
              <span className="text-base sm:text-lg lg:text-xl font-display font-bold tracking-tight text-ink">
                Freshy<span className="text-leaf">Harvest</span>
              </span>
            </Link>

            {/* DESKTOP LINKS */}
            <div className="hidden md:flex items-center gap-1">
              {desktopLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link key={link.href} href={link.href} className={`group relative px-3 lg:px-4 py-2 rounded-lg font-medium text-sm lg:text-[15px] transition-colors ${active ? "text-leaf" : "text-ink hover:text-leaf"}`}>
                    {link.label}
                    <span className={`absolute left-2 right-2 lg:left-3 lg:right-3 -bottom-0.5 h-0.5 rounded-full bg-leaf transition-transform duration-300 origin-center ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                  </Link>
                );
              })}

              {/* ✅ Farmer Dashboard — desktop */}
              {isLoggedIn && isSeller && (
                <Link
                  href={farmerDashboardHref}
                  className={`ml-1 inline-flex items-center gap-1.5 px-3 lg:px-4 py-2 rounded-lg font-semibold text-sm lg:text-[15px] transition-all ${
                    farmerDashboardActive
                      ? "bg-leaf text-on-leaf shadow-sm"
                      : isFarmerActive
                      ? "text-leaf border border-leaf/40 hover:bg-leaf/10"
                      : "text-amber-700 border border-amber-300 bg-amber-50 hover:bg-amber-100"
                  }`}
                >
                  {isFarmerActive ? "🌾" : "⏳"}
                  <span>{isFarmerActive ? "Dashboard" : "Pending"}</span>
                </Link>
              )}
            </div>

            {/* RIGHT CONTROLS */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              
              {/* Cart - Desktop, logged-in users */}
              {showCart && (
                <div ref={cartRef} className="hidden sm:block relative">
                  <button
                    type="button"
                    aria-label="View cart"
                    aria-expanded={cartOpen}
                    onClick={() => setCartOpenPath((p) => (p === pathname ? null : pathname))}
                    className="relative w-10 h-10 flex items-center justify-center rounded-lg text-ink hover:bg-tint transition-colors group"
                  >
                    <span className="text-lg group-hover:scale-110 transition-transform text-ink">🛒</span>
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-leaf text-on-leaf text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-paper">
                        {cartCount}
                      </span>
                    )}
                  </button>

                  {cartOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-line bg-surface shadow-xl z-50 overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-line">
                        <p className="font-display font-semibold text-ink">Cart</p>
                        <span className="text-xs text-muted">{cartCount} {cartCount === 1 ? "item" : "items"}</span>
                      </div>

                      {cartItems.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <p className="text-sm text-muted">Your cart is empty.</p>
                        </div>
                      ) : (
                        <div className="max-h-80 overflow-y-auto">
                          {cartItems.map((it) => (
                            <div key={it.id} className="flex items-center gap-3 px-4 py-3 border-b border-line last:border-b-0">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-paper flex-shrink-0">
                                {it.image ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-lg">🥬</div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-ink truncate">{it.name}</p>
                                <p className="text-xs text-muted">
                                  {it.qty} {it.unit} × Rs. {it.price}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-semibold text-leaf">Rs. {(it.price * it.qty).toFixed(2)}</p>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(it.id)}
                                  className="text-[11px] text-red-600 hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="px-4 py-3 border-t border-line bg-paper/50">
                        <div className="flex items-center justify-between mb-3 text-sm">
                          <span className="text-muted">Subtotal</span>
                          <span className="font-bold text-ink">Rs. {cartSubtotal.toFixed(2)}</span>
                        </div>
                        <Link
                          href="/cart"
                          onClick={() => setCartOpenPath(null)}
                          className="block w-full text-center px-4 py-2.5 rounded-xl bg-leaf text-on-leaf font-semibold hover:bg-leaf-strong"
                        >
                          View cart
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Notification Bell */}
              {isLoggedIn && (
                <div className="hidden md:block">
                  <NotificationBell />
                </div>
              )}

              {/* Theme Toggle - ALWAYS Visible on Desktop */}
              <div className="hidden md:block">
                <ThemeToggle />
              </div>

              {/* Desktop Auth */}
              {!loading && !user && (
                <div className="hidden md:block">
                  <JoinMenu />
                </div>
              )}
              {isLoggedIn && (
                <div className="hidden md:block">
                  <UserMenu />
                </div>
              )}

              {/* Mobile Top-Bar: Theme Toggle & Bell */}
              <div className="md:hidden flex items-center gap-2">
                <ThemeToggle />
                {isLoggedIn && <NotificationBell />}
              </div>

              {/* Mobile Auth (Logged out): Join Button */}
              {!loading && !user && (
                <button type="button" onClick={() => setJoinSheetOpen(true)} className="md:hidden inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-on-leaf rounded-lg bg-leaf hover:bg-leaf-strong shadow-sm active:scale-95 transition-all">
                  Join
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                </button>
              )}

              {/* Mobile Hamburger */}
              <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-surface border border-line hover:border-leaf active:scale-95 transition-all">
                <div className="w-5 h-4 relative flex flex-col justify-between">
                  <span className={`block h-0.5 w-full bg-ink rounded-full transition-all duration-300 ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
                  <span className={`block h-0.5 w-full bg-ink rounded-full transition-opacity duration-200 ${menuOpen ? "opacity-0" : "opacity-100"}`} />
                  <span className={`block h-0.5 w-full bg-ink rounded-full transition-all duration-300 ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE MENU DRAWER */}
        <div onClick={closeMenu} className={`md:hidden fixed inset-0 top-14 bg-ink/40 backdrop-blur-sm transition-opacity duration-300 ${menuOpen ? "opacity-100 visible" : "opacity-0 invisible"}`} />
        <div className={`md:hidden fixed top-14 left-0 right-0 mx-auto max-w-md bg-surface border-b border-line rounded-b-2xl shadow-lg transition-all duration-300 ease-out ${menuOpen ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0 pointer-events-none"}`}>
          <div className="px-4 py-4 space-y-1 max-h-[calc(100vh-80px)] overflow-y-auto modal-scroll">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-muted">More</p>

            {mobileLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link key={link.href} href={link.href} onClick={closeMenu} className={`flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-[15px] transition-all duration-300 active:scale-[0.98] ${active ? "bg-tint text-leaf border border-leaf/20" : "text-ink hover:bg-paper active:bg-tint"}`}>
                  <span className="flex-1">{link.label}</span>
                  <span className={`text-lg ${active ? "text-leaf" : "text-muted"}`}>›</span>
                </Link>
              );
            })}

            {/* ✅ Farmer Dashboard — mobile drawer */}
            {isLoggedIn && isSeller && (
              <Link
                href={farmerDashboardHref}
                onClick={closeMenu}
                className={`flex items-center justify-between px-4 py-3.5 rounded-xl font-semibold text-[15px] transition-all duration-300 active:scale-[0.98] ${
                  farmerDashboardActive
                    ? "bg-leaf text-on-leaf"
                    : isFarmerActive
                    ? "bg-tint text-leaf border border-leaf/30"
                    : "bg-amber-50 text-amber-800 border border-amber-300"
                }`}
              >
                <span className="flex items-center gap-2">
                  {isFarmerActive ? "🌾" : "⏳"} {isFarmerActive ? "Farmer Dashboard" : "Pending Review"}
                </span>
                <span className="text-lg">›</span>
              </Link>
            )}

            <div className="border-t border-line my-3" />

            {isLoggedIn && (
              <div className="space-y-2 pt-2">
                <div className="px-4 py-3 rounded-xl bg-paper border border-line">
                  <p className="text-xs text-muted font-medium">Signed in as</p>
                  <p className="text-sm font-semibold text-ink truncate">{profile?.full_name || user?.email}</p>
                </div>
                {isSeller && <Link href="/farmer/dashboard" onClick={closeMenu} className="block w-full px-4 py-3.5 rounded-xl font-medium text-center text-leaf bg-tint border border-leaf/20 active:scale-[0.98] transition-all">🚜 Farmer Dashboard</Link>}
                <Link href="/profile" onClick={closeMenu} className="block w-full px-4 py-3.5 rounded-xl font-medium text-center text-ink border border-line hover:border-leaf active:scale-[0.98] transition-all">My Profile</Link>
                <button type="button" onClick={() => { signOut(); closeMenu(); }} className="block w-full px-4 py-3.5 rounded-xl font-semibold text-center text-red-600 border border-red-200 hover:bg-red-50 active:scale-[0.98] transition-all">Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <AuthModal key={authOpen ? `auth-${authMode}-open` : "auth-closed"} isOpen={authOpen} onClose={closeAuth} initialMode={authMode} />
      <JoinSheet isOpen={joinSheetOpen} onClose={() => setJoinSheetOpen(false)} />
    </>
  );
}