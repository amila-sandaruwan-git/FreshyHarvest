"use client";
// File: app/admin/page.js
// Purpose: Admin dashboard page.
// What this code does: Renders the admin page UI and handles its data/loading/interaction logic.

// Admin dashboard: approve/reject farmers, manage users, and send messages (single/bulk).

// app/admin/page.js

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  approveFarmer,
  rejectFarmer,
  deleteUserCompletely,
  sendAdminMessage,
  sendBulkAdminMessage,
} from "@/backend/actions/admin.actions";
import AdminDocLink from "@/components/AdminDocLink";

export default function AdminDashboard() {
  // Initialize Supabase client for the browser
  const supabase = createClient();

  // --- Core Data States ---
  const [farmers, setFarmers] = useState([]); // List of farmers with status 'pending'
  const [users, setUsers] = useState([]); // List of all users (farmers, consumers, admins)
  const [activeTab, setActiveTab] = useState("pending"); // Controls which tab is currently visible
  const [loading, setLoading] = useState(true); // Prevents rendering until data is ready
  const [refreshKey, setRefreshKey] = useState(0); // Used to force a re-fetch of data (e.g., after approving a farmer)

  // --- Action States ---
  const [actionLoading, setActionLoading] = useState(null); // Tracks which user ID is currently being processed (approve/reject)

  // --- Single Chat States ---
  const [selectedUser, setSelectedUser] = useState(null); // The user currently open in the chat window
  const [messages, setMessages] = useState([]); // Messages between the admin and the selected user
  const [newMessage, setNewMessage] = useState(""); // Input field for the chat
  const messagesEndRef = useRef(null); // Used to auto-scroll to the latest message

  // --- Bulk Messaging States ---
  const [messageMode, setMessageMode] = useState("single"); // Options: single | selected | buyers | sellers | all
  const [selectedIds, setSelectedIds] = useState([]); // Array of user IDs checked for bulk messaging
  const [bulkMessage, setBulkMessage] = useState(""); // The text for the bulk message
  const [bulkSending, setBulkSending] = useState(false); // Loading state for sending bulk messages
  const [bulkStatus, setBulkStatus] = useState(""); // Success or error message displayed after bulk send

  // Helper function to smoothly scroll to the bottom of the chat window
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // --- Effect 1: Load Admin Data & Auth Protection ---
  useEffect(() => {
    let isMounted = true;

    // Listen for sign-out events and redirect if the session drops
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        window.location.href = "/";
      }
    });

    async function loadData() {
      // 1. Verify user is logged in
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href = "/"; return; }

      // 2. Verify user has 'admin' role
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

      // 3. Fetch farmers with 'pending' status (along with their farm details)
      const { data: pending } = await supabase
        .from("profiles")
        .select("*, farm_details(*)")
        .eq("role", "farmer")
        .eq("status", "pending");

      // 4. Fetch all users for the "All Users" tab
      const { data: allUsers } = await supabase.from("profiles").select("*");

      // 5. Update state only if component hasn't unmounted
      if (isMounted) {
        setFarmers(pending || []);
        setUsers(allUsers || []);
        setLoading(false);
      }
    }

    loadData();

    // Cleanup listener on unmount
    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]); // Re-runs whenever refreshKey changes (e.g., after approval)

  // --- Effect 2: Load Chat Messages & Subscribe to Realtime ---
  useEffect(() => {
    // Only run if a user is selected and we're in single-chat mode
    if (!selectedUser || messageMode !== "single") return;

    // Fetch initial messages between admin and the selected user
    const fetchMessages = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("messages")
        .select("*")
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${selectedUser.id}),and(sender_id.eq.${selectedUser.id},receiver_id.eq.${user.id})`)
        .order("created_at", { ascending: true });

      setMessages(data || []);
      scrollToBottom();
    };

    fetchMessages();

    // Subscribe to realtime inserts for messages
    const channel = supabase
      .channel(`chat_${selectedUser.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const newMsg = payload.new;
          // If the new message involves the currently open chat, add it to state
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

    // Cleanup channel on unmount or when switching users
    return () => supabase.removeChannel(channel);
  }, [selectedUser, supabase, messageMode]);

  // --- Action Handlers ---

  // Send a message in the single chat
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const msgContent = newMessage;
    setNewMessage(""); // Clear input immediately

    const { data: { user } } = await supabase.auth.getUser();
    await sendAdminMessage(user.id, selectedUser.id, msgContent);
    scrollToBottom();
  };

  // Toggle a user checkbox for bulk messaging
  const toggleSelect = (id) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  // Helper to get the actual list of recipients based on the current message mode
  const getRecipients = () => {
    const nonAdmins = users.filter((u) => u.role !== "admin");
    if (messageMode === "buyers") return nonAdmins.filter((u) => ["user","buyer","consumer"].includes(u.role));
    if (messageMode === "sellers") return nonAdmins.filter((u) => u.role === "farmer");
    if (messageMode === "all") return nonAdmins;
    if (messageMode === "selected") return nonAdmins.filter((u) => selectedIds.includes(u.id));
    return selectedUser ? [selectedUser] : [];
  };

  // Send a bulk message to the selected group
  const handleBulkSend = async (e) => {
    e.preventDefault();
    const text = bulkMessage.trim();
    if (!text) return;
    const recipients = getRecipients();
    if (recipients.length === 0) {
      setBulkStatus("Select at least one recipient.");
      return;
    }
    setBulkSending(true);
    setBulkStatus("");
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await sendBulkAdminMessage(user.id, recipients.map((r) => r.id), text);
      setBulkMessage("");
      setBulkStatus(`Message sent to ${recipients.length} user(s).`);
      if (messageMode === "selected") setSelectedIds([]);
    } catch (err) {
      setBulkStatus(err?.message || "Failed to send messages.");
    } finally {
      setBulkSending(false);
    }
  };

  // Approve a pending farmer
  const handleApprove = async (id, email) => {
    setActionLoading(id);
    await approveFarmer(id, email);
    setRefreshKey((p) => p + 1); // Refresh data
    setActionLoading(null);
  };

  // Reject a pending farmer
  const handleReject = async (id, email) => {
    setActionLoading(id);
    await rejectFarmer(id, email);
    setRefreshKey((p) => p + 1); // Refresh data
    setActionLoading(null);
  };

  // Delete a user completely
  const handleDelete = async (id) => {
    if (confirm("Delete this user completely?")) {
      await deleteUserCompletely(id);
      setRefreshKey((p) => p + 1); // Refresh data
    }
  };

  // --- Derived Data for Rendering ---
  const nonAdminUsers = users.filter((u) => u.role !== "admin");
  const buyerCount = nonAdminUsers.filter((u) => ["user","buyer","consumer"].includes(u.role)).length;
  const sellerCount = nonAdminUsers.filter((u) => u.role === "farmer").length;
  const recipients = getRecipients(); // Current bulk message targets

  // Show loading screen while initial data is fetching
  if (loading) {
    return <div className="min-h-screen bg-paper flex items-center justify-center text-muted">Loading Dashboard...</div>;
  }

  // --- Render UI ---
  return (
    <div className="min-h-screen bg-paper pb-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header & Summary Cards */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Admin</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Admin Dashboard</h1>
          <p className="mt-2 text-muted">Manage farmers, users, and messages from one place.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-sm text-muted">Pending farmers</p>
              <p className="mt-1 text-2xl font-bold text-ink">{farmers.length}</p>
            </div>
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-sm text-muted">Buyers / Consumers</p>
              <p className="mt-1 text-2xl font-bold text-ink">{buyerCount}</p>
            </div>
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-sm text-muted">Sellers</p>
              <p className="mt-1 text-2xl font-bold text-ink">{sellerCount}</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3">
          {[
            { id: "pending", label: `Pending Farmers (${farmers.length})` },
            { id: "users", label: `All Users (${users.length})` },
            { id: "messages", label: "Messages" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); if (tab.id !== "messages") setSelectedUser(null); }}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === tab.id ? "bg-[#163a24] text-white" : "bg-surface border border-line text-ink hover:bg-paper"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Pending Farmers */}
        {activeTab === "pending" && (
          <div className="mt-6 space-y-4">
            {farmers.length === 0 && (
              <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted">No pending farmers to review.</div>
            )}
            {farmers.map((farmer) => {
              const fd = farmer.farm_details?.[0];
              return (
                <div key={farmer.id} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">{fd?.farm_name || "Unknown Farm"}</h3>
                      <div className="mt-3 grid gap-1 text-sm text-muted sm:grid-cols-2 sm:gap-x-8">
                        <p><span className="font-semibold text-ink">Name:</span> {fd?.full_name || "-"}</p>
                        <p><span className="font-semibold text-ink">Email:</span> {farmer.email}</p>
                        <p><span className="font-semibold text-ink">Phone:</span> {fd?.phone || "-"}</p>
                        <p><span className="font-semibold text-ink">Location:</span> {fd?.location || "-"}</p>
                        <p><span className="font-semibold text-ink">Produce:</span> {fd?.produce || "-"}</p>
                        <p><span className="font-semibold text-ink">NIC:</span> {fd?.nic_number || "-"}</p>
                        {fd?.land_size && <p><span className="font-semibold text-ink">Land:</span> {fd.land_size} ({fd.land_ownership || "-"})</p>}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <AdminDocLink path={fd?.nic_front_path} label="NIC Front" />
                        <AdminDocLink path={fd?.nic_back_path} label="NIC Back" />
                        <AdminDocLink path={fd?.land_doc_path} label="Land Document" />
                      </div>
                    </div>
                    <div className="flex gap-3 shrink-0">
                      <button
                        onClick={() => handleApprove(farmer.id, farmer.email)}
                        disabled={actionLoading === farmer.id}
                        className="rounded-xl bg-[#163a24] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0f2d1b] transition disabled:opacity-50"
                      >
                        {actionLoading === farmer.id ? "Working..." : "Approve"}
                      </button>
                      <button
                        onClick={() => handleReject(farmer.id, farmer.email)}
                        disabled={actionLoading === farmer.id}
                        className="rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100 transition disabled:opacity-50 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-300"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: All Users */}
        {activeTab === "users" && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface shadow-sm">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-line bg-paper/70">
                  <th className="p-4 text-sm font-semibold text-ink">Email</th>
                  <th className="p-4 text-sm font-semibold text-ink">Role</th>
                  <th className="p-4 text-sm font-semibold text-ink">Status</th>
                  <th className="p-4 text-sm font-semibold text-ink">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-line last:border-b-0 hover:bg-paper/40">
                    <td className="p-4 text-sm text-ink">{u.email}</td>
                    <td className="p-4 text-sm capitalize text-muted">{u.role}</td>
                    <td className="p-4 text-sm capitalize">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        u.status === "active" ? "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-300"
                        : u.status === "pending" ? "bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                        : "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300"
                      }`}>
                        {u.status || "active"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => { setSelectedUser(u); setMessageMode("single"); setActiveTab("messages"); }}
                          className="text-sm font-semibold text-[#163a24] dark:text-[#9fd3a8] hover:underline"
                        >
                          Message
                        </button>
                        {u.role !== "admin" && (
                          <button onClick={() => handleDelete(u.id)} className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline">
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: Messages */}
        {activeTab === "messages" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            
            {/* LEFT: Recipients List & Mode Selector */}
            <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
              <div className="p-4 border-b border-line bg-paper/70">
                <p className="font-semibold text-ink">Recipients</p>
                <p className="mt-1 text-xs text-muted">Choose one user or send to many.</p>
              </div>

              <div className="p-3 border-b border-line space-y-2">
                <label className="block text-xs font-semibold text-muted uppercase tracking-wide">Send mode</label>
                <select
                  value={messageMode}
                  onChange={(e) => { setMessageMode(e.target.value); setBulkStatus(""); }}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-[#163a24]"
                >
                  <option value="single">Single user (chat)</option>
                  <option value="selected">Selected users</option>
                  <option value="buyers">All buyers / consumers</option>
                  <option value="sellers">All sellers (farmers)</option>
                  <option value="all">All users (buyers + sellers)</option>
                </select>
                {messageMode !== "single" && (
                  <p className="text-xs text-muted">Recipients: <span className="font-semibold text-ink">{recipients.length}</span></p>
                )}
              </div>

              <div className="overflow-y-auto max-h-[520px]">
                {nonAdminUsers.map((u) => {
                  const isSelected = selectedIds.includes(u.id);
                  const isActive = selectedUser?.id === u.id && messageMode === "single";
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        if (messageMode === "selected") toggleSelect(u.id);
                        else { setSelectedUser(u); if (messageMode !== "single") setMessageMode("single"); }
                      }}
                      className={`w-full text-left p-3 border-b border-line last:border-b-0 transition hover:bg-paper/60 ${isActive ? "bg-tint/60" : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        {messageMode === "selected" && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            readOnly
                            className="h-4 w-4 rounded border-line"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm text-ink truncate">{u.full_name || u.email}</p>
                          <p className="text-xs text-muted capitalize">{(u.role === "user" || u.role === "consumer") ? "buyer/consumer" : u.role}</p>
                        </div>
                        {messageMode === "selected" && isSelected && (
                          <span className="text-[10px] font-bold text-leaf bg-tint border border-line px-2 py-0.5 rounded-full">Selected</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Chat Window or Bulk Message Form */}
            <div className="lg:col-span-2 rounded-2xl border border-line bg-surface shadow-sm flex flex-col min-h-[560px] overflow-hidden">
              {messageMode === "single" ? (
                selectedUser ? (
                  <>
                    {/* Chat Header */}
                    <div className="p-4 border-b border-line bg-paper/70 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-ink">{selectedUser.full_name || "User"}</h3>
                        <p className="text-xs text-muted">{selectedUser.email}</p>
                      </div>
                      <span className="inline-flex items-center gap-2 rounded-full bg-tint border border-line px-3 py-1 text-xs font-semibold text-leaf">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        Live chat
                      </span>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-paper/30">
                      {messages.length === 0 && <p className="text-center text-muted text-sm mt-10">No messages yet. Say hello!</p>}
                      {messages.map((msg) => {
                        const isAdminMsg = msg.sender_id !== selectedUser.id;
                        return (
                          <div key={msg.id} className={`flex ${isAdminMsg ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[75%] p-3 rounded-2xl text-sm shadow-sm ${isAdminMsg ? "bg-[#163a24] text-white rounded-br-none" : "bg-surface text-ink rounded-bl-none border border-line"}`}>
                              {msg.content}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={handleSendMessage} className="p-4 border-t border-line flex gap-2 bg-surface">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 border border-line rounded-xl bg-paper text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10 transition"
                      />
                      <button type="submit" className="bg-[#163a24] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#0f2d1b] transition disabled:opacity-50 disabled:cursor-not-allowed" disabled={!newMessage.trim()}>
                        Send
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-muted p-8 text-center">
                    <p className="text-lg font-semibold text-ink">Select a user to start messaging</p>
                    <p className="text-sm mt-1">Or switch mode to send a message to multiple users.</p>
                  </div>
                )
              ) : (
                /* Bulk Message Form */
                <div className="p-6 flex flex-col h-full">
                  <div className="border-b border-line pb-4">
                    <h3 className="font-display text-xl font-bold text-ink">Bulk message</h3>
                    <p className="mt-1 text-sm text-muted">
                      {messageMode === "selected" && "Send to selected users."}
                      {messageMode === "buyers" && "Send to all buyers/consumers."}
                      {messageMode === "sellers" && "Send to all sellers (farmers)."}
                      {messageMode === "all" && "Send to all buyers and sellers."}
                    </p>
                    <p className="mt-2 text-sm text-muted">Recipients: <span className="font-semibold text-ink">{recipients.length}</span></p>
                  </div>

                  <form onSubmit={handleBulkSend} className="mt-4 flex flex-col gap-4 flex-1">
                    <textarea
                      value={bulkMessage}
                      onChange={(e) => setBulkMessage(e.target.value)}
                      rows={8}
                      placeholder="Write your message to send..."
                      className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10 resize-none"
                    />
                    {bulkStatus && <p className="text-sm text-muted">{bulkStatus}</p>}
                    <div className="flex items-center justify-between gap-3 mt-auto">
                      <p className="text-xs text-muted">This will create a message and notification for each recipient.</p>
                      <button
                        type="submit"
                        disabled={bulkSending || !bulkMessage.trim() || recipients.length === 0}
                        className="rounded-xl bg-[#163a24] px-6 py-3 text-sm font-bold text-white hover:bg-[#0f2d1b] transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {bulkSending ? "Sending..." : `Send to ${recipients.length} user(s)`}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}