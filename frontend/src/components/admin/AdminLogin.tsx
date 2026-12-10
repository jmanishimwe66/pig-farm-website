import { useState, type FormEvent } from "react"
import Lock from "lucide-react/icons/lock"
import { FARM_NAME } from "../../data.ts"
import { goToView } from "../../navigation.ts"
import { primaryButtonClass } from "../../ui.ts"

const adminFieldClass =
  "mt-1.5 w-full rounded-lg border border-white/20 bg-white/5 px-3.5 py-2.5 text-sm text-white transition duration-300 placeholder:text-white/35 focus-visible:border-ochre focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre/30"

type AdminLoginProps = {
  onSignIn: (email: string, password: string) => Promise<void>
  onSignOut?: () => void
  notAdmin?: boolean
}

export function AdminLogin({ onSignIn, onSignOut, notAdmin }: AdminLoginProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await onSignIn(email.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f1a14] px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#13261c] p-8 text-white shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-ochre">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold leading-tight">Admin sign-in</h1>
            <p className="text-sm text-white/60">{FARM_NAME}</p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-white/65">
          Sign in with your admin account. Access is verified with Supabase Auth and your admin role in the database.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-white/90">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={adminFieldClass}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-white/90">Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={adminFieldClass}
              minLength={6}
              required
            />
          </label>
          {error ? (
            <p className="text-sm text-red-300" role="alert">
              {error}
            </p>
          ) : null}
          {notAdmin ? (
            <div className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              <p>Your session is not an admin session. Sign in with an authorized account.</p>
              {onSignOut ? (
                <button type="button" onClick={onSignOut} className="mt-2 font-semibold text-ochre underline">
                  Clear session
                </button>
              ) : null}
            </div>
          ) : null}
          <button type="submit" disabled={loading} className={`${primaryButtonClass} w-full disabled:opacity-60`}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-white/45">
          Session is stored securely in this browser and refreshed automatically while you work.
        </p>

        <button
          type="button"
          onClick={() => goToView("home")}
          className="mt-4 w-full text-center text-sm font-medium text-white/55 transition hover:text-ochre"
        >
          Back to website
        </button>
      </div>
    </div>
  )
}