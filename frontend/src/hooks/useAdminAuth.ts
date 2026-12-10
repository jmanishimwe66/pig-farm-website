import { useCallback, useEffect, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { getSupabase, isSessionExpired, isSupabaseConfigured } from "../lib/supabase.ts"

type AdminAuthState = {
  configured: boolean
  loading: boolean
  session: Session | null
  user: User | null
  isAdmin: boolean
  sessionExpiresAt: number | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

async function resolveAdminRole(user: User): Promise<boolean> {
  const supabase = getSupabase()
  if (!supabase) return false

  await supabase.rpc("ensure_user_profile").then(({ error }) => {
    if (error && !error.message.includes("Could not find the function")) {
      console.warn("ensure_user_profile:", error.message)
    }
  })

  const { data: rpcFlag, error: rpcError } = await supabase.rpc("is_admin")
  if (!rpcError && rpcFlag === true) return true

  const { data, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
  if (error || !data) return false
  return data.role === "admin"
}

/** Drops non-admin or expired Supabase sessions on the admin dashboard. */
async function enforceAdminSession(
  session: Session | null,
): Promise<{ session: Session | null; isAdmin: boolean }> {
  const supabase = getSupabase()
  if (!supabase || !session?.user || isSessionExpired(session)) {
    if (supabase && session) await supabase.auth.signOut()
    return { session: null, isAdmin: false }
  }

  const isAdmin = await resolveAdminRole(session.user)
  if (!isAdmin) {
    await supabase.auth.signOut()
    return { session: null, isAdmin: false }
  }

  return { session, isAdmin: true }
}

export function useAdminAuth(): AdminAuthState {
  const configured = isSupabaseConfigured()
  const [loading, setLoading] = useState(configured)
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  const applySession = useCallback(async (next: Session | null) => {
    const result = await enforceAdminSession(next)
    setSession(result.session)
    setIsAdmin(result.isAdmin)
    return result
  }, [])

  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function init() {
      if (!supabase) return
      const { data, error } = await supabase.auth.getSession()
      if (cancelled) return
      if (error) console.warn("admin session:", error.message)
      await applySession(data.session)
      setLoading(false)
    }

    void init()

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT") {
        setSession(null)
        setIsAdmin(false)
        return
      }
      void applySession(nextSession)
    })

    function onVisible() {
      if (document.visibilityState !== "visible" || !supabase) return
      void supabase.auth.getSession().then(({ data }) => applySession(data.session))
    }
    document.addEventListener("visibilitychange", onVisible)

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [applySession])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const supabase = getSupabase()
      if (!supabase) throw new Error("Supabase is not configured")

      const loginEmail = email.trim()
      if (!loginEmail || password.length < 6) {
        throw new Error("Enter a valid email and password (at least 6 characters).")
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password })
      if (error) {
        throw new Error("Invalid email or password.")
      }

      const result = await enforceAdminSession(data.session)
      if (!result.isAdmin) {
        throw new Error(
          "This account is not authorized for admin access. Use an admin user (profiles.role = admin) in Supabase.",
        )
      }

      setSession(result.session)
      setIsAdmin(true)
    },
    [],
  )

  const signOut = useCallback(async () => {
    const supabase = getSupabase()
    if (!supabase) return
    await supabase.auth.signOut()
    setSession(null)
    setIsAdmin(false)
  }, [])

  const sessionExpiresAt = session?.expires_at ? session.expires_at * 1000 : null

  return {
    configured,
    loading,
    session,
    user: session?.user ?? null,
    isAdmin,
    sessionExpiresAt,
    signIn,
    signOut,
  }
}