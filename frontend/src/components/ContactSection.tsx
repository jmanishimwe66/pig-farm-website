import { useState, type FormEvent } from "react"
import MessageCircle from "lucide-react/icons/message-circle"
import Phone from "lucide-react/icons/phone"
import { contactCopy, FARM_EMAIL, FARM_HOURS, FARM_LOCATION, interests } from "../data.ts"
import { useShopSettings } from "../context/ShopSettingsContext.tsx"
import { sendFarmEmail } from "../lib/farmMail.ts"
import { contactEmailPayload, contactWhatsAppMessage } from "../lib/messageTemplates.ts"
import { whatsappUrl } from "../lib/shopSettings.ts"
import { fieldClass, primaryButtonClass, secondaryButtonClass } from "../ui.ts"

export function ContactSection() {
  const { settings } = useShopSettings()
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [interest, setInterest] = useState("")
  const [notes, setNotes] = useState("")
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2 || phone.trim().length < 3 || !interest) return

    setSubmitting(true)
    setError(null)
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      interest,
      notes: notes.trim(),
    }

    try {
      await sendFarmEmail(contactEmailPayload(payload))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not email the farm desk")
    }

    window.open(whatsappUrl(settings, contactWhatsAppMessage(payload)), "_blank", "noopener,noreferrer")
    setName("")
    setPhone("")
    setEmail("")
    setInterest("")
    setNotes("")
    setSent(true)
    setSubmitting(false)
  }

  return (
    <section id="contact-page" className="scroll-mt-24 bg-canvas px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-wide text-ink uppercase sm:text-4xl">{contactCopy.title}</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{contactCopy.text}</p>
          <ul className="mt-8 space-y-3 text-sm text-ink">
            <li>
              <span className="text-muted">Hours · </span>
              {FARM_HOURS}
            </li>
            <li>
              <span className="text-muted">Location · </span>
              {FARM_LOCATION}
            </li>
            <li>
              <span className="text-muted">Email · </span>
              <a href={`mailto:${FARM_EMAIL}`} className="underline-offset-2 hover:underline">
                {FARM_EMAIL}
              </a>
            </li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`tel:${settings.phoneE164}`} className={`${primaryButtonClass} gap-2`}>
              <Phone className="h-4 w-4" aria-hidden="true" />
              {settings.phoneDisplay}
            </a>
            <a
              href={whatsappUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${secondaryButtonClass} gap-2`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>

        <form onSubmit={(event) => void submit(event)} className="rounded-3xl border border-line bg-surface p-6 shadow-lg sm:p-8">
          <p className="font-display text-lg font-bold tracking-wide text-ink uppercase">Send a request</p>
          <p className="mt-2 text-sm text-muted">We email the farm desk and open WhatsApp with the same message.</p>
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-ink">
                Full name
              </label>
              <input
                id="contact-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={fieldClass}
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                Phone
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={fieldClass}
                autoComplete="tel"
                required
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-ink">
                Email <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={fieldClass}
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="contact-interest" className="mb-1.5 block text-sm font-semibold text-ink">
                What do you need?
              </label>
              <select
                id="contact-interest"
                value={interest}
                onChange={(event) => setInterest(event.target.value)}
                className={fieldClass}
                required
              >
                <option value="">Select an option</option>
                {interests.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="contact-notes" className="mb-1.5 block text-sm font-semibold text-ink">
                Notes
              </label>
              <textarea
                id="contact-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className={fieldClass}
                placeholder="Preferred weight, breed, or delivery day"
              />
            </div>
            {error ? (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" disabled={submitting} className={`${primaryButtonClass} w-full gap-2 disabled:opacity-60`}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Sending…" : "Send request"}
            </button>
            {sent ? (
              <p className="text-center text-sm text-muted">
                Request sent. Check WhatsApp to finish the message with the farm desk.
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  )
}
