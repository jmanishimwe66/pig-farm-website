import { useEffect, useState, type FormEvent } from "react"
import MessageCircle from "lucide-react/icons/message-circle"
import {
  normalizeRwandaPhone,
  updateShopSettings,
  whatsappUrl,
  type ShopSettings,
} from "../../lib/shopSettings.ts"
import { compactFieldClass, primaryButtonClass, secondaryButtonClass } from "../../ui.ts"

type AdminShopSettingsPanelProps = {
  settings: ShopSettings
  onSaved: () => Promise<void>
}

export function AdminShopSettingsPanel({ settings, onSaved }: AdminShopSettingsPanelProps) {
  const [phoneDisplay, setPhoneDisplay] = useState(settings.phoneDisplay)
  const [checkoutEnabled, setCheckoutEnabled] = useState(settings.whatsappCheckoutEnabled)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setPhoneDisplay(settings.phoneDisplay)
    setCheckoutEnabled(settings.whatsappCheckoutEnabled)
  }, [settings])

  const preview = normalizeRwandaPhone(phoneDisplay)
  const testLink = whatsappUrl(
    { ...settings, ...preview, whatsappCheckoutEnabled: checkoutEnabled },
    "Hello Strong Livestock — test from admin dashboard",
  )

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setMessage(null)
    try {
      await updateShopSettings({
        phoneDisplay,
        whatsappCheckoutEnabled: checkoutEnabled,
      })
      await onSaved()
      setMessage("Shop contact and WhatsApp settings saved. The storefront updates immediately.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <header>
        <h2 className="font-display text-3xl font-bold text-ink">Shop &amp; WhatsApp</h2>
        <p className="mt-2 text-sm text-muted">
          Contact number used for Call links and <code className="text-ink">wa.me</code> checkout across the site. Stored
          in Supabase (no separate backend).
        </p>
      </header>

      <form onSubmit={submit} className="mt-8 space-y-6 rounded-3xl border border-line bg-surface p-6 shadow-sm">
        <label className="block text-sm">
          <span className="font-semibold text-ink">WhatsApp / phone number</span>
          <input
            className={`${compactFieldClass} mt-1.5`}
            value={phoneDisplay}
            onChange={(event) => setPhoneDisplay(event.target.value)}
            placeholder="+250 783 839 970"
            required
          />
          <span className="mt-1 block text-xs text-muted">
            Saved as {preview.phoneE164} · WhatsApp ID {preview.whatsappDigits}
          </span>
        </label>

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={checkoutEnabled}
            onChange={(event) => setCheckoutEnabled(event.target.checked)}
          />
          <span>
            <span className="font-semibold text-ink">WhatsApp checkout on order page</span>
            <span className="mt-0.5 block text-muted">
              When off, customers still see orders in Supabase but the checkout page hides the WhatsApp handoff button.
            </span>
          </span>
        </label>

        {error ? (
          <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-ink" role="status">
            {message}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className={primaryButtonClass}>
            {saving ? "Saving…" : "Save settings"}
          </button>
          <a
            href={testLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`${secondaryButtonClass} gap-2`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Test WhatsApp
          </a>
        </div>
      </form>
    </div>
  )
}