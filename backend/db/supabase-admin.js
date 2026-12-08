// File: lib/supabase-admin.js
// Purpose: Supabase admin client.
// What this code does: Database/Supabase helper for server-side access.
import { createClient } from '@supabase/supabase-js'

// NEVER expose this client to the frontend! Only use in Server Actions/API routes.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)