import { useState, type FormEvent } from "react"
import MessageCircle from "lucide-react/icons/message-circle"
import Minus from "lucide-react/icons/minus"
import Phone from "lucide-react/icons/phone"
import Plus from "lucide-react/icons/plus"
import {
  consultationCopy,
  contactCopy,
  FARM_EMAIL,
  FARM_HOURS,
  FARM_LOCATION,
  interests,
} from "../data.ts"
import { useShopSettings } from "../context/ShopSettingsContext.tsx"
import { submitConsultationBooking } from "../lib/consultationApi.ts"
import { isSupabaseConfigured } from "../lib/supabase.ts"
import { whatsappUrl } from "../lib/shopSettings.ts"
import { fieldClass, primaryButtonClass, secondaryButtonClass } from "../ui.ts"

type ContactSectionProps = {
  variant?: "section" | "page"
  onOpenCheckout?: () => void
}

export function ContactSection({ variant = "section", onOpenCheckout }: ContactSectionProps) {
  const { settings } = useShopSettings()
  const isConsultation = variant === "section"
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [interest, setInterest] = useState("")
  const [consultationDays, setConsultationDays] = useState<number>(consultationCopy.minDays)
  const [preferredStart, setPreferredStart] = useState("")
  const [notes, setNotes] = useState("")
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const estimatedTotal = consultationDays * consultationCopy.ratePerDayUsd

  function setDays(next: number) {
    const clamped = Math.min(consultationCopy.maxDays, Math.max(consultationCopy.minDays, next))
    setConsultationDays(clamped)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2 || phone.trim().length < 3) return
    if (!isConsultation && !interest) return

    setSubmitError(null)
    setSubmitting(true)

    let bookingRef: string | null = null

    if (isConsultation && isSupabaseConfigured()) {
      try {
        bookingRef = await submitConsultationBooking({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          consultationDays,
          ratePerDayUsd: consultationCopy.ratePerDayUsd,
          preferredStart: preferredStart.trim(),
          notes: notes.trim(),
        })
      } catch (error) {
        setSubmitError(error instanceof Error ? error.message : "Could not save booking")
        setSubmitting(false)
        return
      }
    }

    const message = isConsultation
      ? [
          "Hello Strong Livestock — consultation booking request.",
          bookingRef ? `Booking ref: ${bookingRef}` : "",
          `Name: ${name.trim()}`,
          `Phone: ${phone.trim()}`,
          `Consultation period: ${consultationDays} day${consultationDays === 1 ? "" : "s"} ($${consultationCopy.ratePerDayUsd}/day)`,
          `Estimated total: $${estimatedTotal}`,
          preferredStart.trim() ? `Preferred start: ${preferredStart.trim()}` : "",
          notes.trim() ? `Topics / notes: ${notes.trim()}` : "",
        ]
      : [
          "Hello Strong Livestock — contact request.",
          `Name: ${name.trim()}`,
          `Phone: ${phone.trim()}`,
          `Interest: ${interest}`,
          notes.trim() ? `Notes: ${notes.trim()}` : "",
        ]

    window.open(whatsappUrl(settings, message.filter(Boolean).join("\n")), "_blank", "noopener,noreferrer")
    setSent(true)
    setSubmitting(false)
  }

  if (isConsultation) {
    return (
      <section
        id="consultation"
        className="scroll-mt-24 flex min-h-0 flex-col border-b border-white/10 bg-brand-deep px-4 py-5 text-white sm:px-6 sm:py-6 lg:px-8 lg:py-8"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
          <div className="flex flex-col justify-start pt-1 lg:max-w-lg lg:pt-0">
            <p className="font-display text-[10px] font-semibold tracking-[0.14em] text-ochre uppercase sm:text-[11px] sm:tracking-[0.16em]">
              {consultationCopy.eyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-wide text-white uppercase sm:mt-2 sm:text-3xl lg:text-4xl lg:leading-tight">
              {consultationCopy.title}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">{consultationCopy.text}</p>
            <p className="mt-4 font-display text-sm font-semibold tracking-[0.12em] text-ochre uppercase">
              ${consultationCopy.ratePerDayUsd} per farm day
            </p>
            <p className="mt-3 text-sm text-white/75">
              <span className="text-white">{FARM_LOCATION}</span>
              <span className="mx-2 text-white/35">·</span>
              {FARM_HOURS}
            </p>
          </div>

          <form
            onSubmit={submit}
            className="flex min-h-0 flex-col overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-5 shadow-[0_16px_40px_rgba(23,61,43,0.07)] sm:p-6"
          >
              <ol className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                <li className="text-brand">1 · Days</li>
                <li>2 · Details</li>
                <li>3 · WhatsApp</li>
              </ol>

              <div className="mt-4">
                <p className="text-xs font-semibold text-ink">How many days on the farm?</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {consultationCopy.dayPresets.map((preset) => {
                    const active = consultationDays === preset
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDays(preset)}
                        className={`rounded-full px-3 py-1.5 font-display text-[10px] font-semibold tracking-[0.1em] uppercase transition ${
                          active
                            ? "bg-brand text-white shadow-sm"
                            : "border border-line bg-cream text-ink hover:border-brand/40"
                        }`}
                      >
                        {preset} day{preset === 1 ? "" : "s"}
                      </button>
                    )
                  })}
                </div>

                <div className="mt-2 flex max-w-sm items-center gap-2 rounded-lg border border-line bg-cream/60 px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setDays(consultationDays - 1)}
                    disabled={consultationDays <= consultationCopy.minDays}
                    className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface text-brand transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Fewer days"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <div className="min-w-[6.5rem] flex-1 text-center">
                    <p className="font-display text-sm font-bold tracking-wide text-brand">
                      {consultationDays} day{consultationDays === 1 ? "" : "s"} / ${estimatedTotal}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDays(consultationDays + 1)}
                    disabled={consultationDays >= consultationCopy.maxDays}
                    className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface text-brand transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="More days"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="consultation-name" className="mb-1 block text-xs font-semibold text-ink">
                    Full name
                  </label>
                  <input
                    id="consultation-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={fieldClass}
                    autoComplete="name"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="consultation-phone" className="mb-1 block text-xs font-semibold text-ink">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="consultation-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className={fieldClass}
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="consultation-start" className="mb-1 block text-xs font-semibold text-ink">
                    Start date <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="consultation-start"
                    type="date"
                    value={preferredStart}
                    onChange={(event) => setPreferredStart(event.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="consultation-notes" className="mb-1 block text-xs font-semibold text-ink">
                    Topics
                  </label>
                  <textarea
                    id="consultation-notes"
                    rows={2}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className={fieldClass}
                  placeholder="e.g. pen design, feeding program, record-keeping"
                  />
                </div>
              </div>

              {submitError ? (
                <p className="mt-3 text-center text-xs text-red-700" role="alert">
                  {submitError}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={submitting}
                className={`${primaryButtonClass} mx-auto mt-4 w-auto gap-1.5 px-4 py-2.5 text-[11px] tracking-[0.12em] disabled:opacity-60`}
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {submitting ? "Saving…" : "Request dates"}
              </button>
              {sent ? (
                <p className="mt-2 text-center text-xs text-muted">
                  Booking saved when online. WhatsApp opens to confirm dates with the farm.
                </p>
              ) : null}
          </form>
        </div>
      </section>
    )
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
            {onOpenCheckout ? (
              <button type="button" onClick={onOpenCheckout} className={secondaryButtonClass}>
                Checkout cart
              </button>
            ) : null}
          </div>
        </div>

        <form onSubmit={submit} className="rounded-3xl border border-line bg-surface p-6 shadow-lg sm:p-8">
          <p className="font-display text-lg font-bold tracking-wide text-ink uppercase">Send a WhatsApp request</p>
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
            <button type="submit" className={`${primaryButtonClass} w-full gap-2`}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Open WhatsApp
            </button>
            {sent ? (
              <p className="text-center text-sm text-muted">WhatsApp should open with your message ready to send.</p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  )
}