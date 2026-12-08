"use client";
// File: components/FarmerNavLink.js
// Purpose: UI component: FarmerNavLink.
// What this code does: Reusable UI component used by pages/layouts for FarmerNavLink functionality.
// components/FarmerNavLink.js
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function FarmerNavLink() {
  const { profile, loading } = useAuth();
  const pathname = usePathname();

  if (loading || !profile || profile.role !== "farmer") return null;

  const isPending = profile.status === "pending";
  const isRejected = profile.status === "rejected";
  const isActive = profile.status === "active";
  const href = isActive ? "/farmer/dashboard" : isPending ? "/farmer/pending" : "/farmer/dashboard";
  const active = pathname.startsWith("/farmer");

  return (
    <Link
      href={href}
      className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
        active
          ? "bg-leaf text-on-leaf shadow-sm"
          : isActive
          ? "text-leaf border border-leaf/40 hover:bg-leaf/10"
          : isPending
          ? "text-amber-700 border border-amber-300 bg-amber-50 hover:bg-amber-100"
          : isRejected
          ? "text-red-700 border border-red-300 bg-red-50 hover:bg-red-100"
          : "text-ink border border-line hover:border-leaf"
      }`}
    >
      {isActive ? "🌾" : isPending ? "⏳" : isRejected ? "⚠️" : "🌱"}
      <span>
        {isActive ? "Dashboard" : isPending ? "Pending Review" : isRejected ? "Rejected" : "Become a Farmer"}
      </span>
    </Link>
  );
}