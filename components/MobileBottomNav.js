"use client";
// File: components/MobileBottomNav.js
// Purpose: UI component: MobileBottomNav.
// What this code does: Reusable UI component used by pages/layouts for MobileBottomNav functionality.
// components/MobileBottomNav.js


import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { createClient } from "@/lib/supabase/client";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const { count: cartCount } = useCart();

  const supabase = createClient();

  const isSeller = profile?.role === "farmer";

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href === "/profile") return pathname.startsWith("/profile");
    if (href === "/farmer/dashboard") return pathname.startsWith("/farmer/");
    if (href === "/farmer/orders") return pathname.startsWith("/farmer/orders");
    return pathname === href || pathname.startsWith(href + "/");
  };

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const { count } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("read", false);
      setUnreadCount(count ?? 0);
    };
    load();

    const channel = supabase
      .channel("bottom-nav-notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const openAuth = (mode = "login") => {
    window.dispatchEvent(
      new CustomEvent("freshy:open-auth", { detail: { mode } })
    );
  };

  const openJoin = () => {
    window.dispatchEvent(new CustomEvent("freshy:open-join"));
  };

  const avatarUrl =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture;

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "U";

  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Tabs — cart is for buyers/guests only; farmers get Orders instead.
  const tabs = [
    {
      key: "home",
      label: "Home",
      href: "/",
      icon: (active) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? 0 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V9.5z" />
        </svg>
      ),
    },
    {
      key: "shop",
      label: "Shop",
      href: "/marketplace",
      icon: (active) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2.5 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    ...(isSeller
      ? [{
          key: "orders",
          label: "Orders",
          href: "/farmer/orders",
          icon: (active) => (
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M16.5 9.4 7.55 4.24" />
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.29 7 12 12 20.71 7" />
              <line x1="12" y1="22" x2="12" y2="12" />
            </svg>
          ),
        }]
      : [{
          key: "cart",
          label: "Cart",
          href: "/cart",
          icon: (active) => (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={active ? 2.5 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          ),
          badge: cartCount,
        }]),
    {
      key: "profile",
      label: user ? (isSeller ? "Dashboard" : "Profile") : "Join",
      href: user
        ? isSeller
          ? "/farmer/dashboard"
          : "/profile"
        : "JOIN_ACTION",
      isProfile: true,
    },
  ];

  const handleTabClick = (e, tab) => {
    if (tab.href === "JOIN_ACTION") {
      e.preventDefault();
      openJoin();
      return;
    }
    if (tab.href === null) {
      e.preventDefault();
      openAuth("login");
    }
  };

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40
        bg-white/95 dark:bg-[#0d1210]/95 backdrop-blur-xl
        border-t border-gray-200 dark:border-green-500/15
        shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.08)]
        dark:shadow-[0_-4px_20px_-8px_rgba(34,197,94,0.15)]"
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

      <div className="grid grid-cols-4 px-1 py-1.5">
        {tabs.map((tab) => {
          const active =
            tab.href && tab.href !== "JOIN_ACTION"
              ? isActive(tab.href)
              : false;

          const content = (
            <>
              {active && (
                <span className="absolute inset-1 rounded-xl bg-green-50 dark:bg-green-500/10 ring-1 ring-green-200 dark:ring-green-500/30 transition-all" />
              )}

              <div className="relative">
                {tab.isProfile ? (
                  user ? (
                    avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        className={`w-6 h-6 rounded-full object-cover ring-2 transition-all ${
                          active
                            ? "ring-green-500 dark:ring-green-400"
                            : "ring-gray-300 dark:ring-gray-600"
                        }`}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div
                        className={`w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center ring-2 transition-all ${
                          active
                            ? "bg-gradient-to-br from-green-500 to-emerald-600 ring-green-500 dark:ring-green-400"
                            : "bg-gradient-to-br from-gray-400 to-gray-500 ring-gray-300 dark:ring-gray-600"
                        }`}
                      >
                        {initials}
                      </div>
                    )
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={active ? 2.5 : 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={
                        active
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-500 dark:text-gray-400"
                      }
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  )
                ) : (
                  <span
                    className={
                      active
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-500 dark:text-gray-400"
                    }
                  >
                    {tab.icon(active)}
                  </span>
                )}

                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#0d1210]">
                    {tab.badge > 9 ? "9+" : tab.badge}
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] font-semibold transition-colors ${
                  active
                    ? "text-green-700 dark:text-green-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {tab.label}
              </span>
            </>
          );

          if (tab.href === "JOIN_ACTION" || tab.href === null) {
            return (
              <button
                key={tab.key}
                type="button"
                onClick={(e) => handleTabClick(e, tab)}
                aria-label={tab.label}
                className="relative flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-all active:scale-95"
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-label={tab.label}
              className="relative flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-all active:scale-95"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}