"use client";
// File: components/UserMenu.js
// Purpose: Desktop user/profile dropdown menu.
// What this code does: Reusable UI component used by pages/layouts for UserMenu functionality.
// components/UserMenu.js

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useI18n } from "@/lib/i18n";

function Icon({ name, className = "w-4 h-4" }) {
  const common = { className, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", "aria-hidden": true };
  if (name === "dashboard") return (<svg {...common}><path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/></svg>);
  if (name === "profile") return (<svg {...common}><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>);
  if (name === "orders") return (<svg {...common}><path d="M6 7V6a4 4 0 0 1 8 0v1"/><path d="M3 7h18l-1 14H4L3 7z"/></svg>);
  if (name === "wishlist") return (<svg {...common}><path d="M20.8 8.6a4.5 4.5 0 0 0-7.8-3L12 6.6l-1-1a4.5 4.5 0 0 0-7.8 3c0 1.4.6 2.7 1.6 3.6L12 19l7.2-6.8c1-.9 1.6-2.2 1.6-3.6z"/></svg>);
  if (name === "logout") return (<svg {...common}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>);
  if (name === "admin") return (<svg {...common}><path d="M12 2 20 6v6c0 5-3.5 7.5-8 10-4.5-2.5-8-5-8-10V6l8-4z"/><path d="m9 12 2 2 4-5"/></svg>);
  if (name === "settings") return (<svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1 1 0 0 0 .2 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.8.2 1 1 0 0 0-.2.6V21a2 2 0 0 1-4 0v-.1a1 1 0 0 0-1.8-.2 1 1 0 0 0-1.8-.2l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1 1 0 0 0-.2-1.8 1 1 0 0 0-.6-.2H3a2 2 0 0 1 0-4h.1a1 1 0 0 0 .2-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.8-.2 1 1 0 0 0 .2-.6V3a2 2 0 0 1 4 0v.1a1 1 0 0 0 1.8.2 1 1 0 0 0 1.8.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0 .2 1.8 1 1 0 0 0 .6.2H21a2 2 0 0 1 0 4h-.1a1 1 0 0 0-.5.2z"/></svg>);
  return null;
}

export default function UserMenu() {
  const { user, profile, signOut, supabase } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [activeOrders, setActiveOrders] = useState(0);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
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

  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "there";
  const email = user?.email;
  const initials = displayName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const isFarmer = profile?.role === "farmer";
  const isAdmin = profile?.role === "admin";
  const isVerified = profile?.status === "active";
  const roleLabel = isAdmin ? "Admin" : isFarmer ? (t("farmer") || "Farmer") : (t("iAmBuyer") ? t("iAmBuyer").replace("I'm a ", "").replace("මම ", "").replace("நான் ", "") : "Buyer");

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
            className="w-9 h-9 rounded-full object-cover ring-2 ring-leaf/25 hover:ring-leaf/50 transition-all"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-leaf text-on-leaf text-sm font-bold flex items-center justify-center ring-2 ring-leaf/20">
            {initials}
          </div>
        )}
      </button>

      <div className={`absolute right-0 mt-3 w-72 origin-top-right transition-all duration-200 ${open ? "opacity-100 scale-100 visible" : "opacity-0 scale-95 invisible pointer-events-none"}`}>
        <div className="bg-surface rounded-2xl shadow-xl border border-line overflow-hidden">
          <div className="p-4 border-b border-line bg-paper/60">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-11 h-11 rounded-full object-cover ring-1 ring-line" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-leaf text-on-leaf text-base font-bold flex items-center justify-center">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink text-sm truncate">{displayName}</p>
                <p className="text-xs text-muted truncate">{email}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-tint border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-leaf">
                    {profile?.role || "user"}
                  </span>
                  {isFarmer && !isVerified && (
                    <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      {t("pending")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-2">
            {isFarmer && (
              <MenuLink href="/farmer/dashboard" icon="dashboard" label={t("farmerDashboard")} badge={!isVerified ? t("pending") : null} onClick={() => setOpen(false)} />
            )}
            {isAdmin && (
              <MenuLink href="/admin" icon="admin" label="Admin Panel" onClick={() => setOpen(false)} />
            )}

            <MenuLink href="/profile" icon="profile" label={t("myProfile")} onClick={() => setOpen(false)} />
            <MenuLink href={isFarmer ? "/farmer/orders" : "/my-orders"} icon="orders" label={isFarmer ? t("orders") : t("myOrders")} badge={activeOrders > 0 ? String(activeOrders) : null} onClick={() => setOpen(false)} />
            <MenuLink href="/wishlist" icon="wishlist" label={t("wishlist") || "Wishlist"} badge={wishlistCount > 0 ? String(wishlistCount) : null} onClick={() => setOpen(false)} />
            <MenuLink href="/settings" icon="settings" label={t("settings") || "Settings"} onClick={() => setOpen(false)} />
          </div>

          <div className="p-2 border-t border-line">
            <button
              type="button"
              onClick={() => { setOpen(false); signOut(); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-500 flex items-center justify-center shrink-0">
                <Icon name="logout" className="w-4 h-4" />
              </span>
              <span>{t("signOut")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuLink({ href, icon, label, onClick, badge }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-paper transition"
    >
      <span className="w-8 h-8 rounded-lg bg-tint border border-line text-muted flex items-center justify-center shrink-0">
        <Icon name={icon} className="w-4 h-4" />
      </span>
      <span className="flex-1 min-w-0 truncate">{label}</span>
      {badge && (
        <span className="ml-2 inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-leaf/10 px-1.5 text-[11px] font-semibold text-leaf">
          {badge}
        </span>
      )}
    </Link>
  );
}
