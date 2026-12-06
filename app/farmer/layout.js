// app/farmer/layout.js
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";

const items = [
  { href: "/farmer/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/farmer/listings", label: "My Listings", icon: "🧺" },
  { href: "/farmer/listings/new", label: "Add Product", icon: "➕" },
  { href: "/farmer/orders", label: "Orders", icon: "📦" },
  { href: "/farmer/dashboard/analytics", label: "Analytics", icon: "📊" },
];

export default function FarmerLayout({ children }) {
  const pathname = usePathname();
  const { profile, user } = useAuth();
  const supabase = createClient();
  const [ordersCount, setOrdersCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function load() {
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("farmer_id", user.id)
        .in("status", ["placed", "confirmed", "packed", "out_for_delivery"]);
      if (!cancelled) setOrdersCount(count || 0);
    }
    load();
    return () => { cancelled = true; };
  }, [user, supabase, pathname]);

  // Pending farmers see the full-screen pending page with no sidebar
  if (pathname === "/farmer/pending") {
    return <>{children}</>;
  }

  const isActive = (href) => {
    if (href === "/farmer/dashboard") return pathname === "/farmer/dashboard";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <div className="min-h-screen bg-paper">
      <div className="max-w-7xl mx-auto flex">
        {/* Sidebar - desktop */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-line bg-surface min-h-[calc(100vh-4rem)] sticky top-16 self-start">
          <div className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Farmer Tools</p>
            <p className="text-sm font-semibold text-ink truncate">{profile?.farm_name || "My Farm"}</p>
          </div>
          <nav className="px-2 pb-6 space-y-1">
            {items.map((it) => {
              const active = isActive(it.href);
              const count = it.href === "/farmer/orders" ? ordersCount : 0;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-leaf text-on-leaf shadow-sm"
                      : "text-ink hover:bg-paper"
                  }`}
                >
                  <span className="text-base">{it.icon}</span>
                  <span className="flex-1">{it.label}</span>
                  {count > 0 && (
                    <span className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                      active ? "bg-white/20 text-on-leaf" : "bg-amber-100 text-amber-700"
                    }`}>
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-line">
        <div className="grid grid-cols-5">
          {items.map((it) => {
            const active = isActive(it.href);
            const count = it.href === "/farmer/orders" ? ordersCount : 0;
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`relative flex flex-col items-center justify-center py-2.5 text-[11px] font-semibold transition ${
                  active ? "text-leaf" : "text-muted"
                }`}
              >
                <span className="relative text-lg">
                  {it.icon}
                  {count > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                      {count > 9 ? "9+" : count}
                    </span>
                  )}
                </span>
                <span>{it.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      {/* Spacer so content isn't hidden behind mobile tab bar */}
      <div className="lg:hidden h-16" />
    </div>
  );
}