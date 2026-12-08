"use client";
// File: app/farmer/layout.js
// Purpose: Farmer dashboard layout/sidebar.
// What this code does: Defines the layout/wrapper UI for the farmer section.
// app/farmer/layout.js

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";

function NavIcon({ name, className = "h-5 w-5" }) {
  const common = { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": true };
  if (name === "dashboard") return (<svg {...common}><path d="M3 3h8v8H3z"/><path d="M13 3h8v5h-8z"/><path d="M13 10h8v11h-8z"/><path d="M3 13h8v8H3z"/></svg>);
  if (name === "listings") return (<svg {...common}><path d="M9 3H5a2 2 0 0 0-2 2v4h6z"/><path d="M9 3h6l4 4v4H9z"/><path d="M3 13h6v8H5a2 2 0 0 1-2-2z"/><path d="M9 13h10v6a2 2 0 0 1-2 2H9z"/></svg>);
  if (name === "add") return (<svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>);
  if (name === "orders") return (<svg {...common}><path d="M6 7V6a4 4 0 0 1 8 0v1"/><path d="M3 7h14l-1 14H4L3 7z"/><path d="M9 11a3 3 0 0 0 6 0"/></svg>);
  if (name === "analytics") return (<svg {...common}><path d="M3 3v18h18"/><path d="M7 16l4-5 3 3 5-7"/></svg>);
  return null;
}

const items = [
  { href: "/farmer/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/farmer/listings", label: "My Listings", icon: "listings" },
  { href: "/farmer/listings/new", label: "Add Product", icon: "add" },
  { href: "/farmer/orders", label: "Orders", icon: "orders" },
  { href: "/farmer/dashboard/analytics", label: "Analytics", icon: "analytics" },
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
                  <span className={`shrink-0 ${active ? "text-on-leaf" : "text-muted"}`}><NavIcon name={it.icon} className="h-5 w-5" /></span>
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