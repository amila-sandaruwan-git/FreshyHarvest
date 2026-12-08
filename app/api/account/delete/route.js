// File: app/api/account/delete/route.js
// Purpose: Account delete API.
// What this code does: Handles a backend API request for this route (reads input, talks to Supabase/DB, returns JSON response).

// Deletes the currently authenticated user account (and related cleanup).

import { NextResponse } from "next/server";
import { createClient } from "@/backend/db/supabase-server";
import { supabaseAdmin } from "@/backend/db/supabase-admin";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Best-effort cleanup of user-owned rows (ignore missing tables/columns).
    const uid = user.id;
    const tables = [
      { table: "notifications", col: "user_id" },
      { table: "wishlist", col: "user_id" },
      { table: "cart_items", col: "user_id" },
      { table: "addresses", col: "user_id" },
      { table: "product_views", col: "viewer_id" },
    ];
    for (const t of tables) {
      try { await supabaseAdmin.from(t.table).delete().eq(t.col, uid); } catch {}
    }
    try { await supabaseAdmin.from("profiles").delete().eq("id", uid); } catch {}

    const { error } = await supabaseAdmin.auth.admin.deleteUser(uid);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Failed to delete account." }, { status: 500 });
  }
}
