// File: lib/supabase/client.js
// Purpose: Supabase browser client.
// What this code does: Supabase client/helper used to connect to Supabase.
// lib/supabase/client.js

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}