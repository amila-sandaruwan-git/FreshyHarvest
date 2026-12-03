// app/admin/page.js

"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  approveFarmer,
  rejectFarmer,
  deleteUserCompletely,
  sendAdminMessage,
} from "./actions";
import AdminDocLink from "@/components/AdminDocLink";

export default function AdminDashboard() {
  const supabase = createClient();

  const [farmers, setFarmers] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [actionLoading, setActionLoading] = useState(null);

  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // 1. Load Admin Data & Listen for Logout
  useEffect(() => {
    let isMounted = true;

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        window.location.href = "/";
      }
    });

    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href = "/"; return; }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        alert("Access Denied.");
        window.location.href = "/";
        return;
      }

      const { data: pending } = await supabase
        .from("profiles")
        .select("*, farm_details(*)")
        .eq("role", "farmer")
        .eq("status", "pending");

      const { data: allUsers } = await supabase.from("profiles").select("*");

      if (isMounted) {
        setFarmers(pending || []);
        setUsers(allUsers || []);
        setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  // 2. Real-Time Messaging Logic
  useEffect(() => {
    if (!selectedUser) return;

    const fetchMessages = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${user.id},receiver_id.eq.${selectedUser.id}),and(sender_id.eq.${selectedUser.id},receiver_id.eq.${user.id})`
        )
        .order("created_at", { ascending: true });

      setMessages(data || []);
      scrollToBottom();
    };

    fetchMessages();

    const channel = supabase
      .channel(`chat_${selectedUser.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const newMsg = payload.new;
          if (
            newMsg.receiver_id === selectedUser.id ||
            newMsg.sender_id === selectedUser.id
          ) {
            setMessages((prev) => [...prev, newMsg]);
            scrollToBottom();
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [selectedUser, supabase]);

  // 3. Handlers
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const msgContent = newMessage;
    setNewMessage("");

    const { data: { user } } = await supabase.auth.getUser();
    await sendAdminMessage(user.id, selectedUser.id, msgContent);
    scrollToBottom();
  };

  const handleApprove = async (id, email) => {
    setActionLoading(id);
    await approveFarmer(id, email);
    setRefreshKey((p) => p + 1);
    setActionLoading(null);
  };

  const handleReject = async (id, email) => {
    setActionLoading(id);
    await rejectFarmer(id, email);
    setRefreshKey((p) => p + 1);
    setActionLoading(null);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this user completely?")) {
      await deleteUserCompletely(id);
      setRefreshKey((p) => p + 1);
    }
  };

  if (loading)
    return (
      <div className="p-10 text-center text-gray-500">Loading Dashboard...</div>
    );

  return (
    <div className="p-8 max-w-7xl mx-auto font-sans min-h-screen flex flex-col">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        Admin Dashboard
      </h1>

      {/* Tabs */}
      <div className="flex gap-4 border-b mb-6 dark:border-gray-700">
        <button
          onClick={() => { setActiveTab("pending"); setSelectedUser(null); }}
          className={`pb-2 px-2 transition-colors ${
            activeTab === "pending"
              ? "border-b-2 border-green-600 font-bold text-green-600"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          Pending Farmers ({farmers.length})
        </button>
        <button
          onClick={() => { setActiveTab("users"); setSelectedUser(null); }}
          className={`pb-2 px-2 transition-colors ${
            activeTab === "users"
              ? "border-b-2 border-green-600 font-bold text-green-600"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          All Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab("messages")}
          className={`pb-2 px-2 transition-colors ${
            activeTab === "messages"
              ? "border-b-2 border-green-600 font-bold text-green-600"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          Messages
        </button>
      </div>

      {/* Pending Farmers Tab */}
      {activeTab === "pending" && (
        <div className="space-y-4">
          {farmers.length === 0 && (
            <p className="text-gray-500">No pending farmers to review.</p>
          )}
          {farmers.map((farmer) => {
            const fd = farmer.farm_details?.[0];
            return (
              <div
                key={farmer.id}
                className="border p-5 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 shadow-sm"
              >
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                  {fd?.farm_name || "Unknown Farm"}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Name:</strong> {fd?.full_name} | <strong>Email:</strong> {farmer.email}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Phone:</strong> {fd?.phone}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Location:</strong> {fd?.location}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Produce:</strong> {fd?.produce}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>NIC:</strong> {fd?.nic_number || "—"}
                </p>
                {fd?.land_size && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <strong>Land:</strong> {fd.land_size} ({fd.land_ownership || "—"})
                  </p>
                )}

                {/* Document links */}
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <AdminDocLink path={fd?.nic_front_path} label="NIC Front" />
                  <AdminDocLink path={fd?.nic_back_path} label="NIC Back" />
                  <AdminDocLink path={fd?.land_doc_path} label="Land Document" />
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleApprove(farmer.id, farmer.email)}
                    disabled={actionLoading === farmer.id}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading === farmer.id ? "Approving..." : "Approve"}
                  </button>
                  <button
                    onClick={() => handleReject(farmer.id, farmer.email)}
                    disabled={actionLoading === farmer.id}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading === farmer.id ? "Rejecting..." : "Reject"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* All Users Tab */}
      {activeTab === "users" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <th className="p-3 text-sm text-gray-600 dark:text-gray-300">Email</th>
                <th className="p-3 text-sm text-gray-600 dark:text-gray-300">Role</th>
                <th className="p-3 text-sm text-gray-600 dark:text-gray-300">Status</th>
                <th className="p-3 text-sm text-gray-600 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <td className="p-3 text-sm text-gray-900 dark:text-gray-100">{u.email}</td>
                  <td className="p-3 text-sm capitalize text-gray-700 dark:text-gray-300">{u.role}</td>
                  <td className="p-3 text-sm capitalize">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        u.status === "active"
                          ? "bg-green-100 text-green-700"
                          : u.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.status || "active"}
                    </span>
                  </td>
                  <td className="p-3 flex gap-3">
                    <button
                      onClick={() => { setSelectedUser(u); setActiveTab("messages"); }}
                      className="text-blue-600 hover:underline text-sm font-medium"
                    >
                      Message
                    </button>
                    {u.role !== "admin" && (
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="text-red-600 hover:underline text-sm font-medium"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Real-Time Messages Tab */}
      {activeTab === "messages" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-[500px]">
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800 shadow-sm">
            <div className="p-3 bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700 font-semibold text-sm text-gray-700 dark:text-gray-300">
              Select a user to chat
            </div>
            <div className="overflow-y-auto max-h-[600px]">
              {users
                .filter((u) => u.role !== "admin")
                .map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className={`w-full text-left p-3 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition ${
                      selectedUser?.id === u.id
                        ? "bg-green-50 dark:bg-green-900/30 border-l-4 border-green-500"
                        : ""
                    }`}
                  >
                    <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                      {u.full_name || u.email}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">{u.role}</p>
                  </button>
                ))}
            </div>
          </div>

          <div className="md:col-span-2 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col bg-white dark:bg-gray-800 h-[600px] shadow-sm">
            {selectedUser ? (
              <>
                <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-between items-center rounded-t-xl">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {selectedUser.full_name || "User"}
                    </h3>
                    <p className="text-xs text-gray-500">{selectedUser.email}</p>
                  </div>
                  <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-green-600 dark:text-green-400">
                      Live Chat
                    </span>
                  </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50/50 dark:bg-gray-900/20">
                  {messages.length === 0 && (
                    <p className="text-center text-gray-400 text-sm mt-10">
                      No messages yet. Say hello!
                    </p>
                  )}
                  {messages.map((msg) => {
                    const isAdminMsg = msg.sender_id !== selectedUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isAdminMsg ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] p-3 rounded-2xl text-sm shadow-sm ${
                            isAdminMsg
                              ? "bg-green-600 text-white rounded-br-none"
                              : "bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none border border-gray-100 dark:border-gray-600"
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t dark:border-gray-700 flex gap-2 bg-white dark:bg-gray-800 rounded-b-xl"
                >
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition"
                  />
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!newMessage.trim()}
                  >
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <span className="text-5xl mb-3">💬</span>
                <p className="text-lg font-medium">Select a user to start messaging</p>
                <p className="text-sm mt-1">Messages will appear here in real-time.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}