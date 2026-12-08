"use client";
// File: components/NotificationBell.js
// Purpose: Notification bell dropdown.
// What this code does: Reusable UI component used by pages/layouts for NotificationBell functionality.
// components/NotificationBell.js


import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

function cleanNotifText(str) {
  return String(str || "")
    .replace(/[🌾🎉🌿✅]/g, "")
    .replace(/s{2,}/g, " ")
    .trim();
}

export default function NotificationBell() {
  const { user, supabase } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  const router = useRouter();

  // Stable, unique ID per component instance (SSR-safe, pure)
  const reactId = useId();
  const channelName = `notifications-${reactId.replace(/:/g, "")}`;

  const unreadCount = notifications.filter((n) => !(n.read ?? n.is_read)).length;

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30);

      if (!error) setNotifications(data ?? []);
      setLoading(false);
    };

    load();

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const markAllRead = async () => {
    const unreadIds = notifications.filter((n) => !(n.read ?? n.is_read)).map((n) => n.id);
    if (unreadIds.length === 0) return;
    let { error } = await supabase.from("notifications").update({ read: true }).in("id", unreadIds);
    if (error) await supabase.from("notifications").update({ is_read: true }).in("id", unreadIds);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, is_read: true })));
  };

  const removeNotification = async (id) => {
    await supabase.from("notifications").delete().eq("id", id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = async () => {
    if (!confirm("Delete all notifications?")) return;
    await supabase.from("notifications").delete().eq("user_id", user.id);
    setNotifications([]);
  };

  const handleNotificationClick = async (notification) => {
    const isRead = notification.read ?? notification.is_read;
    if (!isRead) {
      let { error } = await supabase.from("notifications").update({ read: true }).eq("id", notification.id);
      if (error) await supabase.from("notifications").update({ is_read: true }).eq("id", notification.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, read: true, is_read: true } : n))
      );
    }
    setOpen(false);
    router.push(notification.link || (notification.order_id ? `/order/${notification.order_id}` : "/notifications"));
  };

  if (!user) return null;

  const typeColors = {
    info: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
    success: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300",
    warning: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
    order: "bg-tint text-leaf border border-line",
    system: "bg-tint text-muted border border-line",
  };

  const typeIcons = {
    info: "i",
    success: "✓",
    warning: "!",
    order: "O",
    system: "S",
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "Just now";
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        className="relative w-10 h-10 flex items-center justify-center rounded-lg text-[#111111] hover:bg-black/10 transition-colors group"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-current"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#b7d45a] dark:ring-[#1a2a16]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-[#0d1210] rounded-2xl shadow-2xl border border-gray-100 dark:border-green-500/20 overflow-hidden z-50 animate-fade-up">
          <div className="hidden dark:block absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

          <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-green-500/10">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-ink">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-green-100 dark:bg-leaf/15 text-green-700 dark:text-green-400 text-xs font-bold rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            {notifications.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs text-green-600 dark:text-green-400 hover:underline font-medium"
                >
                  Mark all read
                </button>
                <span className="text-muted/40">|</span>
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto modal-scroll">
            {loading ? (
              <div className="p-6 text-center text-sm text-muted">
                Loading...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-4xl mb-2">🔔</div>
                <p className="text-sm font-medium text-ink">
                  No notifications yet
                </p>
                <p className="text-xs text-muted mt-1">
                  We&apos;ll let you know when something happens.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`group relative border-b border-gray-100 dark:border-green-500/5 hover:bg-gray-50 dark:hover:bg-white/5 transition ${
                    !(n.read ?? n.is_read) ? "bg-green-50/40 dark:bg-leaf/5" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className="w-full text-left p-4 active:scale-[0.99] transition-transform"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-base ${
                          typeColors[n.type] || typeColors.info
                        }`}
                      >
                        {typeIcons[n.type] || "🔔"}
                      </div>

                      <div className="flex-1 min-w-0 pr-16">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-sm text-ink">
                            {cleanNotifText(n.title)}
                          </p>
                          {!(n.read ?? n.is_read) && (
                            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-leaf mt-1.5" />
                          )}
                        </div>
                        <p className="text-sm text-muted mt-1 leading-snug">
                          {cleanNotifText(n.message)}
                        </p>
                        <p className="text-xs text-muted mt-2">
                          {timeAgo(n.created_at)}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeNotification(n.id);
                    }}
                    aria-label="Delete"
                    title="Delete"
                    className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-lg bg-surface shadow-sm border border-line hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="block p-3 text-center text-sm font-semibold text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-leaf/10 border-t border-gray-100 dark:border-green-500/10 transition"
            >
              View all notifications →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}