import { useState } from "react"
import { updateConsultationStatus, type ConsultationStatus, type DbConsultationBookingRow } from "../../lib/consultationApi.ts"
import { compactFieldClass } from "../../ui.ts"

const STATUSES: readonly ConsultationStatus[] = ["pending", "confirmed", "completed", "cancelled"]

type AdminConsultationsPanelProps = {
  bookings: DbConsultationBookingRow[]
  onStatusChanged: () => Promise<void>
}

export function AdminConsultationsPanel({ bookings, onStatusChanged }: AdminConsultationsPanelProps) {
  const [error, setError] = useState<string | null>(null)

  async function changeStatus(bookingId: string, status: ConsultationStatus) {
    setError(null)
    try {
      await updateConsultationStatus(bookingId, status)
      await onStatusChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed")
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <h2 className="font-display text-3xl font-bold text-ink">Consultation bookings</h2>
        <p className="mt-2 text-sm text-muted">
          Requests from the consultation page booking form. Each booking is saved here, emailed to the farm desk, and opened in WhatsApp.
        </p>
      </header>

      {error ? (
        <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        {bookings.length === 0 ? (
          <p className="text-sm text-muted">No consultation requests yet.</p>
        ) : (
          bookings.map((booking) => (
            <article key={booking.id} className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-display text-lg font-bold text-ink">{booking.customer_name}</p>
                  <p className="text-sm text-muted">{booking.customer_phone}</p>
                  <p className="mt-1 text-xs text-muted">{new Date(booking.created_at).toLocaleString()}</p>
                  <p className="mt-3 text-sm text-ink">
                    <span className="font-semibold">{booking.consultation_days}</span> day
                    {booking.consultation_days === 1 ? "" : "s"} × ${booking.rate_per_day_usd}/day →{" "}
                    <span className="font-semibold">${booking.estimated_total_usd}</span> estimated
                  </p>
                  {booking.preferred_start ? (
                    <p className="mt-2 text-sm text-muted">
                      Preferred start: <span className="text-ink">{booking.preferred_start}</span>
                    </p>
                  ) : null}
                  {booking.notes ? <p className="mt-2 text-sm text-muted">{booking.notes}</p> : null}
                </div>
                <select
                  className={`${compactFieldClass} min-w-[10rem]`}
                  value={booking.status}
                  onChange={(event) => void changeStatus(booking.id, event.target.value as ConsultationStatus)}
                  aria-label={`Status for booking ${booking.id}`}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}