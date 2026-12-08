// File: proxy.js
// Purpose: Next.js proxy/middleware entry.
// What this code does: Middleware/proxy entry that runs on requests (used for auth/session handling).

// Proxy/middleware entry used to refresh Supabase auth session/cookies on requests.

// proxy.js (renamed from middleware.js)
import { updateSession } from "@/backend/db/supabase-middleware";

export async function proxy(request) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};