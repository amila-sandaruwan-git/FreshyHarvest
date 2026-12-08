"use client";
// File: components/ProductComments.js
// Purpose: UI component: ProductComments.
// What this code does: Reusable UI component used by pages/layouts for ProductComments functionality.
// components/ProductComments.js
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { requireAuth } from "@/lib/require-auth";

export default function ProductComments({ productId, farmerId }) {
  const supabase = createClient();
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  const fetchComments = useCallback(async () => {
    const { data } = await supabase
      .from("comments")
      .select("*, profiles(full_name)")
      .eq("product_id", productId)
      .order("created_at", { ascending: true });
    setComments(data || []);
  }, [supabase, productId]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data } = await supabase
        .from("comments")
        .select("*, profiles(full_name)")
        .eq("product_id", productId)
        .order("created_at", { ascending: true });
      if (!cancelled) setComments(data || []);
    }
    load();
    return () => { cancelled = true; };
  }, [supabase, productId]);

  const post = async (parentId = null) => {
    if (!requireAuth(user)) return;
    if (!text.trim()) return;
    await supabase.from("comments").insert({
      product_id: productId,
      user_id: user.id,
      parent_id: parentId,
      content: text.trim(),
    });
    setText("");
    await fetchComments();
  };

  const topLevel = comments.filter((c) => !c.parent_id);

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink mb-4">Comments</h2>
      {topLevel.length === 0 && <p className="text-sm text-muted">No comments yet.</p>}
      <div className="space-y-3">
        {topLevel.map((c) => (
          <div key={c.id} className="p-3 rounded-xl bg-surface border border-line">
            <p className="text-sm font-semibold text-ink">{c.profiles?.full_name || "User"}</p>
            <p className="text-sm text-ink/80 mt-1">{c.content}</p>
            {comments.filter((r) => r.parent_id === c.id).map((r) => (
              <div key={r.id} className="ml-4 mt-2 p-2 rounded-lg bg-leaf/5 border-l-2 border-leaf">
                <p className="text-xs font-semibold text-leaf">Farmer reply</p>
                <p className="text-sm text-ink/80">{r.content}</p>
              </div>
            ))}
            {user?.id === farmerId && (
              <ReplyBox onReply={(txt) => { setText(txt); post(c.id); }} />
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={user ? "Write a comment..." : "Sign in to comment"}
          className="flex-1 px-3 py-2 rounded-xl border border-line bg-paper text-ink text-sm"
        />
        <button onClick={() => post(null)} className="px-4 py-2 rounded-xl bg-leaf text-on-leaf text-sm font-semibold hover:bg-leaf-strong">
          Post
        </button>
      </div>
    </div>
  );
}

function ReplyBox({ onReply }) {
  const [val, setVal] = useState("");
  return (
    <div className="mt-2 flex gap-2">
      <input
        value={val} onChange={(e) => setVal(e.target.value)}
        placeholder="Reply as farmer..."
        className="flex-1 px-3 py-1.5 rounded-lg border border-leaf/30 bg-white text-ink text-xs"
      />
      <button onClick={() => { onReply(val); setVal(""); }} className="px-3 py-1.5 rounded-lg bg-leaf text-on-leaf text-xs font-semibold">
        Reply
      </button>
    </div>
  );
}