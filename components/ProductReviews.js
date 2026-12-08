"use client";
// File: components/ProductReviews.js
// Purpose: UI component: ProductReviews.
// What this code does: Reusable UI component used by pages/layouts for ProductReviews functionality.
// components/ProductReviews.js

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { requireAuth } from "@/lib/require-auth";

export default function ProductReviews({ productId }) {
  const supabase = createClient();
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editRating, setEditRating] = useState(0);
  const [editHover, setEditHover] = useState(0);
  const [editComment, setEditComment] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const load = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*, profiles(full_name)")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    setReviews(data || []);
  };

  useEffect(() => {
    let cancelled = false;
    async function go() {
      const { data } = await supabase
        .from("reviews")
        .select("*, profiles(full_name)")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      if (!cancelled) setReviews(data || []);
    }
    if (productId) go();
    return () => {
      cancelled = true;
    };
  }, [productId, supabase]);

  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

  const myReview = user ? reviews.find((r) => r.user_id === user.id) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!requireAuth(user)) return;
    if (rating < 1) return setError("Please pick a star rating.");
    setError("");
    setSaving(true);

    const payload = {
      product_id: productId,
      user_id: user.id,
      rating,
      comment: comment.trim(),
    };

    const { error: err } = myReview
      ? await supabase.from("reviews").update({ rating, comment: comment.trim() }).eq("id", myReview.id)
      : await supabase.from("reviews").insert(payload);

    if (err) {
      setError(err.message);
    } else {
      setComment("");
      setRating(0);
      await load();
    }
    setSaving(false);
  };

  const startEdit = () => {
    if (!myReview) return;
    setEditRating(myReview.rating);
    setEditComment(myReview.comment || "");
    setEditError("");
    setEditOpen(true);
  };

  const closeEdit = () => {
    if (editSaving) return;
    setEditOpen(false);
    setEditError("");
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!requireAuth(user) || !myReview) return;
    if (editRating < 1) return setEditError("Please pick a star rating.");
    setEditError("");
    setEditSaving(true);

    const { error: err } = await supabase
      .from("reviews")
      .update({ rating: editRating, comment: editComment.trim() })
      .eq("id", myReview.id);

    if (err) {
      setEditError(err.message);
    } else {
      setEditOpen(false);
      await load();
    }
    setEditSaving(false);
  };

  useEffect(() => {
    if (!editOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !editSaving) setEditOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editOpen, editSaving]);

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink mb-1">Reviews</h2>
      <div className="flex items-center gap-2 text-sm text-muted mb-6">
        <span className="text-lg text-amber-500">{"★".repeat(Math.round(avg))}{"☆".repeat(5 - Math.round(avg))}</span>
        <span className="font-semibold text-ink">{avg.toFixed(1)}</span>
        <span>({reviews.length} {reviews.length === 1 ? "review" : "reviews"})</span>
      </div>

      {/* Write review (hidden after user has reviewed) */}
      {!myReview && (
        <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-2xl p-5 mb-6">
          <p className="font-semibold text-ink mb-2">Write a review</p>

          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                className="text-2xl transition-transform hover:scale-110"
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
              >
                <span className={(hover || rating) >= n ? "text-amber-500" : "text-line"}>★</span>
              </button>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was the produce? Was it fresh?"
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf resize-none"
          />

          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}

          <div className="mt-3 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl font-semibold text-on-leaf bg-leaf hover:bg-leaf-strong disabled:opacity-60"
            >
              {saving ? "Saving..." : "Submit review"}
            </button>
          </div>
          {!user && (
            <p className="text-xs text-muted mt-2">You need to sign in to leave a review.</p>
          )}
        </form>
      )}

      {/* List */}
      {reviews.length === 0 ? (
        <p className="text-sm text-muted">No reviews yet. Be the first!</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => {
            const isMine = user?.id === r.user_id;
            return (
              <div key={r.id} className="bg-surface border border-line rounded-xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">{r.profiles?.full_name || "User"}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-500 text-sm">
                      {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                    </span>
                    {isMine && (
                      <button
                        type="button"
                        onClick={startEdit}
                        className="text-xs font-semibold text-leaf hover:underline"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </div>
                {r.comment && <p className="text-sm text-ink/80 mt-2">{r.comment}</p>}
                <p className="text-xs text-muted mt-2">
                  {new Date(r.created_at).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => !editSaving && setEditOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-line bg-surface p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-display font-bold text-ink">Edit your review</h3>
              <button
                type="button"
                onClick={() => !editSaving && setEditOpen(false)}
                className="text-muted hover:text-ink"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSave}>
              <div className="flex items-center gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEditRating(n)}
                    onMouseEnter={() => setEditHover(n)}
                    onMouseLeave={() => setEditHover(0)}
                    className="text-2xl transition-transform hover:scale-110"
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  >
                    <span className={(editHover || editRating) >= n ? "text-amber-500" : "text-line"}>★</span>
                  </button>
                ))}
              </div>

              <textarea
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                placeholder="How was the produce? Was it fresh?"
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-line bg-paper text-ink focus:ring-2 focus:ring-leaf resize-none"
              />

              {editError && <p className="text-sm text-red-600 mt-2">{editError}</p>}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => !editSaving && setEditOpen(false)}
                  className="px-4 py-2.5 rounded-xl font-semibold text-ink border border-line hover:border-leaf"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="px-5 py-2.5 rounded-xl font-semibold text-on-leaf bg-leaf hover:bg-leaf-strong disabled:opacity-60"
                >
                  {editSaving ? "Saving..." : "Update review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}