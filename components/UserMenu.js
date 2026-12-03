// components/UserMenu.js

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";

export default function UserMenu() {
  const { user, profile, signOut } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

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

  const email = user?.email;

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
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open user menu"
        aria-expanded={open}
        className="group flex items-center gap-2 rounded-full transition-transform hover:scale-105 active:scale-95"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-green-500/30 dark:ring-green-400/40 hover:ring-green-500 dark:hover:ring-green-400 transition-all"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white text-sm font-bold flex items-center justify-center ring-2 ring-green-500/30 dark:ring-green-400/40 shadow-sm shadow-green-600/30">
            {initials}
          </div>
        )}
      </button>

      <div
        className={`absolute right-0 mt-3 w-64 origin-top-right transition-all duration-200 ${
          open
            ? "opacity-100 scale-100 visible"
            : "opacity-0 scale-95 invisible pointer-events-none"
        }`}
      >
        <div className="relative bg-white dark:bg-[#0d1210] rounded-2xl shadow-2xl border border-gray-100 dark:border-green-500/20 overflow-hidden">
          <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

          <div className="p-4 border-b border-gray-100 dark:border-green-500/10">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-green-500/20"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white text-base font-bold flex items-center justify-center">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                  {displayName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {email}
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

          <div className="p-2">
            {isFarmer && (
              <MenuLink
                href="/farmer/dashboard"
                icon="🚜"
                label="Farmer Dashboard"
                badge={!isVerified ? "Pending" : null}
                onClick={() => setOpen(false)}
                highlight
              />
            )}

            {isAdmin && (
              <MenuLink
                href="/admin"
                icon="👑"
                label="Admin Panel"
                onClick={() => setOpen(false)}
                highlight
              />
            )}

            <MenuLink
              href="/profile"
              icon="👤"
              label="My Profile"
              onClick={() => setOpen(false)}
            />
            <MenuLink
              href="/my-orders"
              icon="📦"
              label="My Orders"
              onClick={() => setOpen(false)}
            />
            <MenuLink
              href="/wishlist"
              icon="❤️"
              label="Wishlist"
              badge={wishlistCount > 0 ? String(wishlistCount) : null}
              onClick={() => setOpen(false)}
            />

            <div className="border-t border-gray-100 dark:border-green-500/10 my-2" />

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition text-left"
            >
              <span className="text-lg w-5 text-center">🚪</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuLink({ href, icon, label, onClick, soon, badge, highlight }) {
  const isDisabled = soon;

  return (
    <Link
      href={isDisabled ? "#" : href}
      onClick={(e) => {
        if (isDisabled) e.preventDefault();
        onClick?.();
      }}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
        isDisabled
          ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
          : highlight
          ? "text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-500/10 hover:bg-green-100 dark:hover:bg-green-500/20"
          : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5"
      }`}
    >
      <span className="text-lg w-5 text-center">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge && (
        <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/15">
          {badge}
        </span>
      )}
      {soon && (
        <span className="text-[10px] uppercase tracking-wider text-green-600 dark:text-green-400 font-bold">
          Soon
        </span>
      )}
    </Link>
  );
}