"use client";
// File: components/MobileUserMenu.js
// Purpose: Mobile user menu.
// What this code does: Reusable UI component used by pages/layouts for MobileUserMenu functionality.
// components/MobileUserMenu.js


import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";

export default function MobileUserMenu() {
  const { user, profile, signOut, supabase } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const [open, setOpen] = useState(false);
  const [activeOrders, setActiveOrders] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function loadActiveOrders() {
      const isFarmerUser = profile?.role === "farmer";
      let query = supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .in("status", ["placed", "confirmed", "packed", "out_for_delivery"]);
      query = isFarmerUser ? query.eq("farmer_id", user.id) : query.eq("buyer_id", user.id);
      const { count } = await query;
      if (!cancelled) setActiveOrders(count || 0);
    }
    loadActiveOrders();
    return () => { cancelled = true; };
  }, [user, profile?.role, supabase, open]);

  if (!user) return null;

  const avatarUrl =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture;

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "there";

  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isFarmer = profile?.role === "farmer";
  const isAdmin = profile?.role === "admin";
  // ✅ Changed: use status
  const isVerified = profile?.status === "active";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open user menu"
        className="w-10 h-10 rounded-full flex-shrink-0 active:scale-95 transition-transform"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-green-500/40 dark:ring-green-400/50"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white text-xs font-bold flex items-center justify-center ring-2 ring-green-500/40 dark:ring-green-400/50">
            {initials}
          </div>
        )}
      </button>

      {open && (
        <div className="md:hidden fixed inset-0 z-[70] flex items-end justify-center">
          <div
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in"
          />

          <div className="relative w-full max-w-md bg-white dark:bg-[#0d1210] rounded-t-3xl border-t border-gray-200 dark:border-green-500/20 shadow-2xl animate-fade-up max-h-[90vh] overflow-y-auto modal-scroll">
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-700" />
            </div>

            <div className="hidden dark:block h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent" />

            <div className="px-5 py-5 border-b border-gray-100 dark:border-green-500/10">
              <div className="flex items-center gap-4">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-green-500/30 dark:ring-green-400/40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white text-lg font-bold flex items-center justify-center shadow-lg shadow-green-600/30">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 dark:text-white text-base truncate">
                    {displayName}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {user?.email}
                  </p>
                  {profile?.role && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300 text-[10px] font-bold uppercase tracking-wider">
                      {profile.role}
                      {isFarmer && !isVerified && " · Pending"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-3 space-y-1.5">
              {isFarmer && (
                <MobileMenuTile
                  href="/farmer/dashboard"
                  icon="🚜"
                  label="Farmer Dashboard"
                  desc={isVerified ? "Manage your farm" : "Awaiting approval"}
                  color="from-green-500 to-emerald-600"
                  badge={!isVerified ? "Pending" : null}
                  onClick={() => setOpen(false)}
                />
              )}

              {isAdmin && (
                <MobileMenuTile
                  href="/admin"
                  icon="👑"
                  label="Admin Panel"
                  desc="Manage the platform"
                  color="from-purple-500 to-indigo-600"
                  onClick={() => setOpen(false)}
                />
              )}

              <MobileMenuTile
                href="/profile"
                icon="👤"
                label="My Profile"
                desc="Manage your account"
                color="from-blue-500 to-indigo-500"
                onClick={() => setOpen(false)}
              />
              <MobileMenuTile
                href={isFarmer ? "/farmer/orders" : "/my-orders"}
                icon="📦"
                label={isFarmer ? "Orders" : "My Orders"}
                desc={
                  isFarmer
                    ? (activeOrders > 0 ? `${activeOrders} active order${activeOrders === 1 ? "" : "s"} to manage` : "Manage customer orders")
                    : (activeOrders > 0 ? `${activeOrders} active delivery${activeOrders === 1 ? "" : "ies"}` : "Track your purchases")
                }
                color="from-purple-500 to-pink-500"
                badge={activeOrders > 0 ? String(activeOrders) : null}
                onClick={() => setOpen(false)}
              />
              <MobileMenuTile
                href="/wishlist"
                icon="❤️"
                label="Wishlist"
                desc={wishlistCount > 0 ? `${wishlistCount} saved item${wishlistCount === 1 ? "" : "s"}` : "Your saved items"}
                color="from-red-500 to-rose-500"
                badge={wishlistCount > 0 ? String(wishlistCount) : null}
                onClick={() => setOpen(false)}
              />
              <MobileMenuTile
                href="/notifications"
                icon="🔔"
                label="Notifications"
                desc="View all alerts"
                color="from-amber-500 to-orange-500"
                onClick={() => setOpen(false)}
              />

              <div className="border-t border-gray-100 dark:border-green-500/10 my-3" />

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  signOut();
                }}
                className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-base font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 active:scale-[0.98] transition-all text-left"
              >
                <span className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center text-xl flex-shrink-0">
                  🚪
                </span>
                <span className="flex-1">Sign Out</span>
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full px-4 py-3.5 rounded-2xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition mt-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MobileMenuTile({ href, icon, label, desc, color, onClick, soon, badge }) {
  return (
    <Link
      href={soon ? "#" : href}
      onClick={(e) => {
        if (soon) e.preventDefault();
        onClick?.();
      }}
      className={`group flex items-center gap-4 px-4 py-4 rounded-2xl transition-all active:scale-[0.98] ${
        soon ? "opacity-60 cursor-not-allowed" : "hover:bg-gray-50 dark:hover:bg-white/5"
      }`}
    >
      <div
        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-xl shadow-md flex-shrink-0 group-hover:scale-105 transition-transform`}
      >
        <span>{icon}</span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 dark:text-white text-[15px]">
          {label}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
          {desc}
        </p>
      </div>

      {badge ? (
        <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/15">
          {badge}
        </span>
      ) : soon ? (
        <span className="text-[10px] uppercase tracking-wider text-green-600 dark:text-green-400 font-bold">
          Soon
        </span>
      ) : (
        <span className="text-gray-400 dark:text-gray-600 text-2xl group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
          ›
        </span>
      )}
    </Link>
  );
}