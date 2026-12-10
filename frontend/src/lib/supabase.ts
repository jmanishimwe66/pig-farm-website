import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/** Isolated storage key so admin auth does not clash with other Supabase apps on the same origin. */
export const ADMIN_AUTH_STORAGE_KEY = "strong-livestock-admin-auth"

export function isSupabaseConfigured() {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return Boolean(url && key && url.length > 8 && key.length > 8)
}

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null
  if (!client) {
    client = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: ADMIN_AUTH_STORAGE_KEY,
      },
    })
  }
  return client
}

export function isSessionExpired(session: { expires_at?: number } | null | undefined): boolean {
  if (!session?.expires_at) return true
  return session.expires_at * 1000 <= Date.now()
}