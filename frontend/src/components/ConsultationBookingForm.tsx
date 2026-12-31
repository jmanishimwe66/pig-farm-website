import { useState, type FormEvent } from "react"
import Calendar from "lucide-react/icons/calendar"
import MessageCircle from "lucide-react/icons/message-circle"
import Minus from "lucide-react/icons/minus"
import Plus from "lucide-react/icons/plus"
import { consultationCopy } from "../data.ts"
import { useShopSettings } from "../context/ShopSettingsContext.tsx"
import { submitConsultationBooking } from "../lib/consultationApi.ts"
import { sendFarmEmail } from "../lib/farmMail.ts"
import { consultationEmailPayload, consultationWhatsAppMessage } from "../lib/messageTemplates.ts"
import { isSupabaseConfigured } from "../lib/supabase.ts"
import { whatsappUrl } from "../lib/shopSettings.ts"
import { fieldClass, primaryButtonClass } from "../ui.ts"

export function ConsultationBookingForm({ formId = "book-consultation" }: { formId?: string }) {
  const { settings } = useShopSettings()
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [consultationDays, setConsultationDays] = useState<number>(consultationCopy.minDays)
  const [preferredStart, setPreferredStart] = useState("")
  const [notes, setNotes] = useState("")
  const [sent, setSent] = useState(false)
  const [emailed, setEmailed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const estimatedTotal = consultationDays * consultationCopy.ratePerDayUsd
  const dayLabel = `${consultationDays} day${consultationDays === 1 ? "" : "s"}`

  function setDays(next: number) {
    const clamped = Math.min(consultationCopy.maxDays, Math.max(consultationCopy.minDays, next))
    setConsultationDays(clamped)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2 || phone.trim().length < 3) return

    setSubmitError(null)
    setSubmitting(true)

    let bookingRef: string | null = null

    if (isSupabaseConfigured()) {
      try {
        bookingRef = await submitConsultationBooking({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          consultationDays,
          ratePerDayUsd: consultationCopy.ratePerDayUsd,
          preferredStart: preferredStart.trim(),
          notes: [email.trim() ? `Email: ${email.trim()}` : "", notes.trim()].filter(Boolean).join("\n"),
        })
      } catch (error) {
        setSubmitError(error instanceof Error ? error.message : "Could not save booking")
        setSubmitting(false)
        return
      }
    }

    const payload = {
      bookingRef,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      days: consultationDays,
      ratePerDayUsd: consultationCopy.ratePerDayUsd,
      estimatedTotalUsd: estimatedTotal,
      preferredStart: preferredStart.trim(),
      notes: notes.trim(),
    }

    let emailSent = false
    try {
      await sendFarmEmail(consultationEmailPayload(payload))
      emailSent = true
    } catch {
      emailSent = false
    }

    window.open(whatsappUrl(settings, consultationWhatsAppMessage(payload)), "_blank", "noopener,noreferrer")
    setName("")
    setPhone("")
    setEmail("")
    setPreferredStart("")
    setNotes("")
    setConsultationDays(consultationCopy.minDays)
    setEmailed(emailSent)
    setSent(true)
    setSubmitting(false)
  }

  return (
    <form
      id={formId}
      onSubmit={(event) => void submit(event)}
      className="rounded-3xl border border-line bg-surface p-6 shadow-[0_20px_50px_rgba(23,61,43,0.08)] sm:p-8"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wide text-ink uppercase sm:text-2xl">
            {consultationCopy.formTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">{consultationCopy.formLead}</p>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          <p className="font-display text-2xl font-bold text-brand">${estimatedTotal}</p>
          <p className="text-xs text-muted">
            {dayLabel} × ${consultationCopy.ratePerDayUsd}
          </p>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="font-display text-[11px] font-semibold tracking-[0.14em] text-ochre uppercase">
          Length of stay
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {consultationCopy.dayPresets.map((preset) => {
            const active = consultationDays === preset
            const label = `${preset} day${preset === 1 ? "" : "s"}`
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setDays(preset)}
                className={`rounded-full px-4 py-2 font-display text-[11px] font-semibold tracking-[0.1em] uppercase transition ${
                  active ? "bg-brand text-white" : "bg-cream text-ink hover:bg-accent-soft"
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex max-w-md items-center gap-3 rounded-2xl border border-line bg-cream/70 px-3 py-2">
          <button
            type="button"
            onClick={() => setDays(consultationDays - 1)}
            disabled={consultationDays <= consultationCopy.minDays}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-brand transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Fewer days"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="flex-1 text-center font-display text-sm font-bold text-ink">
            {dayLabel}
            <span className="mt-0.5 block text-xs font-normal text-muted sm:inline sm:mt-0 sm:ml-2">
              est. ${estimatedTotal} total
            </span>
          </p>
          <button
            type="button"
            onClick={() => setDays(consultationDays + 1)}
            disabled={consultationDays >= consultationCopy.maxDays}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-brand transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="More days"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="consultation-name" className="mb-1.5 block text-sm font-semibold text-ink">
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
          <label htmlFor="consultation-phone" className="mb-1.5 block text-sm font-semibold text-ink">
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

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="consultation-email" className="mb-1.5 block text-sm font-semibold text-ink">
            Email <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="consultation-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClass}
            autoComplete="email"
          />
        </div>
        <div>
          <label htmlFor="consultation-start" className="mb-1.5 block text-sm font-semibold text-ink">
            Preferred start <span className="font-normal text-muted">(optional)</span>
          </label>
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="consultation-start"
              type="date"
              value={preferredStart}
              onChange={(event) => setPreferredStart(event.target.value)}
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="consultation-notes" className="mb-1.5 block text-sm font-semibold text-ink">
          What do you want to focus on? <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="consultation-notes"
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className={fieldClass}
          placeholder="Pen layout, feeding, records, scaling the herd…"
        />
      </div>

      {submitError ? (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {submitError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className={`${primaryButtonClass} mt-6 w-full gap-2 disabled:opacity-60 sm:w-auto`}
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        {submitting ? "Sending request…" : consultationCopy.submitLabel}
      </button>

      {sent ? (
        <p className="mt-3 text-sm text-muted">
          {emailed
            ? "Request saved. The farm desk was emailed, and WhatsApp opens so you can confirm dates."
            : "Request saved. WhatsApp opens so you can confirm dates. If the farm email did not go through, send the WhatsApp message so the desk still receives it."}
        </p>
      ) : (
        <p className="mt-3 text-xs text-muted">{consultationCopy.formFootnote}</p>
      )}
    </form>
  )
}
