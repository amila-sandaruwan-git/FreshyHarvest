"use client";
// File: app/notifications/page.js
// Purpose: Notifications page.
// What this code does: Renders the notifications page UI and handles its data/loading/interaction logic.
// app/notifications/page.js


import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

function cleanNotifText(str) {
  return String(str || "")
    .replace(/[🌾🎉🌿✅]/g, "")
    .replace(/s{2,}/g, " ")
    .trim();
}

export default function NotificationsPage() {
  const { user, supabase } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setNotifications(data ?? []);
      setLoading(false);
    };
    load();

    const channel = supabase
      .channel("notifications-page")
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

    return () => supabase.removeChannel(channel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const markRead = async (id) => {
    let { error } = await supabase.from("notifications").update({ read: true }).eq("id", id);
    if (error) await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true, is_read: true } : n))
    );
  };

  const remove = async (id) => {
    await supabase.from("notifications").delete().eq("id", id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = async () => {
    if (!confirm("Delete all notifications?")) return;
    await supabase.from("notifications").delete().eq("user_id", user.id);
    setNotifications([]);
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">🔔</div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Sign in to see notifications
        </h1>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-green-600 text-white rounded-xl font-semibold"
        >
          Go Home
        </Link>
      </div>
    );
  }

  const timeAgo = (date) => {
    const s = Math.floor((new Date() - new Date(date)) / 1000);
    if (s < 60) return "Just now";
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          Notifications
        </h1>
        {notifications.length > 0 && (
          <button
            onClick={clearAll}
            className="text-sm text-red-600 dark:text-red-400 font-semibold hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔔</div>
          <p className="font-semibold text-gray-900 dark:text-white">
            All caught up!
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            No notifications right now.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`group p-4 rounded-2xl border transition ${
                !(n.read ?? n.is_read)
                  ? "bg-green-50 dark:bg-green-500/5 border-green-200 dark:border-green-500/20"
                  : "bg-white dark:bg-white/5 border-gray-100 dark:border-green-500/10"
              }`}
            >
              <button
                type="button"
                onClick={async () => {
                  if (!(n.read ?? n.is_read)) await markRead(n.id);
                  const href = n.link || (n.order_id ? `/order/${n.order_id}` : null);
                  if (href) router.push(href);
                }}
                className="w-full text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-500/15 flex items-center justify-center text-lg flex-shrink-0">
                    {n.type === "success"
                      ? "✅"
                      : n.type === "order"
                      ? "📦"
                      : n.type === "warning"
                      ? "⚠️"
                      : "🔔"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {cleanNotifText(n.title)}
                      </p>
                      {!(n.read ?? n.is_read) && (
                        <span className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {cleanNotifText(n.message)}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                      {timeAgo(n.created_at)}
                    </p>
                  </div>
                </div>
              </button>
              <div className="flex items-center gap-2 mt-3">
                {!(n.read ?? n.is_read) && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="text-xs font-semibold text-green-600 dark:text-green-400 hover:underline"
                  >
                    Mark as read
                  </button>
                )}
                <button
                  onClick={() => remove(n.id)}
                  className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}