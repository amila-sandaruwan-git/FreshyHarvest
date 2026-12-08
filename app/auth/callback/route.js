// File: app/auth/callback/route.js
// Purpose: Auth callback route.
// What this code does: Handles Supabase auth callback, exchanges code/session, then redirects the user.

// Handles Supabase auth callback and redirects user after login/oauth.

// app/auth/callback/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/backend/db/supabase-server";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }

    console.error("Auth callback error:", error.message);
  }

  return NextResponse.redirect(`${origin}/?auth_error=1`);
}